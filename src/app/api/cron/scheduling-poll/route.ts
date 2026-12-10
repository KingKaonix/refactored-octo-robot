import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email'
import {
  findLeadById,
  updateLeadStatus,
  addEnrichmentEvent,
  updateEnrichmentData,
} from '@/lib/leads'
import { notifyAgentOfBooking } from '@/lib/notifications'

const CALCOM_API_URL = process.env.CALCOM_API_URL || 'https://api.cal.com/v1'
const CALCOM_API_KEY = process.env.CALCOM_API_KEY

interface CalComBooking {
  uid: string
  eventTypeId: number
  startTime: string
  endTime: string
  status: string
  attendees: Array<{
    name: string
    email: string
    timeZone: string
  }>
  location?: string
  meetingUrl?: string
  metadata?: Record<string, unknown>
  responses?: Record<string, unknown>
}

async function fetchRecentBookings(since: Date): Promise<CalComBooking[]> {
  if (!CALCOM_API_KEY) {
    console.warn('CALCOM_API_KEY not set, skipping polling')
    return []
  }

  try {
    const sinceIso = since.toISOString()
    const url = new URL(`${CALCOM_API_URL}/bookings`)
    url.searchParams.set('apiKey', CALCOM_API_KEY)
    url.searchParams.set('since', sinceIso)
    url.searchParams.set('status', 'accepted')

    const response = await fetch(url.toString())
    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Cal.com API error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error('Failed to fetch Cal.com bookings:', error)
    return []
  }
}

function processBooking(booking: CalComBooking): { leadId: string | null; eventType: string } {
  const leadId =
    (booking.responses?.leadId as string) || (booking.metadata?.leadId as string) || null
  const eventType = (booking.metadata?.eventType as string) || 'discovery'
  return { leadId, eventType }
}

async function handleBooking(booking: CalComBooking) {
  const { leadId } = processBooking(booking)

  if (!leadId) {
    console.warn('Cal.com polling: No leadId found in booking', { uid: booking.uid })
    return { processed: false, reason: 'No leadId' }
  }

  const lead = findLeadById(leadId)
  if (!lead) {
    console.warn('Cal.com polling: Lead not found', { leadId, uid: booking.uid })
    return { processed: false, reason: 'Lead not found' }
  }

  addEnrichmentEvent(
    leadId,
    'APPOINTMENT_BOOKED',
    {
      eventTypeId: booking.eventTypeId,
      startTime: booking.startTime,
      endTime: booking.endTime,
      attendee: booking.attendees?.[0],
      bookingUid: booking.uid,
      source: 'polling',
    },
    true,
  )

  const nurtureJobs: Array<{
    day: number
    subject: string
    template: string
    scheduledAt: string
    status: 'pending' | 'sent' | 'failed' | 'cancelled'
    attempts?: number
    sentAt?: string
    error?: string
    nextAttemptAt?: string
    cancelledAt?: string
    reason?: string
  }> = Array.isArray(lead.enrichmentData?.nurtureJobs) ? lead.enrichmentData.nurtureJobs : []

  const updatedJobs = nurtureJobs.map((job) =>
    job.status === 'pending'
      ? {
          ...job,
          status: 'cancelled',
          cancelledAt: new Date().toISOString(),
          reason: 'Booked call',
        }
      : job,
  )
  updateEnrichmentData(leadId, { nurtureJobs: updatedJobs })
  updateLeadStatus(leadId, 'BOOKED')

  try {
    const attendee = booking.attendees?.[0]
    await emailService.sendBookingConfirmation({
      email: lead.email,
      name: lead.name,
      businessName: lead.businessName,
      startTime: booking.startTime,
      endTime: booking.endTime,
      timeZone: attendee?.timeZone || 'UTC',
      meetingUrl: booking.location || booking.meetingUrl || '',
      bookingUid: booking.uid,
    })
    addEnrichmentEvent(
      leadId,
      'EMAIL_SENT',
      { type: 'booking_confirmation', source: 'polling' },
      true,
    )
  } catch (emailError) {
    console.error('Failed to send booking confirmation:', emailError)
    addEnrichmentEvent(
      leadId,
      'EMAIL_SENT',
      { type: 'booking_confirmation', source: 'polling' },
      false,
      String(emailError),
    )
  }

  await notifyAgentOfBooking({
    leadId,
    leadName: lead.name,
    leadEmail: lead.email,
    businessName: lead.businessName,
    startTime: booking.startTime,
    endTime: booking.endTime,
    timeZone: booking.attendees?.[0]?.timeZone || 'UTC',
    meetingUrl: booking.location || booking.meetingUrl || '',
    bookingUid: booking.uid,
    eventType: (booking.metadata?.eventType as 'discovery' | 'delivery') || 'discovery',
  })

  return { processed: true, leadId }
}

export async function GET() {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
    const bookings = await fetchRecentBookings(tenMinutesAgo)

    let processedCount = 0
    const errors: string[] = []

    for (const booking of bookings) {
      try {
        const result = await handleBooking(booking)
        if (result.processed) processedCount++
      } catch (error) {
        errors.push(
          `Booking ${booking.uid}: ${error instanceof Error ? error.message : String(error)}`,
        )
      }
    }

    return NextResponse.json({
      success: true,
      checkedBookings: bookings.length,
      processedCount,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('Scheduling polling error:', error)
    return NextResponse.json({ error: 'Polling failed' }, { status: 500 })
  }
}

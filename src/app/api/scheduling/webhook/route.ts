import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email'
import {
  findLeadById,
  updateLeadStatus,
  addEnrichmentEvent,
  updateEnrichmentData,
} from '@/lib/leads'
import {
  notifyAgentOfBooking,
  notifyAgentOfCancellation,
  notifyAgentOfReschedule,
} from '@/lib/notifications'

interface NurtureJob {
  day: number
  subject: string
  template: string
  scheduledAt: string
  status: 'pending' | 'sent' | 'failed' | 'cancelled'
  cancelledAt?: string
  reason?: string
}

export async function POST(req: Request) {
  try {
    const payload = await req.json()

    const eventType = payload.type
    const data = payload.data

    if (!eventType || !data) {
      return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 })
    }

    const leadId = data.responses?.leadId || data.metadata?.leadId

    if (!leadId) {
      console.warn('Cal.com webhook: No leadId found in booking', { eventType, data })
      return NextResponse.json({ received: true, warning: 'No leadId' })
    }

    const lead = findLeadById(leadId)
    if (!lead) {
      console.warn('Cal.com webhook: Lead not found', { leadId })
      return NextResponse.json({ received: true, warning: 'Lead not found' })
    }

    switch (eventType) {
      case 'BOOKING_CREATED': {
        updateLeadStatus(leadId, 'BOOKED')
        addEnrichmentEvent(
          leadId,
          'APPOINTMENT_BOOKED',
          {
            eventTypeId: data.eventTypeId,
            startTime: data.startTime,
            endTime: data.endTime,
            attendee: data.attendees?.[0],
            bookingUid: data.uid,
          },
          true,
        )

        const nurtureJobs: NurtureJob[] = Array.isArray(lead.enrichmentData?.nurtureJobs)
          ? lead.enrichmentData.nurtureJobs
          : []
        const updatedJobs = nurtureJobs.map((job) => {
          if (job.status !== 'pending') return job
          return {
            day: job.day,
            subject: job.subject,
            template: job.template,
            scheduledAt: job.scheduledAt,
            status: 'cancelled' as const,
            cancelledAt: new Date().toISOString(),
            reason: 'Booked call',
          }
        })
        updateEnrichmentData(leadId, { nurtureJobs: updatedJobs })

        try {
          const attendee = data.attendees?.[0]
          await emailService.sendBookingConfirmation({
            email: lead.email,
            name: lead.name,
            businessName: lead.businessName,
            startTime: data.startTime,
            endTime: data.endTime,
            timeZone: attendee?.timeZone || 'UTC',
            meetingUrl: data.location || data.meetingUrl || '',
            bookingUid: data.uid,
          })
          addEnrichmentEvent(leadId, 'EMAIL_SENT', { type: 'booking_confirmation' }, true)
        } catch (emailError) {
          console.error('Failed to send booking confirmation:', emailError)
          addEnrichmentEvent(
            leadId,
            'EMAIL_SENT',
            { type: 'booking_confirmation' },
            false,
            String(emailError),
          )
        }

        await notifyAgentOfBooking({
          leadId,
          leadName: lead.name,
          leadEmail: lead.email,
          businessName: lead.businessName,
          startTime: data.startTime,
          endTime: data.endTime,
          timeZone: data.attendees?.[0]?.timeZone || 'UTC',
          meetingUrl: data.location || data.meetingUrl || '',
          bookingUid: data.uid,
          eventType: (data.metadata?.eventType as 'discovery' | 'delivery') || 'discovery',
        })

        break
      }

      case 'BOOKING_CANCELLED': {
        if (lead.status === 'BOOKED') {
          updateLeadStatus(leadId, 'NURTURING')
        }
        addEnrichmentEvent(
          leadId,
          'APPOINTMENT_CANCELLED',
          {
            bookingUid: data.uid,
            cancelledAt: new Date().toISOString(),
          },
          true,
        )

        try {
          await emailService.sendBookingCancellation({
            email: lead.email,
            name: lead.name,
            businessName: lead.businessName,
            startTime: data.startTime,
          })
        } catch (emailError) {
          console.error('Failed to send cancellation email:', emailError)
        }

        await notifyAgentOfCancellation({
          leadId,
          leadName: lead.name,
          leadEmail: lead.email,
          businessName: lead.businessName,
          startTime: data.startTime,
          bookingUid: data.uid,
        })
        break
      }

      case 'BOOKING_RESCHEDULED': {
        addEnrichmentEvent(
          leadId,
          'APPOINTMENT_RESCHEDULED',
          {
            bookingUid: data.uid,
            newStartTime: data.startTime,
            newEndTime: data.endTime,
            rescheduledAt: new Date().toISOString(),
          },
          true,
        )

        try {
          const attendee = data.attendees?.[0]
          await emailService.sendBookingReschedule({
            email: lead.email,
            name: lead.name,
            businessName: lead.businessName,
            oldStartTime: data.oldStartTime,
            newStartTime: data.startTime,
            newEndTime: data.endTime,
            timeZone: attendee?.timeZone || 'UTC',
            meetingUrl: data.location || data.meetingUrl || '',
          })
        } catch (emailError) {
          console.error('Failed to send reschedule email:', emailError)
        }

        await notifyAgentOfReschedule({
          leadId,
          leadName: lead.name,
          leadEmail: lead.email,
          businessName: lead.businessName,
          oldStartTime: data.oldStartTime,
          newStartTime: data.startTime,
          newEndTime: data.endTime,
          timeZone: data.attendees?.[0]?.timeZone || 'UTC',
          meetingUrl: data.location || data.meetingUrl || '',
          bookingUid: data.uid,
        })
        break
      }

      case 'BOOKING_NO_SHOW': {
        addEnrichmentEvent(
          leadId,
          'APPOINTMENT_NO_SHOW',
          {
            bookingUid: data.uid,
            scheduledAt: data.startTime,
          },
          true,
        )
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Cal.com webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

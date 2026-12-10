import { NextResponse } from 'next/server'

import { findLeadById } from '@/lib/leads'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const leadId = searchParams.get('leadId')
    const eventType = searchParams.get('eventType') as 'discovery' | 'delivery' | null

    if (!leadId) {
      return NextResponse.json({ error: 'leadId is required' }, { status: 400 })
    }

    const lead = findLeadById(leadId)
    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    const baseUrl = process.env.NEXT_PUBLIC_CALCOM_URL || 'https://cal.com/kaosnet'
    const discoveryEventTypeId = process.env.NEXT_PUBLIC_CALCOM_DISCOVERY_EVENT_TYPE_ID
    const deliveryEventTypeId = process.env.NEXT_PUBLIC_CALCOM_DELIVERY_EVENT_TYPE_ID

    const selectedEventTypeId =
      eventType === 'delivery' ? deliveryEventTypeId : discoveryEventTypeId

    const scheduleUrl = new URL(baseUrl)
    if (selectedEventTypeId) {
      scheduleUrl.searchParams.set('eventTypeId', selectedEventTypeId)
    }
    scheduleUrl.searchParams.set('bookingData[customInputs][0][id]', 'leadId')
    scheduleUrl.searchParams.set('bookingData[customInputs][0][type]', 'hidden')
    scheduleUrl.searchParams.set('bookingData[customInputs][0][value]', leadId)

    return NextResponse.json({
      leadId,
      eventType: eventType || 'discovery',
      eventTypeId: selectedEventTypeId,
      scheduleUrl: scheduleUrl.toString(),
      embedUrl: `${baseUrl}/embed`,
      duration: eventType === 'delivery' ? 45 : 15,
    })
  } catch (error) {
    console.error('Scheduling URL error:', error)
    return NextResponse.json({ error: 'Failed to generate scheduling URL' }, { status: 500 })
  }
}

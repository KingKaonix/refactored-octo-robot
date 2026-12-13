import { NextResponse } from 'next/server'

import { getTenantBookings, createBooking } from '@/lib/platform/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tenantId = searchParams.get('tenantId')
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 })
  }
  const bookings = getTenantBookings(tenantId)
  return NextResponse.json({ success: true, bookings })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { tenantId, customerName, customerEmail, service, date, time } = body
  if (!tenantId || !customerName || !service || !date || !time) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }
  const newBooking = createBooking({ tenantId, customerName, customerEmail, service, date, time })
  return NextResponse.json({ success: true, booking: newBooking })
}

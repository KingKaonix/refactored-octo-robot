import { NextResponse } from 'next/server'

import { getTenantLeads, createLead } from '@/lib/platform/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tenantId = searchParams.get('tenantId')
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 })
  }
  const leads = getTenantLeads(tenantId)
  return NextResponse.json({ success: true, leads })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { tenantId, name, phone, email, service, message } = body
  if (!tenantId || !name || !phone) {
    return NextResponse.json(
      { error: 'Missing required fields (tenantId, name, phone)' },
      { status: 400 },
    )
  }
  const newLead = createLead({ tenantId, name, phone, email, service, message })
  return NextResponse.json({ success: true, lead: newLead, notificationSent: true })
}

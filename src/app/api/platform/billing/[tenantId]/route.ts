import { NextResponse } from 'next/server'

import { getTenantBilling, updateTenantBilling } from '@/lib/platform/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params
  const billing = getTenantBilling(tenantId)
  if (!billing) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
  }
  return NextResponse.json(billing)
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params
  const body = await request.json()
  const { plan } = body
  if (!plan) {
    return NextResponse.json({ error: 'plan required' }, { status: 400 })
  }
  const tenant = updateTenantBilling(tenantId, plan)
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
  }
  return NextResponse.json({ success: true, subscriptionPlan: tenant.subscription_plan })
}

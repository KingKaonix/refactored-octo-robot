import { NextResponse } from 'next/server'

import { getTenantReviews, createReview } from '@/lib/platform/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tenantId = searchParams.get('tenantId')
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 })
  }
  const reviews = getTenantReviews(tenantId)
  return NextResponse.json({ success: true, reviews })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { tenantId, customer, phone, email } = body
  if (!tenantId || !customer || !phone) {
    return NextResponse.json(
      { error: 'Missing required fields (tenantId, customer, phone)' },
      { status: 400 },
    )
  }
  const newReview = createReview({ tenantId, customer, phone, email })
  return NextResponse.json({ success: true, campaign: newReview })
}

import { NextResponse } from 'next/server'

import { getTenantAnalytics } from '@/lib/platform/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tenantId = searchParams.get('tenantId')
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 })
  }
  const analytics = getTenantAnalytics(tenantId)
  return NextResponse.json(analytics)
}

import { NextResponse } from 'next/server'

import { updateTenant } from '@/lib/platform/db'

export async function POST(request: Request) {
  const body = await request.json()
  const { tenantId, heroHeadline, heroSub, services, hours, themeColor } = body
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 })
  }

  const updateData: Record<string, unknown> = {}
  if (heroHeadline) updateData.hero_headline = heroHeadline
  if (heroSub) updateData.hero_sub = heroSub
  if (services) updateData.services = JSON.stringify(services)
  if (hours) updateData.hours = hours
  if (themeColor) updateData.theme_color = themeColor

  const tenant = updateTenant(tenantId, updateData)
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true, message: 'CMS content updated successfully', tenant })
}

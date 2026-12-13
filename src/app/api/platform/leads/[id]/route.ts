import { NextResponse } from 'next/server'

import { updateLeadStatus } from '@/lib/platform/db'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await request.json()
  const lead = updateLeadStatus(id, body.status || 'New')
  if (!lead) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
  }
  return NextResponse.json({ success: true, lead })
}

import { NextResponse } from 'next/server'

import { getNurtureStatus } from '@/lib/leads'
import { processNurtureJobs, scheduleNurtureSequence } from '@/lib/nurture'

function isAuthorized(request: Request): boolean {
  const secret = process.env.NURTURE_CRON_SECRET
  const authorization = request.headers.get('authorization')
  return Boolean(secret && authorization === `Bearer ${secret}`)
}

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) return unauthorized()
  const sent = await processNurtureJobs()
  return NextResponse.json({ sent })
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) return unauthorized()
  const body = (await request.json()) as { leadId?: string; reportDeliveredAt?: string }
  if (!body.leadId) return NextResponse.json({ error: 'leadId is required' }, { status: 400 })
  scheduleNurtureSequence(body.leadId, body.reportDeliveredAt ?? new Date().toISOString())
  return NextResponse.json({ status: getNurtureStatus(body.leadId) })
}

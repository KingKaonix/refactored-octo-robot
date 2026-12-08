import { NextResponse } from 'next/server'

import { optOutLead } from '@/lib/nurture'

async function handleOptOut(request: Request) {
  const url = new URL(request.url)
  const token =
    url.searchParams.get('token') ??
    ((await request.json().catch(() => ({}))) as { token?: string }).token
  if (!token) return NextResponse.json({ error: 'Opt-out token is required' }, { status: 400 })
  const result = await optOutLead(token)
  return NextResponse.json(result, { status: result.success ? 200 : 400 })
}

export const GET = handleOptOut
export const POST = handleOptOut

import { NextResponse } from 'next/server'

import { findAllLeads, getLeadsByStatus, findLeadById, getLeadWithEvents } from '@/lib/leads'

const ADMIN_TOKEN = process.env.ADMIN_API_TOKEN || 'dev-admin-token'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${ADMIN_TOKEN}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const leadId = searchParams.get('id')
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (leadId) {
      const lead = findLeadById(leadId)
      if (!lead) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
      }
      const { events } = getLeadWithEvents(leadId)
      return NextResponse.json({ lead, events })
    }

    let leads = findAllLeads()

    if (status) {
      leads = leads.filter((l) => l.status === status)
    }

    const total = leads.length
    leads = leads.slice(offset, offset + limit)

    const statusCounts = getLeadsByStatus()

    return NextResponse.json({
      leads,
      total,
      offset,
      limit,
      statusCounts,
    })
  } catch (error) {
    console.error('Admin leads error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

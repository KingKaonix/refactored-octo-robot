import { NextResponse } from 'next/server'

import {
  getMetricsSummary,
  initializeDefaultAlertRules,
  evaluateAlertRules,
  checkDuplicateLeadsAlert,
} from '@/lib/admin-metrics'
import { findDuplicateLeads } from '@/lib/leads'

const ADMIN_TOKEN = process.env.ADMIN_API_TOKEN || 'dev-admin-token'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${ADMIN_TOKEN}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    initializeDefaultAlertRules()
    evaluateAlertRules()

    const duplicateLeads = findDuplicateLeads()
    if (duplicateLeads.length > 0) {
      checkDuplicateLeadsAlert(duplicateLeads.length)
    }

    const summary = getMetricsSummary()

    return NextResponse.json({ ...summary, duplicateLeads })
  } catch (error) {
    console.error('Admin metrics error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

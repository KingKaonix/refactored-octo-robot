import { NextResponse } from 'next/server'

import { getAlerts, acknowledgeAlert, createAlertRule } from '@/lib/admin-metrics'

const ADMIN_TOKEN = process.env.ADMIN_API_TOKEN || 'dev-admin-token'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${ADMIN_TOKEN}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const includeAcknowledged = searchParams.get('includeAcknowledged') === 'true'

    const alerts = getAlerts(includeAcknowledged)

    return NextResponse.json({ alerts })
  } catch (error) {
    console.error('Admin alerts error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${ADMIN_TOKEN}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { action, ...data } = body

    if (action === 'acknowledge') {
      const { alertId, acknowledgedBy } = data
      if (!alertId || !acknowledgedBy) {
        return NextResponse.json({ error: 'alertId and acknowledgedBy required' }, { status: 400 })
      }

      const success = acknowledgeAlert(alertId, acknowledgedBy)
      return NextResponse.json({ success })
    }

    if (action === 'createRule') {
      const { name, metric, condition, threshold, cooldownMinutes } = data
      if (!name || !metric || !condition || threshold === undefined) {
        return NextResponse.json(
          { error: 'name, metric, condition, threshold required' },
          { status: 400 },
        )
      }

      const rule = createAlertRule(name, metric, condition, threshold, cooldownMinutes)
      return NextResponse.json({ rule })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Admin alerts error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

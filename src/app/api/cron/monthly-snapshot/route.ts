import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email'
import { generateMonthlySnapshot, generateShareableCard, getAllClients } from '@/lib/snapshots'

const CRON_SECRET = process.env.CRON_SECRET || 'dev-secret'

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clients = getAllClients().filter((c: { status: string }) => c.status === 'active')

    const processClient = async (client: (typeof clients)[0]) => {
      try {
        const snapshot = generateMonthlySnapshot(client.id)
        const card = generateShareableCard(snapshot.id)

        if (card) {
          await emailService.sendMonthlySnapshotCard({
            email: client.email,
            name: client.name,
            businessName: client.businessName,
            cardUrl: card.cardUrl,
            period: snapshot.period,
            keyword: card.cardData.keyword,
            change: card.cardData.change,
            startingPosition: card.cardData.startingPosition,
            currentPosition: card.cardData.currentPosition,
          })
        }

        return {
          clientId: client.id,
          businessName: client.businessName,
          snapshotId: snapshot.id,
          cardId: card?.id,
          status: 'success' as const,
        }
      } catch (error) {
        console.error(`Failed to generate snapshot for client ${client.id}:`, error)
        return {
          clientId: client.id,
          businessName: client.businessName,
          status: 'failed' as const,
          error: String(error),
        }
      }
    }

    const results = await Promise.all(clients.map(processClient))

    return NextResponse.json({
      processed: clients.length,
      results,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Monthly snapshot cron error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

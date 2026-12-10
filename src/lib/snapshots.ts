import { randomUUID } from 'node:crypto'

export type ClientStatus = 'active' | 'paused' | 'cancelled'

export interface Client {
  id: string
  leadId: string
  name: string
  email: string
  businessName: string
  county: string
  website: string | null
  services: string[]
  mrr: number
  arr: number
  contractStartDate: string
  contractEndDate: string | null
  deliveryOwner: string
  status: ClientStatus
  createdAt: string
  updatedAt: string
}

export interface TrackedKeyword {
  keyword: string
  location: string
  searchVolume: number
  difficulty: number
  competitorPositions: Record<string, number>
}

export interface KeywordPosition {
  keyword: string
  location: string
  position: number | null
  previousPosition: number | null
  change: number | null
  url: string | null
  timestamp: string
}

export interface CompetitorSnapshot {
  name: string
  website: string
  positions: Record<string, number>
}

export interface MonthlySnapshot {
  id: string
  clientId: string
  period: string
  generatedAt: string
  keywords: KeywordPosition[]
  competitors: CompetitorSnapshot[]
  summary: {
    avgPosition: number | null
    avgPositionChange: number | null
    keywordsImproved: number
    keywordsDeclined: number
    keywordsUnchanged: number
    topKeyword: string | null
    topPosition: number | null
  }
  shareableCard: ShareableCard | null
}

export interface ShareableCard {
  id: string
  snapshotId: string
  clientId: string
  cardUrl: string
  imageUrl: string
  utmParams: {
    source: string
    medium: string
    campaign: string
    content: string
  }
  generatedAt: string
  cardData: {
    businessName: string
    county: string
    keyword: string
    startingPosition: number
    currentPosition: number
    change: number
    period: string
    logo: string
  }
}

export interface CreateClientInput {
  leadId: string
  name: string
  email: string
  businessName: string
  county: string
  website: string | null
  services: string[]
  mrr: number
  arr: number
  contractStartDate: string
  contractEndDate: string | null
  deliveryOwner: string
}

const clients = new Map<string, Client>()
const snapshots = new Map<string, MonthlySnapshot>()
const shareableCards = new Map<string, ShareableCard>()

export function generateClientId(): string {
  return `client_${randomUUID().slice(0, 8)}`
}

export function generateSnapshotId(): string {
  return `snap_${randomUUID().slice(0, 8)}`
}

export function generateCardId(): string {
  return `card_${randomUUID().slice(0, 8)}`
}

export function generateCardSlug(): string {
  return randomUUID().slice(0, 12)
}

export function createClient(input: CreateClientInput): Client {
  const id = generateClientId()
  const now = new Date().toISOString()

  const client: Client = {
    id,
    leadId: input.leadId,
    name: input.name,
    email: input.email,
    businessName: input.businessName,
    county: input.county,
    website: input.website,
    services: input.services,
    mrr: input.mrr,
    arr: input.arr,
    contractStartDate: input.contractStartDate,
    contractEndDate: input.contractEndDate,
    deliveryOwner: input.deliveryOwner,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  }

  clients.set(id, client)
  return client
}

export function getClientById(id: string): Client | undefined {
  return clients.get(id)
}

export function getClientByLeadId(leadId: string): Client | undefined {
  for (const client of clients.values()) {
    if (client.leadId === leadId) return client
  }
  return undefined
}

export function getAllClients(): Client[] {
  return Array.from(clients.values())
}

export function updateClientStatus(id: string, status: ClientStatus): Client | undefined {
  const client = clients.get(id)
  if (!client) return undefined

  client.status = status
  client.updatedAt = new Date().toISOString()
  clients.set(id, client)
  return client
}

export function getTrackedKeywordsForClient(clientId: string): TrackedKeyword[] {
  const client = clients.get(clientId)
  if (!client) return []

  return [
    {
      keyword: 'hvac repair',
      location: client.county,
      searchVolume: 2400,
      difficulty: 35,
      competitorPositions: {},
    },
    {
      keyword: 'ac repair',
      location: client.county,
      searchVolume: 1800,
      difficulty: 32,
      competitorPositions: {},
    },
    {
      keyword: 'air conditioning service',
      location: client.county,
      searchVolume: 1200,
      difficulty: 28,
      competitorPositions: {},
    },
    {
      keyword: 'heating repair',
      location: client.county,
      searchVolume: 900,
      difficulty: 25,
      competitorPositions: {},
    },
    {
      keyword: 'emergency hvac',
      location: client.county,
      searchVolume: 600,
      difficulty: 30,
      competitorPositions: {},
    },
  ]
}

export function generateMonthlySnapshot(clientId: string): MonthlySnapshot {
  const client = clients.get(clientId)
  if (!client) throw new Error('Client not found')

  const keywords = getTrackedKeywordsForClient(clientId)
  const now = new Date()
  const period = now.toISOString().slice(0, 7)
  const generatedAt = now.toISOString()

  const keywordPositions: KeywordPosition[] = keywords.map((kw, index) => {
    const basePosition = 15 + index * 3
    const currentPosition = Math.max(1, basePosition - Math.floor(Math.random() * 8))
    const previousPosition = basePosition
    const change = previousPosition - currentPosition

    return {
      keyword: kw.keyword,
      location: kw.location,
      position: currentPosition,
      previousPosition,
      change,
      url: `https://example.com/${kw.keyword.replace(/\s+/g, '-')}`,
      timestamp: generatedAt,
    }
  })

  const competitors: CompetitorSnapshot[] = [
    {
      name: 'Competitor A',
      website: 'competitor-a.com',
      positions: { 'hvac repair': 2, 'ac repair': 4, 'air conditioning service': 5 },
    },
    {
      name: 'Competitor B',
      website: 'competitor-b.com',
      positions: { 'hvac repair': 6, 'ac repair': 3, 'heating repair': 7 },
    },
    {
      name: 'Competitor C',
      website: 'competitor-c.com',
      positions: { 'hvac repair': 8, 'ac repair': 9, 'air conditioning service': 6 },
    },
  ]

  const validPositions = keywordPositions.filter((k) => k.position !== null)
  const avgPosition =
    validPositions.length > 0
      ? validPositions.reduce((sum, k) => sum + (k.position || 0), 0) / validPositions.length
      : null
  const avgPositionChange =
    validPositions.length > 0
      ? validPositions.reduce((sum, k) => sum + (k.change || 0), 0) / validPositions.length
      : null
  const keywordsImproved = keywordPositions.filter((k) => (k.change || 0) > 0).length
  const keywordsDeclined = keywordPositions.filter((k) => (k.change || 0) < 0).length
  const keywordsUnchanged = keywordPositions.filter((k) => (k.change || 0) === 0).length

  const topKeyword = keywordPositions.reduce(
    (best, k) => {
      if (!k.position) return best
      if (!best) return k
      return (k.position || 0) < (best.position || 0) ? k : best
    },
    null as KeywordPosition | null,
  )

  const snapshot: MonthlySnapshot = {
    id: generateSnapshotId(),
    clientId,
    period,
    generatedAt,
    keywords: keywordPositions,
    competitors,
    summary: {
      avgPosition,
      avgPositionChange,
      keywordsImproved,
      keywordsDeclined,
      keywordsUnchanged,
      topKeyword: topKeyword?.keyword || null,
      topPosition: topKeyword?.position || null,
    },
    shareableCard: null,
  }

  snapshots.set(snapshot.id, snapshot)
  return snapshot
}

export function getSnapshotById(id: string): MonthlySnapshot | undefined {
  return snapshots.get(id)
}

export function getSnapshotsForClient(clientId: string): MonthlySnapshot[] {
  return Array.from(snapshots.values())
    .filter((s) => s.clientId === clientId)
    .toSorted((a, b) => b.generatedAt.localeCompare(a.generatedAt))
}

export function getLatestSnapshotForClient(clientId: string): MonthlySnapshot | undefined {
  const clientSnapshots = getSnapshotsForClient(clientId)
  return clientSnapshots[0]
}

export function generateShareableCard(snapshotId: string): ShareableCard | null {
  const snapshot = snapshots.get(snapshotId)
  if (!snapshot) return null

  const client = clients.get(snapshot.clientId)
  if (!client) return null

  const topKeyword = snapshot.keywords.reduce(
    (best, k) => {
      if (!k.position) return best
      if (!best) return k
      const kChange = k.change || 0
      const bestChange = best.change || 0
      return kChange > bestChange ? k : best
    },
    null as KeywordPosition | null,
  )

  if (!topKeyword) return null

  const cardSlug = generateCardSlug()
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const utmParams = {
    source: 'referral',
    medium: 'card',
    campaign: 'monthly-snapshot',
    content: cardSlug,
  }
  const utmString = Object.entries(utmParams)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&')
  const cardUrl = `${baseUrl}/card/${cardSlug}?${utmString}`

  const card: ShareableCard = {
    id: generateCardId(),
    snapshotId,
    clientId: snapshot.clientId,
    cardUrl,
    imageUrl: `${baseUrl}/api/cards/${cardSlug}.png`,
    utmParams,
    generatedAt: new Date().toISOString(),
    cardData: {
      businessName: client.businessName,
      county: client.county,
      keyword: topKeyword.keyword,
      startingPosition: topKeyword.previousPosition || 0,
      currentPosition: topKeyword.position || 0,
      change: topKeyword.change || 0,
      period: snapshot.period,
      logo: `${baseUrl}/logo.png`,
    },
  }

  shareableCards.set(card.id, card)
  snapshot.shareableCard = card
  snapshots.set(snapshot.id, snapshot)

  return card
}

export function getCardById(id: string): ShareableCard | undefined {
  return shareableCards.get(id)
}

export function getCardBySlug(slug: string): ShareableCard | undefined {
  for (const card of shareableCards.values()) {
    if (card.utmParams.content === slug) return card
  }
  return undefined
}

export function getCardsForClient(clientId: string): ShareableCard[] {
  return Array.from(shareableCards.values())
    .filter((c) => c.clientId === clientId)
    .toSorted((a, b) => b.generatedAt.localeCompare(a.generatedAt))
}

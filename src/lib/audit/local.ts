import type { LocalAudit, AuditSource } from './types'

function createSource(type: AuditSource['type'], url?: string, field?: string): AuditSource {
  return { type, url, field, timestamp: new Date().toISOString() }
}

interface GBPData {
  categories?: string[]
  photos?: string[]
  hours?: Record<string, string>
  posts?: string[]
  qa?: string[]
  attributes?: string[]
  rating?: number
  reviews?: number
}

interface CitationData {
  name: string
  status: 'consistent' | 'inconsistent' | 'missing'
  details?: string
}

export function analyzeLocal(
  gbpData: {
    categories?: string[]
    photos?: string[]
    hours?: Record<string, string>
    posts?: string[]
    qa?: string[]
    attributes?: string[]
    rating?: number
    reviews?: number
  } | null,
  citations: CitationData[],
  reviews: {
    count: number
    averageRating: number
    velocityPerMonth: number
    sentimentScore: number
    recentKeywords: string[]
  },
  localKeywords: {
    keyword: string
    position: number
    competitorPositions: Record<string, number>
  }[],
): LocalAudit {
  const source = { type: 'gbp' as const, timestamp: new Date().toISOString() }

  // GBP Completeness
  const gbpCompleteness = {
    categories: !!gbpData?.categories?.length,
    photos: !!gbpData?.photos?.length,
    hours: !!gbpData?.hours && Object.keys(gbpData.hours).length > 0,
    posts: !!gbpData?.posts?.length,
    qa: !!gbpData?.qa?.length,
    attributes: !!gbpData?.attributes?.length,
    score: 0,
  }

  const gbpScore = (Object.values(gbpCompleteness).filter((v) => v === true).length / 6) * 100
  gbpCompleteness.score = Math.round(gbpScore)

  // Citations
  const consistent = citations.filter((c) => c.status === 'consistent').length
  const inconsistent = citations.filter((c) => c.status === 'inconsistent').length
  const missing = citations.filter((c) => c.status === 'missing').length

  const citationScore = citations.length > 0 ? Math.round((consistent / citations.length) * 100) : 0

  const citationsResult = {
    consistent,
    inconsistent,
    missing,
    directories: citations,
    score: citationScore,
  }

  // Reviews
  const reviewsResult = {
    totalCount: reviews.count,
    averageRating: reviews.averageRating,
    velocityPerMonth: reviews.velocityPerMonth,
    sentimentScore: reviews.sentimentScore,
    recentKeywords: reviews.recentKeywords,
    score: calculateReviewScore(reviews),
  }

  // Local Keywords
  const localKeywordsResult = {
    trackedKeywords: localKeywords.map((k) => k.keyword),
    rankings: localKeywords,
    score: calculateLocalKeywordScore(localKeywords),
  }

  const finalScore = Math.round(
    gbpCompleteness.score * 0.3 +
      citationScore * 0.2 +
      reviewsResult.score * 0.25 +
      localKeywordsResult.score * 0.25,
  )

  return {
    gbpCompleteness: { ...gbpCompleteness, score: gbpCompleteness.score },
    citations: citationsResult,
    reviews: reviewsResult,
    localKeywords: localKeywordsResult,
    score: Math.max(0, Math.min(100, finalScore)),
  }
}

function calculateReviewScore(reviews: {
  count: number
  averageRating: number
  velocityPerMonth: number
  sentimentScore: number
}): number {
  let score = 0
  if (reviews.count >= 50) score += 30
  else if (reviews.count >= 20) score += 20
  else if (reviews.count >= 10) score += 10
  else if (reviews.count >= 5) score += 5

  if (reviews.averageRating >= 4.5) score += 30
  else if (reviews.averageRating >= 4.0) score += 20
  else if (reviews.averageRating >= 3.5) score += 10

  if (reviews.velocityPerMonth >= 5) score += 20
  else if (reviews.velocityPerMonth >= 2) score += 10
  else if (reviews.velocityPerMonth >= 1) score += 5

  if (reviews.sentimentScore >= 0.8) score += 20
  else if (reviews.sentimentScore >= 0.6) score += 10
  else if (reviews.sentimentScore >= 0.4) score += 5

  return Math.min(100, score)
}

function calculateLocalKeywordScore(
  keywords: { keyword: string; position: number; competitorPositions: Record<string, number> }[],
): number {
  if (keywords.length === 0) return 0

  let totalScore = 0
  for (const kw of keywords) {
    let kwScore = 0
    if (kw.position === 1) kwScore = 100
    else if (kw.position <= 3) kwScore = 80
    else if (kw.position <= 5) kwScore = 60
    else if (kw.position <= 10) kwScore = 40
    else if (kw.position <= 20) kwScore = 20
    else kwScore = 0

    const competitorPositions = Object.values(kw.competitorPositions)
    const beatingCompetitors = competitorPositions.filter(
      (pos) => pos > kw.position || pos === 0,
    ).length
    kwScore += beatingCompetitors * 5

    totalScore += Math.min(100, kwScore)
  }

  return Math.round(totalScore / keywords.length)
}

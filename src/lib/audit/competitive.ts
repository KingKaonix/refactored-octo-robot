import type { CompetitiveAudit, AuditSource } from './types'

function createSource(type: AuditSource['type'], url?: string, field?: string): AuditSource {
  return { type, url, field, timestamp: new Date().toISOString() }
}

interface CompetitorKeywordData {
  keyword: string
  searchVolume: number
  difficulty: number
  ourPosition: number | null
  competitors: { name: string; position: number; url: string }[]
}

export function analyzeCompetitive(
  competitorKeywords: CompetitorKeywordData[],
  backlinkData: { competitor: string; referringDomains: number; topLinks: string[] }[],
): CompetitiveAudit {
  const source = { type: 'api' as const, timestamp: new Date().toISOString() }

  // Competitor Gaps
  const competitorGaps = competitorKeywords
    .filter((k) => k.ourPosition === null || k.ourPosition > 10)
    .map((k) => ({
      keyword: k.keyword,
      searchVolume: k.searchVolume,
      difficulty: k.difficulty,
      ourPosition: k.ourPosition,
      competitors: k.competitors,
      opportunity: calculateOpportunity(k),
    }))
    .sort((a, b) => b.searchVolume - a.searchVolume)

  // Top Competitors
  const competitorMap = new Map<
    string,
    { name: string; domain: string; keywords: number; visibilityScore: number }
  >()

  for (const kw of competitorKeywords) {
    for (const comp of kw.competitors) {
      const existing = competitorMap.get(comp.name) || {
        name: comp.name,
        domain: extractDomain(comp.url),
        keywords: 0,
        visibilityScore: 0,
      }
      existing.keywords += 1
      existing.visibilityScore += calculateVisibilityScore(comp.position)
      competitorMap.set(comp.name, existing)
    }
  }

  const topCompetitors = Array.from(competitorMap.entries())
    .map(([name, data]) => ({
      name: data.name,
      domain: data.domain,
      visibilityScore: Math.round(data.visibilityScore / data.keywords),
      keywordOverlap: data.keywords,
    }))
    .sort((a, b) => b.visibilityScore - a.visibilityScore)
    .slice(0, 5)

  // Content Gaps
  const contentGaps = identifyContentGaps(competitorKeywords)

  // Backlink Gaps
  const backlinkGaps = backlinkData.map((b) => ({
    competitor: b.competitor,
    referringDomains: b.referringDomains,
    topLinks: b.topLinks.slice(0, 10),
  }))

  const score = calculateCompetitiveScore(competitorGaps, topCompetitors, competitorKeywords.length)

  return {
    competitorGaps,
    topCompetitors,
    contentGaps,
    backlinkGaps,
    score: Math.max(0, Math.min(100, score)),
  }
}

function calculateOpportunity(kw: {
  keyword: string
  searchVolume: number
  difficulty: number
  ourPosition: number | null
  competitors: { name: string; position: number; url: string }[]
}): 'high' | 'medium' | 'low' {
  if (kw.searchVolume >= 1000 && kw.difficulty <= 30) return 'high'
  if (kw.searchVolume >= 500 && kw.difficulty <= 50) return 'medium'
  return 'low'
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}

function calculateVisibilityScore(position: number): number {
  if (position === 1) return 100
  if (position <= 3) return 80
  if (position <= 5) return 60
  if (position <= 10) return 40
  if (position <= 20) return 20
  return 0
}

function identifyContentGaps(
  competitorKeywords: {
    keyword: string
    searchVolume: number
    difficulty: number
    ourPosition: number | null
    competitors: { name: string; position: number; url: string }[]
  }[],
): { topic: string; competitorUrls: string[]; searchVolume: number }[] {
  const gaps = new Map<string, { competitorUrls: string[]; searchVolume: number; count: number }>()

  for (const kw of competitorKeywords) {
    if (kw.ourPosition === null || kw.ourPosition > 10) {
      for (const comp of kw.competitors) {
        const existing = gaps.get(kw.keyword) || {
          competitorUrls: [],
          searchVolume: kw.searchVolume,
          count: 0,
        }
        if (!existing.competitorUrls.includes(comp.url)) {
          existing.competitorUrls.push(comp.url)
        }
        existing.count += 1
        gaps.set(kw.keyword, existing)
      }
    }
  }

  return Array.from(gaps.entries())
    .filter(([, data]) => data.count >= 2)
    .map(([topic, data]) => ({
      topic,
      competitorUrls: data.competitorUrls,
      searchVolume: data.searchVolume,
    }))
    .sort((a, b) => b.searchVolume - a.searchVolume)
    .slice(0, 20)
}

function calculateCompetitiveScore(
  competitorGaps: { opportunity: 'high' | 'medium' | 'low' }[],
  topCompetitors: { visibilityScore: number }[],
  totalKeywords: number,
): number {
  let score = 50 // Base score

  // Deduct for high-opportunity gaps we're missing
  const highOppGaps = competitorGaps.filter((g) => g.opportunity === 'high').length
  score -= highOppGaps * 5

  const mediumOppGaps = competitorGaps.filter((g) => g.opportunity === 'medium').length
  score -= mediumOppGaps * 2

  // Deduct for strong competitors
  const avgCompetitorVisibility =
    topCompetitors.length > 0
      ? topCompetitors.reduce((sum, c) => sum + c.visibilityScore, 0) / topCompetitors.length
      : 0
  score -= Math.max(0, avgCompetitorVisibility - 50) * 0.5

  return Math.max(0, Math.min(100, score))
}

import { NextResponse } from 'next/server'

type Place = {
  position?: number
  title?: string
  rating?: number
  reviews?: number
  type?: string
  address?: string
  phone?: string
  website?: string
  place_id?: string
  score?: number
}

const CITIES: Record<string, string> = {
  price: 'Price, Utah',
  helper: 'Helper, Utah',
  wellington: 'Wellington, Utah',
  'east-carbon': 'East Carbon, Utah',
  scofield: 'Scofield, Utah',
  'carbon-county': 'Carbon County, Utah',
}

function scorePlace(p: Place): number {
  let score = 0
  if (p.website) score += 25
  if ((p.reviews ?? 0) >= 1) score += 10
  if ((p.reviews ?? 0) >= 10) score += 10
  if ((p.reviews ?? 0) >= 25) score += 10
  if ((p.rating ?? 0) >= 4) score += 15
  if ((p.rating ?? 0) >= 4.5) score += 10
  if (p.phone) score += 10
  if (p.address) score += 10
  return Math.min(100, score)
}

function gaps(p: Place): string[] {
  const g: string[] = []
  if (!p.website) g.push('No website found on listing')
  if ((p.reviews ?? 0) < 10) g.push('Low review count (under 10)')
  if ((p.rating ?? 0) < 4.2) g.push('Rating below 4.2')
  if (!p.phone) g.push('Missing phone number on listing')
  if ((p.reviews ?? 0) === 0) g.push('No reviews')
  if (g.length === 0) g.push('Strong baseline — focus on ranking/content and more reviews')
  return g
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

async function serp(params: Record<string, string>) {
  const key = process.env.SERPAPI_KEY
  if (!key) throw new Error('Missing SERPAPI_KEY')
  const url = new URL('https://serpapi.com/search.json')
  url.searchParams.set('api_key', key)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const res = await fetch(url.toString(), { cache: 'no-store' })
  if (!res.ok) throw new Error(`SerpApi error ${res.status}`)
  return res.json()
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const business = (searchParams.get('business') || '').trim()
  const category = (searchParams.get('category') || '').trim()
  const cityKey = (searchParams.get('city') || 'price').trim().toLowerCase()
  const city = CITIES[cityKey] || 'Price, Utah'

  if (!category) {
    return NextResponse.json({ error: 'category is required' }, { status: 400 })
  }

  try {
    const q = `${category} in ${city}`
    const data: Record<string, unknown> = (await serp({
      engine: 'google_maps',
      q,
      type: 'search',
      hl: 'en',
      gl: 'us',
    })) as Record<string, unknown>
    const results: Place[] = (
      (data.local_results as unknown as Array<Record<string, unknown>>) || []
    )
      .slice(0, 20)
      .map((r: Record<string, unknown>, i: number): Place => ({
        position: (r.position as number) ?? i + 1,
        title: r.title as string,
        rating: r.rating as number | undefined,
        reviews: r.reviews as number | undefined,
        type: r.type as string | undefined,
        address: r.address as string | undefined,
        phone: r.phone as string | undefined,
        website: r.website as string | undefined,
        place_id: r.place_id as string | undefined,
      }))

    const bnorm = norm(business)
    let found: (Place & { score: number; gaps: string[] }) | null = null
    let gbpData: Place | null = null
    let foundIndex = -1
    if (bnorm) {
      foundIndex = results.findIndex((r) => {
        const t = norm(r.title || '')
        return t.includes(bnorm) || bnorm.includes(t)
      })
      if (foundIndex >= 0) {
        const p = results[foundIndex]
        found = { ...p, score: scorePlace(p), gaps: gaps(p) }
        gbpData = p
      }
    }

    const competitors = results.slice(0, 8).map((p) => {
      const scored: Place = {
        position: p.position,
        title: p.title,
        rating: p.rating,
        reviews: p.reviews,
        type: p.type,
        address: p.address,
        phone: p.phone,
        website: p.website,
        place_id: p.place_id,
        score: scorePlace(p),
      }
      return scored
    })

    return NextResponse.json({
      query: { business, category, city },
      totalFound: results.length,
      business: found,
      businessRank: foundIndex >= 0 ? foundIndex + 1 : null,
      competitors,
      gbpData,
      note:
        foundIndex < 0 && business
          ? 'Business not found in top local results for this search. That usually means low visibility for this term.'
          : null,
    })
  } catch (e: unknown) {
    return NextResponse.json({ error: String(e) || 'lookup failed' }, { status: 500 })
  }
}

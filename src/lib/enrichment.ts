import * as cheerio from 'cheerio'

import { addEnrichmentEvent, updateEnrichmentData, findLeadById, updateLeadStatus } from './leads'

export interface GBPData {
  placeId: string
  name: string
  address: string
  phone: string
  website: string
  category: string
  rating: number
  reviews: number
  photos: string[]
  hours: Record<string, string>
  fetchedAt: string
  source: 'api' | 'cache' | 'mock'
}

export interface WebsiteMeta {
  title: string
  description: string
  h1: string
  canonicalUrl: string
  metaTags: Record<string, string>
  openGraph: Record<string, string>
  structuredData: unknown[]
  fetchedAt: string
}

export interface TechStack {
  cms: string | null
  framework: string | null
  analytics: string[]
  hosting: string | null
  cdn: string | null
  detectedAt: string
}

const GBP_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const GBP_STALE_THRESHOLD_MS = 6 * 60 * 60 * 1000 // 6 hours

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = 3,
  baseDelay = 1000,
): Promise<Response> {
  let lastError: Error | null = null

  /* eslint-disable no-await-in-loop */
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, options)
      if (response.ok || response.status < 500) return response
      lastError = new Error(`HTTP ${response.status}`)
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
    }

    if (attempt < retries) {
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
  /* eslint-enable no-await-in-loop */

  throw lastError ?? new Error('Fetch failed after retries')
}

async function fetchGBPData(
  leadId: string,
  businessName: string,
  county: string,
): Promise<GBPData | null> {
  const apiKey = process.env.GBP_API_KEY

  // Check cache first
  const lead = findLeadById(leadId)
  if (lead?.enrichmentData?.gbp) {
    const cached = lead.enrichmentData.gbp as GBPData
    const cacheAge = Date.now() - new Date(cached.fetchedAt).getTime()
    if (cacheAge < GBP_CACHE_TTL_MS) {
      const isStale = cacheAge > GBP_STALE_THRESHOLD_MS
      addEnrichmentEvent(
        leadId,
        'GBP_FETCH',
        { ...cached, source: 'cache', isStale } as unknown as Record<string, unknown>,
        true,
      )
      return { ...cached, source: 'cache' }
    }
  }

  if (!apiKey || apiKey === 'demo_key') {
    // Mock data for development
    const mockData: GBPData = {
      placeId: 'mock-place-id',
      name: businessName,
      address: '123 Main St, Price, UT 84501',
      phone: '(435) 555-0123',
      website: 'https://example.com',
      category: 'HVAC Contractor',
      rating: 4.3,
      reviews: 47,
      photos: [],
      hours: {
        monday: '8:00-17:00',
        tuesday: '8:00-17:00',
        wednesday: '8:00-17:00',
        thursday: '8:00-17:00',
        friday: '8:00-17:00',
      },
      fetchedAt: new Date().toISOString(),
      source: 'mock',
    }

    addEnrichmentEvent(leadId, 'GBP_FETCH', mockData as unknown as Record<string, unknown>, true)
    return mockData
  }

  try {
    // Google Business Profile API v1 - locations.search
    // In production, use proper OAuth2 service account
    const searchUrl = `https://mybusiness.googleapis.com/v1/locations:search?query=${encodeURIComponent(businessName + ' ' + county)}&key=${apiKey}`
    const response = await fetchWithRetry(searchUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    const data = await response.json()

    if (!data.locations || data.locations.length === 0) {
      throw new Error('No GBP location found')
    }

    const location = data.locations[0]
    const gbpData: GBPData = {
      placeId: location.name?.split('/').pop() ?? 'unknown',
      name: location.title ?? businessName,
      address: location.storefrontAddress?.addressLines?.join(', ') ?? '',
      phone: location.primaryPhone ?? '',
      website: location.websiteUri ?? '',
      category: location.primaryCategory?.displayName ?? '',
      rating: location.averageRating ?? 0,
      reviews: location.reviewCount ?? 0,
      photos: location.photos?.map((p: Record<string, unknown>) => p.mediaKey as string) ?? [],
      hours:
        (location.regularHours?.periods ?? []).reduce(
          (acc: Record<string, string>, p: Record<string, unknown>) => {
            const day = (p.openDay as string)?.toLowerCase() ?? 'unknown'
            const openHours = (p.openTime as Record<string, unknown>)?.hours ?? 0
            const openMinutes = (p.openTime as Record<string, unknown>)?.minutes ?? 0
            const closeHours = (p.closeTime as Record<string, unknown>)?.hours ?? 0
            const closeMinutes = (p.closeTime as Record<string, unknown>)?.minutes ?? 0
            acc[day] =
              `${openHours}:${String(openMinutes).padStart(2, '0')}-${closeHours}:${String(closeMinutes).padStart(2, '0')}`
            return acc
          },
          {},
        ) ?? {},
      fetchedAt: new Date().toISOString(),
      source: 'api',
    }

    addEnrichmentEvent(leadId, 'GBP_FETCH', gbpData as unknown as Record<string, unknown>, true)
    return gbpData
  } catch (error: unknown) {
    // Fallback to cache if available
    const cachedLead = findLeadById(leadId)
    if (cachedLead?.enrichmentData?.gbp) {
      const cached = cachedLead.enrichmentData.gbp as GBPData
      const cacheAge = Date.now() - new Date(cached.fetchedAt).getTime()
      if (cacheAge < GBP_CACHE_TTL_MS) {
        const staleData = { ...cached, source: 'cache' as const, isStale: true }
        addEnrichmentEvent(
          leadId,
          'GBP_FETCH',
          staleData as unknown as Record<string, unknown>,
          true,
          `API failed, using cached data (${Math.round(cacheAge / 3600000)}h old)`,
        )
        return staleData
      }
    }

    addEnrichmentEvent(leadId, 'GBP_FETCH', { businessName, county }, false, String(error))
    return null
  }
}

async function fetchWebsiteMeta(leadId: string, url: string): Promise<WebsiteMeta | null> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)
    const response = await fetchWithRetry(url, {
      headers: { 'User-Agent': 'CountySEOBot/1.0 (+https://county-rankings.com/bot)' },
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const html = await response.text()
    const $ = cheerio.load(html)

    // Title
    const title = $('title').first().text().trim() ?? ''

    // Meta description
    const description =
      $('meta[name="description"]').attr('content')?.trim() ??
      $('meta[property="og:description"]').attr('content')?.trim() ??
      ''

    // H1
    const h1 = $('h1').first().text().trim() ?? ''

    // Canonical URL
    const canonicalUrl = $('link[rel="canonical"]').attr('href')?.trim() ?? url

    // All meta tags
    const metaTags: Record<string, string> = {}
    $('meta[name], meta[property], meta[itemprop]').each((_, el) => {
      const $el = $(el)
      const name = $el.attr('name') ?? $el.attr('property') ?? $el.attr('itemprop')
      const content = $el.attr('content')
      if (name && content) metaTags[name] = content.trim()
    })

    // Open Graph
    const openGraph: Record<string, string> = {}
    $('meta[property^="og:"]').each((_, el) => {
      const $el = $(el)
      const prop = $el.attr('property')?.replace('og:', '') ?? ''
      const content = $el.attr('content')
      if (prop && content) openGraph[prop] = content.trim()
    })

    // Structured Data (JSON-LD)
    const structuredData: unknown[] = []
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const json = JSON.parse($(el).html() ?? '{}')
        structuredData.push(json)
      } catch {
        // Ignore invalid JSON-LD
      }
    })

    const meta: WebsiteMeta = {
      title,
      description,
      h1,
      canonicalUrl,
      metaTags,
      openGraph,
      structuredData,
      fetchedAt: new Date().toISOString(),
    }

    addEnrichmentEvent(leadId, 'WEBSITE_META', meta as unknown as Record<string, unknown>, true)
    return meta
  } catch (error: unknown) {
    addEnrichmentEvent(leadId, 'WEBSITE_META', { url }, false, String(error))
    return null
  }
}

async function detectTechStack(leadId: string, url: string): Promise<TechStack | null> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)
    const response = await fetchWithRetry(url, {
      headers: { 'User-Agent': 'CountySEOBot/1.0 (+https://county-rankings.com/bot)' },
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const html = await response.text()
    const headers = Object.fromEntries(response.headers.entries())

    const tech: TechStack = {
      cms: null,
      framework: null,
      analytics: [],
      hosting: null,
      cdn: null,
      detectedAt: new Date().toISOString(),
    }

    // CMS Detection (expanded)
    const cmsSignatures: Record<string, string[]> = {
      WordPress: ['wp-content', 'wp-includes', 'wp-json', 'wordpress'],
      Shopify: ['shopify', 'cdn.shopify.com', 'Shopify.theme'],
      Wix: ['wix.com', 'wixstatic.com', '_wix'],
      Squarespace: ['squarespace.com', 'static.squarespace.com', 'YUI_CONFIG'],
      Webflow: ['webflow.js', 'webflow.com', 'wf-'],
      Drupal: ['drupal', 'sites/default/files', 'Drupal.settings'],
      Joomla: ['joomla', 'media/jui', 'JFactory'],
      Ghost: ['ghost', 'ghost-sdk', 'Ghost Admin'],
      Magento: ['magento', 'mage/requirejs', 'Magento_Customer'],
      BigCommerce: ['bigcommerce', 'stencil', 'bc-'],
      HubSpot: ['hs-scripts', 'hubspot', '_hsq'],
      Contentful: ['contentful', 'cdn.contentful.com'],
      Sanity: ['sanity.io', 'sanity-client'],
      Strapi: ['strapi', 'strapi.io'],
    }

    for (const [cms, signatures] of Object.entries(cmsSignatures)) {
      if (
        signatures.some(
          (sig) => html.includes(sig) || html.toLowerCase().includes(sig.toLowerCase()),
        )
      ) {
        tech.cms = cms
        break
      }
    }

    // Framework Detection (expanded)
    const frameworkSignatures: Record<string, string[]> = {
      'Next.js': ['__NEXT_DATA__', 'next.js', '_next/static', 'next/router'],
      React: ['react', 'react-dom', 'reactjs'],
      'Vue.js': ['vue', '__VUE__', 'vue-router', 'vuex'],
      Angular: ['angular', 'ng-version', 'zone.js'],
      Svelte: ['svelte', '__SVELTE__', 'svelte/store'],
      Astro: ['astro', 'astro:'],
      Remix: ['remix', '@remix-run'],
      Gatsby: ['gatsby', '___gatsby'],
      Vite: ['vite', '@vite'],
      'Nuxt.js': ['nuxt', '__NUXT__'],
      SvelteKit: ['sveltekit', '__SVELTEKIT__'],
      Solid: ['solid-js', 'solidjs'],
      Qwik: ['qwik', 'builder.io/qwik'],
    }

    for (const [framework, signatures] of Object.entries(frameworkSignatures)) {
      if (
        signatures.some(
          (sig) => html.includes(sig) || html.toLowerCase().includes(sig.toLowerCase()),
        )
      ) {
        tech.framework = framework
        break
      }
    }

    // Analytics Detection (expanded)
    const analyticsSignatures: Record<string, string[]> = {
      'Google Analytics (GA4)': ['gtag', 'G-', 'gtag.js'],
      'Google Analytics (UA)': ['google-analytics', 'ga(', 'analytics.js'],
      'Google Tag Manager': ['googletagmanager', 'gtm.js'],
      'Facebook Pixel': ['fbq(', 'facebook.net/tr', 'fbevents.js'],
      'Microsoft Clarity': ['clarity.ms', 'clarity.js'],
      Hotjar: ['hotjar', 'hj(', 'static.hotjar.com'],
      Mixpanel: ['mixpanel', 'mixpanel.js'],
      Amplitude: ['amplitude', 'amplitude.js'],
      Plausible: ['plausible.io', 'plausible.js'],
      Fathom: ['fathom.js', 'usefathom'],
      Matomo: ['matomo', 'piwik', 'matomo.js'],
      PostHog: ['posthog', 'posthog.js'],
      Heap: ['heap.js', 'heap('],
      Segment: ['analytics.js', 'segment.com', 'cdn.segment.com'],
    }

    for (const [analytics, signatures] of Object.entries(analyticsSignatures)) {
      if (signatures.some((sig) => html.includes(sig))) {
        tech.analytics.push(analytics)
      }
    }

    // Hosting Detection (from headers and HTML)
    const server = (headers['server'] ?? '').toLowerCase()
    const xPoweredBy = (headers['x-powered-by'] ?? '').toLowerCase()

    if (server.includes('vercel') || xPoweredBy.includes('vercel') || html.includes('vercel.app'))
      tech.hosting = 'Vercel'
    else if (server.includes('netlify') || html.includes('netlify.app')) tech.hosting = 'Netlify'
    else if (server.includes('cloudflare') || headers['cf-ray']) {
      tech.hosting = 'Cloudflare Workers'
      tech.cdn = 'Cloudflare'
    } else if (server.includes('aws') || headers['x-amz-cf-id'] || html.includes('cloudfront.net'))
      tech.hosting = 'AWS'
    else if (server.includes('google') || html.includes('googleusercontent.com'))
      tech.hosting = 'Google Cloud'
    else if (server.includes('azure') || html.includes('azurewebsites.net')) tech.hosting = 'Azure'
    else if (server.includes('heroku') || html.includes('herokuapp.com')) tech.hosting = 'Heroku'
    else if (server.includes('digitalocean') || html.includes('digitalocean'))
      tech.hosting = 'DigitalOcean'
    else if (server.includes('render') || html.includes('onrender.com')) tech.hosting = 'Render'
    else if (server.includes('railway') || html.includes('railway.app')) tech.hosting = 'Railway'
    else if (server.includes('fly') || html.includes('fly.dev')) tech.hosting = 'Fly.io'
    else if (server.includes('nginx')) tech.hosting = 'Nginx (self-hosted)'
    else if (server.includes('apache')) tech.hosting = 'Apache (self-hosted)'

    // CDN Detection
    if (headers['cf-ray'] || server.includes('cloudflare')) tech.cdn = 'Cloudflare'
    else if (headers['x-amz-cf-id'] || html.includes('cloudfront.net'))
      tech.cdn = 'CloudFront (AWS)'
    else if (headers['fastly'] || server.includes('fastly')) tech.cdn = 'Fastly'
    else if (headers['akamai'] || server.includes('akamai')) tech.cdn = 'Akamai'
    else if (headers['x-bunnycdn'] || server.includes('bunny')) tech.cdn = 'BunnyCDN'
    else if (server.includes('vercel') || tech.hosting === 'Vercel')
      tech.cdn = 'Vercel Edge Network'
    else if (server.includes('netlify') || tech.hosting === 'Netlify') tech.cdn = 'Netlify Edge'

    addEnrichmentEvent(leadId, 'TECH_STACK', tech as unknown as Record<string, unknown>, true)
    return tech
  } catch (error: unknown) {
    addEnrichmentEvent(leadId, 'TECH_STACK', { url }, false, String(error))
    return null
  }
}

export async function runEnrichmentPipeline(leadId: string): Promise<void> {
  const lead = findLeadById(leadId)
  if (!lead) {
    throw new Error(`Lead ${leadId} not found`)
  }

  updateLeadStatus(leadId, 'ENRICHING')
  addEnrichmentEvent(
    leadId,
    'ENRICHMENT_STARTED',
    { businessName: lead.businessName } as Record<string, unknown>,
    true,
  )

  const enrichmentData: Record<string, unknown> = {}
  let hasErrors = false

  // 1. GBP Data
  try {
    const gbpData = await fetchGBPData(leadId, lead.businessName, lead.county)
    if (gbpData) enrichmentData.gbp = gbpData
  } catch (error) {
    hasErrors = true
    addEnrichmentEvent(
      leadId,
      'GBP_FETCH',
      { businessName: lead.businessName },
      false,
      String(error),
    )
  }

  // 2. Website Meta & Tech Stack (parallel)
  if (lead.website) {
    try {
      const [websiteMeta, techStack] = await Promise.all([
        fetchWebsiteMeta(leadId, lead.website),
        detectTechStack(leadId, lead.website),
      ])

      if (websiteMeta) enrichmentData.websiteMeta = websiteMeta
      if (techStack) enrichmentData.techStack = techStack
    } catch (error) {
      hasErrors = true
      addEnrichmentEvent(
        leadId,
        'ENRICHMENT_PARALLEL',
        { website: lead.website } as Record<string, unknown>,
        false,
        String(error),
      )
    }
  }

  // Update lead with enrichment data
  updateEnrichmentData(leadId, enrichmentData)

  if (!hasErrors) {
    updateLeadStatus(leadId, 'ENRICHED')
    addEnrichmentEvent(
      leadId,
      'ENRICHMENT_COMPLETED',
      { fields: Object.keys(enrichmentData) } as Record<string, unknown>,
      true,
    )
  } else {
    updateLeadStatus(leadId, 'ENRICHED') // Still mark enriched even with partial data
    addEnrichmentEvent(
      leadId,
      'ENRICHMENT_COMPLETED_WITH_ERRORS',
      { fields: Object.keys(enrichmentData) } as Record<string, unknown>,
      true,
    )
  }
}

export async function triggerEnrichment(leadId: string): Promise<void> {
  // Run asynchronously
  runEnrichmentPipeline(leadId).catch((err) => {
    console.error('Enrichment pipeline failed:', err)
    addEnrichmentEvent(
      leadId,
      'ENRICHMENT_PIPELINE_FAILED',
      null,
      false,
      err instanceof Error ? err.message : String(err),
    )
  })
}

// Background worker function - can be called via cron or separate process
export async function processEnrichmentQueue(): Promise<number> {
  // In a real implementation, this would query the database for leads with status ENRICHING
  // For now, we'll just return 0 as the queue is processed inline via triggerEnrichment
  return 0
}

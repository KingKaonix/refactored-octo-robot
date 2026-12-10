import * as cheerio from 'cheerio'

import type { CrawlResult, PageData } from './types'

const MAX_PAGES = 500
const MAX_DEPTH = 3
const REQUEST_DELAY_MS = 100
const REQUEST_TIMEOUT_MS = 15000
const MAX_REDIRECTS = 10

interface CrawlQueueItem {
  url: string
  depth: number
  redirectedFrom?: string
  redirectChain?: string[]
}

function normalizeUrl(url: string, base: string): string {
  try {
    const parsed = new URL(url, base)
    parsed.hash = ''
    return parsed.toString()
  } catch {
    return ''
  }
}

function isSameOrigin(url: string, origin: string): boolean {
  try {
    return new URL(url).origin === origin
  } catch {
    return false
  }
}

function isBinaryAsset(url: string): boolean {
  const binaryExtensions = [
    '.jpg',
    '.jpeg',
    '.png',
    '.gif',
    '.webp',
    '.svg',
    '.ico',
    '.css',
    '.js',
    '.woff',
    '.woff2',
    '.ttf',
    '.eot',
    '.pdf',
    '.zip',
    '.gz',
    '.mp4',
    '.mp3',
    '.avi',
    '.mov',
  ]
  return binaryExtensions.some((ext) => url.toLowerCase().includes(ext))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  redirectChain: string[] = [],
): Promise<{ response: Response; finalUrl: string; redirectChain: string[] } | null> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'CountySEOBot/1.0 (+https://county-rankings.com/bot)' },
      redirect: 'manual',
    })
    clearTimeout(timeoutId)
    return { response, finalUrl: url, redirectChain }
  } catch {
    clearTimeout(timeoutId)
    return null
  }
}

function parseRobotsTxt(
  content: string,
  _userAgent = '*',
): { allowed: string[]; disallowed: string[]; crawlDelay?: number } {
  const allowed: string[] = []
  const disallowed: string[] = []
  let crawlDelay: number | undefined
  let currentAgent = ''

  const lines = content.split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const [directive, ...valueParts] = trimmed.split(':')
    const value = valueParts.join(':').trim()

    if (directive.toLowerCase() === 'user-agent') {
      currentAgent = value.toLowerCase()
    } else if (currentAgent === '*' || currentAgent === 'countyseobot') {
      if (directive.toLowerCase() === 'allow') {
        allowed.push(value)
      } else if (directive.toLowerCase() === 'disallow') {
        disallowed.push(value)
      } else if (directive.toLowerCase() === 'crawl-delay') {
        crawlDelay = parseInt(value, 10) * 1000
      }
    }
  }

  return { allowed, disallowed, crawlDelay }
}

function isAllowedByRobots(
  url: string,
  robots: { allowed: string[]; disallowed: string[] },
): boolean {
  const path = new URL(url).pathname

  // Check disallowed first (more specific)
  for (const rule of robots.disallowed) {
    if (rule && path.startsWith(rule)) return false
  }

  // Check allowed
  for (const rule of robots.allowed) {
    if (rule && path.startsWith(rule)) return true
  }

  return true
}

function extractPageData(
  $: cheerio.CheerioAPI,
  url: string,
  loadTime: number,
  redirectedFrom?: string,
  redirectChain?: string[],
): PageData {
  $.html()
  const title = $('title').first().text().trim() ?? ''
  const metaDescription = $('meta[name="description"]').attr('content')?.trim() ?? ''
  const h1 = $('h1').first().text().trim() ?? ''
  const canonicalUrl = $('link[rel="canonical"]').attr('href')?.trim() ?? ''
  const metaRobots = $('meta[name="robots"]').attr('content')?.trim() ?? ''

  // Headings
  const headings: { level: number; text: string }[] = []
  for (let i = 1; i <= 6; i++) {
    ;`h${i}`.split('').forEach(() => {}) // placeholder
    $('h' + i).each((_, el) => {
      headings.push({ level: i, text: $(el).text().trim() })
    })
  }

  // Structured data
  const structuredData: unknown[] = []
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const json = JSON.parse($(el).html() ?? '{}')
      structuredData.push(json)
    } catch {
      // Ignore invalid JSON-LD
    }
  })

  // Internal/External links
  const baseOrigin = new URL(url).origin
  const internalLinks: string[] = []
  const externalLinks: string[] = []

  $('a[href]').each((_, el) => {
    const href = $(el).attr('href')
    if (!href) return
    const normalized = normalizeUrl(href, url)
    if (!normalized) return
    if (isSameOrigin(normalized, baseOrigin)) {
      internalLinks.push(normalized)
    } else {
      externalLinks.push(normalized)
    }
  })

  // Images
  const images: { src: string; alt: string }[] = []
  $('img[src]').each((_, el) => {
    const src = $(el).attr('src')
    const alt = $(el).attr('alt') ?? ''
    if (src) {
      const normalized = normalizeUrl(src, url)
      if (normalized) images.push({ src: normalized, alt })
    }
  })

  // Word count
  const text = $('body').text().replace(/\s+/g, ' ').trim()
  const wordCount = text.split(' ').filter((w) => w.length > 0).length

  // Content hash for duplicate detection
  const contentHash = require('node:crypto')
    .createHash('md5')
    .update(text)
    .digest('hex')
    .substring(0, 16)

  return {
    url,
    statusCode: 200,
    contentType: 'text/html',
    html: $.html(),
    loadTime,
    redirectedFrom,
    redirectChain,
    title,
    metaDescription,
    h1,
    headings: [],
    canonicalUrl,
    metaRobots,
    structuredData: [],
    internalLinks: [...new Set(internalLinks)],
    externalLinks: [...new Set(externalLinks)],
    images: [...new Set(images.map((i) => i.src))].map((src) => ({
      src,
      alt: images.find((i) => i.src === src)?.alt ?? '',
    })),
    wordCount,
    contentHash,
  }
}

async function fetchSitemap(
  baseUrl: string,
): Promise<{ urls: string[]; lastModified?: string } | null> {
  try {
    const sitemapUrl = new URL('/sitemap.xml', baseUrl).toString()
    const response = await fetch(sitemapUrl, {
      headers: { 'User-Agent': 'CountySEOBot/1.0' },
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) return null

    const xml = await response.text()
    const urls: string[] = []
    const urlMatches = xml.match(/<loc>(.*?)<\/loc>/g)
    if (urlMatches) {
      for (const match of urlMatches) {
        const url = match.replace(/<\/?loc>/g, '').trim()
        urls.push(url)
      }
    }
    const lastModMatch = xml.match(/<lastmod>(.*?)<\/lastmod>/)
    return { urls, lastModified: lastModMatch?.[1] }
  } catch {
    return null
  }
}

async function fetchRobotsTxt(
  baseUrl: string,
): Promise<{ allowed: string[]; disallowed: string[]; crawlDelay?: number } | null> {
  try {
    const robotsUrl = new URL('/robots.txt', baseUrl).toString()
    const response = await fetch(robotsUrl, {
      headers: { 'User-Agent': 'CountySEOBot/1.0' },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return null
    const content = await response.text()
    return parseRobotsTxt(content)
  } catch {
    return null
  }
}

export async function crawlWebsite(
  startUrl: string,
  options: { maxPages?: number; maxDepth?: number; delayMs?: number } = {},
): Promise<CrawlResult> {
  const maxPages = options.maxPages ?? MAX_PAGES
  const maxDepth = options.maxDepth ?? MAX_DEPTH
  const delayMs = options.delayMs ?? REQUEST_DELAY_MS

  const origin = new URL(startUrl).origin
  const queue: CrawlQueueItem[] = [{ url: startUrl, depth: 0 }]
  const visited = new Set<string>()
  const pages: PageData[] = []
  const contentHashes = new Map<string, string>()
  let redirectChains = 0
  let orphanPages = 0
  let brokenLinks = 0
  let totalLoadTime = 0

  // Fetch robots.txt and sitemap
  const robots = await fetchRobotsTxt(startUrl)
  const sitemap = await fetchSitemap(startUrl)

  if (sitemap && sitemap.urls.length <= maxPages * 2) {
    for (const url of sitemap.urls) {
      if (isSameOrigin(url, origin) && !isBinaryAsset(url)) {
        queue.push({ url, depth: 0 })
      }
    }
  }

  while (queue.length > 0 && pages.length < maxPages) {
    const item = queue.shift()!
    const { url, depth, redirectedFrom, redirectChain = [] } = item

    if (visited.has(url)) continue
    if (depth > maxDepth) continue
    if (isBinaryAsset(url)) continue
    if (!isSameOrigin(url, origin)) continue
    if (robots && !isAllowedByRobots(url, robots)) continue

    visited.add(url)

    // Polite delay
    if (pages.length > 0) {
      // oxlint-disable-next-line no-await-in-loop
      await sleep(delayMs)
    }

    const startTime = Date.now()
    // oxlint-disable-next-line no-await-in-loop
    const fetchResult = await fetchWithTimeout(url, REQUEST_TIMEOUT_MS, redirectChain)
    const loadTime = Date.now() - startTime
    totalLoadTime += loadTime

    if (!fetchResult) {
      brokenLinks++
      continue
    }

    const { response, finalUrl, redirectChain: newRedirectChain } = fetchResult
    const fullRedirectChain = [...redirectChain, url]

    // Handle redirects
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (location) {
        const redirectUrl = normalizeUrl(location, finalUrl)
        if (
          redirectUrl &&
          isSameOrigin(redirectUrl, origin) &&
          !visited.has(redirectUrl) &&
          newRedirectChain.length < MAX_REDIRECTS
        ) {
          queue.unshift({
            url: redirectUrl,
            depth,
            redirectedFrom: url,
            redirectChain: fullRedirectChain,
          })
          redirectChains++
          continue
        }
      }
    }

    if (!response.ok || response.status >= 400) {
      brokenLinks++
      continue
    }

    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('text/html')) continue

    // oxlint-disable-next-line no-await-in-loop
    const html = await response.text()
    const $ = cheerio.load(html)

    const pageData = extractPageData($, finalUrl, loadTime, redirectedFrom, fullRedirectChain)
    pages.push(pageData)

    // Check for duplicate content
    if (contentHashes.has(pageData.contentHash!)) {
      // Mark as duplicate
    } else {
      contentHashes.set(pageData.contentHash!, finalUrl)
    }

    // Extract links for next depth
    if (depth < maxDepth) {
      $('a[href]').each((_, el) => {
        const href = $(el).attr('href')
        if (!href) return
        const normalized = normalizeUrl(href, finalUrl)
        if (!normalized) return
        if (!isSameOrigin(normalized, origin)) return
        if (isBinaryAsset(normalized)) return
        if (visited.has(normalized)) return
        if (robots && !isAllowedByRobots(normalized, robots)) return
        queue.push({ url: normalized, depth: depth + 1 })
      })
    }
  }

  // Calculate stats
  const internalLinkCounts = new Map<string, number>()
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      internalLinkCounts.set(link, (internalLinkCounts.get(link) || 0) + 1)
    }
  }

  const allInternalUrls = new Set(pages.map((p) => p.url))
  const linkedUrls = new Set()
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      linkedUrls.add(link)
    }
  }
  const orphanUrls = [...allInternalUrls].filter((u) => !linkedUrls.has(u))
  orphanPages = orphanUrls.length

  // Find broken internal links
  const brokenInternalLinks: { from: string; to: string; status: number }[] = []
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      if (!allInternalUrls.has(link) && !visited.has(link)) {
        brokenInternalLinks.push({ from: page.url, to: link, status: 404 })
        brokenLinks++
      }
    }
  }

  // Redirect chains
  const redirectChainData: { chain: string[]; hops: number }[] = []
  for (const page of pages) {
    if (page.redirectChain && page.redirectChain.length > 1) {
      redirectChainData.push({ chain: page.redirectChain, hops: page.redirectChain.length - 1 })
    }
  }

  // Link distribution
  const linkDistribution: Record<string, number> = {}
  for (const [url, count] of internalLinkCounts) {
    linkDistribution[url] = count
  }

  return {
    pages,
    stats: {
      totalPages: pages.length,
      totalErrors: brokenLinks,
      redirectChains: redirectChainData.length,
      orphanPages,
      brokenLinks: brokenInternalLinks.length,
      avgLoadTime: pages.length > 0 ? totalLoadTime / pages.length : 0,
    },
    sitemap,
    robotsTxt: robots ?? undefined,
  }
}

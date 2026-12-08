import * as cheerio from 'cheerio';
import { PageData, TechnicalAudit, AuditSource } from './types';

function createSource(type: AuditSource['type'], url?: string, field?: string): AuditSource {
  return { type, url, field, timestamp: new Date().toISOString() };
}

function calculateTechnicalScore(audit: Omit<TechnicalAudit, 'score'>): number {
  let score = 100;
  score -= audit.indexability.noindexPages.length * 5;
  score -= audit.indexability.canonicalIssues.length * 3;
  score -= audit.indexability.robotsTxtIssues.length * 2;
  score -= audit.indexability.sitemapIssues.length * 3;
  
  if (audit.coreWebVitals.lcp?.rating === 'poor') score -= 10;
  else if (audit.coreWebVitals.lcp?.rating === 'needs-improvement') score -= 5;
  if (audit.coreWebVitals.inp?.rating === 'poor') score -= 10;
  else if (audit.coreWebVitals.inp?.rating === 'needs-improvement') score -= 5;
  if (audit.coreWebVitals.cls?.rating === 'poor') score -= 10;
  else if (audit.coreWebVitals.cls?.rating === 'needs-improvement') score -= 5;
  
  score -= audit.structuredData.invalid * 2;
  score -= audit.structuredData.missingRequiredFields.length * 2;
  score -= audit.structuredData.errors.length * 1;
  
  score -= audit.sitemap.errors.length * 3;
  score -= audit.robotsTxt.issues.length * 2;
  
  score -= audit.internalLinking.orphanPages.length * 3;
  score -= audit.internalLinking.lowLinkCountPages.length * 1;
  score -= audit.internalLinking.brokenLinks.length * 5;
  score -= audit.internalLinking.redirectChains.filter(c => c.hops > 2).length * 3;
  
  score -= audit.redirects.chains.filter(c => c.hops > 2).length * 3;
  score -= audit.redirects.loops.length * 10;
  
  return Math.max(0, Math.min(100, score));
}

export async function analyzeTechnical(pages: PageData[]): Promise<TechnicalAudit> {
  const source = createSource('crawl');
  
  // Indexability
  const noindexPages = pages.filter(p => p.metaRobots?.includes('noindex')).map(p => p.url);
  const canonicalIssues = pages
    .filter(p => p.canonicalUrl && p.canonicalUrl !== p.url)
    .map(p => `${p.url} -> ${p.canonicalUrl}`);
  
  // Robots.txt issues (would need robots.txt data passed in)
  const robotsTxtIssues: string[] = [];
  
  // Sitemap issues (would need sitemap data passed in)
  const sitemapIssues: string[] = [];
  
  // Core Web Vitals - placeholder (requires puppeteer)
  const coreWebVitals = {
    lcp: null as { value: number; rating: 'good' | 'needs-improvement' | 'poor'; url: string } | null,
    inp: null as { value: number; rating: 'good' | 'needs-improvement' | 'poor'; url: string } | null,
    cls: null as { value: number; rating: 'good' | 'needs-improvement' | 'poor'; url: string } | null,
    measuredUrls: [] as string[],
  };
  
  // Structured Data
  const validStructuredData = pages.reduce((acc, p) => acc + (p.structuredData?.length ?? 0), 0);
  const invalidStructuredData = 0; // Would need validation
  const structuredDataTypes = [...new Set(pages.flatMap(p => 
    p.structuredData?.map((sd: any) => sd['@type']) ?? []
  ))];
  const missingRequiredFields: string[] = [];
  const structuredDataErrors: string[] = [];
  
  // Sitemap
  const sitemap = {
    exists: false,
    urlCount: 0,
    lastModified: undefined as string | undefined,
    errors: [] as string[],
  };
  
  // Robots.txt
  const robotsTxt = {
    exists: false,
    crawlDelay: undefined as number | undefined,
    disallowedPaths: [] as string[],
    issues: [] as string[],
  };
  
  // Internal Linking
  const allUrls = new Set(pages.map(p => p.url));
  const internalLinkCounts = new Map<string, number>();
  const brokenLinks: { from: string; to: string; status: number }[] = [];
  const redirectChains: { chain: string[]; hops: number }[] = [];
  
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      internalLinkCounts.set(link, (internalLinkCounts.get(link) || 0) + 1);
    }
    if (page.redirectChain && page.redirectChain.length > 1) {
      redirectChains.push({ chain: page.redirectChain, hops: page.redirectChain.length - 1 });
    }
  }
  
  const orphanPages = [...allUrls].filter(u => !internalLinkCounts.has(u));
  const lowLinkCountPages = [...internalLinkCounts.entries()]
    .filter(([, count]) => count < 2)
    .map(([url]) => url);
  
  // Find broken internal links
  const brokenInternalLinks: { from: string; to: string; status: number }[] = [];
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      if (!allUrls.has(link)) {
        brokenLinks.push({ from: page.url, to: link, status: 404 });
      }
    }
  }
  
  const linkDistribution: Record<string, number> = {};
  for (const [url, count] of internalLinkCounts) {
    linkDistribution[url] = count;
  }
  
  // Redirects
  const redirectChainData = pages
    .filter(p => p.redirectChain && p.redirectChain.length > 1)
    .map(p => ({ chain: p.redirectChain!, hops: p.redirectChain!.length - 1 }));
  
  const redirectLoops = redirectChains.filter(c => 
    new Set(c.chain).size !== c.chain.length
  ).map(c => c.chain.join(' -> '));
  
  const temporaryRedirects = 0; // Would need to check 302 vs 301
  const permanentRedirects = redirectChains.length;
  
  const technicalAudit: TechnicalAudit = {
    indexability: {
      noindexPages,
      canonicalIssues,
      robotsTxtIssues,
      sitemapIssues,
      score: 0,
    },
    coreWebVitals,
    structuredData: {
      valid: validStructuredData,
      invalid: invalidStructuredData,
      types: structuredDataTypes,
      missingRequiredFields,
      errors: structuredDataErrors,
    },
    sitemap,
    robotsTxt,
    internalLinking: {
      totalLinks: pages.reduce((acc, p) => acc + (p.internalLinks?.length ?? 0), 0),
      orphanPages,
      lowLinkCountPages,
      brokenLinks,
      redirectChains,
      linkDistribution: {},
    },
    redirects: {
      total: redirectChains.length,
      chains: redirectChainData,
      loops: redirectLoops,
      tempVsPerm: { temporary: 0, permanent: redirectChains.length },
    },
    score: 0,
  };
  
  technicalAudit.score = calculateTechnicalScore(technicalAudit);
  return technicalAudit;
}

export function rateCWV(value: number, type: 'lcp' | 'inp' | 'cls'): 'good' | 'needs-improvement' | 'poor' {
  if (type === 'lcp') {
    if (value <= 2500) return 'good';
    if (value <= 4000) return 'needs-improvement';
    return 'poor';
  }
  if (type === 'inp') {
    if (value <= 200) return 'good';
    if (value <= 500) return 'needs-improvement';
    return 'poor';
  }
  if (type === 'cls') {
    if (value <= 0.1) return 'good';
    if (value <= 0.25) return 'needs-improvement';
    return 'poor';
  }
  return 'poor';
}

// Shared types for the audit engine

export interface AuditSource {
  type: 'crawl' | 'api' | 'gbp' | 'cache';
  url?: string;
  endpoint?: string;
  field?: string;
  timestamp: string;
  evidence?: unknown;
}

export interface AuditFinding {
  id: string;
  type: string;
  category: 'technical' | 'onpage' | 'local' | 'competitive';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  pageUrl?: string;
  source: AuditSource;
  recommendation?: string;
  impact?: string;
  effort?: 'low' | 'medium' | 'high';
}

export interface PageData {
  url: string;
  statusCode: number;
  contentType: string;
  html: string;
  loadTime: number;
  redirectedFrom?: string;
  redirectChain?: string[];
  title?: string;
  metaDescription?: string;
  h1?: string;
  headings?: { level: number; text: string }[];
  canonicalUrl?: string;
  metaRobots?: string;
  structuredData?: unknown[];
  internalLinks?: string[];
  externalLinks?: string[];
  images?: { src: string; alt: string }[];
  wordCount?: number;
  contentHash?: string;
}

export interface CrawlResult {
  pages: PageData[];
  stats: {
    totalPages: number;
    totalErrors: number;
    redirectChains: number;
    orphanPages: number;
    brokenLinks: number;
    avgLoadTime: number;
  };
  sitemap?: {
    urls: string[];
    lastModified?: string;
  } | null;
  robotsTxt?: {
    allowed: string[];
    disallowed: string[];
    crawlDelay?: number;
  } | null;
}

export interface TechnicalAudit {
  indexability: {
    noindexPages: string[];
    canonicalIssues: string[];
    robotsTxtIssues: string[];
    sitemapIssues: string[];
    score: number;
  };
  coreWebVitals: {
    lcp: { value: number; rating: 'good' | 'needs-improvement' | 'poor'; url: string } | null;
    inp: { value: number; rating: 'good' | 'needs-improvement' | 'poor'; url: string } | null;
    cls: { value: number; rating: 'good' | 'needs-improvement' | 'poor'; url: string } | null;
    measuredUrls: string[];
  };
  structuredData: {
    valid: number;
    invalid: number;
    types: string[];
    missingRequiredFields: string[];
    errors: string[];
  };
  sitemap: {
    exists: boolean;
    urlCount: number;
    lastModified?: string;
    errors: string[];
  };
  robotsTxt: {
    exists: boolean;
    crawlDelay?: number;
    disallowedPaths: string[];
    issues: string[];
  };
  internalLinking: {
    totalLinks: number;
    orphanPages: string[];
    lowLinkCountPages: string[];
    brokenLinks: { from: string; to: string; status: number }[];
    redirectChains: { chain: string[]; hops: number }[];
    linkDistribution: Record<string, number>;
  };
  redirects: {
    total: number;
    chains: { chain: string[]; hops: number }[];
    loops: string[];
    tempVsPerm: { temporary: number; permanent: number };
  };
  score: number;
}

export interface OnPageAudit {
  titles: {
    missing: string[];
    tooShort: string[];
    tooLong: string[];
    duplicate: string[];
    keywordMissing: string[];
    score: number;
  };
  metaDescriptions: {
    missing: string[];
    tooShort: string[];
    tooLong: string[];
    duplicate: string[];
    score: number;
  };
  headings: {
    missingH1: string[];
    multipleH1: string[];
    hierarchyIssues: string[];
    score: number;
  };
  content: {
    thinContent: string[];
    lowWordCount: string[];
    keywordUsage: Record<string, number>;
    readabilityScore?: number;
    score: number;
  };
  images: {
    missingAlt: string[];
    emptyAlt: string[];
    score: number;
  };
  internalLinks: {
    lowInternalLinks: string[];
    anchorTextIssues: string[];
    score: number;
  };
  score: number;
}

export interface LocalAudit {
  gbpCompleteness: {
    categories: boolean;
    photos: boolean;
    hours: boolean;
    posts: boolean;
    qa: boolean;
    attributes: boolean;
    score: number;
  };
  citations: {
    consistent: number;
    inconsistent: number;
    missing: number;
    directories: { name: string; status: 'consistent' | 'inconsistent' | 'missing'; details?: string }[];
    score: number;
  };
  reviews: {
    totalCount: number;
    averageRating: number;
    velocityPerMonth: number;
    sentimentScore: number;
    recentKeywords: string[];
    score: number;
  };
  localKeywords: {
    trackedKeywords: string[];
    rankings: { keyword: string; position: number; competitorPositions: Record<string, number> }[];
    score: number;
  };
  score: number;
}

export interface CompetitiveAudit {
  competitorGaps: {
    keyword: string;
    searchVolume: number;
    difficulty: number;
    ourPosition: number | null;
    competitors: { name: string; position: number; url: string }[];
    opportunity: 'high' | 'medium' | 'low';
  }[];
  topCompetitors: { name: string; domain: string; visibilityScore: number; keywordOverlap: number }[];
  contentGaps: { topic: string; competitorUrls: string[]; searchVolume: number }[];
  backlinkGaps: { competitor: string; referringDomains: number; topLinks: string[] }[];
  score: number;
}

export interface FullAuditResult {
  leadId: string;
  businessName: string;
  website: string;
  county: string;
  generatedAt: string;
  crawlResult: CrawlResult;
  technical: TechnicalAudit;
  onpage: OnPageAudit;
  local: LocalAudit;
  competitive: CompetitiveAudit;
  overallScore: number;
  executionTimeMs: number;
  pagesAnalyzed: number;
  limitations: string[];
}

export interface AuditJobData {
  leadId: string;
  businessName: string;
  website: string | null;
  county: string;
  priority: number;
  enrichmentData?: {
    gbp?: any;
    websiteMeta?: any;
    techStack?: any;
  };
}

export type ServiceId = 'seo-audit' | 'seo-optimization' | 'web-design' | 'local-listings'

export type BillingType = 'one-time' | 'monthly'

export interface ServiceDeliverable {
  name: string
  description: string
  acceptanceCriteria: string[]
}

export interface ServiceScopeItem {
  category: string
  items: string[]
}

export interface Service {
  id: ServiceId
  name: string
  description: string
  price: number
  billingType: BillingType
  scope: ServiceScopeItem[]
  deliverables: ServiceDeliverable[]
  timeline: string
  features: string[]
}

export const SERVICE_CATALOG: Record<ServiceId, Service> = {
  'seo-audit': {
    id: 'seo-audit',
    name: 'SEO Audit',
    description:
      'Comprehensive technical, on-page, local, and competitive SEO analysis with prioritized action plan',
    price: 497,
    billingType: 'one-time',
    scope: [
      {
        category: 'Technical SEO',
        items: [
          'Indexability analysis (crawl errors, noindex, robots.txt, sitemap.xml)',
          'Core Web Vitals assessment (LCP, FID, CLS) with field data',
          'Structured data validation (Schema.org, JSON-LD)',
          'Internal linking structure analysis',
          'Redirect chain detection and optimization',
          'Page speed diagnostics (up to 500 pages)',
        ],
      },
      {
        category: 'On-Page SEO',
        items: [
          'Title tag and meta description optimization audit',
          'Heading structure (H1-H6) analysis',
          'Content quality and keyword usage evaluation',
          'Image optimization (alt tags, file sizes, formats)',
          'Internal linking opportunities',
        ],
      },
      {
        category: 'Local Signals',
        items: [
          'Google Business Profile completeness score (categories, photos, hours, posts, Q&A)',
          'Citation consistency across top 50 directories',
          'Review velocity and sentiment analysis',
          'NAP (Name, Address, Phone) consistency check',
        ],
      },
      {
        category: 'Competitive Gap Analysis',
        items: [
          'Top 5 competitor keyword rankings for county-relevant terms',
          'Content gap identification vs. top 3 competitors',
          'Backlink profile comparison (referring domains, authority)',
          'Local pack positioning analysis',
        ],
      },
    ],
    deliverables: [
      {
        name: '12-Page PDF Audit Report',
        description:
          'Structured report with Executive Summary, Technical Analysis, On-Page Analysis, Local Signals, Competitive Gap, and Prioritized Action Plan',
        acceptanceCriteria: [
          'Report contains exactly 6 sections in specified order',
          'All quantitative findings include source references with timestamps',
          'Prioritized Action Plan includes effort/impact scoring',
          'Delivered via email within 4 hours of lead capture',
        ],
      },
      {
        name: 'Live Report Portal Access',
        description: 'Secure link to view full report with interactive elements',
        acceptanceCriteria: [
          'Accessible via unique URL without authentication',
          'Expires after 30 days',
        ],
      },
      {
        name: '15-Minute Discovery Call Booking Link',
        description: 'Cal.com scheduler embedded for walkthrough call',
        acceptanceCriteria: [
          'Link included in delivery email and report',
          'Shows availability for next 14 days',
        ],
      },
    ],
    timeline: 'Report delivered within 4 hours; discovery call scheduled within 3 business days',
    features: [
      'Up to 500 pages crawled',
      'Top 20 county-relevant keywords analyzed',
      'Top 5 competitors compared',
      'Citation audit across 50 directories',
      'Core Web Vitals with real-user metrics',
      'Structured data validation',
    ],
  },

  'seo-optimization': {
    id: 'seo-optimization',
    name: 'SEO Optimization (Monthly)',
    description:
      'Ongoing technical fixes, content optimization, and authority building to improve rankings month over month',
    price: 1500,
    billingType: 'monthly',
    scope: [
      {
        category: 'Technical Maintenance',
        items: [
          'Monthly crawl and indexability audit',
          'Core Web Vitals monitoring and regression alerts',
          'Structured data updates for new content',
          'Redirect chain monitoring and cleanup',
          'Sitemap and robots.txt maintenance',
        ],
      },
      {
        category: 'Content Optimization',
        items: [
          'Quarterly content audit and refresh plan',
          'Target keyword tracking (up to 50 keywords)',
          'New landing page creation (2 pages/month)',
          'Existing page optimization (4 pages/month)',
          'Schema markup implementation for new content',
        ],
      },
      {
        category: 'Authority Building',
        items: [
          'Local citation building (10 new/month)',
          'Review generation campaign management',
          'Google Business Profile weekly posts and updates',
          'Competitor backlink gap analysis (quarterly)',
        ],
      },
      {
        category: 'Reporting & Strategy',
        items: [
          'Monthly ranking snapshot with position trends',
          'Traffic and conversion analytics review',
          'Quarterly strategy adjustment call (45 min)',
          'Shareable result card generation',
        ],
      },
    ],
    deliverables: [
      {
        name: 'Monthly Ranking Snapshot',
        description:
          'Position trends for tracked keyword set vs. top 3 competitors with shareable result card',
        acceptanceCriteria: [
          'Generated within 1 hour of monthly cycle completion',
          'Includes branded PNG card + public URL with UTM parameters',
          'Emailed to client automatically',
        ],
      },
      {
        name: 'Monthly Performance Report',
        description: 'Traffic, rankings, conversions, and completed work summary',
        acceptanceCriteria: [
          'Delivered by 5th business day of following month',
          'Includes completed tasks vs. plan',
        ],
      },
      {
        name: 'Quarterly Strategy Call',
        description: '45-minute review call with prioritized next quarter roadmap',
        acceptanceCriteria: [
          'Scheduled via Cal.com delivery call link',
          'Deliverable: updated 90-day action plan',
        ],
      },
    ],
    timeline: 'Ongoing monthly; first deliverables within 2 weeks of onboarding',
    features: [
      'Up to 50 tracked keywords',
      '2 new landing pages/month',
      '4 page optimizations/month',
      '10 new citations/month',
      'GBP weekly management',
      'Monthly shareable result cards',
      'Quarterly strategy calls',
      'Priority support',
    ],
  },

  'web-design': {
    id: 'web-design',
    name: 'Website Design & Development',
    description:
      'Custom WordPress website built for local SEO performance, conversion optimization, and brand authority',
    price: 3500,
    billingType: 'one-time',
    scope: [
      {
        category: 'Discovery & Strategy',
        items: [
          'Business goals and target audience workshop',
          'Competitor website analysis (top 3)',
          'Sitemap and user flow architecture',
          'Content strategy and keyword mapping',
        ],
      },
      {
        category: 'Design',
        items: [
          'Custom homepage design (desktop + mobile)',
          'Core page templates (Services, About, Contact, Blog)',
          'Conversion-optimized contact forms and CTAs',
          'Brand style guide (colors, typography, components)',
          'Accessibility compliance (WCAG 2.1 AA)',
        ],
      },
      {
        category: 'Development',
        items: [
          'WordPress + Gutenberg/block theme setup',
          'Custom block patterns for service areas',
          'LocalBusiness Schema markup on all pages',
          'Core Web Vitals optimization (target: 90+ scores)',
          'Contact forms with spam protection',
          'Google Analytics 4 + Search Console setup',
        ],
      },
      {
        category: 'Launch & Handoff',
        items: [
          'Pre-launch QA checklist (50+ items)',
          '30-day post-launch monitoring',
          'CMS training session (60 min recorded)',
          'Documentation and credentials handoff',
        ],
      },
    ],
    deliverables: [
      {
        name: 'Live WordPress Website',
        description: 'Fully functional website on client hosting or recommended host',
        acceptanceCriteria: [
          'All pages render correctly on desktop and mobile',
          'Core Web Vitals: LCP <2.5s, FID <100ms, CLS <0.1',
          'LocalBusiness Schema validated on all pages',
          'Contact forms submit successfully',
          'Analytics tracking verified',
        ],
      },
      {
        name: 'Design System & Style Guide',
        description: 'Figma file with components, colors, typography for future use',
        acceptanceCriteria: ['Includes all reusable components', 'Handoff-ready for client team'],
      },
      {
        name: 'CMS Training Recording',
        description: '60-minute recorded walkthrough of content editing',
        acceptanceCriteria: [
          'Covers page editing, blog posts, images, forms',
          'Delivered within 1 week of launch',
        ],
      },
    ],
    timeline: '6-8 weeks from deposit to launch',
    features: [
      'Custom design (no templates)',
      'WordPress block theme (fast, modern)',
      'LocalBusiness Schema on every page',
      'Core Web Vitals optimized',
      'GA4 + Search Console configured',
      '60-min CMS training included',
      '30-day post-launch support',
    ],
  },

  'local-listings': {
    id: 'local-listings',
    name: 'Local Listings Management (Monthly)',
    description:
      'Ongoing citation cleanup, Google Business Profile optimization, and review management for maximum local visibility',
    price: 297,
    billingType: 'monthly',
    scope: [
      {
        category: 'Citation Management',
        items: [
          'Initial citation audit across 50+ directories',
          'NAP cleanup and standardization',
          'Duplicate listing suppression',
          'Monthly citation health monitoring',
        ],
      },
      {
        category: 'Google Business Profile Optimization',
        items: [
          'Profile completeness audit and fixes',
          'Weekly GBP posts (offers, updates, events)',
          'Photo upload and optimization (10+/month)',
          'Q&A monitoring and responses',
          'Category and attribute optimization',
        ],
      },
      {
        category: 'Review Management',
        items: [
          'Review monitoring across Google, Facebook, Yelp',
          'Review response templates and timely replies',
          'Review generation campaign (email/SMS)',
          'Negative review escalation protocol',
        ],
      },
      {
        category: 'Reporting',
        items: [
          'Monthly citation health report',
          'GBP insights summary (views, actions, direction requests)',
          'Review velocity and sentiment trends',
        ],
      },
    ],
    deliverables: [
      {
        name: 'Monthly Citation Health Report',
        description: 'NAP consistency score, new/updated listings, issues found',
        acceptanceCriteria: [
          'Delivered by 5th business day of following month',
          'Includes before/after consistency scores',
        ],
      },
      {
        name: 'GBP Activity Log',
        description: 'Posts published, photos uploaded, Q&A answered, review responses',
        acceptanceCriteria: ['Weekly activity summary', 'Monthly aggregate report'],
      },
      {
        name: 'Review Management Summary',
        description: 'New reviews, responses sent, sentiment trends, generation campaign results',
        acceptanceCriteria: [
          'Monthly delivery',
          'Includes response rate and average response time',
        ],
      },
    ],
    timeline: 'Initial audit within 1 week; ongoing monthly management',
    features: [
      '50+ directory coverage',
      'Weekly GBP posts',
      'Review monitoring & response',
      'Review generation campaigns',
      'Monthly health reports',
      'Duplicate suppression',
    ],
  },
}

export function getServiceById(id: ServiceId): Service | undefined {
  return SERVICE_CATALOG[id]
}

export function getAllServices(): Service[] {
  return Object.values(SERVICE_CATALOG)
}

export function calculateServiceTotal(serviceIds: ServiceId[]): number {
  return serviceIds.reduce((sum, id) => sum + SERVICE_CATALOG[id].price, 0)
}

export function calculateDeposit(serviceIds: ServiceId[]): number {
  return calculateServiceTotal(serviceIds) * 0.5
}

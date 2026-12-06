const repository = 'https://github.com/KingKaonix/refactored-octo-robot'

export const siteConfig = {
  name: 'Kaos Digital',
  title: 'Kaos Digital | AI & IT Systems for Local Business',
  description:
    'AI & IT systems for local business. Websites, booking, AI chat, and review management — all automated, all in one place.',
  // The share image's line under the headline.
  tagline: 'AI & IT Systems for Local Business',
  keywords: [
    'Kaos Digital',
    'local business websites',
    'booking system',
    'AI chatbot',
    'review management',
    'business automation',
    'local SEO',
  ],
  // Bump when the page copy changes; the sitemap reports it as lastmod.
  lastUpdated: '2026-12-06',
  author: { name: 'Kaos Digital', url: 'https://kaosnet.org' },
  xHandle: '',
  links: {
    repository,
    template: `${repository}/generate`,
    issues: `${repository}/issues`,
    github: 'https://github.com/KingKaonix',
    x: '',
    email: 'mailto:hello@kaosnet.org',
    home: 'https://kaosnet.org',
    appStarter: 'https://kaosnet.org',
    blocks: 'https://kaosnet.org/#services',
    templates: 'https://kaosnet.org',
    pro: 'https://kaosnet.org/#contact',
    docs: 'https://kaosnet.org',
    changelog: 'https://kaosnet.org',
    presets: 'https://ui.shadcn.com/create',
    quickStart: `${repository}#quick-start`,
    ci: `${repository}/actions/workflows/ci.yml`,
  },
} as const

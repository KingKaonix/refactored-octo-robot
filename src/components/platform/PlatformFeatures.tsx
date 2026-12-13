import {
  LuminarySection,
  LuminarySectionTag,
  LuminarySectionTitle,
  LuminarySectionBody,
  LuminaryCard,
  LuminarySectionCenter,
} from '@/components/luminary'

const FEATURES = [
  {
    icon: '🤖',
    title: 'AI Receptionist',
    description:
      '24/7 conversational lead intake, automated FAQ handling, SMS routing, and real-time lead qualification dashboard.',
    href: '/platform/ai-receptionist',
  },
  {
    icon: '📅',
    title: 'Booking Portal',
    description:
      'Full calendar scheduling, client CRM, automated reminders, deposit collection, and two-way calendar sync.',
    href: '/platform/booking',
  },
  {
    icon: '📈',
    title: 'Analytics Dashboard',
    description:
      'Real-time KPI tracking, conversion attribution, traffic sources, click-to-call/text metrics, and PDF reports.',
    href: '/platform/analytics',
  },
  {
    icon: '⭐',
    title: 'Review Automation',
    description:
      'Automated SMS/Email review requests, smart sentiment routing, Google/Yelp/Facebook monitoring, AI responses.',
    href: '/platform/reviews',
  },
  {
    icon: '⚙️',
    title: 'CMS & SEO',
    description:
      'Visual content editor, Schema.org JSON-LD generator, meta tag management, multi-tenant theming.',
    href: '/platform/cms',
  },
  {
    icon: '💳',
    title: 'Billing & Subscriptions',
    description:
      'Stripe-powered tier management (Starter $99, Growth $249, Enterprise $499), automated billing, plan upgrades.',
    href: '/platform/cms?tab=billing',
  },
] as const

export function PlatformFeatures() {
  return (
    <LuminarySection id="features" aria-labelledby="features-heading">
      <LuminarySectionCenter>
        <LuminarySectionTag>Features</LuminarySectionTag>
        <LuminarySectionTitle id="features-heading">
          Everything You Need to <strong>Run &amp; Grow</strong>
        </LuminarySectionTitle>
        <LuminarySectionBody center>
          Six integrated SaaS products, one unified interface, zero context switching.
        </LuminarySectionBody>
      </LuminarySectionCenter>

      <div className="luminary-mt-12 luminary-features-grid">
        {FEATURES.map((feature) => (
          <LuminaryCard key={feature.title} className="luminary-feature-card">
            <div className="luminary-mb-4 luminary-feature-icon luminary-text-32">
              {feature.icon}
            </div>
            <h3 className="luminary-mb-3 luminary-feature-title">{feature.title}</h3>
            <p className="luminary-mb-5 luminary-feature-desc">{feature.description}</p>
            <a href={feature.href} className="luminary-feature-link">
              Explore →
            </a>
          </LuminaryCard>
        ))}
      </div>
    </LuminarySection>
  )
}

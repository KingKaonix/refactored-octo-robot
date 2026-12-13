import {
  LuminarySection,
  LuminarySectionTag,
  LuminarySectionTitle,
  LuminarySectionBody,
  LuminarySectionCenter,
  LuminaryCard,
  LuminaryBtnPrimary,
  LuminaryBtnSecondary,
} from '@/components/luminary'

const PLANS = [
  {
    name: 'Starter',
    price: '$99',
    period: '/mo',
    description: 'Perfect for single-location businesses getting started.',
    features: [
      'AI Receptionist (500 min/mo)',
      'Booking Portal (1 calendar)',
      'Basic Analytics',
      'Review Automation (50/mo)',
      'CMS & SEO Tools',
      'Email Support',
    ],
    cta: 'Start Free Trial',
    featured: false,
  },
  {
    name: 'Growth',
    price: '$249',
    period: '/mo',
    description: 'For growing businesses with multiple locations.',
    features: [
      'AI Receptionist (2,000 min/mo)',
      'Booking Portal (5 calendars)',
      'Advanced Analytics + PDF Reports',
      'Review Automation (200/mo)',
      'CMS & SEO + Multi-location',
      'Priority Support',
      'API Access',
    ],
    cta: 'Start Free Trial',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: '$499',
    period: '/mo',
    description: 'For agencies and large multi-location operations.',
    features: [
      'AI Receptionist (Unlimited)',
      'Booking Portal (Unlimited)',
      'Full Analytics Suite + Custom Reports',
      'Review Automation (Unlimited)',
      'White-label CMS & SEO',
      '24/7 Phone Support',
      'Dedicated Success Manager',
      'Custom Integrations',
      'SLA Guarantee',
    ],
    cta: 'Contact Sales',
    featured: false,
  },
] as const

export function PlatformPricing() {
  return (
    <LuminarySection id="pricing" aria-labelledby="pricing-heading">
      <LuminarySectionCenter>
        <LuminarySectionTag>Pricing</LuminarySectionTag>
        <LuminarySectionTitle id="pricing-heading">
          Simple, Transparent <strong>Pricing</strong>
        </LuminarySectionTitle>
        <LuminarySectionBody center>
          All plans include 14-day free trial. No setup fees. Cancel anytime.
        </LuminarySectionBody>
      </LuminarySectionCenter>

      <div className="luminary-mt-12 luminary-pricing-grid">
        {PLANS.map((plan) => (
          <LuminaryCard
            key={plan.name}
            className={`luminary-pricing-card ${plan.featured ? 'featured' : ''}`}
          >
            {plan.featured && <span className="luminary-pricing-badge">Most Popular</span>}
            <div className="luminary-pricing-header">
              <h3 className="luminary-pricing-name">{plan.name}</h3>
              <div className="luminary-pricing-price">
                <span className="luminary-price-currency">$</span>
                <span className="luminary-price-amount">{plan.price.replace('$', '')}</span>
                <span className="luminary-price-period">{plan.period}</span>
              </div>
              <p className="luminary-pricing-desc">{plan.description}</p>
            </div>
            <ul className="luminary-pricing-features">
              {plan.features.map((feature, index) => (
                <li key={`${plan.name}-${index}`}>{feature}</li>
              ))}
            </ul>
            {plan.featured ? (
              <LuminaryBtnPrimary
                className="luminary-pricing-cta"
                href={`/platform/ai-receptionist?plan=${plan.name.toLowerCase()}`}
              >
                {plan.cta}
              </LuminaryBtnPrimary>
            ) : (
              <LuminaryBtnSecondary
                className="luminary-pricing-cta"
                href={`/platform/ai-receptionist?plan=${plan.name.toLowerCase()}`}
              >
                {plan.cta}
              </LuminaryBtnSecondary>
            )}
          </LuminaryCard>
        ))}
      </div>
    </LuminarySection>
  )
}

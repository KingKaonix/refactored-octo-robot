export type PricingTier = {
  name: string
  description: string
  monthlyPrice: number
  annualPrice: number
  features: string[]
  cta: { label: string; href: string; variant: 'primary' | 'secondary' }
  popular?: boolean
}

export const pricing = {
  eyebrow: 'Simple Pricing',
  title: 'Choose the plan that <strong>fits your scale</strong>',
  description: "Start free. Upgrade when you're ready. No surprises, no hidden fees.",
  monthlyLabel: 'Monthly',
  annualLabel: 'Annual',
  saveBadge: 'Save 30%',
  tiers: [
    {
      name: 'Starter',
      description: 'For small teams getting started with workflow automation.',
      monthlyPrice: 36,
      annualPrice: 25,
      features: [
        'Up to 10 team members',
        '50 automated workflows',
        'Basic analytics dashboard',
        'Email support',
        '5 integrations',
      ],
      cta: { label: 'Start Free Trial', href: '#contact', variant: 'secondary' },
    },
    {
      name: 'Professional',
      description: 'For growing teams that need predictive intelligence and advanced automation.',
      monthlyPrice: 80,
      annualPrice: 56,
      features: [
        'Unlimited team members',
        'Unlimited workflows',
        'Predictive insights engine',
        'Priority support + Slack',
        'Unlimited integrations',
        'Custom dashboards',
      ],
      cta: { label: 'Start Free Trial', href: '#contact', variant: 'primary' },
      popular: true,
    },
    {
      name: 'Enterprise',
      description: 'For organizations requiring dedicated infrastructure and compliance controls.',
      monthlyPrice: 160,
      annualPrice: 112,
      features: [
        'Everything in Professional',
        'Dedicated instance',
        'SSO + SAML',
        'Audit logs + compliance',
        'Dedicated success manager',
        'Custom SLA',
        'On-premise deployment option',
      ],
      cta: { label: 'Contact Sales', href: '#contact', variant: 'secondary' },
    },
  ] satisfies PricingTier[],
}

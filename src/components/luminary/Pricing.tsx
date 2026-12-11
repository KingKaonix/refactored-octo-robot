'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

const pricingPlans = [
  {
    name: 'Single Product',
    description: 'Pick one: Website, Booking, AI Chat, or Review Management',
    monthlyPrice: 497,
    annualPrice: 397,
    features: [
      '1 product fully configured',
      'Full setup & integration',
      'Team training included',
      'Ongoing support',
      'Monthly check-ins',
    ],
    cta: { label: 'Start Free Audit', href: '#contact', variant: 'secondary' as const },
  },
  {
    name: 'Business System',
    description: 'All 4 products integrated — Website + Booking + AI + Reviews',
    monthlyPrice: 1497,
    annualPrice: 1197,
    features: [
      'All 4 products integrated',
      'Full setup & integration',
      'Team training included',
      'Ongoing support',
      'Monthly optimization review',
      'Priority support',
      'Cross-product automation',
    ],
    cta: { label: 'Start Free Audit', href: '#contact', variant: 'primary' as const },
    featured: true,
    badge: 'Most Popular',
  },
  {
    name: 'Enterprise',
    description: 'For multi-location, franchises, and custom requirements',
    monthlyPrice: null,
    annualPrice: null,
    features: [
      'Everything in Business System',
      'Multi-location management',
      'Custom integrations & development',
      'Dedicated success manager',
      'SLA & compliance support',
      'White-label options',
      'On-premise deployment option',
    ],
    cta: { label: 'Contact Sales', href: '#contact', variant: 'secondary' as const },
  },
]

export function LuminaryPricing() {
  const [annual, setAnnual] = useState(false)

  useEffect(() => {
    const toggle = document.getElementById('pricingToggle')
    const mLabel = document.getElementById('monthlyLabel')
    const aLabel = document.getElementById('annualLabel')
    const saveBadge = document.getElementById('saveBadge')
    const monthlyOpts = document.querySelectorAll('.luminary-price-option.monthly')
    const annualOpts = document.querySelectorAll('.luminary-price-option.annual')

    const updateToggle = () => {
      const isAnnual = toggle?.classList.contains('annual') ?? false
      mLabel?.classList.toggle('active', !isAnnual)
      aLabel?.classList.toggle('active', isAnnual)
      saveBadge?.classList.toggle('show', isAnnual)
      monthlyOpts.forEach((el) => el.classList.toggle('active', !isAnnual))
      annualOpts.forEach((el) => el.classList.toggle('active', isAnnual))
    }

    const handleClick = () => {
      toggle?.classList.toggle('annual')
      toggle?.setAttribute('aria-checked', String(!annual))
      setAnnual(!annual)
      updateToggle()
    }

    toggle?.addEventListener('click', handleClick)
    toggle?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    })

    updateToggle()
    return () => {
      toggle?.removeEventListener('click', handleClick)
    }
  }, [annual])

  return (
    <section
      className="luminary-section luminary-section-center"
      id="pricing"
      aria-labelledby="pricing-title"
    >
      <div className="luminary-container">
        <p className="luminary-section-tag luminary-reveal">Pricing</p>
        <h2
          id="pricing-title"
          className="luminary-section-title luminary-reveal luminary-reveal-d1"
        >
          Simple, Transparent <strong>Pricing</strong>
        </h2>
        <p className="luminary-section-body luminary-reveal luminary-reveal-d2">
          Choose the products you need. Add more as you grow. All plans include setup, training, and
          ongoing support.
        </p>

        <div className="luminary-pricing-toggle luminary-reveal luminary-reveal-d3">
          <span className="luminary-pricing-toggle-label active" id="monthlyLabel">
            Monthly
          </span>
          <div
            className={`luminary-toggle-switch ${annual ? 'annual' : ''}`}
            id="pricingToggle"
            role="switch"
            aria-checked={annual}
            aria-labelledby="monthlyLabel annualLabel"
            tabIndex={0}
          />
          <span className="luminary-pricing-toggle-label" id="annualLabel">
            Annual
          </span>
          <span className="luminary-save-badge" id="saveBadge">
            Save 20%
          </span>
        </div>

        <div className="luminary-pricing-grid">
          {pricingPlans.map((plan, index) => (
            <div
              key={plan.name}
              className={`luminary-pricing-card ${plan.featured ? 'featured' : ''} luminary-reveal luminary-reveal-d${index + 1}`}
            >
              {plan.featured && plan.badge && (
                <div className="luminary-pricing-badge">{plan.badge}</div>
              )}
              <div className="luminary-pricing-tier">{plan.name}</div>
              <div className="luminary-pricing-prices">
                <div className={`luminary-price-option monthly ${!annual ? 'active' : ''}`}>
                  <div>
                    <div className="luminary-price-label">Monthly</div>
                    <div className="luminary-price-option-left">
                      <span className="luminary-price-currency">$</span>
                      <span className="luminary-price-amount">
                        {plan.monthlyPrice !== null ? plan.monthlyPrice : 'Custom'}
                      </span>
                      {plan.monthlyPrice !== null && (
                        <span className="luminary-price-period">/mo</span>
                      )}
                    </div>
                  </div>
                  {plan.monthlyPrice !== null && (
                    <div className="luminary-price-yearly">${plan.monthlyPrice * 12} /yr</div>
                  )}
                </div>
                <div className={`luminary-price-option annual ${annual ? 'active' : ''}`}>
                  <div>
                    <div className="luminary-price-label">Annual</div>
                    <div className="luminary-price-option-left">
                      <span className="luminary-price-currency">$</span>
                      <span className="luminary-price-amount">
                        {plan.annualPrice !== null ? plan.annualPrice : 'Custom'}
                      </span>
                      {plan.annualPrice !== null && (
                        <span className="luminary-price-period">/mo</span>
                      )}
                    </div>
                  </div>
                  {plan.annualPrice !== null && (
                    <div className="luminary-price-yearly">${plan.annualPrice * 12} /yr</div>
                  )}
                </div>
              </div>
              <p className="luminary-pricing-desc">{plan.description}</p>
              <ul className="luminary-pricing-features">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <Link href={plan.cta.href} className={`luminary-btn-${plan.cta.variant}`}>
                {plan.cta.label}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

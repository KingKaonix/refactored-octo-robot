'use client'

import { SearchIcon, PuzzleIcon, TrendingUpIcon } from 'lucide-react'
import Link from 'next/link'

const consultingItems = [
  {
    icon: SearchIcon,
    number: '01',
    title: 'Audit & Plan',
    description:
      'We review your current setup and show you exactly what to automate first for maximum impact.',
    features: [
      'Current workflow analysis',
      'Automation opportunity map',
      'ROI prioritization',
      'Custom roadmap document',
    ],
    cta: { label: 'Start Free Audit', href: '#contact', variant: 'secondary' as const },
  },
  {
    icon: PuzzleIcon,
    number: '02',
    title: 'Build & Integrate',
    description:
      'We set up your website, booking, chat, and reviews — connected and ready to run from day one.',
    features: [
      'Full product setup & config',
      'Tool selection & API integration',
      'Data flow architecture',
      'Team training sessions',
    ],
    cta: { label: 'Request Consultation', href: '#contact', variant: 'primary' as const },
    featured: true,
  },
  {
    icon: TrendingUpIcon,
    number: '03',
    title: 'Optimize & Grow',
    description:
      'We stay — helping you automate operations, reduce manual work, and grow revenue month over month.',
    features: [
      'Monthly optimization reviews',
      'New capability rollouts',
      'Ongoing team training',
      'Priority support',
    ],
    cta: { label: 'Learn More', href: '#contact', variant: 'secondary' as const },
  },
]

export function LuminaryConsulting() {
  return (
    <section
      className="luminary-section luminary-section-center"
      id="how-it-works"
      aria-labelledby="consulting-title"
    >
      <div className="luminary-container">
        <p className="luminary-section-tag luminary-reveal">Consulting</p>
        <h2
          id="consulting-title"
          className="luminary-section-title luminary-reveal luminary-reveal-d1"
        >
          Hands-On Consulting, <strong>Not Just Software</strong>
        </h2>
        <p className="luminary-section-body luminary-reveal luminary-reveal-d2">
          We work with your team to implement, optimize, and scale. From setup to ongoing strategy —
          we stay.
        </p>

        <div className="luminary-pricing-grid luminary-consulting-grid">
          {consultingItems.map((item, index) => (
            <div
              key={item.number}
              className={`luminary-pricing-card ${item.featured ? 'featured' : ''} luminary-reveal luminary-reveal-d${index + 1} luminary-consulting-card`}
            >
              {item.featured && <div className="luminary-pricing-badge">Core Service</div>}
              <div className="luminary-pricing-tier">
                {item.number} / {item.title}
              </div>
              <p className="luminary-pricing-desc">{item.description}</p>
              <ul className="luminary-pricing-features">
                {item.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <Link href={item.cta.href} className={`luminary-btn-${item.cta.variant}`}>
                {item.cta.label}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

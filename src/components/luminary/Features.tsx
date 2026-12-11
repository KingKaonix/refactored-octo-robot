'use client'

import { GlobeIcon, CalendarClockIcon, BotIcon, StarIcon } from 'lucide-react'

import { features } from '@/content/features'

const productIcons = {
  Websites: GlobeIcon,
  'Booking System': CalendarClockIcon,
  'AI Integration': BotIcon,
  'Review Management': StarIcon,
} as const

export function LuminaryFeatures() {
  return (
    <section className="luminary-section" id="features" aria-labelledby="features-title">
      <div className="luminary-container">
        <p className="luminary-section-tag luminary-reveal">Products</p>
        <h2
          id="features-title"
          className="luminary-section-title luminary-reveal luminary-reveal-d1"
        >
          Four Automated Products — <strong>One Integrated System</strong>
        </h2>
        <p className="luminary-section-body luminary-reveal luminary-reveal-d2">
          Each product works standalone. Together they form a complete business operating system.
        </p>

        {features.items.map((product, index) => {
          const Icon = productIcons[product.title as keyof typeof productIcons]
          return (
            <div
              key={product.title}
              className={`luminary-feature ${index % 2 === 1 ? 'reverse' : ''} luminary-reveal luminary-reveal-d${(index % 4) + 1} ${index === 3 ? 'luminary-feature-last' : ''}`}
            >
              <div className="luminary-feature-visual" aria-hidden="true">
                <div className="luminary-feature-visual-placeholder">
                  <Icon size={64} />
                  <h4>{product.title}</h4>
                  <p>{product.description}</p>
                </div>
              </div>
              <div className="luminary-feature-content">
                <div className="luminary-feature-number">{String(index + 1).padStart(2, '0')}</div>
                <p className="luminary-section-tag">{product.title}</p>
                <h3 className="luminary-section-title luminary-feature-title">
                  {product.description.split('.')[0]} <strong>{product.title}</strong>
                </h3>
                <p className="luminary-section-body">{product.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

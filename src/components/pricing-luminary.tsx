'use client'

import { useState, useEffect, useRef } from 'react'

import { ButtonLink } from '@/components/button-link'
import { pricing } from '@/content/pricing'
import { cn } from '@/lib/utils'

export function PricingLuminary() {
  const [isAnnual, setIsAnnual] = useState(false)
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set())
  const itemsRef = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = itemsRef.current.indexOf(entry.target as HTMLDivElement)
            if (index !== -1) {
              setVisibleItems((prev) => new Set([...prev, index]))
            }
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    )

    itemsRef.current.forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const tiers = pricing.tiers

  return (
    <section className="bg-muted/30 py-24 md:py-32" id="pricing">
      <div className="mx-auto max-w-7xl px-6">
        <div className="animate-fade-in-up mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium tracking-wider text-primary uppercase">
            Simple Pricing
          </p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl lg:text-5xl">
            Choose the plan that <strong>fits your scale</strong>
          </h2>
          <p className="text-lg text-muted-foreground">
            Start free. Upgrade when you&apos;re ready. No surprises, no hidden fees.
          </p>
        </div>

        <div className="animate-fade-in-up mb-12 flex items-center justify-center gap-4 delay-100">
          <span
            className={cn(
              'text-sm font-medium',
              isAnnual ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            Monthly
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            role="switch"
            aria-checked={isAnnual}
            aria-label={isAnnual ? 'Switch to monthly billing' : 'Switch to annual billing'}
            className={cn(
              'relative h-7 w-12 rounded-full transition-colors',
              isAnnual ? 'bg-primary' : 'bg-muted',
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-background shadow-md transition-transform',
                isAnnual && 'translate-x-5',
              )}
            />
          </button>
          <span
            className={cn(
              'text-sm font-medium',
              isAnnual ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            Annual
          </span>
          {isAnnual && (
            <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-bold text-primary">
              Save 30%
            </span>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {tiers.map((tier, index) => {
            const isVisible = visibleItems.has(index)
            const price = isAnnual ? tier.annualPrice : tier.monthlyPrice
            const yearlyPrice = isAnnual ? tier.annualPrice * 12 : tier.monthlyPrice * 12
            const delayClass = index === 0 ? 'delay-150' : index === 1 ? 'delay-300' : 'delay-450'

            return (
              <div
                key={tier.name}
                ref={(el) => {
                  itemsRef.current[index] = el
                }}
                className={cn(
                  'animate-fade-in-up relative translate-y-10 rounded-2xl border bg-card p-8 opacity-0 transition-all duration-700',
                  isVisible ? 'translate-y-0 opacity-100' : '',
                  tier.popular
                    ? 'z-10 scale-105 border-primary shadow-lg shadow-primary/10'
                    : 'border-border hover:border-primary/50',
                  delayClass,
                )}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    Popular
                  </div>
                )}

                <div className="mb-6 text-center">
                  <p className="mb-2 text-sm font-medium tracking-wider text-muted-foreground uppercase">
                    {tier.name}
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {tier.description}
                  </p>
                </div>

                <div className="mb-8 text-center">
                  <div className="mb-2 flex items-baseline justify-center gap-1">
                    <span className="text-5xl font-bold text-foreground md:text-6xl">${price}</span>
                    <span className="mb-4 text-lg text-muted-foreground">/mo</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ${yearlyPrice.toLocaleString()} /yr
                  </p>
                </div>

                <ul className="mb-8 space-y-3">
                  {tier.features.map((feature, _i) => (
                    <li
                      key={`${tier.name}-${feature}`}
                      className="flex items-start gap-3 text-sm text-muted-foreground"
                    >
                      <svg
                        className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <ButtonLink
                  href={tier.cta.href}
                  variant={tier.cta.variant === 'primary' ? 'default' : 'outline'}
                >
                  {tier.cta.label}
                </ButtonLink>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

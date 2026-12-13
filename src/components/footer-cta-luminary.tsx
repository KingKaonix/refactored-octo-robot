'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { ButtonLink } from '@/components/button-link'
import { siteConfig } from '@/config/site'
import { cta } from '@/content/cta'
import { cn } from '@/lib/utils'

const Icons: Record<string, React.ReactNode> = {
  GlobeIcon: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  CalendarClockIcon: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
      <path d="M12 12v4" />
      <path d="M12 16h.01" />
    </svg>
  ),
  BotIcon: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path d="M12 8V4H8" />
      <rect x="4" y="12" width="16" height="8" rx="2" />
      <path d="M2 14h2M22 14h-2M8 12v8M16 12v8" />
      <path d="M6 16h.01M18 16h.01" />
    </svg>
  ),
  StarIcon: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
}

const CURRENT_YEAR = 2026

export function FooterCtaLuminary() {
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

  return (
    <section className="relative overflow-hidden bg-gradient-cta py-24 md:py-32" id="cta">
      <div className="absolute inset-0 bg-grid-pattern-cta" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 text-center">
        <div className="animate-fade-in-up mx-auto mb-12 max-w-3xl">
          <p className="mb-4 text-sm font-medium tracking-wider text-primary uppercase">
            Ready to Start
          </p>
          <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl lg:text-5xl">
            Your team&apos;s best work
            <br />
            <strong>starts here</strong>
          </h2>
          <p className="text-lg text-muted-foreground">
            14-day free trial. No credit card. Cancel anytime.
          </p>
        </div>

        <div className="animate-fade-in-up mb-16 flex flex-col items-center justify-center gap-4 delay-100 sm:flex-row">
          <ButtonLink href={cta.primaryAction.href} variant="default" size="lg">
            {cta.primaryAction.label}
          </ButtonLink>
          <ButtonLink href={cta.secondaryAction.href} variant="outline" size="lg">
            {cta.secondaryAction.label}
          </ButtonLink>
        </div>

        <div className="mb-16 grid grid-cols-2 gap-8 md:grid-cols-4">
          {cta.cards.map((card, index) => {
            const isVisible = visibleItems.has(index)
            const Icon =
              Icons[card.icon.displayName || card.icon.name || 'GlobeIcon'] || Icons.GlobeIcon
            const delayClass =
              index === 0
                ? 'delay-100'
                : index === 1
                  ? 'delay-200'
                  : index === 2
                    ? 'delay-300'
                    : 'delay-400'

            return (
              <div
                key={card.title}
                ref={(el) => {
                  itemsRef.current[index] = el
                }}
                className={cn(
                  'animate-fade-in-up translate-y-5 rounded-2xl border border-border bg-card p-6 text-center opacity-0 transition-all duration-700 hover:border-primary/50',
                  isVisible ? 'translate-y-0 opacity-100' : '',
                  delayClass,
                )}
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {Icon}
                </div>
                <h3 className="mb-2 font-semibold text-foreground">{card.title}</h3>
                <p className="text-sm text-muted-foreground">{card.detail}</p>
              </div>
            )
          })}
        </div>

        <div className="animate-fade-in-up border-t border-border pt-12 delay-300">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="text-sm text-muted-foreground">
              {siteConfig.name} &mdash; {CURRENT_YEAR}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <Link href="/privacy" className="transition-colors hover:text-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="transition-colors hover:text-foreground">
                Terms
              </Link>
              <Link href="/status" className="transition-colors hover:text-foreground">
                Status
              </Link>
              <span>
                Design:{' '}
                <a
                  href="https://templatemo.com"
                  target="_blank"
                  rel="nofollow"
                  className="underline transition-colors hover:text-foreground"
                >
                  TemplateMo
                </a>
              </span>
              <span>
                Images:{' '}
                <a
                  href="https://unsplash.com"
                  target="_blank"
                  rel="nofollow"
                  className="underline transition-colors hover:text-foreground"
                >
                  Unsplash
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

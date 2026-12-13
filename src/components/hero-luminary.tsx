'use client'

import { useEffect, useRef, useState } from 'react'

import { ButtonLink } from '@/components/button-link'

interface Metric {
  value: number
  label: string
  suffix: string
  decimals?: number
}

const METRICS: Metric[] = [
  { value: 99.9, label: 'Uptime SLA', suffix: '%', decimals: 1 },
  { value: 4200, label: 'Teams Active', suffix: '+' },
  { value: 12, label: 'Avg Latency', suffix: 'ms' },
]

function animateCounters(
  setCounters: React.Dispatch<React.SetStateAction<Record<string, number>>>,
) {
  const duration = 2000
  const startTime = performance.now()

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)

    const nextCounters: Record<string, number> = {}
    METRICS.forEach((metric) => {
      const key = metric.label.toLowerCase().replace(/\s+/g, '-')
      nextCounters[key] =
        metric.decimals !== undefined
          ? Number((metric.value * eased).toFixed(metric.decimals))
          : Math.floor(metric.value * eased)
    })

    setCounters(nextCounters)

    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  requestAnimationFrame(animate)
}

export function HeroLuminary() {
  const [counters, setCounters] = useState<Record<string, number>>({})
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animateCounters(setCounters)
        }
      },
      { threshold: 0.1 },
    )
    if (heroRef.current) observer.observe(heroRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-hero"
      id="hero"
    >
      <div className="absolute inset-0 bg-grid-pattern" />
      <div className="absolute top-1/4 left-1/4 h-96 w-96 animate-pulse rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute right-1/4 bottom-1/4 h-96 w-96 animate-pulse rounded-full bg-primary/10 blur-3xl delay-1000" />

      <div className="relative z-10 w-full max-w-7xl px-6 py-24 md:py-32">
        <div className="text-center">
          <div className="animate-fade-in-up mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Now in Public Beta
          </div>

          <h1 className="animate-fade-in-up mb-6 text-5xl font-bold tracking-tight text-foreground delay-100 md:text-7xl lg:text-8xl">
            Workflows that
            <br />
            <em className="text-primary not-italic">think ahead</em>
          </h1>

          <p className="animate-fade-in-up mx-auto mb-10 max-w-3xl text-lg text-muted-foreground delay-200 md:text-xl">
            Luminary connects your tools, automates the repetitive, and surfaces insights before you
            know to ask. Built for teams that refuse to settle.
          </p>

          <div className="animate-fade-in-up mb-16 flex flex-col items-center justify-center gap-4 delay-300 sm:flex-row">
            <ButtonLink href="#pricing" variant="default" size="lg">
              Start Free Trial
            </ButtonLink>
            <ButtonLink href="#features" variant="outline" size="lg">
              See How It Works
            </ButtonLink>
          </div>

          <div className="animate-fade-in-up mx-auto grid max-w-4xl grid-cols-3 gap-8 delay-400">
            {METRICS.map((metric) => {
              const key = metric.label.toLowerCase().replace(/\s+/g, '-')
              return (
                <div key={key} className="rounded-2xl border border-border bg-card p-6 text-center">
                  <div className="mb-2 text-4xl font-bold text-foreground md:text-5xl">
                    <span className="font-mono">{counters[key] ?? 0}</span>
                    <span className="text-primary">{metric.suffix}</span>
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">{metric.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="animate-fade-in-up absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce delay-600">
        <svg
          className="h-6 w-6 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>
  )
}

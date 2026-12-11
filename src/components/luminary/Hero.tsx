'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import { hero, stack } from '@/content/hero'

export function LuminaryHero() {
  const heroRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const heroEl = heroRef.current
    const gridEl = gridRef.current
    if (!heroEl || !gridEl) return

    let gx = 0,
      gy = 0,
      tx = 0,
      ty = 0
    let rafId: number

    const handleMouseMove = (e: MouseEvent) => {
      const heroRect = heroEl.getBoundingClientRect()
      const gridRect = gridEl.getBoundingClientRect()
      const activeTop = heroRect.top + heroRect.height * 0.3
      if (e.clientY >= activeTop && e.clientY <= heroRect.bottom) {
        tx = e.clientX - gridRect.left
        ty = e.clientY - gridRect.top
      } else {
        tx = gridRect.width / 2
        ty = gridRect.height * 0.3
      }
    }

    const lerpGrid = () => {
      gx += (tx - gx) * 0.08
      gy += (ty - gy) * 0.08
      gridEl.style.setProperty('--mx', `${gx}px`)
      gridEl.style.setProperty('--my', `${gy}px`)
      rafId = requestAnimationFrame(lerpGrid)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    lerpGrid()
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <section className="luminary-hero" id="hero" ref={heroRef} aria-labelledby="hero-title">
      <div className="luminary-hero-grid" ref={gridRef} aria-hidden="true" />
      <div className="luminary-hero-badge">
        <div className="luminary-hero-badge-dot" aria-hidden="true" />
        <span>Public Beta — Accepting New Clients</span>
      </div>
      <h1 id="hero-title" className="luminary-reveal luminary-reveal-d1">
        {hero.eyebrow.lead} <br />
        <em>{hero.eyebrow.emphasis}</em>
      </h1>
      <p className="luminary-hero-sub luminary-reveal luminary-reveal-d2">{hero.description}</p>
      <div className="luminary-hero-ctas luminary-reveal luminary-reveal-d3">
        <Link href="#contact" className="luminary-btn-primary">
          {hero.action.label}
        </Link>
        <Link href="#features" className="luminary-btn-secondary">
          See Products
        </Link>
      </div>
      <div
        className="luminary-hero-metrics luminary-reveal luminary-reveal-d4"
        role="list"
        aria-label="Key metrics"
      >
        <div className="luminary-metric" role="listitem">
          <div className="luminary-metric-value">
            <span className="luminary-counter" data-target="99.9" data-decimals="1">
              0.0
            </span>
            <span>%</span>
          </div>
          <div className="luminary-metric-label">Uptime SLA</div>
        </div>
        <div className="luminary-metric" role="listitem">
          <div className="luminary-metric-value">
            <span className="luminary-counter" data-target={stack.items.length} data-decimals="0">
              0
            </span>
            <span> Products</span>
          </div>
          <div className="luminary-metric-label">Integrated System</div>
        </div>
        <div className="luminary-metric" role="listitem">
          <div className="luminary-metric-value">
            <span className="luminary-counter" data-target="24" data-decimals="0">
              0
            </span>
            <span>/7</span>
          </div>
          <div className="luminary-metric-label">AI Availability</div>
        </div>
      </div>
    </section>
  )
}

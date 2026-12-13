'use client'

import { LuminaryBtnPrimary, LuminaryBtnSecondary } from '@/components/luminary'

export function PlatformHero() {
  return (
    <section className="luminary-hero">
      <div className="luminary-hero-grid" />
      <div className="luminary-container">
        <div className="luminary-hero-content">
          <div className="luminary-hero-badge">
            <span className="luminary-hero-badge-dot" />
            <span>Now in Public Beta</span>
          </div>
          <h1 className="luminary-hero-title">
            The Complete
            <br />
            <em>Local Business</em>
            <br />
            Operating System
          </h1>
          <p className="luminary-hero-sub">
            AI Receptionist, Booking Portal, Analytics, Review Automation, and CMS — all in one
            unified platform styled with the Luminary design system.
          </p>
          <div className="luminary-hero-ctas">
            <LuminaryBtnPrimary href="/platform/ai-receptionist">
              Start Free Trial
            </LuminaryBtnPrimary>
            <LuminaryBtnSecondary href="/platform/analytics">View Demo</LuminaryBtnSecondary>
          </div>
          <div className="luminary-hero-metrics">
            <div className="luminary-metric">
              <div className="luminary-metric-value">
                6<span>+</span>
              </div>
              <div className="luminary-metric-label">Integrated Features</div>
            </div>
            <div className="luminary-metric">
              <div className="luminary-metric-value">
                99<span>%</span>
              </div>
              <div className="luminary-metric-label">Lighthouse Score</div>
            </div>
            <div className="luminary-metric">
              <div className="luminary-metric-value">
                2<span>min</span>
              </div>
              <div className="luminary-metric-label">Setup Time</div>
            </div>
            <div className="luminary-metric">
              <div className="luminary-metric-value">
                10<span>×</span>
              </div>
              <div className="luminary-metric-label">Faster Deployment</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

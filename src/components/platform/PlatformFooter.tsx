import Link from 'next/link'

import { LuminaryBtnPrimary, LuminaryBtnSecondary, LuminarySectionTag } from '@/components/luminary'

export function PlatformFooter() {
  return (
    <footer className="luminary-footer-cta">
      <div className="luminary-container">
        <div className="luminary-footer-body">
          <LuminarySectionTag>Ready to Transform Your Business?</LuminarySectionTag>
          <h2 className="luminary-footer-title">Join 500+ Local Businesses Using KaosDigital</h2>
          <p className="luminary-footer-desc">
            Start your 14-day free trial today. No credit card required. Full access to all
            features.
          </p>
          <div className="luminary-footer-ctas">
            <LuminaryBtnPrimary href="/platform/ai-receptionist">
              Start Free Trial
            </LuminaryBtnPrimary>
            <LuminaryBtnSecondary href="/platform/analytics">Watch Demo</LuminaryBtnSecondary>
          </div>
        </div>
        <div className="luminary-footer-bar">
          <div className="luminary-footer-brand">
            KAOS<span>DIGITAL</span>
          </div>
          <nav className="luminary-footer-links" aria-label="Footer navigation">
            <Link href="/platform/ai-receptionist">AI Receptionist</Link>
            <Link href="/platform/booking">Booking Portal</Link>
            <Link href="/platform/analytics">Analytics</Link>
            <Link href="/platform/reviews">Reviews</Link>
            <Link href="/platform/cms">CMS &amp; SEO</Link>
          </nav>
          <p className="luminary-footer-credit">
            Built with the{' '}
            <a href="https://luminary.kaosnet.org" target="_blank" rel="noopener noreferrer">
              Luminary
            </a>{' '}
            design system
          </p>
        </div>
      </div>
    </footer>
  )
}

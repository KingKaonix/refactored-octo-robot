'use client'

import Link from 'next/link'

export function LuminaryFooter() {
  return (
    <section className="luminary-footer-cta" id="contact" aria-labelledby="contact-title">
      <div className="luminary-container">
        <p className="luminary-reveal luminary-section-tag">Ready to Start</p>
        <h2
          id="contact-title"
          className="luminary-reveal luminary-reveal-d1 luminary-section-title"
        >
          Your business's best work
          <br />
          <strong>starts here</strong>
        </h2>
        <p className="luminary-reveal luminary-reveal-d2 luminary-footer-body luminary-section-body">
          Free audit. Clear roadmap. No pressure. 14-day trial on any product.
        </p>
        <div className="luminary-reveal luminary-reveal-d3 luminary-footer-ctas">
          <Link href="mailto:hello@kaosnet.org" className="luminary-btn-primary">
            Request Free Consultation
          </Link>
          <Link href="#features" className="luminary-btn-secondary">
            See Products
          </Link>
        </div>

        <div className="luminary-reveal luminary-reveal-d4 luminary-footer-bar-spaced luminary-footer-bar">
          <div className="luminary-footer-brand">Kaos Digital &mdash; 2026</div>
          <div className="luminary-footer-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href="https://github.com/KingKaonix" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <span className="luminary-footer-credit">
              Design:{' '}
              <a href="https://templatemo.com" target="_blank" rel="nofollow">
                TemplateMo (Luminary)
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

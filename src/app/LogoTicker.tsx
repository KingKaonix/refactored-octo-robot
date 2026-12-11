'use client'

import React from 'react'

export function LogoTicker() {
  const industries = [
    'Restaurants',
    'Dental Practices',
    'Law Firms',
    'Salons & Spas',
    'Auto Repair',
    'Real Estate',
    'Healthcare',
    'Home Services',
  ]

  return (
    <div className="luminary-logo-ticker luminary-reveal" aria-label="Industries served">
      <div className="luminary-logo-ticker-label">Built for local businesses everywhere</div>
      <div className="luminary-ticker-track" aria-hidden="true">
        {industries.map((industry) => (
          <React.Fragment key={industry}>
            <span className="luminary-ticker-item">{industry}</span>
            <span className="luminary-ticker-dot" />
          </React.Fragment>
        ))}
        {/* Duplicated for seamless loop */}
        {industries.map((industry) => (
          <React.Fragment key={`${industry}-dup`}>
            <span className="luminary-ticker-item">{industry}</span>
            <span className="luminary-ticker-dot" />
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

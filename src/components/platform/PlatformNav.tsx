'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/platform', icon: '📊' },
  { label: 'AI Receptionist', href: '/platform/ai-receptionist', icon: '🤖' },
  { label: 'Booking Portal', href: '/platform/booking', icon: '📅' },
  { label: 'Analytics', href: '/platform/analytics', icon: '📈' },
  { label: 'Reviews', href: '/platform/reviews', icon: '⭐' },
  { label: 'CMS & SEO', href: '/platform/cms', icon: '⚙️' },
] as const

export function PlatformNav() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <nav className="luminary-nav" role="navigation" aria-label="Platform navigation">
        <Link
          href="/platform"
          className="luminary-nav-brand"
          aria-label="KaosDigital Platform Home"
        >
          KAOS<span className="luminary-nav-brand-span">DIGITAL</span>
        </Link>

        <ul className="luminary-nav-links" role="menubar">
          {NAV_ITEMS.map((item) => (
            <li key={item.href} role="none">
              <Link
                href={item.href}
                className={cn(
                  'luminary-nav-link',
                  pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'luminary-nav-link-active'
                    : '',
                )}
                role="menuitem"
                aria-current={
                  pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'page'
                    : undefined
                }
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="luminary-nav-actions">
          <TenantSwitcher />
          <button
            className={cn('luminary-nav-toggle', mobileOpen && 'luminary-nav-toggle-active')}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="platform-mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            <span
              className={cn(
                'luminary-toggle-bar luminary-toggle-bar-top',
                mobileOpen && 'luminary-toggle-bar-top-active',
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'luminary-toggle-bar luminary-toggle-bar-bottom',
                mobileOpen && 'luminary-toggle-bar-bottom-active',
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </nav>

      <div
        id="platform-mobile-menu"
        className={cn('luminary-mobile-menu', mobileOpen && 'luminary-mobile-menu-open')}
        role="dialog"
        aria-modal="true"
        aria-label="Platform navigation"
      >
        <div className="luminary-mobile-menu-inner">
          <nav className="luminary-mobile-menu-links" role="navigation">
            {NAV_ITEMS.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'luminary-mobile-menu-link',
                  pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'luminary-mobile-menu-link-active'
                    : '',
                )}
                data-index={String(index + 1)}
                onClick={() => setMobileOpen(false)}
              >
                {item.icon} {item.label}
              </Link>
            ))}
          </nav>
          <div className="luminary-mobile-menu-footer">
            <TenantSwitcher />
          </div>
        </div>
      </div>
    </>
  )
}

function TenantSwitcher() {
  return (
    <div className="luminary-tenant-switcher">
      <select className="luminary-select" aria-label="Select tenant" defaultValue="tenant-1">
        <option value="tenant-1">Apex Plumbing & Drain</option>
        <option value="tenant-2">Precision HVAC & Air</option>
      </select>
    </div>
  )
}

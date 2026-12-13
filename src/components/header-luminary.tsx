'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'

import { ButtonLink } from '@/components/button-link'
import { siteConfig } from '@/config/site'
import { headerNav, headerAction } from '@/content/navigation'
import { cn } from '@/lib/utils'

export function HeaderLuminary() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsScrolled(!entry.isIntersecting)
      },
      { threshold: 0.9, rootMargin: '-100px 0px 0px 0px' },
    )
    if (headerRef.current) observer.observe(headerRef.current)
    return () => observer.disconnect()
  }, [])

  const navLinks = headerNav

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed top-0 right-0 left-0 z-50 transition-all duration-300',
        isScrolled ? 'border-b border-border bg-background/80 backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <nav className="mx-auto max-w-7xl px-6" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between md:h-20">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-foreground transition-opacity hover:opacity-80"
            aria-label={siteConfig.name}
          >
            <span className="text-primary">{siteConfig.name.split(' ')[0]}</span>
            <span className="text-foreground">{siteConfig.name.split(' ')[1]}</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <ul className="flex items-center gap-6">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ButtonLink href={headerAction.href} variant="default" size="sm">
              {headerAction.label}
            </ButtonLink>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="animate-slide-down border-t border-border bg-background md:hidden">
          <div className="mx-auto max-w-7xl space-y-4 px-6 py-6">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-4 py-3 text-lg font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <ButtonLink
                href={headerAction.href}
                variant="default"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {headerAction.label}
              </ButtonLink>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

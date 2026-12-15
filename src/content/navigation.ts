import { siteConfig } from '@/config/site'

// external marks a link that leaves the site, where a reader might not expect it.
export type NavLink = { label: string; href: string; external?: boolean }

// The one action the header offers, beside the menu on phones.
export const headerAction = { label: 'Request Consultation', href: '/#contact' }

export const headerNav: NavLink[] = [
  { label: 'Services', href: '/#features' },
  { label: 'About', href: '/#how-it-works' },
  { label: 'Rankings', href: '/rankings' },
  { label: 'FAQ', href: '/#faq' },
]

// The menu adds Home, which the logo covers on wider screens.
export const mobileNav: NavLink[] = [{ label: 'Home', href: '/' }, ...headerNav]

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: 'Kaos Digital',
    links: [
      { label: 'Services', href: '/#features' },
      { label: 'About', href: '/#how-it-works' },
      { label: 'Contact', href: '/#contact' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Email', href: siteConfig.links.email },
      { label: 'GitHub', href: siteConfig.links.github },
    ],
  },
]

export const footerNote = { credit: 'Kaos Digital', license: 'All rights reserved' }

export type MobileNavLink = NavLink & { index: string }

export const luminaryHeaderNav: NavLink[] = [
  { label: 'Products', href: '/#features' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Rankings', href: '/rankings' },
  { label: 'FAQ', href: '/#faq' },
]

export const luminaryMobileNav: MobileNavLink[] = [
  { label: 'Home', href: '/', index: '01' },
  { label: 'Products', href: '/#features', index: '02' },
  { label: 'How It Works', href: '/#how-it-works', index: '03' },
  { label: 'Pricing', href: '/#pricing', index: '04' },
  { label: 'Rankings', href: '/rankings', index: '05' },
  { label: 'FAQ', href: '/#faq', index: '06' },
  { label: 'Contact', href: '/#contact', index: '07' },
]

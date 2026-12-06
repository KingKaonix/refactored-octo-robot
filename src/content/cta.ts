import { GlobeIcon, CalendarClockIcon, BotIcon, StarIcon, type LucideIcon } from 'lucide-react'

import { siteConfig } from '@/config/site'

export const cta = {
  eyebrow: { lead: 'Hands-On', emphasis: 'Consulting' },
  title: 'Ready to Automate?',
  description:
    "Book a free consultation. We'll audit your current setup and show you exactly what to automate first.",
  primaryAction: { label: 'Request Consultation', href: 'mailto:hello@kaosnet.org' },
  secondaryAction: { label: 'See Services', href: '#features' },
  cards: [
    { icon: GlobeIcon, title: 'Websites', detail: 'Modern, fast, built for local SEO' },
    { icon: CalendarClockIcon, title: 'Booking', detail: 'Scheduling, reminders, payments' },
    { icon: BotIcon, title: 'AI Chatbot', detail: '24/7 support trained on your business' },
    { icon: StarIcon, title: 'Reviews', detail: 'Automated requests and monitoring' },
  ] satisfies { icon: LucideIcon; title: string; detail: string }[],
}

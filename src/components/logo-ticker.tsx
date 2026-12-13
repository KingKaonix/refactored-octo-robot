'use client'

import { useEffect, useRef, useMemo } from 'react'

const LOGOS = [
  'Meridian Labs',
  'Vertex Capital',
  'Arcline Systems',
  'Nova Engineering',
  'Prism Analytics',
  'Helix Health',
  'Stratos AI',
  'Cobalt Finance',
]

interface TickerItem {
  id: string
  logo: string
}

export function LogoTicker() {
  const tickerRef = useRef<HTMLDivElement>(null)

  const items = useMemo(() => {
    const result: TickerItem[] = []
    LOGOS.forEach((logo) => {
      result.push({ id: `ticker-1-${logo}`, logo })
    })
    LOGOS.forEach((logo) => {
      result.push({ id: `ticker-2-${logo}`, logo })
    })
    return result
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up')
        }
      },
      { threshold: 0.1 },
    )
    if (tickerRef.current) observer.observe(tickerRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={tickerRef} className="overflow-hidden border-y border-border py-12">
      <div className="animate-fade-in-up mb-8 text-center text-sm font-medium text-muted-foreground">
        Trusted by forward-thinking teams
      </div>
      <div className="relative">
        <div className="flex animate-marquee whitespace-nowrap">
          {items.map((item) => (
            <span
              key={item.id}
              className="flex items-center gap-4 px-6 py-3 text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              <span className="font-medium">{item.logo}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-fade" />
      </div>
    </div>
  )
}

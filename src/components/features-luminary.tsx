'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

interface FeatureItem {
  visual: string
  title: string
  description: string
}

const featureItems: FeatureItem[] = [
  {
    visual: '/images/tm-luminary-01.jpg',
    title: 'Build workflows in <strong>minutes, not months</strong>',
    description:
      'Visual pipeline builder with conditional logic, branching, and AI-assisted step suggestions. Connect any data source and let Luminary handle the orchestration.',
  },
  {
    visual: '/images/tm-luminary-02.jpg',
    title: "See what's coming <strong>before it arrives</strong>",
    description:
      'Pattern detection across your entire operation. Luminary identifies bottlenecks, forecasts demand spikes, and recommends preemptive action — automatically.',
  },
  {
    visual: '/images/tm-luminary-03.jpg',
    title: 'One surface for <strong>everything that matters</strong>',
    description:
      "Dashboards, docs, and decisions in a single plane. No more toggling between twelve tabs. Your entire team's context, always within reach.",
  },
]

export function FeaturesLuminary() {
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set())
  const itemsRef = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = itemsRef.current.indexOf(entry.target as HTMLDivElement)
            if (index !== -1) {
              setVisibleItems((prev) => new Set([...prev, index]))
            }
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    )

    itemsRef.current.forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <section className="py-24 md:py-32" id="features">
      <div className="mx-auto max-w-7xl space-y-20 px-6">
        {featureItems.map((item, index) => {
          const isVisible = visibleItems.has(index)
          const isReverse = index % 2 === 1
          const delayClass = index === 0 ? 'delay-150' : index === 1 ? 'delay-300' : 'delay-450'

          return (
            <div
              key={item.visual}
              ref={(el) => {
                itemsRef.current[index] = el
              }}
              className={cn(
                'animate-fade-in-up flex translate-y-10 flex-col items-center gap-12 opacity-0 transition-all duration-700 md:flex-row md:gap-16',
                isReverse && 'md:flex-row-reverse',
                isVisible && 'translate-y-0 opacity-100',
                delayClass,
              )}
            >
              <div className={`relative w-full md:w-1/2 ${isReverse ? 'md:order-2' : ''}`}>
                <div className="relative aspect-4-3 overflow-hidden rounded-2xl bg-muted/50">
                  <Image
                    src={item.visual}
                    alt={`Feature ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-700 hover:scale-105"
                    priority={index === 0}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </div>
              <div className={`w-full md:w-1/2 ${isReverse ? 'text-right md:order-1' : ''}`}>
                <p className="mb-3 text-sm font-medium tracking-wider text-primary uppercase">
                  Intelligent Automation
                </p>
                <h2 className="mb-4 text-3xl leading-tight font-bold text-foreground md:text-4xl">
                  {index === 0 ? '01' : index === 1 ? '02' : '03'}
                </h2>
                <p className="text-lg leading-relaxed text-muted-foreground md:text-xl">
                  {item.title}
                </p>
                <p className="mt-4 leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

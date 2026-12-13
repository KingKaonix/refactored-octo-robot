'use client'

import { useEffect, useRef, useState } from 'react'

import { testimonials } from '@/content/testimonials'
import { cn } from '@/lib/utils'

export function TestimonialsLuminary() {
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
    <section className="py-24 md:py-32" id="testimonials">
      <div className="mx-auto max-w-7xl px-6">
        <div className="animate-fade-in-up mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium tracking-wider text-primary uppercase">
            What Teams Say
          </p>
          <h2 className="text-3xl font-bold text-foreground md:text-4xl lg:text-5xl">
            Trusted by teams who <strong>ship faster</strong>
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.items.map((item, index) => {
            const isVisible = visibleItems.has(index)
            const delayClass = index === 0 ? 'delay-150' : index === 1 ? 'delay-300' : 'delay-450'

            return (
              <div
                key={item.author}
                ref={(el) => {
                  itemsRef.current[index] = el
                }}
                className={cn(
                  'animate-fade-in-up translate-y-10 rounded-2xl border border-border bg-card p-8 opacity-0 transition-all duration-700 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5',
                  isVisible ? 'translate-y-0 opacity-100' : '',
                  delayClass,
                )}
              >
                <p className="mb-6 text-lg leading-relaxed text-foreground md:text-xl">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                    {item.avatar}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-foreground">{item.author}</p>
                    <p className="text-sm text-muted-foreground">{item.role}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

'use client'

import { ChevronDownIcon } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'

import { ButtonLink } from '@/components/button-link'
import { faq } from '@/content/faq'
import { cn } from '@/lib/utils'

export function FaqLuminary() {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set())
  const [allExpanded, setAllExpanded] = useState(false)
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

  const toggleItem = (index: number) => {
    setOpenItems((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const toggleAll = () => {
    if (allExpanded) {
      setOpenItems(new Set())
      setAllExpanded(false)
    } else {
      setOpenItems(new Set(faq.items.map((_, i) => i)))
      setAllExpanded(true)
    }
  }

  return (
    <section className="py-24 md:py-32" id="faq">
      <div className="mx-auto max-w-7xl px-6">
        <div className="animate-fade-in-up mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium tracking-wider text-primary uppercase">
            Frequently Asked
          </p>
          <h2 className="text-3xl font-bold text-foreground md:text-4xl lg:text-5xl">
            Questions we hear <strong>most often</strong>
          </h2>
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="animate-fade-in-up mb-8 delay-100">
            <button
              onClick={toggleAll}
              className="mx-auto flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
              <ChevronDownIcon
                className={cn('h-4 w-4 transition-transform', allExpanded && 'rotate-180')}
              />
            </button>
          </div>

          <div className="space-y-4">
            {faq.items.map((item, index) => {
              const isVisible = visibleItems.has(index)
              const isOpen = openItems.has(index)
              const delayClass = index < 3 ? `delay-${(index + 1) * 100}` : 'delay-400'

              return (
                <div
                  key={item.question}
                  ref={(el) => {
                    itemsRef.current[index] = el
                  }}
                  className={cn(
                    'animate-fade-in-up translate-y-5 overflow-hidden rounded-xl border border-border bg-card opacity-0 transition-all duration-500',
                    isVisible ? 'translate-y-0 opacity-100' : '',
                    delayClass,
                  )}
                >
                  <button
                    onClick={() => toggleItem(index)}
                    className="flex w-full items-center justify-between px-6 py-5 text-left focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none"
                  >
                    <span className="pr-4 text-lg font-medium text-foreground">
                      {item.question}
                    </span>
                    <ChevronDownIcon
                      className={cn(
                        'h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform',
                        isOpen && 'rotate-180',
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      'overflow-hidden transition-all duration-300',
                      isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
                    )}
                  >
                    <div className="border-t border-border px-6 pt-0 pb-6">
                      <p className="leading-relaxed text-muted-foreground">{item.answer}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="animate-fade-in-up mt-12 text-center delay-300">
            <p className="mb-4 text-muted-foreground">{faq.contact.title}</p>
            <ButtonLink href={faq.contact.action.href} variant="default">
              {faq.contact.action.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

export function SilkDivider({ className, delay = 0 }: { className?: string; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false)
  const dividerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay)
        }
      },
      { threshold: 0.1 },
    )
    if (dividerRef.current) observer.observe(dividerRef.current)
    return () => observer.disconnect()
  }, [delay])

  return (
    <div
      ref={dividerRef}
      className={cn(
        'relative mx-auto h-4 w-full max-w-4xl translate-y-4 opacity-0 transition-all duration-700',
        isVisible && 'translate-y-0 opacity-100',
        className,
      )}
      aria-hidden="true"
    >
      <svg className="h-full w-full" viewBox="0 0 1200 40" preserveAspectRatio="none">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.3"
          d="M0,20 C300,20 300,-20 600,-20 C900,-20 900,60 1200,60"
        />
      </svg>
    </div>
  )
}

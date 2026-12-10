'use client'

import { useEffect, useRef, useState } from 'react'

interface CalComEmbedProps {
  calUrl?: string
  eventTypeId?: string
  leadId?: string
  hideEventTypeDetails?: boolean
  layout?: 'month_view' | 'week_view' | 'column_view'
  theme?: 'light' | 'dark' | 'auto'
  locale?: string
  onEventBooked?: (data: { uid: string; startTime: string; endTime: string }) => void
}

export function CalComEmbed({
  calUrl = process.env.NEXT_PUBLIC_CALCOM_URL || 'https://cal.com/kaosnet',
  eventTypeId,
  leadId,
  hideEventTypeDetails = false,
  layout = 'month_view',
  theme = 'light',
  locale = 'en',
  onEventBooked,
}: CalComEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const script = document.createElement('script')
    script.src = `${calUrl}/embed/index.js`
    script.async = true
    script.addEventListener('load', () => setIsLoaded(true))
    script.addEventListener('error', () => setError('Failed to load Cal.com embed script'))
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
      if (window.Cal) {
        window.Cal.destroy?.()
      }
    }
  }, [calUrl])

  useEffect(() => {
    if (!isLoaded || !window.Cal || !containerRef.current) return

    const options: Record<string, unknown> = {
      calLink: calUrl,
      layout,
      theme,
      locale,
      hideEventTypeDetails,
    }

    if (eventTypeId) {
      options.eventTypeId = eventTypeId
    }

    if (leadId) {
      options.bookingData = {
        customInputs: [
          {
            id: 'leadId',
            type: 'hidden',
            value: leadId,
          },
        ],
      }
    }

    window.Cal.ns?.init?.(options)
    window.Cal.ns?.render?.(containerRef.current)

    const handleEventBooked = (data: { uid: string; startTime: string; endTime: string }) => {
      onEventBooked?.(data)
    }
    if (typeof window.Cal.ns?.onEventBooked === 'function') {
      window.Cal.ns.onEventBooked(handleEventBooked)
    }

    return () => {
      window.Cal.destroy?.()
    }
  }, [
    isLoaded,
    calUrl,
    eventTypeId,
    leadId,
    hideEventTypeDetails,
    layout,
    theme,
    locale,
    onEventBooked,
  ])

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-center text-destructive">
        Failed to load scheduler.{' '}
        <a href={calUrl} target="_blank" rel="noopener noreferrer" className="underline">
          Book directly on Cal.com
        </a>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="min-h-125 w-full"
      data-cal-namespace="ns"
      data-cal-link={calUrl}
    />
  )
}

declare global {
  interface Window {
    Cal: {
      ns: {
        init: (options: Record<string, unknown>) => void
        render: (container: HTMLElement) => void
        destroy: () => void
        onEventBooked: (
          callback: (data: { uid: string; startTime: string; endTime: string }) => void,
        ) => void
      }
      init?: (options: Record<string, unknown>) => void
      destroy?: () => void
    }
  }
}

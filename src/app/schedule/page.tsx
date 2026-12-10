'use client'

import { useEffect, useState } from 'react'

import { CalComEmbed } from '@/components/scheduling/CalComEmbed'

interface SchedulePageProps {
  searchParams: Promise<{ leadId?: string; eventType?: string }>
}

export default function SchedulePage({ searchParams }: SchedulePageProps) {
  const [timeZone, setTimeZone] = useState<string>('UTC')
  const [leadId, setLeadId] = useState<string>('')
  const [eventType, setEventType] = useState<'discovery' | 'delivery'>('discovery')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const detectedTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    setTimeZone(detectedTimeZone)
  }, [])

  useEffect(() => {
    const loadParams = async () => {
      const params = await searchParams
      if (params.leadId) {
        setLeadId(params.leadId)
      }
      if (params.eventType === 'delivery') {
        setEventType('delivery')
      }
      setIsLoading(false)
    }
    loadParams()
  }, [searchParams])

  const handleEventBooked = async (data: { uid: string; startTime: string; endTime: string }) => {
    console.log('Booking confirmed:', data)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-600">Loading scheduler...</div>
      </div>
    )
  }

  if (!leadId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Missing Lead ID</h1>
          <p className="mb-6 text-gray-600">
            This scheduling link requires a valid lead ID. Please use the link from your email or
            contact support.
          </p>
          <a
            href={process.env.NEXT_PUBLIC_CALCOM_URL || 'https://cal.com/kaosnet'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Book Directly on Cal.com
          </a>
        </div>
      </div>
    )
  }

  const eventTypeId =
    eventType === 'delivery'
      ? process.env.NEXT_PUBLIC_CALCOM_DELIVERY_EVENT_TYPE_ID
      : process.env.NEXT_PUBLIC_CALCOM_DISCOVERY_EVENT_TYPE_ID

  const title =
    eventType === 'delivery'
      ? 'Schedule Your 45-Minute Delivery Kickoff Call'
      : 'Book Your 15-Minute Discovery Call'

  const description =
    eventType === 'delivery'
      ? 'This 45-minute call will cover project onboarding, deliverables timeline, and next steps for your SEO implementation.'
      : "We'll walk through your SEO audit findings, discuss your goals, and outline a prioritized action plan."

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-8 text-white">
            <h1 className="mb-2 text-3xl font-bold">{title}</h1>
            <p className="text-lg text-blue-100">{description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-white/20 px-3 py-1">
                Timezone detected: {timeZone}
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1">
                {eventType === 'discovery' ? '15 minutes' : '45 minutes'}
              </span>
            </div>
          </div>

          <div className="p-8">
            <div className="mb-6 rounded-lg bg-gray-50 p-4">
              <h2 className="mb-2 font-semibold text-gray-900">Before you book:</h2>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Have your Google Analytics / Search Console access ready</li>
                <li>• Know your Google Business Profile login (if claimed)</li>
                <li>• Be prepared to discuss your top 3 business goals</li>
              </ul>
            </div>

            <CalComEmbed
              leadId={leadId}
              eventTypeId={eventTypeId}
              layout="month_view"
              theme="light"
              locale="en"
              hideEventTypeDetails={true}
              onEventBooked={handleEventBooked}
            />

            <div className="mt-8 text-center text-sm text-gray-500">
              <p>
                Having trouble?{' '}
                <a
                  href={process.env.NEXT_PUBLIC_CALCOM_URL || 'https://cal.com/kaosnet'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Book directly on Cal.com
                </a>
              </p>
              <p className="mt-2">
                Questions? Reply to your audit email or contact us at hello@kaosnet.org
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

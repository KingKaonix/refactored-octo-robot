'use client'

import { useSearchParams } from 'next/navigation'
import { useState, useEffect, Suspense } from 'react'

import { LeadCaptureForm, type LeadFormData } from '@/components/rankings/LeadCaptureForm'
import { ResultsDisplay } from '@/components/rankings/ResultsDisplay'
import { SearchForm } from '@/components/rankings/SearchForm'

type Place = {
  position?: number
  title?: string
  rating?: number
  reviews?: number
  type?: string
  address?: string
  phone?: string
  website?: string
  score?: number
  gaps?: string[]
  place_id?: string
}

type Result = {
  query: { business: string; category: string; city: string }
  totalFound: number
  business: Place | null
  businessRank: number | null
  competitors: Place[]
  note: string | null
  error?: string
  gbpData?: Place
}

function RankingsContent() {
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [lastSearch, setLastSearch] = useState<{
    business: string
    category: string
    city: string
  } | null>(null)
  const [referral, setReferral] = useState<{
    refClientId?: string
    utmSource?: string
    utmMedium?: string
    utmCampaign?: string
    utmContent?: string
  }>({})

  const searchParams = useSearchParams()

  useEffect(() => {
    const ref = searchParams.get('ref')
    const utmSource = searchParams.get('utm_source')
    const utmMedium = searchParams.get('utm_medium')
    const utmCampaign = searchParams.get('utm_campaign')
    const utmContent = searchParams.get('utm_content')
    if (ref || utmSource) {
      setReferral({
        refClientId: ref || undefined,
        utmSource: utmSource || undefined,
        utmMedium: utmMedium || undefined,
        utmCampaign: utmCampaign || undefined,
        utmContent: utmContent || undefined,
      })
    }
  }, [searchParams])

  const handleSearch = async (params: { business: string; category: string; city: string }) => {
    setError('')
    setResult(null)
    try {
      const qs = new URLSearchParams({
        business: params.business,
        category: params.category,
        city: params.city,
      })
      const res = await fetch(`/api/rankings?${qs.toString()}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Request failed')
      setResult(data)
      setLastSearch(params)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const handleLeadSubmit = async (formData: LeadFormData) => {
    const isReferred = !!referral.refClientId
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        county: lastSearch?.city ?? 'carbon-county',
        source: isReferred ? 'Referred' : 'rankings-widget',
        refClientId: referral.refClientId,
        utmParams: {
          source: referral.utmSource,
          medium: referral.utmMedium,
          campaign: referral.utmCampaign,
          content: referral.utmContent,
        },
      }),
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to submit')

    console.log('Lead created:', data.leadId)
  }

  const gbpData = result?.gbpData
    ? {
        name: result.gbpData.title ?? '',
        address: result.gbpData.address ?? '',
        phone: result.gbpData.phone ?? '',
        website: result.gbpData.website ?? '',
        category: lastSearch?.category ?? '',
      }
    : undefined

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
        Carbon County, Utah
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
        See where your business ranks
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Check your local visibility against competitors. Enter your business, category, and city to
        see your position and the biggest gaps to fix.
      </p>

      <SearchForm onSearch={handleSearch} />

      {error && (
        <p className="mt-6 rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </p>
      )}

      {result && (
        <>
          <ResultsDisplay result={result} error={error} />

          {result.business && (
            <LeadCaptureForm
              businessName={result.business.title ?? ''}
              _county={lastSearch?.city ?? 'carbon-county'}
              gbpData={gbpData}
              onSubmit={handleLeadSubmit}
            />
          )}

          {!result.business && lastSearch && (
            <div className="mt-10 rounded-xl border bg-primary/5 p-6 text-center">
              <h2 className="text-xl font-semibold">Business not found in local results</h2>
              <p className="mt-2 text-muted-foreground">
                That usually means low visibility for this term.
              </p>
              <p className="mt-4 text-muted-foreground">Want us to help you get on the map?</p>
              <a
                href="mailto:hello@kaosnet.org?subject=Ranking%20Help%20Request"
                className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
              >
                Request Consultation
              </a>
            </div>
          )}
        </>
      )}
    </main>
  )
}

export default function RankingsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      }
    >
      <RankingsContent />
    </Suspense>
  )
}

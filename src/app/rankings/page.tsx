'use client'

import { useState } from 'react'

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
}

type Result = {
  query: { business: string; category: string; city: string }
  totalFound: number
  business: Place | null
  businessRank: number | null
  competitors: Place[]
  note: string | null
  error?: string
}

const CITIES = [
  { value: 'price', label: 'Price, UT' },
  { value: 'helper', label: 'Helper, UT' },
  { value: 'wellington', label: 'Wellington, UT' },
  { value: 'east-carbon', label: 'East Carbon, UT' },
  { value: 'scofield', label: 'Scofield, UT' },
  { value: 'carbon-county', label: 'Carbon County, UT' },
]

const CATEGORIES = ['Plumber', 'HVAC', 'Electrician', 'Roofer', 'Auto Repair', 'Dentist', 'Restaurant', 'Salon', 'Contractor', 'Landscaping', 'Cleaning', 'Lawyer', 'Real Estate']

export default function RankingsPage() {
  const [business, setBusiness] = useState('')
  const [category, setCategory] = useState('Plumber')
  const [city, setCity] = useState('price')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')

  async function run(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const params = new URLSearchParams({ business, category, city })
      const res = await fetch(`/api/rankings?${params.toString()}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Request failed')
      setResult(data)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">Carbon County, Utah</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">See where your business ranks</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Check your local visibility against competitors. Enter your business, category, and city to see your position and the biggest gaps to fix.
      </p>

      <form onSubmit={run} className="mt-8 grid gap-4 rounded-xl border bg-card p-6 md:grid-cols-4">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium">Business name</span>
          <input className="rounded-md border bg-background px-3 py-2" value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Your business name" />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium">Category</span>
          <select className="rounded-md border bg-background px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium">City</span>
          <select className="rounded-md border bg-background px-3 py-2" value={city} onChange={(e) => setCity(e.target.value)}>
            {CITIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" disabled={loading} className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60">
            {loading ? 'Checking...' : 'Check ranking'}
          </button>
        </div>
      </form>

      {error && <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {result && (
        <div className="mt-10 space-y-8">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border bg-card p-6">
              <p className="text-sm text-muted-foreground">Your rank</p>
              <p className="mt-2 text-4xl font-bold">{result.businessRank ? `#${result.businessRank}` : 'Not found'}</p>
              <p className="mt-2 text-sm text-muted-foreground">for “{result.query.category} in {result.query.city}”</p>
            </div>
            <div className="rounded-xl border bg-card p-6">
              <p className="text-sm text-muted-foreground">Visibility score</p>
              <p className="mt-2 text-4xl font-bold">{result.business ? `${result.business.score}/100` : '—'}</p>
              <p className="mt-2 text-sm text-muted-foreground">based on listing signals</p>
            </div>
            <div className="rounded-xl border bg-card p-6">
              <p className="text-sm text-muted-foreground">Competitors found</p>
              <p className="mt-2 text-4xl font-bold">{result.totalFound}</p>
              <p className="mt-2 text-sm text-muted-foreground">local results for this search</p>
            </div>
          </div>

          {result.note && <p className="rounded-md border bg-muted/40 p-4 text-sm">{result.note}</p>}

          {result.business && (
            <div className="rounded-xl border bg-card p-6">
              <h2 className="text-xl font-semibold">Your listing</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="font-medium">{result.business.title}</p>
                  <p className="text-sm text-muted-foreground">{result.business.address}</p>
                  <p className="mt-2 text-sm">Rating: {result.business.rating ?? '—'} ({result.business.reviews ?? 0} reviews)</p>
                  <p className="text-sm">Website: {result.business.website ? <a className="underline" href={result.business.website} target="_blank">{result.business.website}</a> : 'Missing'}</p>
                </div>
                <div>
                  <p className="font-medium">Gaps to fix</p>
                  <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                    {result.business.gaps?.map((g) => <li key={g}>{g}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border bg-card p-6">
            <h2 className="text-xl font-semibold">Top competitors</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Business</th>
                    <th className="py-2 pr-3">Rating</th>
                    <th className="py-2 pr-3">Reviews</th>
                    <th className="py-2 pr-3">Website</th>
                    <th className="py-2">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {result.competitors.map((c) => (
                    <tr key={`${c.position}-${c.title}`} className="border-b last:border-0">
                      <td className="py-2 pr-3">{c.position}</td>
                      <td className="py-2 pr-3 font-medium">{c.title}</td>
                      <td className="py-2 pr-3">{c.rating ?? '—'}</td>
                      <td className="py-2 pr-3">{c.reviews ?? 0}</td>
                      <td className="py-2 pr-3">{c.website ? 'Yes' : 'No'}</td>
                      <td className="py-2">{c.score}/100</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border bg-primary/5 p-6">
            <h2 className="text-xl font-semibold">Want the full report + a plan to rank higher?</h2>
            <p className="mt-2 text-muted-foreground">Kaos Digital helps local businesses fix these gaps — website, booking, AI integration, and review management.</p>
            <a href="mailto:hello@kaosnet.org?subject=Ranking%20Report%20Request" className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">Request Consultation</a>
          </div>
        </div>
      )}
    </main>
  )
}

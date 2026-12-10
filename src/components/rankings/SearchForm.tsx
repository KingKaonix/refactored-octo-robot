'use client'

import { useState, type FormEvent } from 'react'

const CITIES = [
  { value: 'price', label: 'Price, UT' },
  { value: 'helper', label: 'Helper, UT' },
  { value: 'wellington', label: 'Wellington, UT' },
  { value: 'east-carbon', label: 'East Carbon, UT' },
  { value: 'scofield', label: 'Scofield, UT' },
  { value: 'carbon-county', label: 'Carbon County, UT' },
]

const CATEGORIES = [
  'Plumber',
  'HVAC',
  'Electrician',
  'Roofer',
  'Auto Repair',
  'Dentist',
  'Restaurant',
  'Salon',
  'Contractor',
  'Landscaping',
  'Cleaning',
  'Lawyer',
  'Real Estate',
]

interface SearchFormProps {
  onSearch: (params: { business: string; category: string; city: string }) => void
  initialBusiness?: string
  initialCategory?: string
  initialCity?: string
}

export function SearchForm({
  onSearch,
  initialBusiness = '',
  initialCategory = 'Plumber',
  initialCity = 'price',
}: SearchFormProps) {
  const [business, setBusiness] = useState(initialBusiness)
  const [category, setCategory] = useState(initialCategory)
  const [city, setCity] = useState(initialCity)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      onSearch({ business, category, city })
    } catch (err: unknown) {
      setError(String(err) || 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-xl border bg-card p-6 md:grid-cols-4"
    >
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive md:col-span-4">
          {error}
        </p>
      )}

      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium">Business name</span>
        <input
          type="text"
          className="rounded-md border bg-background px-3 py-2"
          value={business}
          onChange={(e) => setBusiness(e.target.value)}
          placeholder="Your business name"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium">Category</span>
        <select
          className="rounded-md border bg-background px-3 py-2"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium">City</span>
        <select
          className="rounded-md border bg-background px-3 py-2"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          {CITIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-end">
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading ? 'Checking...' : 'Check ranking'}
        </button>
      </div>
    </form>
  )
}

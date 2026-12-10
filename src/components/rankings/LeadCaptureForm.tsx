'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'

interface GBPData {
  name: string
  address: string
  phone: string
  website: string
  category: string
}

interface LeadCaptureFormProps {
  businessName: string
  _county: string
  gbpData?: GBPData | null
  onSubmit: (data: LeadFormData) => Promise<void>
}

export interface LeadFormData {
  name: string
  email: string
  phone: string
  businessName: string
  website: string
}

export function LeadCaptureForm({
  businessName,
  _county,
  gbpData,
  onSubmit,
}: LeadCaptureFormProps) {
  const [formData, setFormData] = useState<LeadFormData>({
    name: '',
    email: '',
    phone: gbpData?.phone ?? '',
    businessName: gbpData?.name ?? businessName,
    website: gbpData?.website ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const validateForm = (): string | null => {
    if (!formData.name.trim()) return 'Name is required'
    if (!formData.email.trim()) return 'Email is required'
    if (!formData.email.includes('@')) return 'Valid email is required'
    if (!formData.businessName.trim()) return 'Business name is required'
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    try {
      await onSubmit(formData)
      setSuccess(true)
      setFormData({ name: '', email: '', phone: '', businessName: '', website: '' })
    } catch (err: unknown) {
      setError(String(err) || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const isPreFilled = gbpData && (gbpData.address || gbpData.phone || gbpData.website)

  return (
    <section className="mt-10 rounded-xl border bg-card p-6">
      <h2 className="text-xl font-semibold">
        {isPreFilled ? 'Your information is pre-filled from Google' : 'Get Your Free SEO Audit'}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        We'll analyze your local search visibility and send a detailed report within 4 hours.
      </p>

      {success && (
        <div className="mt-4 rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
          <p className="font-medium">Audit started!</p>
          <p>Check your email for confirmation. Your report will be ready within 4 hours.</p>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Your Name *</span>
            <input
              type="text"
              name="name"
              className="rounded-md border bg-background px-3 py-2"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Smith"
              required
              disabled={loading}
            />
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Email *</span>
            <input
              type="email"
              name="email"
              className="rounded-md border bg-background px-3 py-2"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@company.com"
              required
              disabled={loading}
            />
          </label>
        </div>

        <div>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Phone</span>
            <input
              type="tel"
              name="phone"
              className="rounded-md border bg-background px-3 py-2"
              value={formData.phone}
              onChange={handleChange}
              placeholder="(435) 555-0123"
              disabled={loading}
            />
          </label>
        </div>

        <div>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Business Name *</span>
            <input
              type="text"
              name="businessName"
              className="rounded-md border bg-background px-3 py-2"
              value={formData.businessName}
              onChange={handleChange}
              placeholder="Smith HVAC"
              required
              disabled={loading}
            />
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Website</span>
            <input
              type="url"
              name="website"
              className="rounded-md border bg-background px-3 py-2"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://smithhvac.com"
              disabled={loading}
            />
          </label>
        </div>

        <div className="flex items-end md:col-span-2">
          <button
            type="submit"
            disabled={loading || success}
            className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
          >
            {loading ? 'Starting audit...' : success ? 'Audit started!' : 'Get my free audit'}
          </button>
        </div>
      </form>

      <p className="mt-4 text-xs text-muted-foreground">
        By submitting, you agree to receive your free audit report and follow-up emails. You can
        unsubscribe at any time. See our{' '}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
    </section>
  )
}

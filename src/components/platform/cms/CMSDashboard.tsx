'use client'

import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'

import {
  LuminarySectionTag,
  LuminarySectionTitle,
  LuminarySectionBody,
  LuminaryCard,
  LuminaryBtnPrimary,
  LuminaryBtnSecondary,
  LuminaryInput,
  LuminaryTextarea,
  LuminarySelect,
} from '@/components/luminary'

interface Service {
  title: string
  price: string
}

interface Tenant {
  id: string
  name: string
  slug: string
  vertical: string
  domain: string
  hero_headline: string
  hero_sub: string
  phone: string
  email: string
  address: string
  hours: string
  theme_color: string
  services: Service[]
  subscription_plan: string
  billing_status: string
  seo_meta_title: string
  seo_meta_description: string
  seo_schema_type: string
}

export function CMSDashboard() {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedTenant] = useState('tenant-1')
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'billing'>('content')

  const fetchTenant = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/platform/tenants/${selectedTenant}`)
    const data = await res.json()
    setTenant(data)
    setLoading(false)
  }, [selectedTenant])

  useEffect(() => {
    fetchTenant()
  }, [fetchTenant])

  async function handleContentSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/platform/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: selectedTenant,
        heroHeadline: tenant?.hero_headline,
        heroSub: tenant?.hero_sub,
        services: tenant?.services,
        hours: tenant?.hours,
        themeColor: tenant?.theme_color,
      }),
    })
    if (res.ok) {
      fetchTenant()
    }
    setSaving(false)
  }

  async function handleSEOSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/platform/seo/${selectedTenant}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        metaTitle: tenant?.seo_meta_title,
        metaDescription: tenant?.seo_meta_description,
        schemaType: tenant?.seo_schema_type,
      }),
    })
    if (res.ok) {
      fetchTenant()
    }
    setSaving(false)
  }

  const handleInputChange = (field: string, value: string) => {
    setTenant((prev) => (prev ? { ...prev, [field]: value } : null))
  }

  const handleServiceChange = (index: number, field: 'title' | 'price', value: string) => {
    setTenant((prev) => {
      if (!prev) return null
      const newServices = [...prev.services]
      newServices[index] = { ...newServices[index], [field]: value }
      return { ...prev, services: newServices }
    })
  }

  const addService = () => {
    setTenant((prev) =>
      prev ? { ...prev, services: [...prev.services, { title: '', price: '' }] } : null,
    )
  }

  const removeService = (index: number) => {
    setTenant((prev) => {
      if (!prev) return null
      const newServices = prev.services.filter((_, i) => i !== index)
      return { ...prev, services: newServices }
    })
  }

  if (loading || !tenant) {
    return (
      <div className="luminary-cms">
        <LuminarySectionTag>CMS & SEO</LuminarySectionTag>
        <LuminarySectionTitle>Content Management & SEO Controls</LuminarySectionTitle>
        <LuminarySectionBody>
          Visual editor for hero content, services, operating hours, theme colors, and SEO metadata.
        </LuminarySectionBody>
        <div className="luminary-loading">Loading tenant data...</div>
      </div>
    )
  }

  return (
    <div className="luminary-cms">
      <LuminarySectionTag>CMS & SEO</LuminarySectionTag>
      <LuminarySectionTitle>Content Management & SEO Controls</LuminarySectionTitle>
      <LuminarySectionBody>
        Visual editor for hero content, services, operating hours, theme colors, and SEO metadata.
      </LuminarySectionBody>

      <div className="luminary-mt-6 luminary-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'content'}
          onClick={() => setActiveTab('content')}
          className={activeTab === 'content' ? 'luminary-tab-active' : ''}
        >
          Content
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'seo'}
          onClick={() => setActiveTab('seo')}
          className={activeTab === 'seo' ? 'luminary-tab-active' : ''}
        >
          SEO
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'billing'}
          onClick={() => setActiveTab('billing')}
          className={activeTab === 'billing' ? 'luminary-tab-active' : ''}
        >
          Billing
        </button>
      </div>

      {activeTab === 'content' && (
        <form onSubmit={handleContentSave} className="luminary-mt-8 luminary-form">
          <LuminaryCard className="luminary-card-full">
            <h3 className="luminary-card-title">Hero Content</h3>
            <LuminaryInput
              label="Hero Headline"
              value={tenant.hero_headline}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('hero_headline', e.target.value)
              }
            />
            <LuminaryTextarea
              label="Hero Subheadline"
              value={tenant.hero_sub}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                handleInputChange('hero_sub', e.target.value)
              }
              rows={2}
            />
            <LuminaryInput
              label="Theme Color"
              type="text"
              value={tenant.theme_color}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('theme_color', e.target.value)
              }
            />
            <LuminaryInput
              label="Operating Hours"
              value={tenant.hours}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('hours', e.target.value)
              }
            />
          </LuminaryCard>

          <LuminaryCard className="luminary-card-full">
            <div className="luminary-flex-between">
              <h3 className="luminary-card-title">Services</h3>
              <LuminaryBtnSecondary onClick={addService}>+ Add Service</LuminaryBtnSecondary>
            </div>
            {tenant.services.map((service, index) => (
              <div key={`service-${index}`} className="luminary-service-row">
                <LuminaryInput
                  label={`Service ${index + 1} Title`}
                  value={service.title}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    handleServiceChange(index, 'title', e.target.value)
                  }
                  className="luminary-flex-1"
                />
                <LuminaryInput
                  label={`Price`}
                  value={service.price}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    handleServiceChange(index, 'price', e.target.value)
                  }
                  className="luminary-w-120"
                />
                <button
                  type="button"
                  className="luminary-btn-icon"
                  onClick={() => removeService(index)}
                  aria-label="Remove service"
                >
                  ✕
                </button>
              </div>
            ))}
          </LuminaryCard>

          <LuminaryBtnPrimary type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Content'}
          </LuminaryBtnPrimary>
        </form>
      )}

      {activeTab === 'seo' && (
        <form onSubmit={handleSEOSave} className="luminary-mt-8 luminary-form">
          <LuminaryCard className="luminary-card-full">
            <h3 className="luminary-card-title">SEO Metadata</h3>
            <LuminaryInput
              label="Meta Title"
              value={tenant.seo_meta_title}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('seo_meta_title', e.target.value)
              }
            />
            <LuminaryTextarea
              label="Meta Description"
              value={tenant.seo_meta_description}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                handleInputChange('seo_meta_description', e.target.value)
              }
              rows={3}
            />
            <LuminarySelect
              label="Schema Type"
              value={tenant.seo_schema_type}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                handleInputChange('seo_schema_type', e.target.value)
              }
              options={[
                { value: 'LocalBusiness', label: 'LocalBusiness' },
                { value: 'Plumber', label: 'Plumber' },
                { value: 'HVACBusiness', label: 'HVACBusiness' },
                { value: 'Electrician', label: 'Electrician' },
                { value: 'RoofingContractor', label: 'RoofingContractor' },
              ]}
            />
          </LuminaryCard>

          <LuminaryCard className="luminary-card-full">
            <h3 className="luminary-card-title">Generated Schema.org JSON-LD</h3>
            <pre className="luminary-code-block">
              {JSON.stringify(
                {
                  '@context': 'https://schema.org',
                  '@type': tenant.seo_schema_type,
                  name: tenant.name,
                  telephone: tenant.phone,
                  email: tenant.email,
                  address: tenant.address,
                  openingHours: tenant.hours,
                  url: `https://${tenant.domain}`,
                },
                null,
                2,
              )}
            </pre>
          </LuminaryCard>

          <LuminaryBtnPrimary type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save SEO'}
          </LuminaryBtnPrimary>
        </form>
      )}

      {activeTab === 'billing' && (
        <div className="luminary-mt-8">
          <LuminaryCard className="luminary-card-full">
            <h3 className="luminary-card-title">Subscription & Billing</h3>
            <div className="luminary-mt-4 luminary-grid-2">
              <div>
                <p className="luminary-label">Current Plan</p>
                <p className="luminary-value-large">{tenant.subscription_plan}</p>
              </div>
              <div>
                <p className="luminary-label">Status</p>
                <span className={`luminary-status-badge luminary-status-${tenant.billing_status}`}>
                  {tenant.billing_status}
                </span>
              </div>
              <div>
                <p className="luminary-label">Next Billing Date</p>
                <p className="luminary-value-large">2027-01-12</p>
              </div>
              <div>
                <p className="luminary-label">Payment Method</p>
                <p className="luminary-value-large">Visa ending in •••• 4242</p>
              </div>
            </div>
          </LuminaryCard>

          <LuminaryCard className="luminary-card-full">
            <h3 className="luminary-card-title">Change Plan</h3>
            <form className="luminary-form">
              <LuminarySelect
                label="New Plan"
                value={tenant.subscription_plan}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  handleInputChange('subscription_plan', e.target.value)
                }
                options={[
                  {
                    value: 'Starter Reputation Package ($99/mo)',
                    label: 'Starter Reputation Package ($99/mo)',
                  },
                  {
                    value: 'Growth Operations Package ($249/mo)',
                    label: 'Growth Operations Package ($249/mo)',
                  },
                  {
                    value: 'Enterprise AI Suite ($499/mo)',
                    label: 'Enterprise AI Suite ($499/mo)',
                  },
                ]}
              />
              <LuminaryBtnPrimary
                type="button"
                onClick={() => handleBillingChange(tenant.subscription_plan)}
              >
                Update Subscription
              </LuminaryBtnPrimary>
            </form>
          </LuminaryCard>
        </div>
      )}
    </div>
  )
}

async function handleBillingChange(plan: string) {
  const res = await fetch(`/api/platform/billing/tenant-1`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan }),
  })
  if (res.ok) {
    console.log('Plan updated to:', plan)
  }
}

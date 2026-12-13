'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  LuminarySectionTag,
  LuminarySectionTitle,
  LuminarySectionBody,
  LuminaryCard,
} from '@/components/luminary'

interface Analytics {
  totalVisitors: number
  uniqueVisitors: number
  leadCount: number
  bookingCount: number
  reviewCount: number
  fiveStarCount: number
  conversionRate: string
  clickToCallClicks: number
  clickToTextClicks: number
}

export function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTenant] = useState('tenant-1')

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/platform/analytics?tenantId=${selectedTenant}`)
    const data = await res.json()
    setAnalytics(data)
    setLoading(false)
  }, [selectedTenant])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  if (loading) {
    return (
      <div className="luminary-analytics">
        <LuminarySectionTag>Analytics</LuminarySectionTag>
        <LuminarySectionTitle>Performance Dashboard</LuminarySectionTitle>
        <LuminarySectionBody>
          Real-time tracking of visitor traffic, conversion rates, click-to-call, and click-to-text
          interactions.
        </LuminarySectionBody>
        <div className="luminary-loading">Loading analytics...</div>
      </div>
    )
  }

  return (
    <div className="luminary-analytics">
      <LuminarySectionTag>Analytics</LuminarySectionTag>
      <LuminarySectionTitle>Performance Dashboard</LuminarySectionTitle>
      <LuminarySectionBody>
        Real-time tracking of visitor traffic, conversion rates, click-to-call, and click-to-text
        interactions.
      </LuminarySectionBody>

      <div className="luminary-mt-8 luminary-metrics-grid">
        <LuminaryCard>
          <div className="luminary-metric-value">
            {analytics?.totalVisitors.toLocaleString() || 0}
          </div>
          <div className="luminary-metric-label">Total Visitors</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">
            {analytics?.uniqueVisitors.toLocaleString() || 0}
          </div>
          <div className="luminary-metric-label">Unique Visitors</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.leadCount || 0}</div>
          <div className="luminary-metric-label">Total Leads</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.bookingCount || 0}</div>
          <div className="luminary-metric-label">Bookings</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.conversionRate || '0%'}</div>
          <div className="luminary-metric-label">Conversion Rate</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.clickToCallClicks || 0}</div>
          <div className="luminary-metric-label">Click-to-Call</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.clickToTextClicks || 0}</div>
          <div className="luminary-metric-label">Click-to-Text</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.reviewCount || 0}</div>
          <div className="luminary-metric-label">Total Reviews</div>
        </LuminaryCard>
        <LuminaryCard>
          <div className="luminary-metric-value">{analytics?.fiveStarCount || 0}</div>
          <div className="luminary-metric-label">5-Star Reviews</div>
        </LuminaryCard>
      </div>

      <div className="luminary-mt-8 luminary-grid-2">
        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Traffic Sources</h3>
          <div className="luminary-chart-placeholder">
            <p className="luminary-chart-label">Google Search: 45%</p>
            <p className="luminary-chart-label">Direct: 30%</p>
            <p className="luminary-chart-label">Referral: 15%</p>
            <p className="luminary-chart-label">Social: 10%</p>
          </div>
        </LuminaryCard>

        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Attribution Report</h3>
          <div className="luminary-chart-placeholder">
            <p className="luminary-chart-label">Organic Search: 52% of bookings</p>
            <p className="luminary-chart-label">Paid Ads: 28% of bookings</p>
            <p className="luminary-chart-label">Referral: 12% of bookings</p>
            <p className="luminary-chart-label">Direct: 8% of bookings</p>
          </div>
        </LuminaryCard>
      </div>
    </div>
  )
}

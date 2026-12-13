'use client'

import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'

import {
  LuminarySectionTag,
  LuminarySectionTitle,
  LuminarySectionBody,
  LuminaryCard,
  LuminaryBtnPrimary,
  LuminaryTable,
  LuminaryInput,
  LuminarySelect,
} from '@/components/luminary'

interface Review {
  id: string
  tenant_id: string
  customer: string
  phone: string
  email: string | null
  rating: number | null
  status: string
  platform: string
  created_at: string
}

export function ReviewsDashboard() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTenant] = useState('tenant-1')
  const [newReview, setNewReview] = useState({ customer: '', phone: '', email: '' })

  const fetchReviews = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/platform/reviews?tenantId=${selectedTenant}`)
    const data = await res.json()
    setReviews(data.reviews || [])
    setLoading(false)
  }, [selectedTenant])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  async function handleCreateReview(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/platform/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenantId: selectedTenant, ...newReview }),
    })
    if (res.ok) {
      fetchReviews()
      setNewReview({ customer: '', phone: '', email: '' })
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setNewReview((prev) => ({ ...prev, [field]: value }))
  }

  const statusOptions = ['SMS Sent', 'Email Sent', 'Review Left', 'Feedback Received'] as const
  const platformOptions = ['Google', 'Yelp', 'Facebook', 'Pending'] as const

  return (
    <div className="luminary-reviews">
      <LuminarySectionTag>Review Automation</LuminarySectionTag>
      <LuminarySectionTitle>Reputation Management</LuminarySectionTitle>
      <LuminarySectionBody>
        Automated review request campaigns, sentiment tracking, feedback routing, and 5-star rating
        analytics.
      </LuminarySectionBody>

      <div className="luminary-mt-8 luminary-grid-2">
        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Create Review Campaign</h3>
          <form onSubmit={handleCreateReview} className="luminary-form">
            <div className="luminary-form-row">
              <LuminaryInput
                label="Customer Name"
                value={newReview.customer}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('customer', e.target.value)
                }
                required
              />
              <LuminaryInput
                label="Phone"
                type="tel"
                value={newReview.phone}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('phone', e.target.value)
                }
                required
              />
            </div>
            <LuminaryInput
              label="Email"
              type="email"
              value={newReview.email}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('email', e.target.value)
              }
            />
            <LuminaryBtnPrimary type="submit" disabled={loading}>
              Send Review Request
            </LuminaryBtnPrimary>
          </form>
        </LuminaryCard>

        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Review Campaigns</h3>
          {loading ? (
            <div className="luminary-loading">Loading campaigns...</div>
          ) : (
            <LuminaryTable>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Platform</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id}>
                    <td>{review.customer}</td>
                    <td>{review.phone}</td>
                    <td>{review.rating ? '⭐'.repeat(review.rating) : '-'}</td>
                    <td>
                      <LuminarySelect
                        label="Status"
                        value={review.status}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                          handleStatusChange(review.id, e.target.value)
                        }
                        options={statusOptions.map((s) => ({ value: s, label: s }))}
                        className="luminary-status-select"
                      />
                    </td>
                    <td>
                      <LuminarySelect
                        label="Platform"
                        value={review.platform}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                          handlePlatformChange(review.id, e.target.value)
                        }
                        options={platformOptions.map((p) => ({ value: p, label: p }))}
                        className="luminary-status-select"
                      />
                    </td>
                    <td>
                      <button
                        className="luminary-btn-icon"
                        onClick={() => alert(`Rating: ${review.rating || 'N/A'}`)}
                        aria-label="View rating"
                      >
                        ⭐
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </LuminaryTable>
          )}
        </LuminaryCard>
      </div>

      <div className="luminary-mt-8 luminary-stats">
        <h3 className="luminary-card-title">Review Metrics</h3>
        <div className="luminary-metrics-grid">
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">{reviews.length}</div>
            <div className="luminary-metric-label">Total Campaigns</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {reviews.filter((r) => r.status === 'Review Left').length}
            </div>
            <div className="luminary-metric-label">Reviews Left</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {reviews.filter((r) => r.rating === 5).length}
            </div>
            <div className="luminary-metric-label">5-Star</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {reviews.filter((r) => r.status === 'Feedback Received').length}
            </div>
            <div className="luminary-metric-label">Feedback</div>
          </div>
        </div>
      </div>
    </div>
  )
}

async function handleStatusChange(id: string, status: string) {
  console.log('Update review status:', id, status)
}

async function handlePlatformChange(id: string, platform: string) {
  console.log('Update review platform:', id, platform)
}

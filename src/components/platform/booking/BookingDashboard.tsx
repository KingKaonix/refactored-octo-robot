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

interface Booking {
  id: string
  tenant_id: string
  customer_name: string
  customer_email: string | null
  service: string
  date: string
  time: string
  status: string
  created_at: string
}

export function BookingDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTenant] = useState('tenant-1')
  const [newBooking, setNewBooking] = useState({
    customerName: '',
    customerEmail: '',
    service: '',
    date: '',
    time: '',
  })

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/platform/bookings?tenantId=${selectedTenant}`)
    const data = await res.json()
    setBookings(data.bookings || [])
    setLoading(false)
  }, [selectedTenant])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  async function handleCreateBooking(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/platform/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenantId: selectedTenant, ...newBooking }),
    })
    if (res.ok) {
      fetchBookings()
      setNewBooking({ customerName: '', customerEmail: '', service: '', date: '', time: '' })
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setNewBooking((prev) => ({ ...prev, [field]: value }))
  }

  const serviceOptions = [
    { value: 'Emergency Leak Repair', label: 'Emergency Leak Repair' },
    { value: 'Drain Cleaning', label: 'Drain Cleaning' },
    { value: 'Water Heater Replacement', label: 'Water Heater Replacement' },
    { value: 'AC Tune-Up', label: 'AC Tune-Up' },
    { value: 'Heat Pump Repair', label: 'Heat Pump Repair' },
    { value: 'General Consultation', label: 'General Consultation' },
  ]

  const statusOptions = ['confirmed', 'pending', 'cancelled'] as const

  return (
    <div className="luminary-booking">
      <LuminarySectionTag>Booking Portal</LuminarySectionTag>
      <LuminarySectionTitle>Appointment Scheduling & CRM</LuminarySectionTitle>
      <LuminarySectionBody>
        Full calendar scheduling, client CRM, appointment reminders, and booking management.
      </LuminarySectionBody>

      <div className="luminary-mt-8 luminary-grid-2">
        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Create New Booking</h3>
          <form onSubmit={handleCreateBooking} className="luminary-form">
            <div className="luminary-form-row">
              <LuminaryInput
                label="Customer Name"
                value={newBooking.customerName}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('customerName', e.target.value)
                }
                required
              />
              <LuminaryInput
                label="Customer Email"
                type="email"
                value={newBooking.customerEmail}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('customerEmail', e.target.value)
                }
              />
            </div>
            <div className="luminary-form-row">
              <LuminarySelect
                label="Service"
                value={newBooking.service}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  handleInputChange('service', e.target.value)
                }
                options={serviceOptions}
                required
              />
              <LuminaryInput
                label="Date"
                type="text"
                value={newBooking.date}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('date', e.target.value)
                }
                required
              />
            </div>
            <div className="luminary-form-row">
              <LuminaryInput
                label="Time"
                type="text"
                value={newBooking.time}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('time', e.target.value)
                }
                required
              />
            </div>
            <LuminaryBtnPrimary type="submit" disabled={loading}>
              Book Appointment
            </LuminaryBtnPrimary>
          </form>
        </LuminaryCard>

        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Upcoming Appointments</h3>
          {loading ? (
            <div className="luminary-loading">Loading bookings...</div>
          ) : (
            <LuminaryTable>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.customer_name}</td>
                    <td>{booking.service}</td>
                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                    <td>{booking.time}</td>
                    <td>
                      <span className={`luminary-status-badge luminary-status-${booking.status}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      <LuminarySelect
                        label="Status"
                        value={booking.status}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                          handleBookingStatusChange(booking.id, e.target.value)
                        }
                        options={statusOptions.map((s) => ({ value: s, label: s }))}
                        className="luminary-status-select"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </LuminaryTable>
          )}
        </LuminaryCard>
      </div>

      <div className="luminary-mt-8 luminary-stats">
        <h3 className="luminary-card-title">Booking Summary</h3>
        <div className="luminary-metrics-grid">
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {bookings.filter((b) => b.status === 'confirmed').length}
            </div>
            <div className="luminary-metric-label">Confirmed</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {bookings.filter((b) => b.status === 'pending').length}
            </div>
            <div className="luminary-metric-label">Pending</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">{bookings.length}</div>
            <div className="luminary-metric-label">Total</div>
          </div>
        </div>
      </div>
    </div>
  )
}

async function handleBookingStatusChange(id: string, status: string) {
  console.log('Update booking status:', id, status)
}

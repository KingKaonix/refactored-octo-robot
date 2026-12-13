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
  LuminaryTextarea,
  LuminarySelect,
} from '@/components/luminary'

interface Lead {
  id: string
  tenant_id: string
  name: string
  phone: string
  email: string | null
  service: string
  message: string | null
  status: string
  created_at: string
}

export function AIReceptionistDashboard() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTenant] = useState('tenant-1')
  const [newLead, setNewLead] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    message: '',
  })

  const fetchLeads = useCallback(async () => {
    const res = await fetch(`/api/platform/leads?tenantId=${selectedTenant}`)
    const data = await res.json()
    setLeads(data.leads || [])
    setLoading(false)
  }, [selectedTenant])

  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  async function handleCreateLead(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/platform/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenantId: selectedTenant, ...newLead }),
    })
    if (res.ok) {
      fetchLeads()
      setNewLead({ name: '', phone: '', email: '', service: '', message: '' })
    }
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch(`/api/platform/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchLeads()
  }

  const handleInputChange = (field: string, value: string) => {
    setNewLead((prev) => ({ ...prev, [field]: value }))
  }

  const statusOptions = ['New', 'Contacted', 'Qualified', 'Booked', 'Lost'] as const
  const serviceOptions = [
    { value: 'Emergency Leak Repair', label: 'Emergency Leak Repair' },
    { value: 'Drain Cleaning', label: 'Drain Cleaning' },
    { value: 'Water Heater Replacement', label: 'Water Heater Replacement' },
    { value: 'AC Tune-Up', label: 'AC Tune-Up' },
    { value: 'Heat Pump Repair', label: 'Heat Pump Repair' },
    { value: 'General Inquiry', label: 'General Inquiry' },
  ]

  return (
    <div className="luminary-ai-receptionist">
      <LuminarySectionTag>AI Receptionist</LuminarySectionTag>
      <LuminarySectionTitle>Lead Intake & Qualification</LuminarySectionTitle>
      <LuminarySectionBody>
        Conversational inbound lead intake, automated FAQ handling, SMS routing simulation, and lead
        qualification dashboard.
      </LuminarySectionBody>

      <div className="luminary-mt-8 luminary-grid-2">
        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Create New Lead</h3>
          <form onSubmit={handleCreateLead} className="luminary-form">
            <div className="luminary-form-row">
              <LuminaryInput
                label="Name"
                value={newLead.name}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('name', e.target.value)
                }
                required
              />
              <LuminaryInput
                label="Phone"
                type="tel"
                value={newLead.phone}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('phone', e.target.value)
                }
                required
              />
            </div>
            <div className="luminary-form-row">
              <LuminaryInput
                label="Email"
                type="email"
                value={newLead.email}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleInputChange('email', e.target.value)
                }
              />
              <LuminarySelect
                label="Service"
                value={newLead.service}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  handleInputChange('service', e.target.value)
                }
                options={serviceOptions}
              />
            </div>
            <LuminaryTextarea
              label="Message"
              value={newLead.message}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                handleInputChange('message', e.target.value)
              }
              rows={3}
            />
            <LuminaryBtnPrimary type="submit" disabled={loading}>
              Add Lead
            </LuminaryBtnPrimary>
          </form>
        </LuminaryCard>

        <LuminaryCard className="luminary-card-full">
          <h3 className="luminary-card-title">Live Lead Feed</h3>
          {loading ? (
            <div className="luminary-loading">Loading leads...</div>
          ) : (
            <LuminaryTable>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>{lead.name}</td>
                    <td>{lead.phone}</td>
                    <td>{lead.service}</td>
                    <td>
                      <LuminarySelect
                        label="Status"
                        value={lead.status}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                          handleStatusChange(lead.id, e.target.value)
                        }
                        options={statusOptions.map((s) => ({ value: s, label: s }))}
                        className="luminary-status-select"
                      />
                    </td>
                    <td>{new Date(lead.created_at).toLocaleString()}</td>
                    <td>
                      {lead.message && (
                        <button
                          className="luminary-btn-icon"
                          onClick={() => alert(lead.message)}
                          aria-label="View message"
                        >
                          💬
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </LuminaryTable>
          )}
        </LuminaryCard>
      </div>

      <div className="luminary-mt-8 luminary-stats">
        <h3 className="luminary-card-title">Qualification Metrics</h3>
        <div className="luminary-metrics-grid">
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {leads.filter((l) => l.status === 'New').length}
            </div>
            <div className="luminary-metric-label">New Leads</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {leads.filter((l) => l.status === 'Qualified').length}
            </div>
            <div className="luminary-metric-label">Qualified</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">
              {leads.filter((l) => l.status === 'Booked').length}
            </div>
            <div className="luminary-metric-label">Booked</div>
          </div>
          <div className="luminary-metric-card">
            <div className="luminary-metric-value">{leads.length}</div>
            <div className="luminary-metric-label">Total</div>
          </div>
        </div>
      </div>
    </div>
  )
}

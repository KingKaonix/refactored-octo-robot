'use client'

import React from 'react'

interface MetricCardProps {
  title: string
  value: string | number
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  icon: React.ReactNode
}

function MetricCard({ title, value, change, changeType, icon }: MetricCardProps) {
  return (
    <div className="rounded-lg bg-card p-6 shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1 text-3xl font-bold text-foreground">{value}</p>
          {change && (
            <p
              className={`mt-1 text-sm ${
                changeType === 'positive'
                  ? 'text-primary'
                  : changeType === 'negative'
                    ? 'text-destructive'
                    : 'text-muted-foreground'
              }`}
            >
              {change}
            </p>
          )}
        </div>
        <div className="rounded-lg bg-primary/10 p-3 text-primary">{icon}</div>
      </div>
    </div>
  )
}

function LeadIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
      />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

function DollarIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

interface AlertRowProps {
  alert: {
    id: string
    ruleName: string
    metric: string
    value: number
    threshold: number
    severity: 'info' | 'warning' | 'critical'
    message: string
    acknowledged: boolean
    createdAt: string
  }
  onAcknowledge: (id: string) => void
}

function AlertRow({ alert, onAcknowledge }: AlertRowProps) {
  const severityClasses = {
    info: 'bg-primary/10 text-primary',
    warning: 'bg-yellow-100 text-yellow-800',
    critical: 'bg-destructive/10 text-destructive',
  }

  return (
    <tr className={alert.acknowledged ? 'bg-muted/50' : ''}>
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${severityClasses[alert.severity]}`}
        >
          {alert.severity.toUpperCase()}
        </span>
      </td>
      <td className="px-6 py-4">{alert.ruleName}</td>
      <td className="px-6 py-4">{alert.metric}</td>
      <td className="px-6 py-4">
        {alert.value} (threshold: {alert.threshold})
      </td>
      <td className="px-6 py-4">{alert.message}</td>
      <td className="px-6 py-4">{new Date(alert.createdAt).toLocaleString()}</td>
      <td className="px-6 py-4">
        {alert.acknowledged ? (
          <span className="text-sm text-primary">Acknowledged</span>
        ) : (
          <button
            onClick={() => onAcknowledge(alert.id)}
            className="text-sm font-medium text-primary hover:underline"
          >
            Acknowledge
          </button>
        )}
      </td>
    </tr>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
      {status.replace(/_/g, ' ')}
    </span>
  )
}

function ProgressBar({
  value,
  max = 100,
  color = 'primary',
}: {
  value: number
  max?: number
  color?: 'primary' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'
}) {
  const percentage = Math.min((value / max) * 100, 100)
  const colorMap = {
    primary: 'bg-primary',
    'chart-1': 'bg-chart-1',
    'chart-2': 'bg-chart-2',
    'chart-3': 'bg-chart-3',
    'chart-4': 'bg-chart-4',
    'chart-5': 'bg-chart-5',
  } as const

  return (
    <div className="mt-1 h-2 w-full rounded-full bg-muted">
      <div
        className={`h-2 rounded-full w-[${percentage}%] ${colorMap[color as keyof typeof colorMap]}`}
      ></div>
    </div>
  )
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = React.useState<unknown>(null)
  const [alerts, setAlerts] = React.useState<unknown[]>([])
  const [leads, setLeads] = React.useState<unknown[]>([])
  const [statusCounts, setStatusCounts] = React.useState<Record<string, number>>({})
  const [duplicateLeads, setDuplicateLeads] = React.useState<unknown[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState<'overview' | 'leads' | 'alerts'>('overview')
  const [lastUpdated, setLastUpdated] = React.useState(() => new Date())

  const fetchMetrics = React.useCallback(async () => {
    try {
      const response = await fetch('/api/admin/metrics', {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN || 'dev-admin-token'}`,
        },
      })
      if (!response.ok) throw new Error('Failed to fetch metrics')
      const data = await response.json()
      setMetrics(data)
      setDuplicateLeads((data.duplicateLeads || []) as unknown[])
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAlerts = React.useCallback(async () => {
    try {
      const response = await fetch('/api/admin/alerts', {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN || 'dev-admin-token'}`,
        },
      })
      if (!response.ok) throw new Error('Failed to fetch alerts')
      const data = await response.json()
      setAlerts((data.alerts || []) as unknown[])
    } catch (err) {
      console.error('Failed to fetch alerts:', err)
    }
  }, [])

  const fetchLeads = React.useCallback(async () => {
    try {
      const response = await fetch('/api/admin/leads?limit=100', {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN || 'dev-admin-token'}`,
        },
      })
      if (!response.ok) throw new Error('Failed to fetch leads')
      const data = await response.json()
      setLeads((data.leads || []) as unknown[])
      setStatusCounts((data.statusCounts || {}) as Record<string, number>)
    } catch (err) {
      console.error('Failed to fetch leads:', err)
    }
  }, [])

  React.useEffect(() => {
    const fetchAll = () => {
      fetchMetrics()
      fetchAlerts()
      fetchLeads()
    }
    fetchAll()
    const interval = setInterval(fetchAll, 30000)
    return () => clearInterval(interval)
  }, [fetchMetrics, fetchAlerts, fetchLeads])

  React.useEffect(() => {
    const interval = setInterval(() => setLastUpdated(new Date()), 30000)
    return () => clearInterval(interval)
  }, [])

  const handleAcknowledge = async (alertId: string) => {
    try {
      const response = await fetch('/api/admin/alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN || 'dev-admin-token'}`,
        },
        body: JSON.stringify({ action: 'acknowledge', alertId, acknowledgedBy: 'admin' }),
      })
      if (response.ok) {
        fetchAlerts()
      }
    } catch (err) {
      console.error('Failed to acknowledge alert:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-lg bg-card p-6 shadow">
                  <div className="mb-4 h-4 w-3/4 rounded bg-muted"></div>
                  <div className="h-8 w-1/2 rounded bg-muted"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-muted/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-6">
            <h1 className="text-xl font-bold text-destructive">Error loading dashboard</h1>
            <p className="mt-2 text-destructive/80">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  const m = metrics as Record<string, unknown> | null
  const today = m?.today as Record<string, unknown> | undefined
  const conversions = m?.conversions as Record<string, unknown> | undefined
  const latency = m?.latency as Record<string, unknown> | undefined
  const pipeline = m?.pipeline as Record<string, unknown> | undefined

  const overviewTab = (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Leads Today"
          value={Number(today?.leadsCaptured || 0)}
          icon={<LeadIcon />}
        />
        <MetricCard
          title="Appointments Booked"
          value={Number(today?.appointmentsBooked || 0)}
          icon={<CalendarIcon />}
        />
        <MetricCard
          title="Proposals Signed"
          value={Number(today?.proposalsSigned || 0)}
          icon={<CheckIcon />}
        />
        <MetricCard
          title="Revenue Today"
          value={`$${Number(today?.revenue || 0).toLocaleString()}`}
          icon={<DollarIcon />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg bg-card p-6 shadow">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Conversion Metrics (30d)</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Lead to Booking</span>
                <span className="font-semibold">
                  {Number(conversions?.leadToBookingRate || 0)}%
                </span>
              </div>
              <ProgressBar
                value={Number(conversions?.leadToBookingRate || 0) * 2}
                color="primary"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Booking to Paid</span>
                <span className="font-semibold">
                  {Number(conversions?.bookingToPaidRate || 0)}%
                </span>
              </div>
              <ProgressBar
                value={Number(conversions?.bookingToPaidRate || 0) * 2}
                color="chart-1"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Overall Lead to Paid</span>
                <span className="font-semibold">
                  {Number(conversions?.overallLeadToPaidRate || 0)}%
                </span>
              </div>
              <ProgressBar
                value={Number(conversions?.overallLeadToPaidRate || 0) * 2}
                color="chart-2"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-card p-6 shadow">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Audit Latency</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">p50 Latency</span>
                <span className="font-semibold">
                  {Math.round(Number(latency?.p50 || 0) / 3600000)}h
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">p90 Latency</span>
                <span
                  className={`font-semibold ${Number(latency?.p90 || 0) > 14400000 ? 'text-destructive' : ''}`}
                >
                  {Math.round(Number(latency?.p90 || 0) / 3600000)}h
                </span>
              </div>
              <ProgressBar value={(Number(latency?.p90 || 0) / 14400000) * 100} color="chart-3" />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">p99 Latency</span>
                <span className="font-semibold">
                  {Math.round(Number(latency?.p99 || 0) / 3600000)}h
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sample Count</span>
                <span className="font-semibold">{Number(latency?.count || 0)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-card p-6 shadow">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Pipeline</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Leads (30d)</span>
                <span className="font-semibold">{Number(pipeline?.totalLeads || 0)}</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pipeline Value</span>
                <span className="font-semibold">
                  ${Number(pipeline?.pipelineValue || 0).toLocaleString()}
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Avg Deal Size</span>
                <span className="font-semibold">
                  ${Number(pipeline?.avgDealSize || 0).toLocaleString()}
                </span>
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-medium text-muted-foreground">By Status</h4>
              <div className="space-y-1">
                {Object.entries((pipeline?.leadsByStatus as Record<string, number>) || {}).map(
                  ([status, count]) => (
                    <div key={status} className="flex justify-between text-sm">
                      <span className="text-muted-foreground capitalize">
                        {status.replace(/_/g, ' ')}
                      </span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const leadsTab = (
    <div className="space-y-6">
      {duplicateLeads.length > 0 && (
        <div className="rounded-lg border border-chart-3/30 bg-chart-3/10 p-4">
          <h3 className="mb-2 text-sm font-semibold text-chart-3">
            Duplicate Leads Detected (30-day window): {duplicateLeads.length}
          </h3>
          <ul className="space-y-1 text-sm text-chart-3/80">
            {duplicateLeads.map((d) => {
              const dd = d as Record<string, unknown>
              return (
                <li key={String(dd.email) + String(dd.businessName)}>
                  {String(dd.email)} / {String(dd.businessName)} — {Number(dd.count)} submissions
                  (IDs: {(dd.leadIds as string[]).join(', ')})
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="rounded-lg bg-card p-3 text-center shadow">
            <p className="text-xs text-muted-foreground uppercase">{status.replace(/_/g, ' ')}</p>
            <p className="text-xl font-bold text-foreground">{count}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg bg-card shadow">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-lg font-semibold text-foreground">All Leads ({leads.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr>
                {['ID', 'Name', 'Email', 'Business', 'Status', 'Source', 'County', 'Created'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                    No leads yet.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const l = lead as Record<string, unknown>
                  return (
                    <tr key={String(l.id)} className="hover:bg-muted/50">
                      <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                        {String(l.id).slice(0, 8)}...
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">{String(l.name)}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{String(l.email)}</td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {String(l.businessName)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={String(l.status)} />
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {String(l.source)}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {String(l.county)}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(String(l.createdAt)).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  const alertsTab = (
    <div className="overflow-hidden rounded-lg bg-card shadow">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h3 className="text-lg font-semibold text-foreground">Alerts</h3>
        <span className="text-sm text-muted-foreground">{alerts.length} active alerts</span>
      </div>
      {alerts.length === 0 ? (
        <div className="px-6 py-12 text-center text-muted-foreground">
          No active alerts. All systems nominal.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr>
                {['Severity', 'Rule', 'Metric', 'Value', 'Message', 'Created', 'Action'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {alerts.map((alert) => {
                const a = alert as Record<string, unknown>
                return (
                  <AlertRow
                    key={String(a.id)}
                    alert={{
                      id: String(a.id),
                      ruleName: String(a.ruleName),
                      metric: String(a.metric),
                      value: Number(a.value),
                      threshold: Number(a.threshold),
                      severity: String(a.severity) as 'info' | 'warning' | 'critical',
                      message: String(a.message),
                      acknowledged: Boolean(a.acknowledged),
                      createdAt: String(a.createdAt),
                    }}
                    onAcknowledge={handleAcknowledge}
                  />
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-muted/50">
      <header className="bg-card shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
              <button
                onClick={() => {
                  fetchMetrics()
                  fetchAlerts()
                  setLastUpdated(new Date())
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {['overview', 'leads', 'alerts'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as 'overview' | 'leads' | 'alerts')}
                className={`border-b-2 px-1 py-4 text-sm font-medium ${
                  activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'overview' ? overviewTab : activeTab === 'leads' ? leadsTab : alertsTab}
      </main>
    </div>
  )
}

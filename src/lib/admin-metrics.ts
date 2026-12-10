import { randomUUID } from 'node:crypto'

export interface DailyMetric {
  date: string
  leadsCaptured: number
  leadsBySource: Record<string, number>
  leadsByCounty: Record<string, number>
  leadsByStatus: Record<string, number>
  auditsGenerated: number
  avgAuditLatencyMs: number
  p50AuditLatencyMs: number
  p90AuditLatencyMs: number
  p99AuditLatencyMs: number
  emailsSent: number
  emailsOpened: number
  emailsClicked: number
  appointmentsBooked: number
  proposalsGenerated: number
  proposalsSigned: number
  depositsCollected: number
  revenue: number
  mrr: number
  arr: number
  clientsCreated: number
  snapshotsGenerated: number
  cardsShared: number
  latencies: number[]
}

export interface ConversionMetrics {
  leadToBookingRate: number
  bookingToPaidRate: number
  overallLeadToPaidRate: number
  period: string
}

export interface LatencyMetrics {
  p50: number
  p90: number
  p99: number
  avg: number
  count: number
}

export interface PipelineMetrics {
  totalLeads: number
  leadsByStatus: Record<string, number>
  pipelineValue: number
  pipelineValueByStatus: Record<string, number>
  avgDealSize: number
}

export interface AlertRule {
  id: string
  name: string
  metric: string
  condition: 'gt' | 'lt' | 'eq'
  threshold: number
  enabled: boolean
  cooldownMinutes: number
  lastTriggered: string | null
}

export interface Alert {
  id: string
  ruleId: string
  ruleName: string
  metric: string
  value: number
  threshold: number
  severity: 'info' | 'warning' | 'critical'
  message: string
  acknowledged: boolean
  acknowledgedAt: string | null
  acknowledgedBy: string | null
  createdAt: string
}

const dailyMetrics = new Map<string, DailyMetric>()
const alerts = new Map<string, Alert>()
const alertRules = new Map<string, AlertRule>()

export function getDailyMetric(date: string): DailyMetric | undefined {
  return dailyMetrics.get(date)
}

export function getDailyMetricsRange(startDate: string, endDate: string): DailyMetric[] {
  const result: DailyMetric[] = []
  const start = new Date(startDate)
  const end = new Date(endDate)
  const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))

  for (let i = 0; i <= daysDiff; i++) {
    const current = new Date(start)
    current.setDate(start.getDate() + i)
    const dateStr = current.toISOString().slice(0, 10)
    const metric = dailyMetrics.get(dateStr)
    if (metric) {
      result.push(metric)
    }
  }

  return result
}

export function getLatestDailyMetric(): DailyMetric | undefined {
  const today = new Date().toISOString().slice(0, 10)
  return dailyMetrics.get(today)
}

export function incrementLeadsCaptured(count: number = 1, source?: string, county?: string): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.leadsCaptured += count
  if (source) {
    metric.leadsBySource[source] = (metric.leadsBySource[source] || 0) + count
  }
  if (county) {
    metric.leadsByCounty[county] = (metric.leadsByCounty[county] || 0) + count
  }

  dailyMetrics.set(today, metric)
}

export function incrementAuditsGenerated(latencyMs: number): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.auditsGenerated += 1

  const latencies = metric.latencies || []
  latencies.push(latencyMs)
  metric.latencies = latencies

  metric.avgAuditLatencyMs = latencies.reduce((a, b) => a + b, 0) / latencies.length
  const sorted = [...latencies].toSorted((a, b) => a - b)
  metric.p50AuditLatencyMs = sorted[Math.floor(sorted.length * 0.5)]
  metric.p90AuditLatencyMs = sorted[Math.floor(sorted.length * 0.9)]
  metric.p99AuditLatencyMs = sorted[Math.floor(sorted.length * 0.99)]

  dailyMetrics.set(today, metric)
}

export function incrementEmailsSent(count: number = 1): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.emailsSent += count
  dailyMetrics.set(today, metric)
}

export function incrementEmailsOpened(count: number = 1): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.emailsOpened += count
  dailyMetrics.set(today, metric)
}

export function incrementEmailsClicked(count: number = 1): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.emailsClicked += count
  dailyMetrics.set(today, metric)
}

export function incrementAppointmentsBooked(count: number = 1): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.appointmentsBooked += count
  dailyMetrics.set(today, metric)
}

export function incrementProposalsGenerated(count: number = 1, totalPrice?: number): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.proposalsGenerated += count
  if (totalPrice) {
    metric.revenue += totalPrice
  }
  dailyMetrics.set(today, metric)
}

export function incrementProposalsSigned(count: number = 1, depositAmount?: number): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.proposalsSigned += count
  if (depositAmount) {
    metric.depositsCollected += depositAmount
  }
  dailyMetrics.set(today, metric)
}

export function incrementClientsCreated(mrr?: number, arr?: number): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.clientsCreated += 1
  if (mrr) metric.mrr += mrr
  if (arr) metric.arr += arr
  dailyMetrics.set(today, metric)
}

export function incrementSnapshotsGenerated(count: number = 1): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.snapshotsGenerated += count
  dailyMetrics.set(today, metric)
}

export function incrementCardsShared(count: number = 1): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.cardsShared += count
  dailyMetrics.set(today, metric)
}

export function updateLeadStatusCount(status: string, delta: number): void {
  const today = new Date().toISOString().slice(0, 10)
  let metric = dailyMetrics.get(today)

  if (!metric) {
    metric = createEmptyDailyMetric(today)
  }

  metric.leadsByStatus[status] = (metric.leadsByStatus[status] || 0) + delta
  dailyMetrics.set(today, metric)
}

export function createEmptyDailyMetric(date: string): DailyMetric {
  return {
    date,
    leadsCaptured: 0,
    leadsBySource: {},
    leadsByCounty: {},
    leadsByStatus: {},
    auditsGenerated: 0,
    avgAuditLatencyMs: 0,
    p50AuditLatencyMs: 0,
    p90AuditLatencyMs: 0,
    p99AuditLatencyMs: 0,
    emailsSent: 0,
    emailsOpened: 0,
    emailsClicked: 0,
    appointmentsBooked: 0,
    proposalsGenerated: 0,
    proposalsSigned: 0,
    depositsCollected: 0,
    revenue: 0,
    mrr: 0,
    arr: 0,
    clientsCreated: 0,
    snapshotsGenerated: 0,
    cardsShared: 0,
    latencies: [],
  }
}

export function calculateConversionMetrics(_period: string): ConversionMetrics {
  const today = new Date().toISOString().slice(0, 10)
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  const start = startDate.toISOString().slice(0, 10)

  const metrics = getDailyMetricsRange(start, today)

  const totalLeads = metrics.reduce((sum, m) => sum + m.leadsCaptured, 0)
  const totalBookings = metrics.reduce((sum, m) => sum + m.appointmentsBooked, 0)
  const totalSigned = metrics.reduce((sum, m) => sum + m.proposalsSigned, 0)
  const leadToBookingRate = totalLeads > 0 ? (totalBookings / totalLeads) * 100 : 0
  const bookingToPaidRate = totalBookings > 0 ? (totalSigned / totalBookings) * 100 : 0
  const overallLeadToPaidRate = totalLeads > 0 ? (totalSigned / totalLeads) * 100 : 0

  return {
    leadToBookingRate: Math.round(leadToBookingRate * 100) / 100,
    bookingToPaidRate: Math.round(bookingToPaidRate * 100) / 100,
    overallLeadToPaidRate: Math.round(overallLeadToPaidRate * 100) / 100,
    period: '30d',
  }
}

export function calculateLatencyMetrics(): LatencyMetrics {
  const today = new Date().toISOString().slice(0, 10)
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  const start = startDate.toISOString().slice(0, 10)

  const metrics = getDailyMetricsRange(start, today)
  const allLatencies: number[] = []

  for (const metric of metrics) {
    if (metric.latencies) {
      allLatencies.push(...metric.latencies)
    }
  }

  if (allLatencies.length === 0) {
    return { p50: 0, p90: 0, p99: 0, avg: 0, count: 0 }
  }

  const sorted = allLatencies.toSorted((a, b) => a - b)
  const avg = allLatencies.reduce((a, b) => a + b, 0) / allLatencies.length

  return {
    p50: sorted[Math.floor(sorted.length * 0.5)],
    p90: sorted[Math.floor(sorted.length * 0.9)],
    p99: sorted[Math.floor(sorted.length * 0.99)],
    avg: Math.round(avg),
    count: allLatencies.length,
  }
}

export function getPipelineMetrics(): PipelineMetrics {
  const today = new Date().toISOString().slice(0, 10)
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  const start = startDate.toISOString().slice(0, 10)

  const metrics = getDailyMetricsRange(start, today)

  const leadsByStatus: Record<string, number> = {}
  const pipelineValueByStatus: Record<string, number> = {}

  for (const metric of metrics) {
    for (const [status, count] of Object.entries(metric.leadsByStatus)) {
      leadsByStatus[status] = (leadsByStatus[status] || 0) + count
    }
  }

  const totalLeads = Object.values(leadsByStatus).reduce((a, b) => a + b, 0)
  const totalRevenue = metrics.reduce((sum, m) => sum + m.revenue, 0)
  const totalDeals = metrics.reduce((sum, m) => sum + m.proposalsSigned, 0)
  const avgDealSize = totalDeals > 0 ? totalRevenue / totalDeals : 0

  return {
    totalLeads,
    leadsByStatus,
    pipelineValue: totalRevenue,
    pipelineValueByStatus,
    avgDealSize: Math.round(avgDealSize),
  }
}

export function createAlertRule(
  name: string,
  metric: string,
  condition: 'gt' | 'lt' | 'eq',
  threshold: number,
  cooldownMinutes: number = 60,
): AlertRule {
  const rule: AlertRule = {
    id: randomUUID(),
    name,
    metric,
    condition,
    threshold,
    enabled: true,
    cooldownMinutes,
    lastTriggered: null,
  }

  alertRules.set(rule.id, rule)
  return rule
}

export function getAlertRules(): AlertRule[] {
  return Array.from(alertRules.values())
}

export function evaluateAlertRules(): Alert[] {
  const today = new Date().toISOString().slice(0, 10)
  const metric = dailyMetrics.get(today)

  if (!metric) return []

  const newAlerts: Alert[] = []

  for (const rule of alertRules.values()) {
    if (!rule.enabled) continue

    const value = getMetricValue(metric, rule.metric)
    if (value === null) continue

    let triggered = false
    switch (rule.condition) {
      case 'gt':
        triggered = value > rule.threshold
        break
      case 'lt':
        triggered = value < rule.threshold
        break
      case 'eq':
        triggered = value === rule.threshold
        break
    }

    if (triggered) {
      const now = new Date()
      const lastTriggered = rule.lastTriggered ? new Date(rule.lastTriggered) : null

      if (
        lastTriggered &&
        (now.getTime() - lastTriggered.getTime()) / (1000 * 60) < rule.cooldownMinutes
      ) {
        continue
      }

      const alert: Alert = {
        id: randomUUID(),
        ruleId: rule.id,
        ruleName: rule.name,
        metric: rule.metric,
        value,
        threshold: rule.threshold,
        severity: getSeverity(rule.metric, value, rule.threshold),
        message: `${rule.name}: ${rule.metric} is ${value} (threshold: ${rule.threshold})`,
        acknowledged: false,
        acknowledgedAt: null,
        acknowledgedBy: null,
        createdAt: now.toISOString(),
      }

      alerts.set(alert.id, alert)
      newAlerts.push(alert)

      rule.lastTriggered = now.toISOString()
      alertRules.set(rule.id, rule)
    }
  }

  return newAlerts
}

function getMetricValue(metric: DailyMetric, metricName: string): number | null {
  switch (metricName) {
    case 'p90AuditLatencyMs':
      return metric.p90AuditLatencyMs
    case 'avgAuditLatencyMs':
      return metric.avgAuditLatencyMs
    case 'leadsCaptured':
      return metric.leadsCaptured
    case 'appointmentsBooked':
      return metric.appointmentsBooked
    case 'proposalsSigned':
      return metric.proposalsSigned
    case 'emailsSent':
      return metric.emailsSent
    default:
      return null
  }
}

function getSeverity(
  metricName: string,
  value: number,
  threshold: number,
): 'info' | 'warning' | 'critical' {
  const ratio = value / threshold

  if (metricName === 'p90AuditLatencyMs') {
    if (ratio >= 2) return 'critical'
    if (ratio >= 1.5) return 'warning'
    return 'info'
  }

  if (ratio >= 1.5) return 'critical'
  if (ratio >= 1.2) return 'warning'
  return 'info'
}

export function getAlerts(includeAcknowledged: boolean = false): Alert[] {
  const allAlerts = Array.from(alerts.values())

  if (!includeAcknowledged) {
    return allAlerts.filter((a) => !a.acknowledged)
  }

  return allAlerts
}

export function acknowledgeAlert(alertId: string, acknowledgedBy: string): boolean {
  const alert = alerts.get(alertId)
  if (!alert) return false

  alert.acknowledged = true
  alert.acknowledgedAt = new Date().toISOString()
  alert.acknowledgedBy = acknowledgedBy
  alerts.set(alertId, alert)
  return true
}

export function getMetricsSummary(): {
  today: DailyMetric | undefined
  conversions: ConversionMetrics
  latency: LatencyMetrics
  pipeline: PipelineMetrics
  alerts: Alert[]
} {
  return {
    today: getLatestDailyMetric(),
    conversions: calculateConversionMetrics('30d'),
    latency: calculateLatencyMetrics(),
    pipeline: getPipelineMetrics(),
    alerts: getAlerts(false),
  }
}

export function initializeDefaultAlertRules(): void {
  createAlertRule(
    'High Audit Latency (p90)',
    'p90AuditLatencyMs',
    'gt',
    14400000, // 4 hours in ms
    60,
  )

  createAlertRule('Low Lead Capture', 'leadsCaptured', 'lt', 1, 1440)

  createAlertRule('High Email Bounce Rate', 'emailsSent', 'gt', 100, 60)

  createAlertRule('Duplicate Leads Detected (30d)', 'duplicateLeads', 'gt', 0, 1440)
}

export function checkDuplicateLeadsAlert(duplicateCount: number): Alert | null {
  if (duplicateCount <= 0) return null

  const alert: Alert = {
    id: randomUUID(),
    ruleId: 'duplicate-leads-rule',
    ruleName: 'Duplicate Leads Detected (30d)',
    metric: 'duplicateLeads',
    value: duplicateCount,
    threshold: 0,
    severity: duplicateCount >= 5 ? 'critical' : duplicateCount >= 2 ? 'warning' : 'info',
    message: `${duplicateCount} duplicate lead(s) detected in the last 30 days. Review in the admin dashboard.`,
    acknowledged: false,
    acknowledgedAt: null,
    acknowledgedBy: null,
    createdAt: new Date().toISOString(),
  }

  alerts.set(alert.id, alert)
  return alert
}

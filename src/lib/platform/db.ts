import { join } from 'node:path'

import Database from 'better-sqlite3'

const dbPath = join(process.cwd(), 'dev.db')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  vertical TEXT NOT NULL,
  domain TEXT NOT NULL,
  hero_headline TEXT NOT NULL,
  hero_sub TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  hours TEXT NOT NULL,
  theme_color TEXT NOT NULL,
  services TEXT NOT NULL,
  subscription_plan TEXT NOT NULL,
  billing_status TEXT NOT NULL DEFAULT 'active',
  seo_meta_title TEXT NOT NULL,
  seo_meta_description TEXT NOT NULL,
  seo_schema_type TEXT NOT NULL DEFAULT 'LocalBusiness',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS platform_leads (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  service TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'New',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS platform_bookings (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  service TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS platform_reviews (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  customer TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  rating INTEGER,
  status TEXT NOT NULL DEFAULT 'SMS Sent',
  platform TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_platform_leads_tenant ON platform_leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_platform_leads_status ON platform_leads(status);
CREATE INDEX IF NOT EXISTS idx_platform_bookings_tenant ON platform_bookings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_platform_reviews_tenant ON platform_reviews(tenant_id);
`)

export { db }

export interface TenantRow {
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
  services: string
  subscription_plan: string
  billing_status: string
  seo_meta_title: string
  seo_meta_description: string
  seo_schema_type: string
  created_at: string
  updated_at: string
}

export interface LeadRow {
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

export interface BookingRow {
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

export interface ReviewRow {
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

function rowToTenant(row: TenantRow) {
  return {
    ...row,
    services: JSON.parse(row.services),
  }
}

export function getAllTenants() {
  const rows = db.prepare('SELECT * FROM tenants ORDER BY created_at DESC').all() as TenantRow[]
  return rows.map(rowToTenant)
}

export function getTenantById(id: string) {
  const row = db.prepare('SELECT * FROM tenants WHERE id = ? OR slug = ?').get(id, id) as
    | TenantRow
    | undefined
  return row ? rowToTenant(row) : null
}

export function updateTenant(id: string, data: Record<string, unknown>) {
  const fields = Object.keys(data)
    .map((key) => `${key} = ?`)
    .join(', ')
  const values = Object.values(data)
  values.push(id)
  db.prepare(`UPDATE tenants SET ${fields}, updated_at = datetime('now') WHERE id = ?`).run(
    ...values,
  )
  return getTenantById(id)
}

export function getTenantLeads(tenantId: string) {
  return db
    .prepare('SELECT * FROM platform_leads WHERE tenant_id = ? ORDER BY created_at DESC')
    .all(tenantId) as LeadRow[]
}

export function createLead(data: {
  tenantId: string
  name: string
  phone: string
  email?: string
  service?: string
  message?: string
}) {
  const id = `lead-${Date.now()}`
  db.prepare(`
    INSERT INTO platform_leads (id, tenant_id, name, phone, email, service, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'New', datetime('now'))
  `).run(
    id,
    data.tenantId,
    data.name,
    data.phone,
    data.email || '',
    data.service || 'General Inquiry',
    data.message || '',
  )
  return db.prepare('SELECT * FROM platform_leads WHERE id = ?').get(id) as LeadRow
}

export function updateLeadStatus(id: string, status: string) {
  db.prepare('UPDATE platform_leads SET status = ? WHERE id = ?').run(status, id)
  return db.prepare('SELECT * FROM platform_leads WHERE id = ?').get(id) as LeadRow
}

export function getTenantBookings(tenantId: string) {
  return db
    .prepare('SELECT * FROM platform_bookings WHERE tenant_id = ? ORDER BY date DESC')
    .all(tenantId) as BookingRow[]
}

export function createBooking(data: {
  tenantId: string
  customerName: string
  customerEmail?: string
  service: string
  date: string
  time: string
}) {
  const id = `book-${Date.now()}`
  db.prepare(`
    INSERT INTO platform_bookings (id, tenant_id, customer_name, customer_email, service, date, time, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', datetime('now'))
  `).run(
    id,
    data.tenantId,
    data.customerName,
    data.customerEmail || '',
    data.service,
    data.date,
    data.time,
  )
  return db.prepare('SELECT * FROM platform_bookings WHERE id = ?').get(id) as BookingRow
}

export function getTenantReviews(tenantId: string) {
  return db
    .prepare('SELECT * FROM platform_reviews WHERE tenant_id = ? ORDER BY created_at DESC')
    .all(tenantId) as ReviewRow[]
}

export function createReview(data: {
  tenantId: string
  customer: string
  phone: string
  email?: string
}) {
  const id = `review-${Date.now()}`
  db.prepare(`
    INSERT INTO platform_reviews (id, tenant_id, customer, phone, email, status, platform, created_at)
    VALUES (?, ?, ?, ?, ?, 'SMS Sent', 'Pending', datetime('now'))
  `).run(id, data.tenantId, data.customer, data.phone, data.email || '')
  return db.prepare('SELECT * FROM platform_reviews WHERE id = ?').get(id) as ReviewRow
}

export function getTenantAnalytics(tenantId: string) {
  const leads = db
    .prepare('SELECT COUNT(*) as count FROM platform_leads WHERE tenant_id = ?')
    .get(tenantId) as { count: number }
  const bookings = db
    .prepare('SELECT COUNT(*) as count FROM platform_bookings WHERE tenant_id = ?')
    .get(tenantId) as { count: number }
  const reviews = db
    .prepare('SELECT COUNT(*) as count FROM platform_reviews WHERE tenant_id = ?')
    .get(tenantId) as { count: number }
  const fiveStar = db
    .prepare('SELECT COUNT(*) as count FROM platform_reviews WHERE tenant_id = ? AND rating = 5')
    .get(tenantId) as { count: number }

  return {
    totalVisitors: 1420,
    uniqueVisitors: 1180,
    leadCount: leads.count,
    bookingCount: bookings.count,
    reviewCount: reviews.count,
    fiveStarCount: fiveStar.count,
    conversionRate: leads.count > 0 ? ((leads.count / 1420) * 100).toFixed(1) + '%' : '0%',
    clickToCallClicks: 84,
    clickToTextClicks: 129,
  }
}

export function getTenantBilling(tenantId: string) {
  const tenant = getTenantById(tenantId)
  if (!tenant) return null

  const plan = tenant.subscription_plan
  const amount = plan.includes('499') ? '$499/mo' : plan.includes('249') ? '$249/mo' : '$99/mo'

  return {
    plan: tenant.subscription_plan,
    status: tenant.billing_status,
    nextBillingDate: '2027-01-12',
    amount,
    paymentMethod: 'Visa ending in •••• 4242',
  }
}

export function updateTenantBilling(tenantId: string, plan: string) {
  db.prepare(
    "UPDATE tenants SET subscription_plan = ?, updated_at = datetime('now') WHERE id = ?",
  ).run(plan, tenantId)
  return getTenantById(tenantId)
}

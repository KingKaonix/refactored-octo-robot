import { db } from './db'

export function seedPlatformData() {
  const existingTenants = db.prepare('SELECT COUNT(*) as count FROM tenants').get() as {
    count: number
  }
  if (existingTenants.count > 0) {
    return
  }

  const defaultTenants = [
    {
      id: 'tenant-1',
      name: 'Apex Plumbing & Drain',
      slug: 'apex-plumbing',
      vertical: 'Plumbing & Emergency Services',
      domain: 'apexplumbing.kaosnet.org',
      hero_headline: '24/7 Emergency Plumbers You Can Trust',
      hero_sub: 'Fast response times, upfront pricing, and 100% satisfaction guaranteed.',
      phone: '+1 (555) 382-9100',
      email: 'dispatch@apexplumbing.example',
      address: '124 Main St, Austin, TX',
      hours: 'Mon-Sun: Open 24 Hours',
      theme_color: '#0284c7',
      services: JSON.stringify([
        { title: 'Emergency Leak Repair', price: '$149+' },
        { title: 'Drain Cleaning & Hydro-jetting', price: '$199+' },
        { title: 'Water Heater Replacement', price: '$899+' },
      ]),
      subscription_plan: 'Growth Operations Package ($249/mo)',
      billing_status: 'active',
      seo_meta_title: 'Apex Plumbing & Drain | 24/7 Emergency Plumber in Austin',
      seo_meta_description:
        'Looking for a reliable plumber in Austin? Apex Plumbing offers 24/7 emergency repairs, drain cleaning, and water heater installation. Call now!',
      seo_schema_type: 'Plumber',
    },
    {
      id: 'tenant-2',
      name: 'Precision HVAC & Air',
      slug: 'precision-hvac',
      vertical: 'Heating, Ventilation & AC',
      domain: 'precisionhvac.kaosnet.org',
      hero_headline: 'Keep Your Home Comfortable All Year Round',
      hero_sub: 'Expert AC repair, heating tune-ups, and indoor air quality solutions.',
      phone: '+1 (555) 492-8200',
      email: 'service@precisionhvac.example',
      address: '450 Industrial Pkwy, Dallas, TX',
      hours: 'Mon-Sat: 7:00 AM - 7:00 PM',
      theme_color: '#0d9488',
      services: JSON.stringify([
        { title: 'AC Tune-Up & Inspection', price: '$89' },
        { title: 'Heat Pump Repair', price: '$199+' },
        { title: 'Full System Replacement', price: '$2,499+' },
      ]),
      subscription_plan: 'Enterprise AI Suite ($499/mo)',
      billing_status: 'active',
      seo_meta_title: 'Precision HVAC & Air | AC & Heating Repair Dallas',
      seo_meta_description:
        'Top-rated heating and cooling services in Dallas. Fast diagnostics, skilled technicians, and upfront estimates. Schedule service today!',
      seo_schema_type: 'HVACBusiness',
    },
  ]

  const insertTenant = db.prepare(`
    INSERT INTO tenants (id, name, slug, vertical, domain, hero_headline, hero_sub, phone, email, address, hours, theme_color, services, subscription_plan, billing_status, seo_meta_title, seo_meta_description, seo_schema_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  for (const tenant of defaultTenants) {
    insertTenant.run(
      tenant.id,
      tenant.name,
      tenant.slug,
      tenant.vertical,
      tenant.domain,
      tenant.hero_headline,
      tenant.hero_sub,
      tenant.phone,
      tenant.email,
      tenant.address,
      tenant.hours,
      tenant.theme_color,
      tenant.services,
      tenant.subscription_plan,
      tenant.billing_status,
      tenant.seo_meta_title,
      tenant.seo_meta_description,
      tenant.seo_schema_type,
    )
  }

  const defaultLeads = [
    {
      id: 'lead-1',
      tenantId: 'tenant-1',
      name: 'John Doe',
      phone: '+15551234567',
      email: 'john@example.com',
      service: 'Emergency Leak Repair',
      message: 'Main pipe burst under kitchen sink, need help ASAP!',
      status: 'New',
    },
    {
      id: 'lead-2',
      tenantId: 'tenant-2',
      name: 'Sarah Smith',
      phone: '+15559876543',
      email: 'sarah@example.com',
      service: 'AC Tune-Up & Inspection',
      message: 'AC unit is blowing warm air.',
      status: 'Contacted',
    },
  ]

  const insertLead = db.prepare(`
    INSERT INTO platform_leads (id, tenant_id, name, phone, email, service, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `)

  for (const lead of defaultLeads) {
    insertLead.run(
      lead.id,
      lead.tenantId,
      lead.name,
      lead.phone,
      lead.email,
      lead.service,
      lead.message,
      lead.status,
    )
  }

  const defaultBookings = [
    {
      id: 'book-1',
      tenantId: 'tenant-1',
      customerName: 'Robert Johnson',
      customerEmail: 'robert@example.com',
      service: 'Water Heater Replacement',
      date: '2026-12-15',
      time: '10:00 AM',
      status: 'confirmed',
    },
  ]

  const insertBooking = db.prepare(`
    INSERT INTO platform_bookings (id, tenant_id, customer_name, customer_email, service, date, time, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `)

  for (const booking of defaultBookings) {
    insertBooking.run(
      booking.id,
      booking.tenantId,
      booking.customerName,
      booking.customerEmail,
      booking.service,
      booking.date,
      booking.time,
      booking.status,
    )
  }

  const defaultReviews = [
    {
      id: 'review-1',
      tenantId: 'tenant-1',
      customer: 'Sarah Connor',
      phone: '+15550144',
      email: 'sarah@example.com',
      rating: 5,
      status: 'Review Left',
      platform: 'Google',
    },
    {
      id: 'review-2',
      tenantId: 'tenant-2',
      customer: 'Kyle Reese',
      phone: '+15550155',
      email: 'kyle@example.com',
      rating: 4,
      status: 'SMS Sent',
      platform: 'Pending',
    },
  ]

  const insertReview = db.prepare(`
    INSERT INTO platform_reviews (id, tenant_id, customer, phone, email, rating, status, platform, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `)

  for (const review of defaultReviews) {
    insertReview.run(
      review.id,
      review.tenantId,
      review.customer,
      review.phone,
      review.email,
      review.rating,
      review.status,
      review.platform,
    )
  }

  console.log('Platform data seeded successfully')
}

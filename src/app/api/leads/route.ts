import { NextResponse } from 'next/server'

import { queueAuditJob } from '@/lib/audit-queue'
import { emailService } from '@/lib/email'
import { triggerEnrichment } from '@/lib/enrichment'
import { createLead, findDuplicateLead, addEnrichmentEvent } from '@/lib/leads'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      name,
      email,
      phone,
      businessName,
      website,
      county,
      source,
      tenantId,
      refClientId,
      utmParams,
    } = body

    // Validation
    if (!name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    if (!email?.trim()) return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    if (!email.includes('@'))
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    if (!businessName?.trim())
      return NextResponse.json({ error: 'Business name is required' }, { status: 400 })
    if (!county?.trim()) return NextResponse.json({ error: 'County is required' }, { status: 400 })

    // Check for duplicate lead (same email + business within 30 days)
    const existing = findDuplicateLead(email.trim().toLowerCase(), businessName.trim())
    if (existing) {
      // Merge enrichment data if any
      if (existing.enrichmentData) {
        // Re-trigger audit if >7 days old
        const created = new Date(existing.createdAt)
        const daysSince = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)
        if (daysSince > 7) {
          queueAuditJob({
            leadId: existing.id,
            businessName: existing.businessName,
            website: existing.website,
            county: existing.county,
            priority: 2,
          })
        }
      }
      // Don't send duplicate Day 0 email
      addEnrichmentEvent(existing.id, 'DUPLICATE_SUBMIT', { email, businessName }, true)

      return NextResponse.json({
        leadId: existing.id,
        status: existing.status,
        message: 'Lead already exists, enrichment merged',
      })
    }

    // Create new lead
    const lead = createLead({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || undefined,
      businessName: businessName.trim(),
      website: website?.trim() || undefined,
      county: county.trim(),
      source: source || 'rankings-widget',
      tenantId: tenantId || undefined,
    })

    // Tag referral leads with referring client and UTM params
    if (refClientId || utmParams) {
      addEnrichmentEvent(
        lead.id,
        'REFERRAL_LEAD',
        {
          refClientId: refClientId || null,
          utmParams: utmParams || null,
        },
        true,
      )
    }

    // Send confirmation email (Day 0)
    try {
      await emailService.sendConfirmation({
        id: lead.id,
        email: lead.email,
        name: lead.name,
        businessName: lead.businessName,
        county: lead.county,
      })
      addEnrichmentEvent(lead.id, 'EMAIL_SENT', { type: 'confirmation', day: 0 }, true)
    } catch (emailError: unknown) {
      console.error('Failed to send confirmation email:', emailError)
      addEnrichmentEvent(
        lead.id,
        'EMAIL_SENT',
        { type: 'confirmation', day: 0 },
        false,
        String(emailError),
      )
    }

    // Trigger enrichment pipeline
    triggerEnrichment(lead.id)

    // Queue audit generation
    queueAuditJob({
      leadId: lead.id,
      businessName: lead.businessName,
      website: lead.website,
      county: lead.county,
      priority: 2,
    })

    return NextResponse.json({
      leadId: lead.id,
      status: lead.status,
      message: 'Audit started! Check your email for confirmation.',
    })
  } catch (error: unknown) {
    console.error('Lead creation error:', error)
    return NextResponse.json({ error: String(error) || 'Failed to create lead' }, { status: 500 })
  }
}

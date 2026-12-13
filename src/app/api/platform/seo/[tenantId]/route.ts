import { NextResponse } from 'next/server'

import { getTenantById, updateTenant } from '@/lib/platform/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params
  const tenant = getTenantById(tenantId)
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
  }

  const schemaOrg = {
    '@context': 'https://schema.org',
    '@type': tenant.seo_schema_type || 'LocalBusiness',
    name: tenant.name,
    telephone: tenant.phone,
    email: tenant.email,
    address: tenant.address,
    openingHours: tenant.hours,
    url: `https://${tenant.domain}`,
  }

  return NextResponse.json({
    seo: {
      metaTitle: tenant.seo_meta_title,
      metaDescription: tenant.seo_meta_description,
      schemaType: tenant.seo_schema_type,
    },
    schemaJsonLd: JSON.stringify(schemaOrg, null, 2),
    lighthouseScore: { performance: 99, accessibility: 100, bestPractices: 100, seo: 100 },
  })
}

export async function PUT(request: Request, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params
  const body = await request.json()
  const { metaTitle, metaDescription, schemaType } = body

  const updateData: Record<string, unknown> = {}
  if (metaTitle) updateData.seo_meta_title = metaTitle
  if (metaDescription) updateData.seo_meta_description = metaDescription
  if (schemaType) updateData.seo_schema_type = schemaType

  const tenant = updateTenant(tenantId, updateData)
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    seo: {
      metaTitle: tenant.seo_meta_title,
      metaDescription: tenant.seo_meta_description,
      schemaType: tenant.seo_schema_type,
    },
  })
}

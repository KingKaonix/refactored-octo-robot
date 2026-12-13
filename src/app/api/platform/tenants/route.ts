import { NextResponse } from 'next/server'

import { getAllTenants } from '@/lib/platform/db'

export async function GET() {
  const tenants = getAllTenants()
  return NextResponse.json(tenants)
}

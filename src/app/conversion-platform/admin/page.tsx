import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'

export default function TenantAdminPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Multi-Tenant Administration</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Manage local business tenants, branding, custom domains, and business profiles.
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-6">
            <h3 className="mb-2 text-xl font-semibold">Apex Plumbing & Drain</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Slug: apex-plumbing | Status: Active
            </p>
            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Manage Tenant
            </button>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <h3 className="mb-2 text-xl font-semibold">Precision HVAC & Air</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Slug: precision-hvac | Status: Active
            </p>
            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Manage Tenant
            </button>
          </div>
        </div>
      </main>
      <FooterCtaLuminary />
    </div>
  )
}

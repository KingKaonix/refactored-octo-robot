import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Analytics & Performance</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Real-time tracking of visitor traffic, conversion rates, click-to-call, and click-to-text
          interactions.
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="rounded-xl border bg-card p-6">
            <p className="text-sm text-muted-foreground">Total Visitors</p>
            <h3 className="mt-2 text-3xl font-bold">12,480</h3>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <p className="text-sm text-muted-foreground">Conversion Rate</p>
            <h3 className="mt-2 text-3xl font-bold">8.4%</h3>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <p className="text-sm text-muted-foreground">Click-to-Call</p>
            <h3 className="mt-2 text-3xl font-bold">412</h3>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <p className="text-sm text-muted-foreground">Form Leads</p>
            <h3 className="mt-2 text-3xl font-bold">295</h3>
          </div>
        </div>
      </main>
      <FooterCtaLuminary />
    </div>
  )
}

import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'

export default function BookingsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Booking Entry Points</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Appointment scheduling and calendar tracking for local service dispatch.
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border bg-card p-6">
            <h3 className="mb-2 text-lg font-semibold">Water Heater Inspection</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Customer: Sarah Connor | Date: Dec 15, 2026 - 10:00 AM
            </p>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Confirmed
            </span>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <h3 className="mb-2 text-lg font-semibold">HVAC Tune-up</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Customer: John Reese | Date: Dec 16, 2026 - 02:00 PM
            </p>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Confirmed
            </span>
          </div>
        </div>
      </main>
      <FooterCtaLuminary />
    </div>
  )
}

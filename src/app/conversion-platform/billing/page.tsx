import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'
import { PricingLuminary } from '@/components/pricing-luminary'

export default function BillingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="py-16">
        <div className="mx-auto mb-12 max-w-7xl px-4 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight">
            Recurring Billing & Subscriptions
          </h1>
          <p className="text-lg text-muted-foreground">
            Stripe-powered subscription tiers for local service contractors.
          </p>
        </div>
        <PricingLuminary />
      </main>
      <FooterCtaLuminary />
    </div>
  )
}

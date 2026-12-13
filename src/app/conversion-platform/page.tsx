import { FaqLuminary } from '@/components/faq-luminary'
import { FeaturesLuminary } from '@/components/features-luminary'
import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'
import { HeroLuminary } from '@/components/hero-luminary'
import { LogoTicker } from '@/components/logo-ticker'
import { PricingLuminary } from '@/components/pricing-luminary'
import { SilkDivider } from '@/components/silk-divider'
import { TestimonialsLuminary } from '@/components/testimonials-luminary'

export default function ConversionPlatformPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      <HeaderLuminary />
      <main>
        <HeroLuminary />
        <LogoTicker />
        <SilkDivider />
        <FeaturesLuminary />
        <SilkDivider />
        <PricingLuminary />
        <SilkDivider />
        <TestimonialsLuminary />
        <SilkDivider />
        <FaqLuminary />
      </main>
      <FooterCtaLuminary />
    </div>
  )
}

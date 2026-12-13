import { PlatformFeatures } from '@/components/platform/PlatformFeatures'
import { PlatformFooter } from '@/components/platform/PlatformFooter'
import { PlatformHero } from '@/components/platform/PlatformHero'
import { PlatformNav } from '@/components/platform/PlatformNav'
import { PlatformPricing } from '@/components/platform/PlatformPricing'
import { createMetadata } from '@/lib/metadata'

export const metadata = createMetadata({
  title: 'Platform',
  path: '/platform',
})

export default function PlatformPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PlatformNav />
      <main>
        <PlatformHero />
        <PlatformFeatures />
        <PlatformPricing />
        <PlatformFooter />
      </main>
    </div>
  )
}

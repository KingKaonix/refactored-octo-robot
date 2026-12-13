import { CMSDashboard } from '@/components/platform/cms/CMSDashboard'
import { PlatformNav } from '@/components/platform/PlatformNav'
import { createMetadata } from '@/lib/metadata'

export const metadata = createMetadata({
  title: 'CMS & SEO',
  path: '/platform/cms',
})

export default function CMSPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PlatformNav />
      <main className="luminary-section">
        <div className="luminary-container">
          <CMSDashboard />
        </div>
      </main>
    </div>
  )
}

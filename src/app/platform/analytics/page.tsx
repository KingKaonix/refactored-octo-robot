import { AnalyticsDashboard } from '@/components/platform/analytics/AnalyticsDashboard'
import { PlatformNav } from '@/components/platform/PlatformNav'
import { createMetadata } from '@/lib/metadata'

export const metadata = createMetadata({
  title: 'Analytics',
  path: '/platform/analytics',
})

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PlatformNav />
      <main className="luminary-section">
        <div className="luminary-container">
          <AnalyticsDashboard />
        </div>
      </main>
    </div>
  )
}

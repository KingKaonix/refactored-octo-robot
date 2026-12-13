import { PlatformNav } from '@/components/platform/PlatformNav'
import { ReviewsDashboard } from '@/components/platform/reviews/ReviewsDashboard'
import { createMetadata } from '@/lib/metadata'

export const metadata = createMetadata({
  title: 'Review Automation',
  path: '/platform/reviews',
})

export default function ReviewsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PlatformNav />
      <main className="luminary-section">
        <div className="luminary-container">
          <ReviewsDashboard />
        </div>
      </main>
    </div>
  )
}

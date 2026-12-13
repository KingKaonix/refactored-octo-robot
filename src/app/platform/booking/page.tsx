import { BookingDashboard } from '@/components/platform/booking/BookingDashboard'
import { PlatformNav } from '@/components/platform/PlatformNav'
import { createMetadata } from '@/lib/metadata'

export const metadata = createMetadata({
  title: 'Booking Portal',
  path: '/platform/booking',
})

export default function BookingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PlatformNav />
      <main className="luminary-section">
        <div className="luminary-container">
          <BookingDashboard />
        </div>
      </main>
    </div>
  )
}

import { AIReceptionistDashboard } from '@/components/platform/ai-receptionist/AIReceptionistDashboard'
import { PlatformNav } from '@/components/platform/PlatformNav'
import { createMetadata } from '@/lib/metadata'

export const metadata = createMetadata({
  title: 'AI Receptionist',
  path: '/platform/ai-receptionist',
})

export default function AIReceptionistPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PlatformNav />
      <main className="luminary-section">
        <div className="luminary-container">
          <AIReceptionistDashboard />
        </div>
      </main>
    </div>
  )
}

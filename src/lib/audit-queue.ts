import { addEnrichmentEvent, updateLeadStatus } from './leads'
import { processNurtureJobs, scheduleNurtureSequence } from './nurture'

export interface AuditJobData {
  leadId: string
  businessName: string
  website: string | null
  county: string
  priority: number // 1 = highest (paid clients), 2 = leads by capture time
}

const auditQueue: AuditJobData[] = []
let isProcessing = false

export function queueAuditJob(data: AuditJobData): void {
  auditQueue.push(data)
  // Sort by priority (1 first), then by queue order
  auditQueue.sort((a, b) => a.priority - b.priority)
  processQueue()
}

async function processQueue(): Promise<void> {
  if (isProcessing || auditQueue.length === 0) return

  isProcessing = true

  const jobs = [...auditQueue]
  auditQueue.length = 0

  await Promise.all(jobs.map((job) => runAuditJob(job)))

  isProcessing = false
}

async function runAuditJob(job: AuditJobData): Promise<void> {
  const { leadId } = job

  try {
    updateLeadStatus(leadId, 'AUDIT_GENERATING')
    addEnrichmentEvent(
      leadId,
      'AUDIT_TRIGGERED',
      {
        businessName: job.businessName,
        county: job.county,
        priority: job.priority,
      },
      true,
    )

    // In production, this would call the audit engine (Story 3)
    // For now, simulate audit completion after delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Mock audit result
    const auditResult = {
      leadId,
      pagesCrawled: 127,
      keywordsAnalyzed: 20,
      competitorsCompared: 5,
      technicalIssues: 12,
      onPageIssues: 8,
      localIssues: 5,
      competitorGaps: 15,
      generatedAt: new Date().toISOString(),
    }

    addEnrichmentEvent(leadId, 'AUDIT_COMPLETED', auditResult, true)
    updateLeadStatus(leadId, 'REPORT_DELIVERED')
    scheduleNurtureSequence(leadId, new Date().toISOString())
    addEnrichmentEvent(leadId, 'REPORT_DELIVERED', { auditResult }, true)
    void processNurtureJobs().catch((error: unknown) => {
      console.error(`Initial nurture send failed for lead ${leadId}:`, String(error))
    })

    // Trigger report generation (Story 4)
    console.log(`Audit completed for lead ${leadId}: ${JSON.stringify(auditResult)}`)
  } catch (error: unknown) {
    addEnrichmentEvent(leadId, 'AUDIT_FAILED', { error: String(error) }, false, String(error))
    updateLeadStatus(leadId, 'NEW') // Reset for retry
    console.error(`Audit failed for lead ${leadId}:`, String(error))
  }
}

export function getQueueStatus(): { pending: number; processing: boolean; jobs: AuditJobData[] } {
  return {
    pending: auditQueue.length,
    processing: isProcessing,
    jobs: [...auditQueue],
  }
}

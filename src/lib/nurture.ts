import { createHmac, timingSafeEqual } from 'node:crypto'

import { emailService } from './email'
import {
  addEnrichmentEvent,
  findLeadById,
  findLeadsNeedingNurture as findLeadsNeedingNurtureFromLeads,
  getNurtureStatus,
  markLeadEmailInvalid,
  mergeEnrichmentData,
  optOutLead as markLeadOptedOut,
  scheduleNurture,
  type NurtureJob,
} from './leads'

export type NurtureEmail = Pick<NurtureJob, 'day' | 'subject' | 'template'>
export type NurtureJobData = NurtureJob

const TOKEN_VERSION = 'v1'
const RETRY_DELAYS_MS = [60_000, 300_000, 900_000]
let processingPromise: Promise<number> | null = null

function tokenSecret(): string {
  if (process.env.NURTURE_TOKEN_SECRET) return process.env.NURTURE_TOKEN_SECRET
  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test')
    return 'development-nurture-token-secret'
  throw new Error('NURTURE_TOKEN_SECRET is required outside development and test environments')
}

export function generateOptOutToken(leadId: string): string {
  const signature = createHmac('sha256', tokenSecret()).update(leadId).digest('base64url')
  return `${TOKEN_VERSION}.${Buffer.from(leadId).toString('base64url')}.${signature}`
}

function verifyOptOutToken(token: string): string | null {
  const [version, encodedLeadId, signature] = token.split('.')
  if (version !== TOKEN_VERSION || !encodedLeadId || !signature) return null
  const leadId = Buffer.from(encodedLeadId, 'base64url').toString()
  const expected = createHmac('sha256', tokenSecret()).update(leadId).digest('base64url')
  if (
    signature.length !== expected.length ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  )
    return null
  return leadId
}

export function scheduleNurtureSequence(leadId: string, reportDeliveredAt: string): void {
  scheduleNurture(leadId, reportDeliveredAt)
}

function canRetry(job: NurtureJob, now: Date): boolean {
  if (job.status === 'pending') return new Date(job.scheduledAt) <= now
  if (job.status !== 'failed' || (job.attempts ?? 0) >= 3) return false
  return !job.nextAttemptAt || new Date(job.nextAttemptAt) <= now
}

export function processNurtureJobs(): Promise<number> {
  if (processingPromise) return processingPromise
  processingPromise = processNurtureJobsInternal().finally(() => {
    processingPromise = null
  })
  return processingPromise
}

async function processNurtureJobsInternal(): Promise<number> {
  let sentCount = 0
  for (const lead of findLeadsNeedingNurtureFromLeads()) {
    const status = getNurtureStatus(lead.id)
    if (!status || status.optedOut) continue
    let changed = false
    for (const job of status.jobs) {
      if (!canRetry(job, new Date())) continue
      const currentLead = findLeadById(lead.id)
      if (
        !currentLead ||
        currentLead.status === 'OPTED_OUT' ||
        currentLead.status === 'EMAIL_INVALID'
      )
        break
      const attempts = (job.attempts ?? 0) + 1
      try {
        // The sequence is ordered so a mid-run opt-out is observed before the next send.
        // eslint-disable-next-line no-await-in-loop
        await sendNurtureEmail(currentLead.id, job)
        job.status = 'sent'
        job.sentAt = new Date().toISOString()
        job.error = undefined
        job.nextAttemptAt = undefined
        sentCount++
      } catch (error) {
        job.status = 'failed'
        job.attempts = attempts
        job.error = error instanceof Error ? error.message : String(error)
        job.nextAttemptAt =
          attempts < 3
            ? new Date(Date.now() + RETRY_DELAYS_MS[attempts - 1]).toISOString()
            : undefined
        addEnrichmentEvent(
          currentLead.id,
          'NURTURE_EMAIL_FAILED',
          { day: job.day, attempts },
          false,
          job.error,
        )
      }
      job.attempts = attempts
      changed = true
    }
    const latestLead = findLeadById(lead.id)
    const latestStatus = getNurtureStatus(lead.id)
    if (
      changed &&
      latestLead &&
      latestStatus &&
      !latestStatus.optedOut &&
      latestLead.status !== 'EMAIL_INVALID'
    )
      mergeEnrichmentData(lead.id, { nurtureJobs: status.jobs })
  }
  return sentCount
}

async function sendNurtureEmail(leadId: string, job: NurtureJob): Promise<void> {
  const lead = findLeadById(leadId)
  if (!lead) throw new Error('Lead not found')
  if (lead.status === 'OPTED_OUT' || lead.enrichmentData?.optedOut === true)
    throw new Error('Lead has opted out')
  if (lead.status === 'EMAIL_INVALID') throw new Error('Email invalid')
  const optOutUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/api/nurture/optout?token=${generateOptOutToken(leadId)}`
  const emailLeadData = {
    id: lead.id,
    email: lead.email,
    name: lead.name,
    businessName: lead.businessName,
    auditScope: ['Technical SEO', 'On-Page SEO', 'Local Signals', 'Competitive Gap'],
    dataSources: [
      'Google Search Console',
      'Google Business Profile',
      'SERP APIs',
      'Third-party directories',
    ],
    deliveryWindow: '4 hours',
    optOutUrl,
    auditFindings:
      lead.enrichmentData?.auditResult && typeof lead.enrichmentData.auditResult === 'object'
        ? (lead.enrichmentData.auditResult as Record<string, unknown>)
        : null,
  }
  switch (job.template) {
    case 'day0':
      await emailService.sendNurtureDay0(emailLeadData)
      break
    case 'day2':
      await emailService.sendNurtureDay2(emailLeadData)
      break
    case 'day5':
      await emailService.sendNurtureDay5(emailLeadData)
      break
    case 'day10':
      await emailService.sendNurtureDay10(emailLeadData)
      break
    case 'day14':
      await emailService.sendNurtureDay14(emailLeadData)
      break
  }
  addEnrichmentEvent(leadId, 'NURTURE_EMAIL_SENT', { day: job.day, template: job.template }, true)
}

export function handleHardBounce(leadId: string): boolean {
  return markLeadEmailInvalid(leadId) !== null
}

export async function optOutLead(
  token: string,
): Promise<{ success: boolean; leadId?: string; error?: string }> {
  const leadId = verifyOptOutToken(token)
  if (!leadId) return { success: false, error: 'Invalid opt-out token' }
  const lead = markLeadOptedOut(leadId)
  if (!lead) return { success: false, error: 'Lead not found' }
  try {
    await emailService.sendOptOutConfirmation({ email: lead.email, name: lead.name })
  } catch (error) {
    addEnrichmentEvent(leadId, 'OPT_OUT_CONFIRMATION_FAILED', null, false, String(error))
  }
  return { success: true, leadId }
}

export { findLeadsNeedingNurtureFromLeads as findLeadsNeedingNurture }

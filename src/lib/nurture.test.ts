import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET as scheduleGet } from '@/app/api/nurture/schedule/route'
import { db } from '@/lib/db'
import { emailService } from '@/lib/email'
import {
  createLead,
  getNurtureStatus,
  markLeadEmailInvalid,
  mergeEnrichmentData,
  optOutLead as markLeadOptedOut,
  scheduleNurture,
} from '@/lib/leads'
import { generateOptOutToken, optOutLead, processNurtureJobs } from '@/lib/nurture'

function newLead() {
  return createLead({
    name: 'Test Owner',
    email: `nurture-${crypto.randomUUID()}@example.com`,
    businessName: 'Test Business',
    county: 'Test County',
  })
}

function dueDate(daysAgo = 15) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString()
}

describe('nurture sequence', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    db.prepare("DELETE FROM leads WHERE email LIKE 'nurture-%@example.com'").run()
  })

  it('schedules all five emails relative to report delivery and does not duplicate enrollment', () => {
    const lead = newLead()
    const deliveredAt = '2026-12-01T12:00:00.000Z'
    const jobs = scheduleNurture(lead.id, deliveredAt)

    expect(jobs.map((job) => job.day)).toEqual([0, 2, 5, 10, 14])
    expect(jobs[1]?.scheduledAt).toBe('2026-12-03T12:00:00.000Z')
    expect(scheduleNurture(lead.id, deliveredAt)).toHaveLength(5)
    expect(getNurtureStatus(lead.id)?.enrolled).toBe(true)
  })

  it('uses fixed 24-hour offsets and serializes overlapping processing calls', async () => {
    const lead = newLead()
    const jobs = scheduleNurture(lead.id, '2026-03-08T07:00:00.000Z')
    expect(jobs[1]?.scheduledAt).toBe('2026-03-10T07:00:00.000Z')

    const day0 = vi
      .spyOn(emailService, 'sendNurtureDay0')
      .mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 10)))
    const first = processNurtureJobs()
    const second = processNurtureJobs()
    expect(await Promise.all([first, second])).toEqual([5, 5])
    expect(day0).toHaveBeenCalledOnce()
  })

  it('requires the configured scheduler bearer secret', async () => {
    const previousSecret = process.env.NURTURE_CRON_SECRET
    delete process.env.NURTURE_CRON_SECRET
    expect((await scheduleGet(new Request('http://localhost/api/nurture/schedule'))).status).toBe(
      401,
    )

    process.env.NURTURE_CRON_SECRET = 'test-cron-secret'
    try {
      const response = await scheduleGet(
        new Request('http://localhost/api/nurture/schedule', {
          headers: { Authorization: 'Bearer test-cron-secret' },
        }),
      )
      expect(response.status).toBe(200)
    } finally {
      if (previousSecret === undefined) delete process.env.NURTURE_CRON_SECRET
      else process.env.NURTURE_CRON_SECRET = previousSecret
    }
  })

  it('sends every scheduled day with the required dynamic content', async () => {
    const lead = newLead()
    mergeEnrichmentData(lead.id, {
      auditResult: { topFindings: ['Missing titles', 'Slow pages', 'Weak citations'] },
    })
    scheduleNurture(lead.id, dueDate())
    const day0 = vi.spyOn(emailService, 'sendNurtureDay0').mockResolvedValue()
    const day2 = vi.spyOn(emailService, 'sendNurtureDay2').mockResolvedValue()
    const day5 = vi.spyOn(emailService, 'sendNurtureDay5').mockResolvedValue()
    const day10 = vi.spyOn(emailService, 'sendNurtureDay10').mockResolvedValue()
    const day14 = vi.spyOn(emailService, 'sendNurtureDay14').mockResolvedValue()

    expect(await processNurtureJobs()).toBe(5)
    expect(day0).toHaveBeenCalledWith(
      expect.objectContaining({ auditFindings: expect.any(Object) }),
    )
    expect(day2).toHaveBeenCalledOnce()
    expect(day5).toHaveBeenCalledOnce()
    expect(day10).toHaveBeenCalledOnce()
    expect(day14).toHaveBeenCalledOnce()
    expect(getNurtureStatus(lead.id)?.jobs.every((job) => job.status === 'sent')).toBe(true)
  })

  it('renders each nurture template through the console provider', async () => {
    const lead = {
      id: 'lead-<id>',
      email: 'owner@example.com',
      name: 'Owner <script>alert(1)</script>',
      businessName: 'Business & Sons',
      auditScope: ['Technical SEO'],
      dataSources: ['Audit <source>'],
      deliveryWindow: '4 hours',
      auditFindings: { topFindings: ['Missing <title> tag'] },
      optOutUrl: 'https://example.com/optout?token=a&next=b',
    }
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const previousCalcomUrl = process.env.CALCOM_URL
    process.env.CALCOM_URL = 'https://cal.example/book?source=nurture&day=5'

    try {
      const body = async (send: () => Promise<void>) => {
        await send()
        return String(log.mock.calls.at(-1)?.[0])
      }
      const day0 = await body(() => emailService.sendNurtureDay0(lead))
      const day2 = await body(() => emailService.sendNurtureDay2(lead))
      const day5 = await body(() => emailService.sendNurtureDay5(lead))
      const day10 = await body(() => emailService.sendNurtureDay10(lead))
      const day14 = await body(() => emailService.sendNurtureDay14(lead))

      expect(day0).toContain('Missing &lt;title&gt; tag')
      expect(day0).toContain('https://example.com/optout?token=a&amp;next=b')
      expect(day0).toContain('Owner &lt;script&gt;alert(1)&lt;/script&gt;')
      expect(day2).toContain('3 quick wins')
      expect(day5).toContain('https://cal.example/book?source=nurture&amp;day=5')
      expect(day10).toContain('Anonymized] HVAC Company')
      expect(day14).toContain('2 new implementation clients per month')
    } finally {
      if (previousCalcomUrl === undefined) delete process.env.CALCOM_URL
      else process.env.CALCOM_URL = previousCalcomUrl
    }
  })

  it('cancels pending jobs and sends confirmation after opt-out', async () => {
    const lead = newLead()
    scheduleNurture(lead.id, new Date().toISOString())
    const confirmation = vi.spyOn(emailService, 'sendOptOutConfirmation').mockResolvedValue()

    const result = await optOutLead(generateOptOutToken(lead.id))

    expect(result.success).toBe(true)
    expect(confirmation).toHaveBeenCalledWith({ email: lead.email, name: lead.name })
    expect(getNurtureStatus(lead.id)?.optedOut).toBe(true)
    expect(getNurtureStatus(lead.id)?.jobs.every((job) => job.status === 'cancelled')).toBe(true)
    expect(scheduleNurture(lead.id, new Date().toISOString())).toEqual([])
  })

  it('cancels a failed job too when a lead opts out mid-sequence', async () => {
    const lead = newLead()
    scheduleNurture(lead.id, dueDate())
    mergeEnrichmentData(lead.id, {
      nurtureJobs: getNurtureStatus(lead.id)?.jobs.map((job, index) =>
        index === 0 ? Object.assign({}, job, { status: 'failed' as const, attempts: 1 }) : job,
      ),
    })
    vi.spyOn(emailService, 'sendOptOutConfirmation').mockResolvedValue()

    await optOutLead(generateOptOutToken(lead.id))

    expect(getNurtureStatus(lead.id)?.jobs.every((job) => job.status === 'cancelled')).toBe(true)
  })

  it('pauses pending jobs and marks the lead invalid on hard bounce', () => {
    const lead = newLead()
    scheduleNurture(lead.id, new Date().toISOString())

    const updated = markLeadEmailInvalid(lead.id)

    expect(updated?.status).toBe('EMAIL_INVALID')
    expect(getNurtureStatus(lead.id)?.jobs.every((job) => job.status === 'cancelled')).toBe(true)
  })

  it('retries a provider failure up to three times', async () => {
    const lead = newLead()
    scheduleNurture(lead.id, dueDate(1))
    const send = vi
      .spyOn(emailService, 'sendNurtureDay0')
      .mockRejectedValue(new Error('provider down'))

    expect(await processNurtureJobs()).toBe(0)
    const retryDue = async () => {
      const jobs = getNurtureStatus(lead.id)?.jobs ?? []
      mergeEnrichmentData(lead.id, {
        nurtureJobs: jobs.map((job) =>
          Object.assign({}, job, { nextAttemptAt: new Date(0).toISOString() }),
        ),
      })
      return processNurtureJobs()
    }
    expect(await retryDue()).toBe(0)
    expect(await retryDue()).toBe(0)

    const failed = getNurtureStatus(lead.id)?.jobs[0]
    expect(failed?.status).toBe('failed')
    expect(failed?.attempts).toBe(3)
    expect(failed?.nextAttemptAt).toBeUndefined()
    expect(send).toHaveBeenCalledTimes(3)
  })

  it('stops remaining emails when a lead opts out during processing', async () => {
    const lead = newLead()
    scheduleNurture(lead.id, dueDate())
    vi.spyOn(emailService, 'sendOptOutConfirmation').mockResolvedValue()
    vi.spyOn(emailService, 'sendNurtureDay0').mockImplementation(async () => {
      await optOutLead(generateOptOutToken(lead.id))
    })
    const laterDays = [
      vi.spyOn(emailService, 'sendNurtureDay2'),
      vi.spyOn(emailService, 'sendNurtureDay5'),
      vi.spyOn(emailService, 'sendNurtureDay10'),
      vi.spyOn(emailService, 'sendNurtureDay14'),
    ]

    await processNurtureJobs()

    expect(laterDays.every((send) => send.mock.calls.length === 0)).toBe(true)
    expect(
      getNurtureStatus(lead.id)
        ?.jobs.slice(1)
        .every((job) => job.status === 'cancelled'),
    ).toBe(true)
  })

  it('does not accept a forged opt-out token or re-enroll an opted-out lead', async () => {
    const result = await optOutLead(generateOptOutToken('missing-lead'))
    expect(result.success).toBe(false)
    expect(markLeadOptedOut('missing-lead')).toBeNull()

    const lead = newLead()
    markLeadOptedOut(lead.id)
    expect(scheduleNurture(lead.id, new Date().toISOString())).toEqual([])
  })
})

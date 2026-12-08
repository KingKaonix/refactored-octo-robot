import { findLeadById, updateLeadStatus, addEnrichmentEvent, updateEnrichmentData, findAllLeads, findLeadsNeedingNurture as findLeadsNeedingNurtureFromLeads } from './leads';
import { emailService } from './email';

export interface NurtureEmail {
  day: number;
  subject: string;
  template: 'day0' | 'day2' | 'day5' | 'day10' | 'day14';
}

export interface NurtureJobData {
  leadId: string;
  day: number;
  subject: string;
  template: 'day0' | 'day2' | 'day5' | 'day10' | 'day14';
  scheduledAt: string;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  sentAt?: string;
  error?: string;
  cancelledAt?: string;
}

const NURTURE_SCHEDULE: NurtureEmail[] = [
  { day: 0, subject: 'Your SEO Audit Scope & What We Found', template: 'day0' },
  { day: 2, subject: '3 Quick Wins You Can Implement Today', template: 'day2' },
  { day: 5, subject: 'Book Your 15-Minute Report Walkthrough', template: 'day5' },
  { day: 10, subject: 'How a Similar Business Improved 8 Spots in 90 Days', template: 'day10' },
  { day: 14, subject: 'Last Chance: 2 Spots Left This Month', template: 'day14' },
];

function generateOptOutToken(leadId: string): string {
  return Buffer.from(`${leadId}:${Date.now()}`).toString('base64url');
}

function verifyOptOutToken(token: string): { leadId: string; valid: boolean } {
  try {
    const decoded = Buffer.from(token, 'base64url').toString();
    const [leadId] = decoded.split(':');
    return { leadId, valid: true };
  } catch {
    return { leadId: '', valid: false };
  }
}

export function scheduleNurtureSequence(leadId: string, reportDeliveredAt: string): void {
  const lead = findLeadById(leadId);
  if (!lead) return;

  updateLeadStatus(leadId, 'NURTURING');
  addEnrichmentEvent(leadId, 'NURTURE_SEQUENCE_STARTED', { reportDeliveredAt }, true);

  const existingJobs: NurtureJobData[] = Array.isArray(lead.enrichmentData?.nurtureJobs) 
    ? lead.enrichmentData.nurtureJobs 
    : [];
  
  for (const nurtureEmail of NURTURE_SCHEDULE) {
    const scheduledAt = new Date(reportDeliveredAt);
    scheduledAt.setDate(scheduledAt.getDate() + nurtureEmail.day);
    
    existingJobs.push({
      leadId,
      day: nurtureEmail.day,
      subject: nurtureEmail.subject,
      template: nurtureEmail.template,
      scheduledAt: scheduledAt.toISOString(),
      status: 'pending',
    });
    
    updateEnrichmentData(leadId, { nurtureJobs: existingJobs });
  }
}

export async function processNurtureJobs(): Promise<number> {
  const leads = findLeadsNeedingNurtureFromLeads();
  let sentCount = 0;

  for (const lead of leads) {
    const nurtureJobs: NurtureJobData[] = Array.isArray(lead.enrichmentData?.nurtureJobs) 
      ? lead.enrichmentData.nurtureJobs 
      : [];
    const now = new Date();

    for (const job of nurtureJobs) {
      if (job.status !== 'pending') continue;
      const scheduledAt = new Date(job.scheduledAt);
      if (scheduledAt > now) continue;

      try {
        await sendNurtureEmail(lead.id, job);
        job.status = 'sent';
        job.sentAt = new Date().toISOString();
        sentCount++;
      } catch (error) {
        job.status = 'failed';
        job.error = error instanceof Error ? error.message : String(error);
      }
    }

    updateEnrichmentData(lead.id, { nurtureJobs: nurtureJobs });
  }

  return sentCount;
}

async function sendNurtureEmail(leadId: string, job: NurtureJobData): Promise<void> {
  const lead = findLeadById(leadId);
  if (!lead) throw new Error('Lead not found');

  if (lead.status === 'OPTED_OUT' || lead.enrichmentData?.optedOut) {
    throw new Error('Lead has opted out');
  }

  if (lead.status === 'EMAIL_INVALID') {
    throw new Error('Email invalid');
  }

  const optOutToken = generateOptOutToken(leadId);
  const optOutUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/nurture/optout?token=${optOutToken}`;

  const emailLeadData = {
    id: lead.id,
    email: lead.email,
    name: lead.name,
    businessName: lead.businessName,
    auditScope: ['Technical SEO', 'On-Page SEO', 'Local Signals', 'Competitive Gap'],
    dataSources: ['Google Search Console', 'Google Business Profile', 'SERP APIs', 'Third-party directories'],
    deliveryWindow: '4 hours',
    optOutUrl: optOutUrl,
    auditFindings: lead.enrichmentData?.auditResult,
  };

  switch (job.template) {
    case 'day0':
      await emailService.sendNurtureDay0(emailLeadData);
      break;
    case 'day2':
      await emailService.sendNurtureDay2(emailLeadData);
      break;
    case 'day5':
      await emailService.sendNurtureDay5(emailLeadData);
      break;
    case 'day10':
      await emailService.sendNurtureDay10(emailLeadData);
      break;
    case 'day14':
      await emailService.sendNurtureDay14(emailLeadData);
      break;
  }

  addEnrichmentEvent(leadId, 'NURTURE_EMAIL_SENT', { day: job.day, template: job.template }, true);
}

export async function optOutLead(token: string): Promise<{ success: boolean; leadId?: string; error?: string }> {
  const { leadId, valid } = verifyOptOutToken(token);
  if (!valid || !leadId) {
    return { success: false, error: 'Invalid or expired opt-out token' };
  }

  const lead = findLeadById(leadId);
  if (!lead) {
    return { success: false, error: 'Lead not found' };
  }

  updateLeadStatus(leadId, 'OPTED_OUT');
  updateEnrichmentData(leadId, { optedOut: true, optedOutAt: new Date().toISOString() });
  addEnrichmentEvent(leadId, 'OPT_OUT', { token }, true);

  const nurtureJobs: NurtureJobData[] = Array.isArray(lead.enrichmentData?.nurtureJobs) 
    ? lead.enrichmentData.nurtureJobs 
    : [];
  const updatedJobs = nurtureJobs.map((job) => 
    job.status === 'pending' ? { ...job, status: 'cancelled', cancelledAt: new Date().toISOString() } : job
  );
  updateEnrichmentData(leadId, { nurtureJobs: updatedJobs });

  try {
    await emailService.sendOptOutConfirmation({ email: lead.email, name: lead.name });
  } catch (error) {
    console.error('Failed to send opt-out confirmation:', error);
  }

  return { success: true, leadId };
}

export { findLeadsNeedingNurtureFromLeads as findLeadsNeedingNurture };
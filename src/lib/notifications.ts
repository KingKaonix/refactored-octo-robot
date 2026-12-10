import { emailService } from './email'

interface AgentNotificationData {
  leadId: string
  leadName: string
  leadEmail: string
  businessName: string
  startTime: string
  endTime: string
  timeZone: string
  meetingUrl: string
  bookingUid: string
  eventType: 'discovery' | 'delivery'
}

const AGENT_EMAILS = (process.env.AGENT_NOTIFICATION_EMAILS || '').split(',').filter(Boolean)

export async function notifyAgentOfBooking(data: AgentNotificationData): Promise<void> {
  if (AGENT_EMAILS.length === 0) {
    console.log('[AGENT NOTIFICATION] No agent emails configured, skipping')
    return
  }

  const formattedTime = new Date(data.startTime).toLocaleString('en-US', {
    timeZone: data.timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  await Promise.all(
    AGENT_EMAILS.map((email) =>
      emailService
        .sendBookingConfirmation({
          email,
          name: 'Agent',
          businessName: data.businessName,
          startTime: data.startTime,
          endTime: data.endTime,
          timeZone: data.timeZone,
          meetingUrl: data.meetingUrl,
          bookingUid: data.bookingUid,
        })
        .catch((err) => console.error(`Failed to notify agent ${email}:`, err)),
    ),
  )
}

export async function notifyAgentOfCancellation(data: {
  leadId: string
  leadName: string
  leadEmail: string
  businessName: string
  startTime: string
  bookingUid: string
}): Promise<void> {
  if (AGENT_EMAILS.length === 0) return

  await Promise.all(
    AGENT_EMAILS.map((email) =>
      emailService
        .sendBookingConfirmation({
          email,
          name: 'Agent',
          businessName: data.businessName,
          startTime: data.startTime,
          endTime: data.startTime,
          timeZone: 'UTC',
          meetingUrl: '',
          bookingUid: data.bookingUid,
        })
        .catch((err) => console.error(`Failed to notify agent ${email}:`, err)),
    ),
  )
}

export async function notifyAgentOfReschedule(data: {
  leadId: string
  leadName: string
  leadEmail: string
  businessName: string
  oldStartTime: string
  newStartTime: string
  newEndTime: string
  timeZone: string
  meetingUrl: string
  bookingUid: string
}): Promise<void> {
  if (AGENT_EMAILS.length === 0) return

  await Promise.all(
    AGENT_EMAILS.map((email) =>
      emailService
        .sendBookingConfirmation({
          email,
          name: 'Agent',
          businessName: data.businessName,
          startTime: data.newStartTime,
          endTime: data.newEndTime,
          timeZone: data.timeZone,
          meetingUrl: data.meetingUrl,
          bookingUid: data.bookingUid,
        })
        .catch((err) => console.error(`Failed to notify agent ${email}:`, err)),
    ),
  )
}

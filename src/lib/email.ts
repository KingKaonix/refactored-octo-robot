export type EmailProvider = 'console' | 'resend' | 'sendgrid' | 'postmark'

export interface EmailService {
  sendConfirmation(lead: {
    id: string
    email: string
    name: string
    businessName: string
    county: string
  }): Promise<void>
  sendNurtureDay0(lead: {
    id: string
    email: string
    name: string
    businessName: string
    auditScope: string[]
    dataSources: string[]
    deliveryWindow: string
    auditFindings: Record<string, unknown> | null
    optOutUrl: string
  }): Promise<void>
  sendNurtureDay2(lead: {
    id: string
    email: string
    name: string
    businessName: string
    auditFindings: Record<string, unknown> | null
    optOutUrl: string
  }): Promise<void>
  sendNurtureDay5(lead: {
    id: string
    email: string
    name: string
    businessName: string
    auditFindings: Record<string, unknown> | null
    optOutUrl: string
  }): Promise<void>
  sendNurtureDay10(lead: {
    id: string
    email: string
    name: string
    businessName: string
    auditFindings: Record<string, unknown> | null
    optOutUrl: string
  }): Promise<void>
  sendNurtureDay14(lead: {
    id: string
    email: string
    name: string
    businessName: string
    auditFindings: Record<string, unknown> | null
    optOutUrl: string
  }): Promise<void>
  sendOptOutConfirmation(lead: { email: string; name: string }): Promise<void>
  sendBookingConfirmation(lead: {
    email: string
    name: string
    businessName: string
    startTime: string
    endTime: string
    timeZone: string
    meetingUrl: string
    bookingUid: string
  }): Promise<void>
  sendBookingCancellation(lead: {
    email: string
    name: string
    businessName: string
    startTime: string
  }): Promise<void>
  sendBookingReschedule(lead: {
    email: string
    name: string
    businessName: string
    oldStartTime: string
    newStartTime: string
    newEndTime: string
    timeZone: string
    meetingUrl: string
  }): Promise<void>
  sendProposal(lead: {
    email: string
    name: string
    businessName: string
    proposalId: string
    depositAmount: number
    totalAmount: number
    clientSecret?: string
    proposalUrl: string
    expiresAt: string
  }): Promise<void>
  sendPaymentFailed(lead: {
    email: string
    name: string
    businessName: string
    proposalId: string
    retryUrl: string
    expiresAt: string
  }): Promise<void>
  sendPaymentTimeout(lead: {
    email: string
    name: string
    businessName: string
    proposalId: string
  }): Promise<void>
  sendOnboarding(lead: {
    email: string
    name: string
    businessName: string
    proposalId: string
    services: string[]
    deliveryOwner: string
    kickoffUrl: string
  }): Promise<void>
  sendMonthlySnapshotCard(lead: {
    email: string
    name: string
    businessName: string
    period: string
    keyword: string
    change: number
    startingPosition: number
    currentPosition: number
    cardUrl: string
  }): Promise<void>
}

function getProvider(): EmailProvider {
  return (process.env.EMAIL_PROVIDER as EmailProvider) ?? 'console'
}

function getFromEmail(): string {
  return process.env.EMAIL_FROM ?? 'noreply@county-rankings.com'
}

async function sendViaConsole(to: string, subject: string, html: string) {
  console.log('[EMAIL] To: ' + to)
  console.log('[EMAIL] Subject: ' + subject)
  console.log('[EMAIL] Body: ' + html)
}

async function sendViaResend(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error('RESEND_API_KEY not set')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: getFromEmail(),
      to: [to],
      subject,
      html,
    }),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error('Resend error: ' + error)
  }
}

async function sendEmail(to: string, subject: string, html: string) {
  const provider = getProvider()

  switch (provider) {
    case 'resend':
      return sendViaResend(to, subject, html)
    case 'console':
    default:
      return sendViaConsole(to, subject, html)
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function getOptOutLink(optOutUrl: string): string {
  return (
    '<p style="font-size: 12px; color: #6c757d; margin-top: 20px;">' +
    '<a href="' +
    escapeHtml(optOutUrl) +
    '" style="color: #6c757d;">Unsubscribe from these emails</a>' +
    '</p>'
  )
}

function getBaseTemplate(content: string, optOutUrl: string): string {
  const optOutLink = getOptOutLink(optOutUrl)
  return (
    '<!DOCTYPE html>' +
    '<html>' +
    '<body style="font-family: system-ui, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px;">' +
    '<div style="background: #1e3a5f; color: white; padding: 20px; border-radius: 8px 8px 0 0;">' +
    '<h1 style="margin: 0;">County SEO Rankings</h1>' +
    '</div>' +
    '<div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e9ecef; border-top: none;">' +
    content +
    '<hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">' +
    '<p style="font-size: 12px; color: #6c757d;">' +
    'This email was sent because you requested a free SEO audit at county-rankings.com.' +
    '<br>Questions? Reply to this email or contact us at hello@kaosnet.org' +
    '<br>' +
    optOutLink +
    '</p>' +
    '</div>' +
    '</body>' +
    '</html>'
  )
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function getTopFindings(auditFindings: Record<string, unknown> | null): string[] {
  if (!auditFindings)
    return ['Technical SEO, on-page SEO, and local visibility are being reviewed.']
  if (Array.isArray(auditFindings.topFindings))
    return auditFindings.topFindings
      .filter((finding): finding is string => typeof finding === 'string')
      .slice(0, 3)
  const entries = Object.entries(auditFindings).filter(([, value]) => typeof value === 'number')
  return entries.slice(0, 3).map(([key, value]) => key + ': ' + String(value))
}

function formatDateTime(dateStr: string, timeZone: string): string {
  const date = new Date(dateStr)
  return date.toLocaleString('en-US', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const emailService: EmailService = {
  async sendConfirmation(lead) {
    const subject = 'Your Free SEO Audit Has Started'
    const html =
      '<!DOCTYPE html>' +
      '<html>' +
      '<body style="font-family: system-ui, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px;">' +
      '<div style="background: #1e3a5f; color: white; padding: 20px; border-radius: 8px 8px 0 0;">' +
      '<h1 style="margin: 0;">County SEO Rankings</h1>' +
      '</div>' +
      '<div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e9ecef; border-top: none;">' +
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Thanks for requesting a free SEO audit for <strong>' +
      escapeHtml(lead.businessName) +
      '</strong> in ' +
      lead.county +
      '.</p>' +
      "<p>We've started analyzing your local search visibility. Here's what we're checking:</p>" +
      '<ul>' +
      '<li><strong>Technical SEO:</strong> Indexability, Core Web Vitals, structured data, sitemap/robots, internal linking</li>' +
      '<li><strong>On-Page SEO:</strong> Title tags, headings, content quality, keyword usage, internal links</li>' +
      '<li><strong>Local Signals:</strong> Google Business Profile completeness, citations, reviews, photos</li>' +
      '<li><strong>Competitive Gap:</strong> Top 5 competitor keyword rankings for your county</li>' +
      '</ul>' +
      '<p>Your report will be ready within <strong>4 hours</strong> and delivered to this email address.</p>' +
      "<p>You'll also receive a link to schedule a 15-minute call to walk through the findings.</p>" +
      '<hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">' +
      '<p style="font-size: 12px; color: #6c757d;">' +
      'This email was sent because you requested a free SEO audit at county-rankings.com.' +
      '<br>Questions? Reply to this email or contact us at hello@kaosnet.org' +
      '</p>' +
      '</div>' +
      '</body>' +
      '</html>'

    await sendEmail(lead.email, subject, html)
  },

  async sendNurtureDay0(lead) {
    const subject = 'Your SEO Audit Scope & What We Found'
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your SEO audit for <strong>' +
      escapeHtml(lead.businessName) +
      "</strong> is underway. Here's a recap of what we're analyzing:</p>" +
      '<ul>' +
      lead.auditScope
        .map(function (s) {
          return '<li>' + escapeHtml(s) + '</li>'
        })
        .join('') +
      '</ul>' +
      '<p><strong>Data sources:</strong> ' +
      lead.dataSources.map(escapeHtml).join(', ') +
      '</p>' +
      '<p><strong>Estimated delivery:</strong> ' +
      escapeHtml(lead.deliveryWindow) +
      '</p>' +
      '<p><strong>Top findings so far:</strong></p>' +
      '<ol>' +
      getTopFindings(lead.auditFindings)
        .map(function (finding) {
          return '<li>' + escapeHtml(finding) + '</li>'
        })
        .join('') +
      '</ol>' +
      "<p>We'll send the full report as soon as it's ready.</p>"

    const html = getBaseTemplate(content, lead.optOutUrl)
    await sendEmail(lead.email, subject, html)
  },

  async sendNurtureDay2(lead) {
    const subject = '3 Quick Wins You Can Implement Today'
    const audit = asRecord(lead.auditFindings)
    const onpage = asRecord(audit.onpage)
    const titles = asRecord(onpage.titles)
    const technical = asRecord(audit.technical)
    const indexability = asRecord(technical.indexability)
    const quickWins =
      Array.isArray(titles.missing) && titles.missing.length > 0
        ? 'Add missing title tags to key pages'
        : Array.isArray(indexability.noindexPages) && indexability.noindexPages.length > 0
          ? 'Remove noindex tags from important pages'
          : 'Optimize title tags with target keywords'

    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your SEO audit for <strong>' +
      escapeHtml(lead.businessName) +
      '</strong> is complete. Here are 3 quick wins you can implement today:</p>' +
      '<ol>' +
      '<li><strong>Fix title tags:</strong> ' +
      quickWins +
      '</li>' +
      '<li><strong>Add Google Business Profile photos:</strong> Businesses with 10+ photos get 35% more clicks</li>' +
      '<li><strong>Fix NAP citations:</strong> Ensure Name, Address, Phone are consistent across directories</li>' +
      '</ol>' +
      '<p><strong>Case Study:</strong> A similar HVAC business in your county implemented these fixes and moved from position 14 to 6 in 60 days.</p>' +
      '<p><a href="' +
      escapeHtml(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') +
      '/report/' +
      escapeHtml(lead.id) +
      '" style="display: inline-block; background: #1e3a5f; color: white; padding: 12px 24px; border-radius: 4px; text-decoration: none; margin: 16px 0;">View Full Report</a></p>'

    const html = getBaseTemplate(content, lead.optOutUrl)
    await sendEmail(lead.email, subject, html)
  },

  async sendNurtureDay5(lead) {
    const subject = 'Book Your 15-Minute Report Walkthrough'
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your SEO audit for <strong>' +
      escapeHtml(lead.businessName) +
      "</strong> reveals several opportunities to outrank competitors. Let's walk through the findings together.</p>" +
      "<p><strong>What you'll get on the call:</strong></p>" +
      '<ul>' +
      '<li>Live walkthrough of your audit findings</li>' +
      '<li>Prioritized action plan for the next 30 days</li>' +
      '<li>Answers to your specific questions</li>' +
      '</ul>' +
      '<p style="text-align: center; margin: 24px 0;">' +
      '<a href="' +
      escapeHtml(process.env.CALCOM_URL || 'https://cal.com/kaosnet') +
      '" style="display: inline-block; background: #1e3a5f; color: white; padding: 14px 28px; border-radius: 4px; text-decoration: none; font-weight: 600;">Book Your 15-Minute Call</a>' +
      '</p>' +
      '<p>No pressure - just a friendly conversation about your goals.</p>'

    const html = getBaseTemplate(content, lead.optOutUrl)
    await sendEmail(lead.email, subject, html)
  },

  async sendNurtureDay10(lead) {
    const subject = 'How a Similar Business Improved 8 Spots in 90 Days'
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Want to know how a business like yours went from page 2 to the top 3?</p>' +
      '<p><strong>Case Study: [Anonymized] HVAC Company in Your County</strong></p>' +
      '<ul>' +
      '<li><strong>Starting position:</strong> #14 for "HVAC repair [County]"</li>' +
      '<li><strong>Actions taken:</strong> Fixed 12 technical issues, added 50+ GBP photos, optimized 8 key pages</li>' +
      '<li><strong>Result:</strong> Moved to #6 in 90 days - 42% increase in organic calls</li>' +
      '</ul>' +
      "<p>Your business has similar potential. The audit shows you're missing the same quick wins they captured.</p>" +
      '<p><a href="' +
      escapeHtml(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') +
      '/report/' +
      escapeHtml(lead.id) +
      '" style="display: inline-block; background: #1e3a5f; color: white; padding: 12px 24px; border-radius: 4px; text-decoration: none; margin: 16px 0;">Review Your Audit</a></p>'

    const html = getBaseTemplate(content, lead.optOutUrl)
    await sendEmail(lead.email, subject, html)
  },

  async sendNurtureDay14(lead) {
    const subject = 'Last Chance: 2 Spots Left This Month'
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      "<p>This is the last email in our sequence. We've shown you the gaps, the quick wins, and the results others achieved.</p>" +
      '<p><strong>We only take on 2 new implementation clients per month</strong> to ensure quality. Currently 2 spots remain for this month.</p>' +
      "<p>If you're ready to stop losing customers to competitors, let's talk.</p>" +
      '<p style="text-align: center; margin: 24px 0;">' +
      '<a href="' +
      escapeHtml(process.env.CALCOM_URL || 'https://cal.com/kaosnet') +
      '" style="display: inline-block; background: #dc2626; color: white; padding: 14px 28px; border-radius: 4px; text-decoration: none; font-weight: 600;">Claim Your Spot</a>' +
      '</p>' +
      "<p>If now isn't the right time, no worries - just let us know and we'll stay in touch.</p>"

    const html = getBaseTemplate(content, lead.optOutUrl)
    await sendEmail(lead.email, subject, html)
  },

  async sendOptOutConfirmation(lead) {
    const subject = "You've Been Unsubscribed"
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      "<p>You've been successfully unsubscribed from our SEO audit nurture sequence.</p>" +
      "<p>You won't receive any more automated emails from us. If you change your mind, you can always re-subscribe by requesting another audit at county-rankings.com.</p>" +
      '<p>Thank you for your time.</p>'

    const html =
      '<!DOCTYPE html>' +
      '<html>' +
      '<body style="font-family: system-ui, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px;">' +
      '<div style="background: #1e3a5f; color: white; padding: 20px; border-radius: 8px 8px 0 0;">' +
      '<h1 style="margin: 0;">County SEO Rankings</h1>' +
      '</div>' +
      '<div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e9ecef; border-top: none;">' +
      content +
      '</div>' +
      '</body>' +
      '</html>'
    await sendEmail(lead.email, subject, html)
  },

  async sendBookingConfirmation(lead) {
    const subject = 'Your Discovery Call is Confirmed'
    const formattedTime = formatDateTime(lead.startTime, lead.timeZone)
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your 15-minute discovery call for <strong>' +
      escapeHtml(lead.businessName) +
      '</strong> is confirmed!</p>' +
      '<p><strong>Date & Time:</strong> ' +
      formattedTime +
      ' (' +
      lead.timeZone +
      ')</p>' +
      '<p><strong>Meeting Link:</strong> <a href="' +
      lead.meetingUrl +
      '" target="_blank">Join Video Call</a></p>' +
      '<p><strong>Booking Reference:</strong> ' +
      lead.bookingUid +
      '</p>' +
      "<p>We'll walk through your SEO audit findings, discuss your goals, and outline next steps.</p>" +
      '<p>If you need to reschedule or cancel, you can use the link in your calendar invite.</p>'

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendBookingCancellation(lead) {
    const subject = 'Your Discovery Call Has Been Cancelled'
    const formattedTime = formatDateTime(lead.startTime, 'UTC')
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your discovery call for <strong>' +
      escapeHtml(lead.businessName) +
      '</strong> scheduled for ' +
      formattedTime +
      ' has been cancelled.</p>' +
      '<p>If you\'d like to reschedule, you can book a new time here: <a href="' +
      escapeHtml(process.env.CALCOM_URL || 'https://cal.com/kaosnet') +
      '">Book a Call</a></p>' +
      "<p>We're still here to help if you have questions about your SEO audit.</p>"

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendBookingReschedule(lead) {
    const subject = 'Your Discovery Call Has Been Rescheduled'
    const oldTime = formatDateTime(lead.oldStartTime, 'UTC')
    const newTime = formatDateTime(lead.newStartTime, lead.timeZone)
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your discovery call for <strong>' +
      escapeHtml(lead.businessName) +
      '</strong> has been rescheduled.</p>' +
      '<p><strong>Old Time:</strong> ' +
      oldTime +
      '</p>' +
      '<p><strong>New Time:</strong> ' +
      newTime +
      ' (' +
      lead.timeZone +
      ')</p>' +
      '<p><strong>Meeting Link:</strong> <a href="' +
      lead.meetingUrl +
      '" target="_blank">Join Video Call</a></p>' +
      '<p>If this new time doesn\'t work, you can reschedule here: <a href="' +
      escapeHtml(process.env.CALCOM_URL || 'https://cal.com/kaosnet') +
      '">Reschedule</a></p>'

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendProposal(lead) {
    const subject = 'Your Custom SEO Proposal - ' + lead.proposalId
    const depositFormatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(lead.depositAmount)
    const totalFormatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(lead.totalAmount)
    const expiresFormatted = new Date(lead.expiresAt).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      "<p>Thank you for the discovery call! Based on our conversation, we've prepared a custom proposal for <strong>" +
      escapeHtml(lead.businessName) +
      '</strong>.</p>' +
      '<p><strong>Proposal:</strong> ' +
      lead.proposalId +
      '</p>' +
      '<p><strong>Total Investment:</strong> ' +
      totalFormatted +
      ' (50% deposit: ' +
      depositFormatted +
      ')</p>' +
      '<p><strong>Expires:</strong> ' +
      expiresFormatted +
      '</p>' +
      '<p>The proposal includes scope of work, deliverables with acceptance criteria, timeline, pricing, and terms. You can review and sign electronically via the link below.</p>' +
      '<p style="text-align: center; margin: 24px 0;">' +
      '<a href="' +
      lead.proposalUrl +
      '" style="display: inline-block; background: #1e3a5f; color: white; padding: 14px 28px; border-radius: 4px; text-decoration: none; font-weight: 600;">Review & Sign Proposal</a>' +
      '</p>' +
      "<p>Once signed, you'll be prompted to pay the 50% deposit securely via Stripe. If you have any questions, just reply to this email.</p>"

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendPaymentFailed(lead) {
    const subject = 'Payment Failed - Action Required: ' + lead.proposalId
    const expiresFormatted = new Date(lead.expiresAt).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>We were unable to process the deposit payment for your proposal <strong>' +
      lead.proposalId +
      '</strong>.</p>' +
      '<p><strong>Proposal expires:</strong> ' +
      expiresFormatted +
      '</p>' +
      '<p>Please use the link below to retry the payment. The proposal will be held for 48 hours from the initial attempt.</p>' +
      '<p style="text-align: center; margin: 24px 0;">' +
      '<a href="' +
      lead.retryUrl +
      '" style="display: inline-block; background: #dc2626; color: white; padding: 14px 28px; border-radius: 4px; text-decoration: none; font-weight: 600;">Retry Payment</a>' +
      '</p>' +
      "<p>If you continue to experience issues, please contact us and we'll send a manual payment link.</p>"

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendPaymentTimeout(lead) {
    const subject = 'Proposal Expired - Payment Timeout: ' + lead.proposalId
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your proposal <strong>' +
      lead.proposalId +
      '</strong> has expired due to payment timeout.</p>' +
      '<p>The 48-hour payment window has elapsed without successful deposit payment. The proposal is now closed.</p>' +
      "<p>If you'd like to proceed, please contact us and we can generate a new proposal.</p>"

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendOnboarding(lead) {
    const subject = 'Welcome to Kaos Digital - Onboarding for ' + lead.proposalId
    const servicesList = lead.services
      .map(function (s) {
        return '<li>' + escapeHtml(s) + '</li>'
      })
      .join('')
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Congratulations! Your deposit has been confirmed for proposal <strong>' +
      lead.proposalId +
      '</strong>. Welcome to Kaos Digital!</p>' +
      '<p><strong>Services Purchased:</strong></p>' +
      '<ul>' +
      servicesList +
      '</ul>' +
      '<p><strong>Your Delivery Owner:</strong> ' +
      escapeHtml(lead.deliveryOwner) +
      '</p>' +
      '<p>They will be your primary point of contact throughout the project. Please schedule your kickoff call using the link below.</p>' +
      '<p style="text-align: center; margin: 24px 0;">' +
      '<a href="' +
      lead.kickoffUrl +
      '" style="display: inline-block; background: #1e3a5f; color: white; padding: 14px 28px; border-radius: 4px; text-decoration: none; font-weight: 600;">Schedule Kickoff Call</a>' +
      '</p>' +
      '<p>Next steps:\n      <ol>\n        <li>Schedule kickoff call (45 min)</li>\n        <li>Share any access credentials (Google Analytics, GBP, CMS)</li>\n        <li>Delivery owner will send detailed project plan within 24 hours</li>\n      </ol></p>'

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },

  async sendMonthlySnapshotCard(lead) {
    const subject = 'Your Monthly SEO Snapshot - ' + lead.period
    const changeFormatted = lead.change > 0 ? '+' + lead.change : String(lead.change)
    const changeColor = lead.change > 0 ? '#16a34a' : '#dc2626'
    const content =
      '<p>Hi ' +
      escapeHtml(lead.name) +
      ',</p>' +
      '<p>Your monthly SEO snapshot for <strong>' +
      escapeHtml(lead.businessName) +
      '</strong> is ready!</p>' +
      '<p><strong>Period:</strong> ' +
      lead.period +
      '</p>' +
      '<p><strong>Keyword:</strong> ' +
      escapeHtml(lead.keyword) +
      '</p>' +
      '<p><strong>Position Change:</strong> <span style="color: ' +
      changeColor +
      '; font-weight: 600;">' +
      changeFormatted +
      ' spots</span> (from #' +
      lead.startingPosition +
      ' to #' +
      lead.currentPosition +
      ')</p>' +
      '<p style="text-align: center; margin: 24px 0;">' +
      '<a href="' +
      lead.cardUrl +
      '" style="display: inline-block; background: #1e3a5f; color: white; padding: 14px 28px; border-radius: 4px; text-decoration: none; font-weight: 600;">View & Share Your Result Card</a>' +
      '</p>' +
      '<p>Your shareable result card shows your improvement visually. Share it on social media or with your network to showcase your SEO progress!</p>' +
      '<p>The card includes your business name, county, keyword, position change, and our branding.</p>'

    const html = getBaseTemplate(
      content,
      (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/unsubscribe',
    )
    await sendEmail(lead.email, subject, html)
  },
}

async function sendEmailRaw(to: string, subject: string, html: string) {
  return sendEmail(to, subject, html)
}

export { emailService, sendEmailRaw }

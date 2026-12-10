import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email'
import {
  findLeadById,
  updateLeadStatus,
  addEnrichmentEvent,
  mergeEnrichmentData,
} from '@/lib/leads'
import {
  constructWebhookEvent,
  isPaymentSuccessful,
  isPaymentFailed,
  getPaymentIntentFromEvent,
} from '@/lib/stripe'

export async function POST(req: Request) {
  try {
    const payload = await req.text()
    const signature = req.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
    }

    const eventResult = constructWebhookEvent(payload, signature)

    if ('error' in eventResult) {
      console.error('Stripe webhook verification failed:', eventResult.error)
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
    }

    const event = eventResult

    if (isPaymentSuccessful(event)) {
      const paymentIntent = getPaymentIntentFromEvent(event)
      if (!paymentIntent) {
        return NextResponse.json({ received: true })
      }

      const proposalId = paymentIntent.metadata.proposalId
      const leadId = paymentIntent.metadata.leadId

      if (!proposalId || !leadId) {
        console.warn('Stripe webhook: Missing proposalId or leadId in metadata', {
          paymentIntentId: paymentIntent.id,
        })
        return NextResponse.json({ received: true })
      }

      const lead = findLeadById(leadId)
      if (!lead) {
        console.warn('Stripe webhook: Lead not found', { leadId })
        return NextResponse.json({ received: true })
      }

      updateLeadStatus(leadId, 'CLIENT')
      addEnrichmentEvent(
        leadId,
        'PAYMENT_RECEIVED',
        {
          proposalId,
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
        },
        true,
      )

      mergeEnrichmentData(leadId, {
        proposalId,
        proposalStatus: 'paid',
        paidAt: new Date().toISOString(),
        stripePaymentIntentId: paymentIntent.id,
      })

      try {
        const proposalResponse = await fetch(
          `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/proposals?id=${proposalId}`,
        )
        const proposalData = await proposalResponse.json()
        const proposal = proposalData.proposal

        if (proposal) {
          await emailService.sendOnboarding({
            email: lead.email,
            name: lead.name,
            businessName: lead.businessName,
            proposalId: proposal.id,
            services: proposal.items.map((i: { serviceId: string }) => i.serviceId),
            deliveryOwner: 'Kaos Digital Team',
            kickoffUrl: `${process.env.NEXT_PUBLIC_CALCOM_URL || 'https://cal.com/kaosnet'}?eventTypeId=${process.env.NEXT_PUBLIC_CALCOM_DELIVERY_EVENT_TYPE_ID}`,
          })
          addEnrichmentEvent(leadId, 'EMAIL_SENT', { type: 'onboarding', proposalId }, true)
        }
      } catch (emailError) {
        console.error('Failed to send onboarding email:', emailError)
        addEnrichmentEvent(
          leadId,
          'EMAIL_SENT',
          { type: 'onboarding', proposalId },
          false,
          String(emailError),
        )
      }

      console.log('[AGENT NOTIFICATION] New client payment received:', {
        leadId,
        leadName: lead.name,
        leadEmail: lead.email,
        businessName: lead.businessName,
        proposalId,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount / 100,
      })
    }

    if (isPaymentFailed(event)) {
      const paymentIntent = getPaymentIntentFromEvent(event)
      if (!paymentIntent) {
        return NextResponse.json({ received: true })
      }

      const proposalId = paymentIntent.metadata.proposalId
      const leadId = paymentIntent.metadata.leadId

      if (!proposalId || !leadId) {
        return NextResponse.json({ received: true })
      }

      const lead = findLeadById(leadId)
      if (!lead) {
        return NextResponse.json({ received: true })
      }

      updateLeadStatus(leadId, 'PAYMENT_FAILED')
      addEnrichmentEvent(
        leadId,
        'PAYMENT_FAILED',
        {
          proposalId,
          paymentIntentId: paymentIntent.id,
          error: paymentIntent.last_payment_error?.message,
        },
        true,
      )

      mergeEnrichmentData(leadId, {
        proposalId,
        proposalStatus: 'payment_failed',
        stripePaymentIntentId: paymentIntent.id,
      })

      try {
        await emailService.sendPaymentFailed({
          email: lead.email,
          name: lead.name,
          businessName: lead.businessName,
          proposalId,
          retryUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/proposal/${proposalId}/retry`,
          expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        })
        addEnrichmentEvent(leadId, 'EMAIL_SENT', { type: 'payment_failed', proposalId }, true)
      } catch (emailError) {
        console.error('Failed to send payment failed email:', emailError)
        addEnrichmentEvent(
          leadId,
          'EMAIL_SENT',
          { type: 'payment_failed', proposalId },
          false,
          String(emailError),
        )
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Stripe webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

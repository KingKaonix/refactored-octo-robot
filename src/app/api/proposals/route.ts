import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email'
import {
  findLeadById,
  updateLeadStatus,
  addEnrichmentEvent,
  updateEnrichmentData,
} from '@/lib/leads'
import type { Proposal, ServiceId } from '@/lib/proposals'
import { createProposal } from '@/lib/proposals'
import { getStripe, createDepositPaymentIntent } from '@/lib/stripe'

const proposalStore = new Map<string, Proposal>()

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { leadId, serviceIds, action } = body

    if (action === 'create') {
      if (!leadId || !serviceIds || !Array.isArray(serviceIds) || serviceIds.length === 0) {
        return NextResponse.json(
          { error: 'leadId and serviceIds array are required' },
          { status: 400 },
        )
      }

      const lead = findLeadById(leadId)
      if (!lead) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
      }

      if (lead.status !== 'BOOKED' && lead.status !== 'DISCOVERY_DONE') {
        return NextResponse.json(
          { error: 'Lead must be in Booked or Discovery Done status' },
          { status: 400 },
        )
      }

      const proposal = createProposal(
        leadId,
        lead.name,
        lead.email,
        lead.businessName,
        serviceIds as ServiceId[],
      )
      proposalStore.set(proposal.id, proposal)

      addEnrichmentEvent(leadId, 'PROPOSAL_CREATED', { proposalId: proposal.id, serviceIds }, true)
      updateEnrichmentData(leadId, { proposalId: proposal.id, proposalStatus: 'draft' })

      return NextResponse.json({ proposal })
    }

    if (action === 'send') {
      const { proposalId } = body
      if (!proposalId) {
        return NextResponse.json({ error: 'proposalId is required' }, { status: 400 })
      }

      const proposal = proposalStore.get(proposalId)
      if (!proposal) {
        return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
      }

      const lead = findLeadById(proposal.leadId)
      if (!lead) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
      }

      const stripeClient = getStripe()
      let clientSecret: string | undefined
      let paymentIntentId: string | undefined

      if (stripeClient) {
        const result = await createDepositPaymentIntent(proposal.depositAmount, 'usd', {
          proposalId: proposal.id,
          leadId: proposal.leadId,
          businessName: proposal.businessName,
          serviceIds: proposal.items.map((i) => i.serviceId).join(','),
        })

        if ('error' in result) {
          console.error('Stripe payment intent error:', result.error)
        } else {
          clientSecret = result.clientSecret
          paymentIntentId = result.paymentIntentId
          proposal.stripePaymentIntentId = paymentIntentId
        }
      }

      proposal.status = 'sent'
      proposal.sentAt = new Date().toISOString()
      proposalStore.set(proposal.id, proposal)

      updateLeadStatus(proposal.leadId, 'PROPOSAL_SENT')
      addEnrichmentEvent(proposal.leadId, 'PROPOSAL_SENT', { proposalId: proposal.id }, true)
      updateEnrichmentData(proposal.leadId, {
        proposalId: proposal.id,
        proposalStatus: 'sent',
        stripePaymentIntentId: paymentIntentId,
      })

      try {
        await emailService.sendProposal({
          email: proposal.leadEmail,
          name: proposal.leadName,
          businessName: proposal.businessName,
          proposalId: proposal.id,
          depositAmount: proposal.depositAmount,
          totalAmount: proposal.subtotal,
          clientSecret,
          proposalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/proposal/${proposal.id}`,
          expiresAt: proposal.expiresAt,
        })
        addEnrichmentEvent(
          proposal.leadId,
          'EMAIL_SENT',
          { type: 'proposal', proposalId: proposal.id },
          true,
        )
      } catch (emailError) {
        console.error('Failed to send proposal email:', emailError)
        addEnrichmentEvent(
          proposal.leadId,
          'EMAIL_SENT',
          { type: 'proposal', proposalId: proposal.id },
          false,
          String(emailError),
        )
      }

      return NextResponse.json({ proposal, clientSecret })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Proposal API error:', error)
    return NextResponse.json(
      { error: String(error) || 'Failed to process proposal' },
      { status: 500 },
    )
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const proposalId = searchParams.get('id')
  const leadId = searchParams.get('leadId')

  if (proposalId) {
    const proposal = proposalStore.get(proposalId)
    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }
    return NextResponse.json({ proposal })
  }

  if (leadId) {
    const proposals = Array.from(proposalStore.values()).filter((p) => p.leadId === leadId)
    return NextResponse.json({ proposals })
  }

  return NextResponse.json({ error: 'proposalId or leadId required' }, { status: 400 })
}

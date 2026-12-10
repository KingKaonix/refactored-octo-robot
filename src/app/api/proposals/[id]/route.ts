import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email'
import {
  findLeadById,
  updateLeadStatus,
  addEnrichmentEvent,
  updateEnrichmentData,
} from '@/lib/leads'
import type { Proposal } from '@/lib/proposals'
import { getStripe, createDepositPaymentIntent } from '@/lib/stripe'

const proposalStore = new Map<string, Proposal>()

function getProposal(id: string): Proposal | undefined {
  return proposalStore.get(id)
}

function setProposal(proposal: Proposal): void {
  proposalStore.set(proposal.id, proposal)
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const proposal = getProposal(id)

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }

    if (proposal.status === 'sent' && !proposal.viewedAt) {
      proposal.status = 'viewed'
      proposal.viewedAt = new Date().toISOString()
      setProposal(proposal)

      const lead = findLeadById(proposal.leadId)
      if (lead) {
        addEnrichmentEvent(lead.id, 'PROPOSAL_VIEWED', { proposalId: proposal.id }, true)
        updateEnrichmentData(lead.id, { proposalStatus: 'viewed' })
      }
    }

    return NextResponse.json({ proposal })
  } catch (error) {
    console.error('Proposal GET error:', error)
    return NextResponse.json({ error: 'Failed to retrieve proposal' }, { status: 500 })
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const proposal = getProposal(id)

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }

    const body = await req.json()
    const { action } = body

    if (action === 'sign') {
      if (proposal.status === 'signed' || proposal.status === 'paid') {
        return NextResponse.json({ error: 'Proposal already signed or paid' }, { status: 400 })
      }

      const { signedBy, signature } = body
      if (!signedBy || !signature) {
        return NextResponse.json({ error: 'signedBy and signature are required' }, { status: 400 })
      }

      proposal.status = 'signed'
      proposal.signedAt = new Date().toISOString()
      proposal.signedPdfUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/proposal/${proposal.id}/pdf`
      setProposal(proposal)

      const lead = findLeadById(proposal.leadId)
      if (lead) {
        updateLeadStatus(lead.id, 'PROPOSAL_SIGNED')
        addEnrichmentEvent(lead.id, 'PROPOSAL_SIGNED', { proposalId: proposal.id, signedBy }, true)
        updateEnrichmentData(lead.id, {
          proposalStatus: 'signed',
          signedAt: proposal.signedAt,
          signedBy,
        })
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
          setProposal(proposal)
        }
      }

      return NextResponse.json({ proposal, clientSecret, paymentIntentId })
    }

    if (action === 'resend') {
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
          setProposal(proposal)
        }
      }

      proposal.status = 'sent'
      proposal.sentAt = new Date().toISOString()
      setProposal(proposal)

      if (lead) {
        updateLeadStatus(lead.id, 'PROPOSAL_SENT')
        addEnrichmentEvent(lead.id, 'PROPOSAL_RESENT', { proposalId: proposal.id }, true)
        updateEnrichmentData(lead.id, {
          proposalStatus: 'sent',
          stripePaymentIntentId: paymentIntentId,
        })
      }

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
        if (lead) {
          addEnrichmentEvent(
            lead.id,
            'EMAIL_SENT',
            { type: 'proposal', proposalId: proposal.id },
            true,
          )
        }
      } catch (emailError) {
        console.error('Failed to resend proposal email:', emailError)
        if (lead) {
          addEnrichmentEvent(
            lead.id,
            'EMAIL_SENT',
            { type: 'proposal', proposalId: proposal.id },
            false,
            String(emailError),
          )
        }
      }

      return NextResponse.json({ proposal, clientSecret })
    }

    if (action === 'cancel') {
      proposal.status = 'cancelled'
      setProposal(proposal)

      const lead = findLeadById(proposal.leadId)
      if (lead) {
        updateLeadStatus(lead.id, 'NURTURING')
        addEnrichmentEvent(lead.id, 'PROPOSAL_CANCELLED', { proposalId: proposal.id }, true)
        updateEnrichmentData(lead.id, { proposalStatus: 'cancelled' })
      }

      return NextResponse.json({ proposal })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Proposal POST error:', error)
    return NextResponse.json({ error: 'Failed to process proposal action' }, { status: 500 })
  }
}

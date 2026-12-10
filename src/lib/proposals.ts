import type { ServiceId } from './services'
import { getServiceById, calculateDeposit, calculateServiceTotal } from './services'
export type { ServiceId } from './services'
import { randomUUID } from 'node:crypto'

export type ProposalStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'signed'
  | 'paid'
  | 'expired'
  | 'cancelled'

export interface ProposalItem {
  serviceId: ServiceId
  quantity: number
  price: number
  billingType: 'one-time' | 'monthly'
}

export interface Proposal {
  id: string
  leadId: string
  leadName: string
  leadEmail: string
  businessName: string
  items: ProposalItem[]
  subtotal: number
  depositAmount: number
  balanceAmount: number
  status: ProposalStatus
  terms: ProposalTerms
  scopeAndDeliverables: string
  createdAt: string
  sentAt: string | null
  viewedAt: string | null
  signedAt: string | null
  paidAt: string | null
  expiresAt: string
  stripePaymentIntentId: string | null
  signedPdfUrl: string | null
  clientSecret?: string
}

export interface ProposalTerms {
  scopeOfWork: string
  deliverables: string[]
  timeline: string
  price: {
    deposit: number
    balance: number
    total: number
  }
  paymentTerms: string
  terminationClause: string
  ipOwnership: string
}

export function generateProposalId(): string {
  return 'prop_' + randomUUID().slice(0, 8)
}

export function generateProposalTerms(
  items: ProposalItem[],
  leadName: string,
  businessName: string,
): ProposalTerms {
  const rawServices = items.map((item) => getServiceById(item.serviceId))
  const services = rawServices.filter((s): s is NonNullable<typeof s> => s !== undefined)
  const total = calculateServiceTotal(items.map((i) => i.serviceId))
  const deposit = calculateDeposit(items.map((i) => i.serviceId))
  const balance = total - deposit

  const allDeliverables = services.flatMap((s) => s.deliverables.map((d) => d.name))
  const allScopeItems = services.flatMap((s) => s.scope.flatMap((sc) => sc.items))

  return {
    scopeOfWork:
      'We will provide the following services for ' +
      businessName +
      ':\n\n' +
      services
        .map(
          (s) =>
            '**' +
            s.name +
            '** (' +
            (s.billingType === 'one-time' ? 'One-time' : 'Monthly') +
            '): ' +
            s.description,
        )
        .join('\n\n') +
      '\n\nDetailed scope includes:\n' +
      allScopeItems.map((item) => '- ' + item).join('\n'),
    deliverables: allDeliverables,
    timeline: services.map((s) => s.name + ': ' + s.timeline).join('; '),
    price: {
      deposit,
      balance,
      total,
    },
    paymentTerms:
      '50% deposit due upon proposal acceptance. Balance due upon delivery completion for one-time services, or monthly on the 1st for recurring services. Payments processed via Stripe (credit card/ACH). Late payments subject to 1.5% monthly interest.',
    terminationClause:
      'Either party may terminate this agreement with 30 days written notice. For monthly services, termination is effective at the end of the current billing period. For one-time services, client pays for work completed to date. All work product delivered prior to termination remains the property of the client upon full payment.',
    ipOwnership:
      'Upon full payment, all deliverables, reports, and work product become the exclusive property of the client. Kaos Digital retains the right to use anonymized results for case studies and marketing unless otherwise agreed in writing.',
  }
}

export function generateScopeAndDeliverables(items: ProposalItem[]): string {
  const rawServices = items.map((item) => getServiceById(item.serviceId))
  const services = rawServices.filter((s): s is NonNullable<typeof s> => s !== undefined)

  let content = '# Scope & Deliverables\n\n'
  content +=
    'This section defines the acceptance criteria for each deliverable. E-signature is only enabled after all criteria are acknowledged.\n\n'

  for (const service of services) {
    content += '## ' + service.name + '\n\n'
    content += service.description + '\n\n'

    content += '### Scope\n'
    for (const scopeItem of service.scope) {
      content += '\n**' + scopeItem.category + '**\n'
      for (const item of scopeItem.items) {
        content += '- ' + item + '\n'
      }
    }

    content += '\n### Deliverables & Acceptance Criteria\n'
    for (const deliverable of service.deliverables) {
      content += '\n#### ' + deliverable.name + '\n'
      content += deliverable.description + '\n\n'
      content += '**Acceptance Criteria:**\n'
      for (const criteria of deliverable.acceptanceCriteria) {
        content += '- [ ] ' + criteria + '\n'
      }
    }

    content += '\n---\n'
  }

  content +=
    '\n**By signing, you acknowledge and accept all scope items and acceptance criteria above.**\n'

  return content
}

export function createProposal(
  leadId: string,
  leadName: string,
  leadEmail: string,
  businessName: string,
  serviceIds: ServiceId[],
): Proposal {
  const items: ProposalItem[] = serviceIds.map((id) => {
    const service = getServiceById(id)
    if (!service) throw new Error('Unknown service: ' + id)
    return {
      serviceId: id,
      quantity: 1,
      price: service.price,
      billingType: service.billingType,
    }
  })

  const terms = generateProposalTerms(items, leadName, businessName)
  const scopeAndDeliverables = generateScopeAndDeliverables(items)

  const now = new Date()
  const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  return {
    id: generateProposalId(),
    leadId,
    leadName,
    leadEmail,
    businessName,
    items,
    subtotal: calculateServiceTotal(serviceIds),
    depositAmount: calculateDeposit(serviceIds),
    balanceAmount: calculateServiceTotal(serviceIds) - calculateDeposit(serviceIds),
    status: 'draft',
    terms,
    scopeAndDeliverables,
    createdAt: now.toISOString(),
    sentAt: null,
    viewedAt: null,
    signedAt: null,
    paidAt: null,
    expiresAt: expiresAt.toISOString(),
    stripePaymentIntentId: null,
    signedPdfUrl: null,
  }
}

export function formatProposalAsText(proposal: Proposal): string {
  const lines: string[] = []
  lines.push('PROPOSAL ' + proposal.id)
  lines.push('Prepared for: ' + proposal.leadName + ' (' + proposal.businessName + ')')
  lines.push('Email: ' + proposal.leadEmail)
  lines.push('Date: ' + new Date(proposal.createdAt).toLocaleDateString())
  lines.push('Expires: ' + new Date(proposal.expiresAt).toLocaleDateString())
  lines.push('')
  lines.push('SERVICES:')
  for (const item of proposal.items) {
    const service = getServiceById(item.serviceId)
    if (service) {
      lines.push('  - ' + service.name + ': $' + service.price + ' (' + service.billingType + ')')
    }
  }
  lines.push('')
  lines.push('Subtotal: $' + proposal.subtotal)
  lines.push('50% Deposit: $' + proposal.depositAmount)
  lines.push('Balance: $' + proposal.balanceAmount)
  lines.push('')
  lines.push('TERMS:')
  lines.push('Scope of Work: ' + proposal.terms.scopeOfWork)
  lines.push('')
  lines.push('Deliverables:')
  for (const d of proposal.terms.deliverables) {
    lines.push('  - ' + d)
  }
  lines.push('')
  lines.push('Timeline: ' + proposal.terms.timeline)
  lines.push('')
  lines.push('Payment Terms: ' + proposal.terms.paymentTerms)
  lines.push('')
  lines.push('Termination: ' + proposal.terms.terminationClause)
  lines.push('')
  lines.push('IP Ownership: ' + proposal.terms.ipOwnership)
  lines.push('')
  lines.push('SCOPE & DELIVERABLES (with acceptance criteria):')
  lines.push(proposal.scopeAndDeliverables)
  return lines.join('\n')
}

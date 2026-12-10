import { NextResponse } from 'next/server'

import type { Proposal } from '@/lib/proposals'

const proposalStore = new Map<string, Proposal>()

function getProposal(id: string): Proposal | undefined {
  return proposalStore.get(id)
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const proposal = getProposal(id)

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }

    if (proposal.status !== 'signed' && proposal.status !== 'paid') {
      return NextResponse.json({ error: 'Proposal not signed yet' }, { status: 400 })
    }

    const html = generateProposalPDF(proposal)

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="proposal-${proposal.id}.html"`,
      },
    })
  } catch (error) {
    console.error('PDF generation error:', error)
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 })
  }
}

function generateProposalPDF(proposal: Proposal): string {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const signedDate = proposal.signedAt ? formatDate(proposal.signedAt) : 'N/A'
  const paidDate = proposal.paidAt ? formatDate(proposal.paidAt) : 'N/A'

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Proposal ${proposal.id} - Signed</title>
  <style>
    body { font-family: system-ui, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 40px 20px; color: #1f2937; }
    .header { background: #1e3a5f; color: white; padding: 30px; border-radius: 8px 8px 0 0; }
    .header h1 { margin: 0 0 10px 0; font-size: 28px; }
    .header p { margin: 0; opacity: 0.9; }
    .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e9ecef; border-top: none; }
    .section { margin-bottom: 30px; }
    .section h2 { color: #1e3a5f; border-bottom: 2px solid #1e3a5f; padding-bottom: 8px; margin-bottom: 16px; font-size: 20px; }
    .section h3 { color: #374151; margin-top: 20px; margin-bottom: 8px; font-size: 16px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 20px; }
    .grid-item { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .grid-item label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px; }
    .grid-item .value { font-size: 24px; font-weight: bold; color: #1f2937; }
    .grid-item .value.deposit { color: #1e3a5f; }
    .grid-item .value.balance { color: #6b7280; }
    .services-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .services-table th, .services-table td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
    .services-table th { background: #f3f4f6; font-weight: 600; color: #374151; }
    .terms-content { white-space: pre-wrap; background: white; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb; }
    .signature-block { margin-top: 40px; padding-top: 20px; border-top: 2px solid #1e3a5f; }
    .signature-line { display: inline-block; width: 300px; border-bottom: 2px solid #1e3a5f; margin-right: 20px; padding-bottom: 4px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 4px; }
    @media print {
      body { padding: 0; }
      .content { border: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Proposal ${proposal.id}</h1>
    <p>Prepared for ${proposal.leadName} at ${proposal.businessName}</p>
  </div>
  <div class="content">
    <div class="section">
      <h2>Proposal Summary</h2>
      <div class="grid">
        <div class="grid-item">
          <label>Status</label>
          <div class="value">${proposal.status.toUpperCase()}</div>
        </div>
        <div class="grid-item">
          <label>Subtotal</label>
          <div class="value">${formatCurrency(proposal.subtotal)}</div>
        </div>
        <div class="grid-item">
          <label>50% Deposit</label>
          <div class="value deposit">${formatCurrency(proposal.depositAmount)}</div>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>Services Included</h2>
      <table class="services-table">
        <thead>
          <tr>
            <th>Service</th>
            <th>Type</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          ${proposal.items
            .map(
              (item) => `
            <tr>
              <td>${item.serviceId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</td>
              <td>${item.billingType === 'one-time' ? 'One-time' : 'Monthly'}</td>
              <td>${formatCurrency(item.price)}</td>
            </tr>
          `,
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <div class="section">
      <h2>Terms & Conditions</h2>
      <div class="terms-content">
        <h3>Scope of Work</h3>
        ${proposal.terms.scopeOfWork}

        <h3>Deliverables</h3>
        <ul>
          ${proposal.terms.deliverables.map((d) => `<li>${d}</li>`).join('')}
        </ul>

        <h3>Timeline</h3>
        ${proposal.terms.timeline}

        <h3>Payment Terms</h3>
        ${proposal.terms.paymentTerms}

        <h3>Termination Clause</h3>
        ${proposal.terms.terminationClause}

        <h3>IP Ownership</h3>
        ${proposal.terms.ipOwnership}
      </div>
    </div>

    <div class="section">
      <h2>Scope & Deliverables with Acceptance Criteria</h2>
      <div class="terms-content">
        ${proposal.scopeAndDeliverables.replace(/\n/g, '<br>')}
      </div>
    </div>

    <div class="signature-block">
      <h2>Signature</h2>
      <p><strong>Signed by:</strong> ${proposal.terms.price?.deposit ? 'Client' : 'Authorized Representative'}</p>
      <p><strong>Date:</strong> ${signedDate}</p>
      <p><strong>Proposal ID:</strong> ${proposal.id}</p>
      <p><strong>Lead ID:</strong> ${proposal.leadId}</p>
      ${proposal.paidAt ? `<p><strong>Deposit Paid:</strong> ${paidDate}</p>` : ''}
    </div>

    <div class="footer">
      <p>This document is a legally binding electronic signature under the ESIGN Act.</p>
      <p>Questions? Contact us at hello@kaosnet.org</p>
    </div>
  </div>
</body>
</html>
  `
}

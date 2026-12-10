'use client'

import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'

interface ProposalItem {
  serviceId: string
  quantity: number
  price: number
  billingType: 'one-time' | 'monthly'
}

interface Proposal {
  id: string
  leadId: string
  leadName: string
  leadEmail: string
  businessName: string
  items: ProposalItem[]
  subtotal: number
  depositAmount: number
  balanceAmount: number
  status: string
  terms: {
    scopeOfWork: string
    deliverables: string[]
    timeline: string
    price: { deposit: number; balance: number; total: number }
    paymentTerms: string
    terminationClause: string
    ipOwnership: string
  }
  scopeAndDeliverables: string
  createdAt: string
  sentAt: string | null
  viewedAt: string | null
  signedAt: string | null
  paidAt: string | null
  expiresAt: string
  clientSecret?: string | null
  stripePaymentIntentId: string | null
  signedPdfUrl: string | null
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function ProposalPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const proposalId = params.id as string
  const retry = searchParams.get('retry') === 'true'

  const [proposal, setProposal] = useState<Proposal | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSigning, setIsSigning] = useState(false)
  const [signature, setSignature] = useState('')
  const [signerName, setSignerName] = useState('')
  const [paymentProcessing, setPaymentProcessing] = useState(false)
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/proposals/${proposalId}`)
        if (!response.ok) {
          throw new Error('Proposal not found')
        }
        const data = await response.json()
        setProposal(data.proposal)
        setIsExpired(Date.parse(data.proposal.expiresAt) < Date.now())
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load proposal')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [proposalId])

  const handleSign = async () => {
    if (!signature || !signerName) {
      alert('Please provide your name and signature')
      return
    }

    setIsSigning(true)
    try {
      const response = await fetch(`/api/proposals/${proposalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sign',
          signedBy: signerName,
          signature,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to sign proposal')
      }

      const data = await response.json()
      setProposal(data.proposal)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to sign proposal')
    } finally {
      setIsSigning(false)
    }
  }

  const handlePaymentComplete = async () => {
    setPaymentProcessing(true)
    try {
      const response = await fetch(`/api/proposals/${proposalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resend' }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to process payment')
      }

      const data = await response.json()
      setProposal(data.proposal)
      alert('Payment processed! You will receive an onboarding email shortly.')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Payment processing failed')
    } finally {
      setPaymentProcessing(false)
    }
  }

  const handleResend = async () => {
    try {
      const response = await fetch(`/api/proposals/${proposalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resend' }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to resend proposal')
      }

      const data = await response.json()
      setProposal(data.proposal)
      alert('Proposal resent successfully')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to resend proposal')
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50">
        <div className="animate-pulse text-muted-foreground">Loading proposal...</div>
      </div>
    )
  }

  if (error || !proposal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
        <div className="w-full max-w-md rounded-lg bg-card p-8 text-center shadow">
          <h1 className="mb-4 text-2xl font-bold text-foreground">Proposal Not Found</h1>
          <p className="mb-6 text-muted-foreground">
            {error || 'This proposal could not be loaded.'}
          </p>
          <Link href="/" className="text-primary hover:underline">
            Return to homepage
          </Link>
        </div>
      </div>
    )
  }

  const isActionable = ['draft', 'sent', 'viewed'].includes(proposal.status)
  const isSigned = ['signed', 'paid'].includes(proposal.status)

  return (
    <div className="min-h-screen bg-muted/50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="bg-primary p-8 text-primary-foreground">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="mb-2 text-3xl font-bold">Proposal {proposal.id}</h1>
                <p className="text-primary/80">
                  Prepared for {proposal.leadName} at {proposal.businessName}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    isSigned
                      ? 'bg-primary/10 text-primary'
                      : isExpired
                        ? 'bg-destructive/10 text-destructive'
                        : 'bg-primary/10 text-primary'
                  }`}
                >
                  {proposal.status.toUpperCase()}
                </span>
                {isExpired && isActionable && (
                  <span className="rounded-full bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
                    EXPIRED
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-8">
            {retry && (
              <div className="mb-6 rounded-lg border border-border bg-card p-4 text-card-foreground">
                <strong>Payment Retry:</strong> Your previous payment was not processed. Please
                complete the deposit payment below to proceed.
              </div>
            )}

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-lg bg-muted/50 p-6">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">Subtotal</h3>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(proposal.subtotal)}
                </p>
              </div>
              <div className="rounded-lg bg-primary/10 p-6">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                  50% Deposit Due Now
                </h3>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(proposal.depositAmount)}
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-6">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">Balance Due</h3>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(proposal.balanceAmount)}
                </p>
              </div>
            </div>

            <div className="mb-8 rounded-lg bg-muted/50 p-4">
              <h3 className="mb-2 font-semibold text-foreground">Services Included</h3>
              <ul className="space-y-2">
                {proposal.items.map((item) => (
                  <li key={item.serviceId} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.serviceId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                    <span className="font-medium">
                      {formatCurrency(item.price)} ({item.billingType})
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-8 rounded-lg bg-muted/50 p-6 text-sm whitespace-pre-wrap text-muted-foreground">
              {proposal.scopeAndDeliverables}
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="mb-6 text-xl font-bold text-foreground">Terms & Conditions</h2>

              <div className="space-y-6 text-sm text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Scope of Work</h3>
                  <p className="whitespace-pre-wrap">{proposal.terms.scopeOfWork}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Deliverables</h3>
                  <ul className="list-inside list-disc space-y-1">
                    {proposal.terms.deliverables.map((d) => (
                      <li key={`deliverable-${d.replace(/\s+/g, '-').slice(0, 50)}`}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Timeline</h3>
                  <p>{proposal.terms.timeline}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Payment Terms</h3>
                  <p>{proposal.terms.paymentTerms}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Termination Clause</h3>
                  <p>{proposal.terms.terminationClause}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-foreground">IP Ownership</h3>
                  <p>{proposal.terms.ipOwnership}</p>
                </div>
              </div>

              <div className="mt-8 rounded-lg border border-chart-3/30 bg-chart-3/10 p-4">
                <h3 className="mb-4 font-semibold text-chart-3">Acceptance</h3>
                <p className="mb-4 text-sm text-chart-3/80">
                  By signing below, you acknowledge and accept all scope items, deliverables, and
                  acceptance criteria outlined in this proposal. A 50% deposit is required to begin
                  work.
                </p>

                {isSigned ? (
                  <div className="rounded-lg border bg-card p-4 text-card-foreground">
                    <p className="font-semibold">
                      ✓ Proposal signed by{' '}
                      {proposal.terms.price?.deposit ? 'client' : 'authorized representative'} on{' '}
                      {proposal.signedAt ? formatDate(proposal.signedAt) : 'N/A'}
                    </p>
                    {proposal.paidAt && (
                      <p className="mt-2">
                        ✓ Deposit payment received on {formatDate(proposal.paidAt)}
                      </p>
                    )}
                    {!proposal.paidAt && proposal.clientSecret && (
                      <div className="mt-4">
                        <button
                          onClick={handlePaymentComplete}
                          disabled={paymentProcessing}
                          className="rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                        >
                          {paymentProcessing ? 'Processing...' : 'Complete Deposit Payment'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : isActionable && !isExpired ? (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="signerName"
                        className="mb-1 block text-sm font-medium text-muted-foreground"
                      >
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        value={signerName}
                        onChange={(e) => setSignerName(e.target.value)}
                        className="w-full rounded-lg border border-muted px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="signature"
                        className="mb-1 block text-sm font-medium text-muted-foreground"
                      >
                        Signature (type your name)
                      </label>
                      <input
                        type="text"
                        value={signature}
                        onChange={(e) => setSignature(e.target.value)}
                        className="w-full rounded-lg border border-muted px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary"
                        placeholder="Type your name as signature"
                        required
                      />
                    </div>
                    <button
                      onClick={handleSign}
                      disabled={isSigning || !signature || !signerName}
                      className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                    >
                      {isSigning ? 'Signing...' : 'Accept & Sign Proposal'}
                    </button>
                    <p className="text-center text-xs text-muted-foreground">
                      Typing your name above constitutes a legally binding electronic signature
                      under the ESIGN Act.
                    </p>
                  </div>
                ) : isExpired ? (
                  <div className="rounded-lg border-destructive/10 bg-destructive/10 p-4 text-destructive">
                    <p className="font-semibold">This proposal has expired.</p>
                    <p className="mt-2">
                      Please contact us to request a new proposal with updated pricing and
                      availability.
                    </p>
                    <button
                      onClick={handleResend}
                      className="mt-4 font-medium text-destructive hover:underline"
                    >
                      Request New Proposal
                    </button>
                  </div>
                ) : (
                  <div className="rounded-lg border border-border bg-muted/50 p-4 text-muted-foreground">
                    <p>This proposal is in {proposal.status} status and cannot be modified.</p>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
                <p>Proposal created: {formatDate(proposal.createdAt)}</p>
                <p>Expires: {formatDate(proposal.expiresAt)}</p>
                <p>Questions? Contact us at hello@kaosnet.org</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

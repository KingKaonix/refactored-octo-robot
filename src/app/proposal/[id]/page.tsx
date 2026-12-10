'use client'

import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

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
  stripePaymentIntentId: string | null
  signedPdfUrl: string | null
  clientSecret?: string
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
  const [showPayment, setShowPayment] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [paymentProcessing, setPaymentProcessing] = useState(false)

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

  const loadProposal = async () => {
    try {
      const response = await fetch(`/api/proposals/${proposalId}`)
      if (!response.ok) {
        throw new Error('Proposal not found')
      }
      const data = await response.json()
      setProposal(data.proposal)
      if (data.clientSecret) {
        setClientSecret(data.clientSecret)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load proposal')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadProposal()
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
      if (data.clientSecret) {
        setClientSecret(data.clientSecret)
        setShowPayment(true)
      }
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
      if (data.clientSecret) {
        setClientSecret(data.clientSecret)
      }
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
      if (data.clientSecret) {
        setClientSecret(data.clientSecret)
      }
      alert('Proposal resent successfully')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to resend proposal')
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-600">Loading proposal...</div>
      </div>
    )
  }

  if (error || !proposal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Proposal Not Found</h1>
          <p className="mb-6 text-gray-600">{error || 'This proposal could not be loaded.'}</p>
          <a href="/" className="text-blue-600 hover:underline">
            Return to homepage
          </a>
        </div>
      </div>
    )
  }

  const isExpired = new Date(proposal.expiresAt) < new Date()
  const isActionable = ['draft', 'sent', 'viewed'].includes(proposal.status)
  const isSigned = ['signed', 'paid'].includes(proposal.status)

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-8 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="mb-2 text-3xl font-bold">Proposal {proposal.id}</h1>
                <p className="text-blue-100">
                  Prepared for {proposal.leadName} at {proposal.businessName}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    isSigned
                      ? 'bg-green-100 text-green-800'
                      : isExpired
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {proposal.status.toUpperCase()}
                </span>
                {isExpired && isActionable && (
                  <span className="rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-800">
                    EXPIRED
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-8">
            {retry && (
              <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-yellow-800">
                <strong>Payment Retry:</strong> Your previous payment was not processed. Please
                complete the deposit payment below to proceed.
              </div>
            )}

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-lg bg-gray-50 p-6">
                <h3 className="mb-2 text-sm font-medium text-gray-500">Subtotal</h3>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(proposal.subtotal)}
                </p>
              </div>
              <div className="rounded-lg bg-blue-50 p-6">
                <h3 className="mb-2 text-sm font-medium text-gray-500">50% Deposit Due Now</h3>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(proposal.depositAmount)}
                </p>
              </div>
              <div className="rounded-lg bg-gray-50 p-6">
                <h3 className="mb-2 text-sm font-medium text-gray-500">Balance Due</h3>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(proposal.balanceAmount)}
                </p>
              </div>
            </div>

            <div className="mb-8 rounded-lg bg-gray-50 p-4">
              <h3 className="mb-2 font-semibold text-gray-900">Services Included</h3>
              <ul className="space-y-2">
                {proposal.items.map((item, index) => (
                  <li key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.serviceId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                    <span className="font-medium">
                      {formatCurrency(item.price)} ({item.billingType})
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="prose mb-8 max-w-none">
              <div className="rounded-lg bg-gray-50 p-6 text-sm whitespace-pre-wrap text-gray-700">
                {proposal.scopeAndDeliverables}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-8">
              <h2 className="mb-6 text-xl font-bold text-gray-900">Terms & Conditions</h2>

              <div className="space-y-6 text-sm text-gray-700">
                <div>
                  <h3 className="mb-2 font-semibold text-gray-900">Scope of Work</h3>
                  <p className="whitespace-pre-wrap">{proposal.terms.scopeOfWork}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-gray-900">Deliverables</h3>
                  <ul className="list-inside list-disc space-y-1">
                    {proposal.terms.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-gray-900">Timeline</h3>
                  <p>{proposal.terms.timeline}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-gray-900">Payment Terms</h3>
                  <p>{proposal.terms.paymentTerms}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-gray-900">Termination Clause</h3>
                  <p>{proposal.terms.terminationClause}</p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold text-gray-900">IP Ownership</h3>
                  <p>{proposal.terms.ipOwnership}</p>
                </div>
              </div>

              <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <h3 className="mb-4 font-semibold text-blue-900">Acceptance</h3>
                <p className="mb-4 text-sm text-blue-800">
                  By signing below, you acknowledge and accept all scope items, deliverables, and
                  acceptance criteria outlined in this proposal. A 50% deposit is required to begin
                  work.
                </p>

                {isSigned ? (
                  <div className="rounded-lg border-green-200 bg-green-50 p-4 text-green-800">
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
                          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {paymentProcessing ? 'Processing...' : 'Complete Deposit Payment'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : isActionable && !isExpired ? (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        value={signerName}
                        onChange={(e) => setSignerName(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Signature (type your name)
                      </label>
                      <input
                        type="text"
                        value={signature}
                        onChange={(e) => setSignature(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        placeholder="Type your name as signature"
                        required
                      />
                    </div>
                    <button
                      onClick={handleSign}
                      disabled={isSigning || !signature || !signerName}
                      className="w-full rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      {isSigning ? 'Signing...' : 'Accept & Sign Proposal'}
                    </button>
                    <p className="text-center text-xs text-gray-500">
                      Typing your name above constitutes a legally binding electronic signature
                      under the ESIGN Act.
                    </p>
                  </div>
                ) : isExpired ? (
                  <div className="rounded-lg border-red-200 bg-red-50 p-4 text-red-800">
                    <p className="font-semibold">This proposal has expired.</p>
                    <p className="mt-2">
                      Please contact us to request a new proposal with updated pricing and
                      availability.
                    </p>
                    <button
                      onClick={handleResend}
                      className="mt-4 font-medium text-red-600 hover:underline"
                    >
                      Request New Proposal
                    </button>
                  </div>
                ) : (
                  <div className="rounded-lg border-gray-200 bg-gray-50 p-4 text-gray-600">
                    <p>This proposal is in {proposal.status} status and cannot be modified.</p>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-gray-200 pt-6 text-sm text-gray-500">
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

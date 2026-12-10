import { Stripe } from 'stripe'

const stripeSecretKey = process.env.STRIPE_SECRET_KEY
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET

let stripe: Stripe | null = null

export function getStripe(): Stripe | null {
  if (!stripeSecretKey) {
    console.warn('STRIPE_SECRET_KEY not set, Stripe integration disabled')
    return null
  }
  if (!stripe) {
    stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2026-11-18.endive',
      typescript: true,
    })
  }
  return stripe
}

export interface PaymentIntentResult {
  clientSecret: string
  paymentIntentId: string
}

export async function createDepositPaymentIntent(
  amount: number,
  currency: string = 'usd',
  metadata: Record<string, string>,
): Promise<PaymentIntentResult | { error: string }> {
  const stripeClient = getStripe()
  if (!stripeClient) {
    return { error: 'Stripe not configured' }
  }

  try {
    const paymentIntent = await stripeClient.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    })

    return {
      clientSecret: paymentIntent.client_secret!,
      paymentIntentId: paymentIntent.id,
    }
  } catch (error) {
    console.error('Stripe payment intent creation failed:', error)
    return { error: error instanceof Error ? error.message : 'Payment intent creation failed' }
  }
}

export async function confirmPaymentIntent(
  paymentIntentId: string,
): Promise<Stripe.PaymentIntent | { error: string }> {
  const stripeClient = getStripe()
  if (!stripeClient) {
    return { error: 'Stripe not configured' }
  }

  try {
    const paymentIntent = await stripeClient.paymentIntents.retrieve(paymentIntentId)
    return paymentIntent
  } catch (error) {
    console.error('Stripe payment intent retrieval failed:', error)
    return { error: error instanceof Error ? error.message : 'Payment intent retrieval failed' }
  }
}

export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string,
): Stripe.Event | { error: string } {
  const stripeClient = getStripe()
  if (!stripeClient || !stripeWebhookSecret) {
    return { error: 'Stripe webhook not configured' }
  }

  try {
    return stripeClient.webhooks.constructEvent(payload, signature, stripeWebhookSecret)
  } catch (error) {
    console.error('Stripe webhook signature verification failed:', error)
    return { error: error instanceof Error ? error.message : 'Webhook verification failed' }
  }
}

export function isPaymentSuccessful(event: Stripe.Event): boolean {
  return event.type === 'payment_intent.succeeded'
}

export function isPaymentFailed(event: Stripe.Event): boolean {
  return event.type === 'payment_intent.payment_failed'
}

export function getPaymentIntentFromEvent(event: Stripe.Event): Stripe.PaymentIntent | null {
  if (event.type.startsWith('payment_intent.')) {
    return event.data.object as Stripe.PaymentIntent
  }
  return null
}

export function formatAmountForDisplay(amount: number, currency: string = 'usd'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount)
}

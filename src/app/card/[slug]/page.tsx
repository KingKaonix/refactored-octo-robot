import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getCardBySlug } from '@/lib/snapshots'

interface CardPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: CardPageProps): Promise<Metadata> {
  const { slug } = await params
  const card = getCardBySlug(slug)

  if (!card) {
    return { title: 'Card Not Found' }
  }

  const { cardData } = card
  const changeText = cardData.change > 0 ? `+${cardData.change}` : `${cardData.change}`

  return {
    title: `${cardData.businessName} improved ${changeText} spots for "${cardData.keyword}" in ${cardData.county} County`,
    description: `See how ${cardData.businessName} in ${cardData.county} County moved from #${cardData.startingPosition} to #${cardData.currentPosition} for "${cardData.keyword}". Get your free SEO audit today.`,
    openGraph: {
      title: `${cardData.businessName} improved ${changeText} spots on Google`,
      description: `"${cardData.keyword}" in ${cardData.county} County: #${cardData.startingPosition} → #${cardData.currentPosition}`,
      images: [`/api/cards/${slug}.png`],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${cardData.businessName} improved ${changeText} spots on Google`,
      description: `"${cardData.keyword}" in ${cardData.county} County`,
      images: [`/api/cards/${slug}.png`],
    },
  }
}

export default async function CardPage({ params, searchParams }: CardPageProps) {
  const { slug } = await params
  const utm = await searchParams
  const card = getCardBySlug(slug)

  if (!card) {
    notFound()
  }

  const { cardData } = card
  const changeText = cardData.change > 0 ? `+${cardData.change}` : `${cardData.change}`
  const changeColor = cardData.change > 0 ? 'text-destructive' : 'text-chart-3'

  const utmSource = typeof utm.source === 'string' ? utm.source : 'referral'
  const utmMedium = typeof utm.medium === 'string' ? utm.medium : 'card'
  const utmCampaign = typeof utm.campaign === 'string' ? utm.campaign : 'monthly-snapshot'
  const utmContent = typeof utm.content === 'string' ? utm.content : slug

  const auditUrl = `/rankings?utm_source=${utmSource}&utm_medium=${utmMedium}&utm_campaign=${utmCampaign}&utm_content=${utmContent}&ref=${encodeURIComponent(card.clientId)}`

  return (
    <div className="min-h-screen bg-muted/50">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="bg-primary p-8 text-center text-primary-foreground">
            <h1 className="mb-2 text-3xl font-bold">SEO Result Card</h1>
            <p className="text-primary/80">
              {cardData.businessName} in {cardData.county} County
            </p>
          </div>

          <div className="p-8">
            <div className="mb-8 text-center">
              <Image
                src={`/api/cards/${slug}.png`}
                alt={`${cardData.businessName} SEO improvement card`}
                className="mx-auto w-full max-w-2xl rounded-lg shadow-lg"
                width={1200}
                height={630}
              />
            </div>

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-lg bg-muted/50 p-6 text-center">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">Keyword</h3>
                <p className="text-lg font-semibold text-foreground">
                  &ldquo;{cardData.keyword}&rdquo;
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-6 text-center">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">Position Change</h3>
                <p className={`text-3xl font-bold ${changeColor}`}>{changeText} spots</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  #{cardData.startingPosition} → #{cardData.currentPosition}
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-6 text-center">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">Period</h3>
                <p className="text-lg font-semibold text-foreground">{cardData.period}</p>
              </div>
            </div>

            <div className="rounded-lg border border-primary/20 bg-primary/10 p-8 text-center">
              <h2 className="mb-4 text-2xl font-bold text-foreground">
                Want results like {cardData.businessName}?
              </h2>
              <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                Get a free SEO audit for your {cardData.county} County business. See exactly where
                you rank for your target keywords and what it takes to beat competitors.
              </p>
              <Link
                href={auditUrl}
                className="inline-block rounded-lg bg-primary px-8 py-4 text-lg font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Get My Free SEO Audit
              </Link>
              <p className="mt-4 text-sm text-muted-foreground">
                No credit card required. Report delivered within 4 hours.
              </p>
            </div>

            <div className="mt-8 text-center text-sm text-muted-foreground">
              <p>
                Powered by{' '}
                <Link href="/" className="text-primary hover:underline">
                  County SEO Rankings
                </Link>
              </p>
              <p className="mt-2">
                This card shows real ranking improvement for a local {cardData.county} County
                business.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

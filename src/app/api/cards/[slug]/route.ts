import { NextResponse } from 'next/server'

import { generateCardImage } from '@/lib/card-generator'
import { getCardBySlug } from '@/lib/snapshots'

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const card = getCardBySlug(slug)

    if (!card) {
      return new NextResponse('Card not found', { status: 404 })
    }

    const buffer = await generateCardImage(card)

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('Card image generation error:', error)
    return new NextResponse('Failed to generate card', { status: 500 })
  }
}

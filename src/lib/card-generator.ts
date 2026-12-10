import type { ShareableCard } from './snapshots'

export interface CardData {
  businessName: string
  county: string
  keyword: string
  startingPosition: number
  currentPosition: number
  change: number
  period: string
  logo: string
}

const CARD_WIDTH = 1200
const CARD_HEIGHT = 630
const BRAND_COLOR = '#1e3a5f'
const BACKGROUND_COLOR = '#ffffff'
const TEXT_COLOR = '#1f2937'
const LIGHT_TEXT_COLOR = '#6b7280'

async function loadCanvas() {
  const { createCanvas } = await import('canvas')
  return createCanvas
}

export async function generateCardImage(card: ShareableCard): Promise<Buffer> {
  const createCanvas = await loadCanvas()
  const canvas = createCanvas(CARD_WIDTH, CARD_HEIGHT)
  const ctx = canvas.getContext('2d') as unknown as CanvasRenderingContext2D

  drawBackground(ctx)
  drawHeader(ctx, card)
  drawMainStat(ctx, card)
  drawDetails(ctx, card)
  drawFooter(ctx, card)

  return canvas.toBuffer('image/png')
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = BACKGROUND_COLOR
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  ctx.fillStyle = BRAND_COLOR
  ctx.fillRect(0, 0, CARD_WIDTH, 8)

  ctx.fillStyle = '#f3f4f6'
  ctx.fillRect(0, CARD_HEIGHT - 60, CARD_WIDTH, 60)
}

function drawHeader(ctx: CanvasRenderingContext2D, card: ShareableCard) {
  const { cardData } = card

  ctx.fillStyle = BRAND_COLOR
  ctx.font = 'bold 28px system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('County SEO Rankings', 60, 80)

  ctx.fillStyle = TEXT_COLOR
  ctx.font = '600 36px system-ui, sans-serif'
  ctx.fillText(cardData.businessName, 60, 130)

  ctx.fillStyle = LIGHT_TEXT_COLOR
  ctx.font = '20px system-ui, sans-serif'
  ctx.fillText(`${cardData.county} County`, 60, 170)
}

function drawMainStat(ctx: CanvasRenderingContext2D, card: ShareableCard) {
  const { cardData } = card

  const centerX = CARD_WIDTH / 2
  const centerY = CARD_HEIGHT / 2 - 20

  const isImprovement = cardData.change > 0
  const changeColor = isImprovement ? '#16a34a' : '#dc2626'
  const changeSymbol = isImprovement ? '+' : ''

  ctx.fillStyle = TEXT_COLOR
  ctx.font = '600 18px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Keyword Position Improvement', centerX, centerY - 60)

  ctx.font = '700 72px system-ui, sans-serif'
  ctx.fillStyle = changeColor
  ctx.fillText(`${changeSymbol}${cardData.change}`, centerX, centerY + 10)

  ctx.font = '24px system-ui, sans-serif'
  ctx.fillStyle = TEXT_COLOR
  ctx.fillText('spots', centerX, centerY + 50)

  ctx.font = '600 18px system-ui, sans-serif'
  ctx.fillText(`${cardData.keyword}`, centerX, centerY + 90)

  ctx.font = '16px system-ui, sans-serif'
  ctx.fillStyle = LIGHT_TEXT_COLOR
  ctx.fillText(
    `Moved from #${cardData.startingPosition} to #${cardData.currentPosition}`,
    centerX,
    centerY + 120,
  )
}

function drawDetails(ctx: CanvasRenderingContext2D, card: ShareableCard) {
  const { cardData } = card

  const startX = 60
  const startY = CARD_HEIGHT - 180

  ctx.fillStyle = TEXT_COLOR
  ctx.font = '600 16px system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('Period:', startX, startY)
  ctx.font = '16px system-ui, sans-serif'
  ctx.fillStyle = LIGHT_TEXT_COLOR
  ctx.fillText(cardData.period, startX + 80, startY)

  ctx.fillStyle = TEXT_COLOR
  ctx.font = '600 16px system-ui, sans-serif'
  ctx.fillText('Keyword:', startX, startY + 30)
  ctx.font = '16px system-ui, sans-serif'
  ctx.fillStyle = LIGHT_TEXT_COLOR
  ctx.fillText(cardData.keyword, startX + 80, startY + 30)

  ctx.fillStyle = TEXT_COLOR
  ctx.font = '600 16px system-ui, sans-serif'
  ctx.fillText('County:', startX, startY + 60)
  ctx.font = '16px system-ui, sans-serif'
  ctx.fillStyle = LIGHT_TEXT_COLOR
  ctx.fillText(`${cardData.county} County`, startX + 80, startY + 60)
}

function drawFooter(ctx: CanvasRenderingContext2D, _card: ShareableCard) {
  ctx.fillStyle = BRAND_COLOR
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('View full report at county-rankings.com', CARD_WIDTH / 2, CARD_HEIGHT - 20)
}

export async function saveCardImage(_card: ShareableCard, outputPath: string): Promise<void> {
  const fs = await import('node:fs/promises')
  const path = await import('node:path')

  const buffer = await generateCardImage(_card)
  const dir = path.dirname(outputPath)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(outputPath, buffer)
}

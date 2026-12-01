import * as THREE from 'three'

/** Card size in world units, matching the ISO/IEC 7810 ID-1 ratio (85.60 × 53.98 mm). */
export const CARD_W = 3.4
export const CARD_H = (CARD_W * 53.98) / 85.6
export const CARD_RADIUS = 0.16

const PX = 1024 // texture width in px (height follows the card ratio)

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function makeCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = PX
  canvas.height = Math.round((PX * CARD_H) / CARD_W)
  const ctx = canvas.getContext('2d')!
  const r = (CARD_RADIUS / CARD_W) * PX
  roundedRect(ctx, 0, 0, canvas.width, canvas.height, r)
  ctx.clip()
  return { canvas, ctx, w: canvas.width, h: canvas.height }
}

function toTexture(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function fontFamily() {
  return getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif'
}

export function createFrontTexture() {
  const { canvas, ctx, w, h } = makeCanvas()
  const font = fontFamily()

  // Deep indigo base with a holographic sweep
  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#1e1b4b')
  base.addColorStop(0.45, '#312e81')
  base.addColorStop(1, '#0f172a')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  const glow = ctx.createRadialGradient(w * 0.85, h * 0.1, 10, w * 0.85, h * 0.1, w * 0.7)
  glow.addColorStop(0, 'rgba(110,231,200,0.55)')
  glow.addColorStop(1, 'rgba(110,231,200,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  const glow2 = ctx.createRadialGradient(w * 0.05, h * 1.0, 10, w * 0.05, h, w * 0.6)
  glow2.addColorStop(0, 'rgba(129,140,248,0.55)')
  glow2.addColorStop(1, 'rgba(129,140,248,0)')
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, w, h)

  // Fine guilloche-style lines
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'
  ctx.lineWidth = 1.5
  for (let i = 0; i < 28; i++) {
    ctx.beginPath()
    for (let x = 0; x <= w; x += 8) {
      const y = h * 0.55 + Math.sin(x / 90 + i * 0.35) * (40 + i * 3) + i * 4
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // Wordmark
  ctx.fillStyle = '#ffffff'
  ctx.font = `600 54px ${font}`
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('lumora', 64, 104)
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = `500 22px ${font}`
  ctx.fillText('BUSINESS', 66, 138)

  // Contactless symbol
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.arc(w - 120, 92, 14 + i * 13, -Math.PI / 3.2, Math.PI / 3.2)
    ctx.stroke()
  }

  // Card number + details
  ctx.fillStyle = 'rgba(255,255,255,0.95)'
  ctx.font = `500 50px ${getComputedStyle(document.documentElement).getPropertyValue('--font-geist-mono') || 'monospace'}, monospace`
  ctx.fillText('5412  7534  ••••  2048', 64, h * 0.68)

  ctx.font = `500 22px ${font}`
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.fillText('CARDHOLDER', 64, h - 108)
  ctx.fillText('VALID THRU', w * 0.55, h - 108)
  ctx.font = `600 32px ${font}`
  ctx.fillStyle = '#ffffff'
  ctx.fillText('ALEX MORGAN', 64, h - 66)
  ctx.fillText('12/29', w * 0.55, h - 66)

  // Network mark (generic, brand-neutral)
  ctx.globalAlpha = 0.95
  ctx.fillStyle = '#6ee7c8'
  ctx.beginPath()
  ctx.arc(w - 150, h - 88, 42, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#818cf8'
  ctx.globalAlpha = 0.85
  ctx.beginPath()
  ctx.arc(w - 98, h - 88, 42, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  return toTexture(canvas)
}

export function createBackTexture() {
  const { canvas, ctx, w, h } = makeCanvas()
  const font = fontFamily()

  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#0f172a')
  base.addColorStop(1, '#1e1b4b')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // Magnetic stripe
  ctx.fillStyle = '#05070f'
  ctx.fillRect(0, 70, w, 110)

  // Signature panel + CVV
  const sig = ctx.createLinearGradient(0, 0, w, 0)
  sig.addColorStop(0, '#e2e8f0')
  sig.addColorStop(1, '#cbd5e1')
  ctx.fillStyle = sig
  ctx.fillRect(64, 230, w * 0.62, 70)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(64 + w * 0.62 + 16, 230, 120, 70)
  ctx.fillStyle = '#0f172a'
  ctx.font = `italic 600 30px ${font}`
  ctx.fillText('•••', 64 + w * 0.62 + 46, 276)

  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = `400 20px ${font}`
  const lines = [
    'This card is issued by Lumora partner banks under licence.',
    'Use is subject to the cardholder agreement. If found, please',
    'return to Lumora Ltd, 30 Finsbury Square, London EC2A 1AG.',
  ]
  lines.forEach((l, i) => ctx.fillText(l, 64, 370 + i * 30))

  ctx.fillStyle = '#ffffff'
  ctx.font = `600 40px ${font}`
  ctx.fillText('lumora', w - 220, h - 60)

  return toTexture(canvas)
}

'use client'

import dynamic from 'next/dynamic'
import { useState, useSyncExternalStore } from 'react'
import { CardFallback } from './CardFallback'

// Three.js is heavy: load it only in the browser, after hydration, and show the static card meanwhile.
const CardScene = dynamic(() => import('./three/CardScene'), {
  ssr: false,
  loading: () => <CardFallback />,
})

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

let webglCache: boolean | null = null
const noop = () => () => {}

export function HeroVisual() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => true, // server: render the static card
  )
  const webgl = useSyncExternalStore(
    noop,
    () => (webglCache ??= hasWebGL()),
    () => false,
  )
  const [flipped, setFlipped] = useState(false)
  const use3D = webgl && !reducedMotion

  return (
    <div className="relative h-[340px] w-full sm:h-[440px] lg:h-[540px]">
      <div
        role="img"
        aria-label={
          use3D
            ? 'Interactive 3D Lumora business card that tilts as you move your pointer'
            : 'Lumora business card: a dark indigo payment card with a gold chip, contactless symbol and cardholder Alex Morgan'
        }
        className="absolute inset-0"
      >
        {use3D ? <CardScene flipped={flipped} /> : <CardFallback animated={false} />}
      </div>
      {use3D && (
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
          className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-ink-900/70 px-4 py-2 text-xs font-medium text-white/85 backdrop-blur transition hover:border-white/30 hover:text-white"
        >
          {flipped ? 'Show front' : 'Flip card'}
        </button>
      )}
    </div>
  )
}

/**
 * Static, CSS-only payment card. Rendered on the server, while the 3D scene loads,
 * for visitors who prefer reduced motion, and on devices without WebGL.
 */
export function CardFallback({ animated = true }: { animated?: boolean }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className={`relative aspect-[85.6/53.98] w-[78%] max-w-[440px] overflow-hidden rounded-[22px] border border-white/15 p-[6%] shadow-[0_40px_120px_-20px_rgba(99,102,241,0.55)] ${animated ? 'animate-float-card' : ''}`}
        style={{
          background:
            'radial-gradient(120% 90% at 90% 0%, rgba(110,231,200,.45), transparent 50%), radial-gradient(90% 90% at 0% 100%, rgba(129,140,248,.5), transparent 55%), linear-gradient(135deg,#1e1b4b,#312e81 45%,#0f172a)',
          transform: animated ? undefined : 'perspective(1200px) rotateY(-14deg) rotateX(8deg)',
        }}
        aria-hidden="true"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xl font-semibold tracking-tight text-white sm:text-2xl">lumora</p>
            <p className="text-[10px] tracking-[0.2em] text-white/60">BUSINESS</p>
          </div>
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-white/85" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M8 8a6 6 0 0 1 0 8M12 5a10 10 0 0 1 0 14M16 2.5a14 14 0 0 1 0 19" />
          </svg>
        </div>
        <div className="mt-[6%] h-[22%] w-[14%] rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600" />
        <p className="mt-[5%] font-mono text-sm tracking-widest text-white sm:text-lg">5412 7534 •••• 2048</p>
        <div className="mt-[4%] flex items-end justify-between text-white">
          <div className="flex gap-8">
            <div>
              <p className="text-[9px] text-white/55">CARDHOLDER</p>
              <p className="text-xs font-semibold sm:text-sm">ALEX MORGAN</p>
            </div>
            <div>
              <p className="text-[9px] text-white/55">VALID THRU</p>
              <p className="text-xs font-semibold sm:text-sm">12/29</p>
            </div>
          </div>
          <div className="flex">
            <span className="h-7 w-7 rounded-full bg-mint-300/95" />
            <span className="-ml-3 h-7 w-7 rounded-full bg-brand-400/85" />
          </div>
        </div>
      </div>
    </div>
  )
}

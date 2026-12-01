import { HeroVisual } from './HeroVisual'

const logos = ['Northwind', 'Brightlane', 'Mercato', 'Helios Air', 'Kestrel', 'Arcadia']

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-28 sm:pt-32">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[120px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-400" aria-hidden="true" />
            New: real-time multi-currency treasury
          </p>
          <h1 id="hero-title" className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-gradient">Money that moves at the speed of your business.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Lumora unifies corporate cards, global payments and live treasury in one secure platform — so finance teams
            can control spend, pay anyone and close the books in hours, not days.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink-950 shadow-xl shadow-brand-500/25 transition hover:bg-brand-300"
            >
              Request a demo
            </a>
            <a
              href="#features"
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/5"
            >
              Explore the platform
            </a>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 text-sm">
            <div>
              <dt className="text-slate-400">Setup</dt>
              <dd className="mt-1 text-lg font-semibold text-white">48 hrs</dd>
            </div>
            <div>
              <dt className="text-slate-400">FX from</dt>
              <dd className="mt-1 text-lg font-semibold text-white">0.35%</dd>
            </div>
            <div>
              <dt className="text-slate-400">Uptime</dt>
              <dd className="mt-1 text-lg font-semibold text-white">99.99%</dd>
            </div>
          </dl>
        </div>

        <HeroVisual />
      </div>

      <div className="relative mx-auto mt-10 max-w-7xl px-5 pb-16 sm:px-8">
        <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
          Trusted by finance teams at
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {logos.map((l) => (
            <li key={l} className="text-lg font-semibold tracking-tight text-slate-400/80">
              {l}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

import { security, steps } from '@/lib/content'
import { Icon } from './Icon'
import { SectionHeading } from './Section'

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="border-y border-white/5 bg-ink-900/60 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="how-title" eyebrow="How it works" title="Live in three steps" />
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.n} className="relative rounded-2xl border border-white/10 p-7">
              <span className="font-mono text-sm text-brand-300" aria-hidden="true">{s.n}</span>
              <h3 className="mt-3 text-xl font-semibold text-white">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 leading-relaxed text-slate-300">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Security() {
  return (
    <section id="security" aria-labelledby="security-title" className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <SectionHeading
            id="security-title"
            align="left"
            eyebrow="Security & compliance"
            title="Bank-grade security, by default"
            lead="Security isn't a feature we bolt on. Lumora is built on a zero-trust architecture and audited continuously, so your money and data stay protected at every layer."
          />
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Certifications">
            {['PCI DSS Level 1', 'SOC 2 Type II', 'ISO 27001', 'GDPR', 'PSD2 / SCA'].map((c) => (
              <li key={c} className="rounded-full border border-mint-300/30 bg-mint-300/10 px-3 py-1 text-xs font-medium text-mint-300">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {security.map((s) => (
            <li key={s.title} className="glass rounded-2xl p-6">
              <Icon name={s.icon} className="h-6 w-6 text-brand-300" />
              <h3 className="mt-4 font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

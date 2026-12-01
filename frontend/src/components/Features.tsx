import { features } from '@/lib/content'
import { Icon } from './Icon'
import { SectionHeading } from './Section'

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="features-title"
          eyebrow="Platform"
          title="One platform for every money movement"
          lead="Replace a patchwork of banks, card programs and spreadsheets with a single, real-time financial operating system."
        />
        <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <li key={f.title} className="glass group rounded-2xl p-7 transition hover:-translate-y-1 hover:border-white/20">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/30 to-mint-400/20 text-mint-300 ring-1 ring-white/10">
                <Icon name={f.icon} />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-white">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-300">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

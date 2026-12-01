import { company, testimonials } from '@/lib/content'
import { Icon } from './Icon'
import { SectionHeading } from './Section'

export function About() {
  const facts = [
    { label: 'Founded', value: company.founded },
    { label: 'Headquarters', value: company.hq },
    { label: 'Team', value: company.team },
    { label: 'Offices', value: company.offices },
  ]
  return (
    <section id="about" aria-labelledby="about-title" className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          <SectionHeading
            id="about-title"
            align="left"
            eyebrow="Company"
            title="Built by operators who lived the problem"
          />
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-300">
            <p>
              Lumora was founded in {company.founded} by former finance leaders and payments engineers who were tired of
              stitching together banks, card programs and spreadsheets just to answer a simple question: where is our money,
              and where is it going?
            </p>
            <p>
              Today we power treasury, cards and payouts for more than 12,000 companies — from seed-stage startups to
              listed enterprises — with a mission to make every business as financially agile as the best-run ones.
            </p>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-6">
            {facts.map((f) => (
              <div key={f.label} className="border-l-2 border-brand-400/60 pl-4">
                <dt className="text-sm text-slate-400">{f.label}</dt>
                <dd className="mt-1 font-semibold text-white">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3 className="sr-only">What customers say</h3>
          <ul className="grid gap-5">
            {testimonials.map((t) => (
              <li key={t.name} className="glass rounded-2xl p-7">
                <figure>
                  <blockquote className="text-slate-100 leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-mint-400 text-sm font-semibold text-ink-950"
                      aria-hidden="true"
                    >
                      {t.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{t.name}</span>
                      <span className="block text-sm text-slate-400">{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-center gap-2 text-sm text-slate-400">
            <Icon name="users" className="h-4 w-4" /> Rated 4.8/5 by finance teams on independent review sites
          </p>
        </div>
      </div>
    </section>
  )
}

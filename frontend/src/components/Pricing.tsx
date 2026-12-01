'use client'

import { useState } from 'react'
import { plans } from '@/lib/content'
import { SectionHeading } from './Section'

export function Pricing() {
  const [annual, setAnnual] = useState(true)

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="border-y border-white/5 bg-ink-900/60 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="pricing-title"
          eyebrow="Pricing"
          title="Simple pricing that scales with you"
          lead="No setup fees, no hidden FX mark-ups. Start free and upgrade when you need more."
        />

        <div className="mt-10 flex justify-center">
          <fieldset className="inline-flex rounded-full border border-white/10 bg-ink-950 p-1">
            <legend className="sr-only">Billing period</legend>
            {[
              { v: false, label: 'Monthly' },
              { v: true, label: 'Annual (save 20%)' },
            ].map((o) => (
              <label
                key={o.label}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-mint-300 ${
                  annual === o.v ? 'bg-white text-ink-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <input
                  type="radio"
                  name="billing"
                  className="sr-only"
                  checked={annual === o.v}
                  onChange={() => setAnnual(o.v)}
                />
                {o.label}
              </label>
            ))}
          </fieldset>
        </div>

        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((p) => {
            const price = p.monthly === null ? null : annual ? Math.round(p.monthly * 0.8) : p.monthly
            return (
              <li
                key={p.name}
                className={`relative flex flex-col rounded-3xl p-8 ${
                  p.featured
                    ? 'bg-gradient-to-b from-brand-600/30 to-ink-900 ring-2 ring-brand-400'
                    : 'border border-white/10 bg-ink-950/60'
                }`}
              >
                {p.featured && (
                  <p className="absolute -top-3 left-8 rounded-full bg-mint-300 px-3 py-1 text-xs font-semibold text-ink-950">
                    Most popular
                  </p>
                )}
                <h3 className="text-xl font-semibold text-white">{p.name}</h3>
                <p className="mt-2 text-sm text-slate-300">{p.blurb}</p>
                <p className="mt-6 flex items-baseline gap-1">
                  {price === null ? (
                    <span className="text-4xl font-semibold text-white">Custom</span>
                  ) : (
                    <>
                      <span className="text-4xl font-semibold text-white">${price}</span>
                      <span className="text-sm text-slate-400">
                        / user / month{annual && price > 0 ? ', billed annually' : ''}
                      </span>
                    </>
                  )}
                </p>
                <ul className="mt-8 flex-1 space-y-3 text-sm text-slate-200">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 flex-none text-mint-300" fill="currentColor" aria-hidden="true">
                        <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className={`mt-8 rounded-full px-5 py-3 text-center text-sm font-semibold transition ${
                    p.featured ? 'bg-white text-ink-950 hover:bg-brand-300' : 'border border-white/15 text-white hover:bg-white/5'
                  }`}
                >
                  {p.cta}
                  <span className="sr-only"> — {p.name} plan</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

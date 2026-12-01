'use client'

import { useId, useRef, useState } from 'react'
import { company } from '@/lib/content'
import { companySizes, interests, submitContact, type ContactPayload } from '@/lib/api'
import { SectionHeading } from './Section'

type Field = 'name' | 'email' | 'company' | 'companySize' | 'interest' | 'message'
type Errors = Partial<Record<Field, string>>
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success'; message: string } | { kind: 'error'; message: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(v: ContactPayload): Errors {
  const e: Errors = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your full name.'
  else if (v.name.length > 100) e.name = 'Name must be at most 100 characters.'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid work email address.'
  if ((v.company ?? '').length > 120) e.company = 'Company must be at most 120 characters.'
  if (v.message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters).'
  else if (v.message.length > 5000) e.message = 'Message must be at most 5000 characters.'
  return e
}

const inputCls =
  'mt-2 block w-full rounded-xl border bg-ink-950/70 px-4 py-3 text-white placeholder:text-slate-500 transition focus:border-mint-300 focus:outline-none focus:ring-2 focus:ring-mint-300/40 aria-[invalid=true]:border-rose-400'

export function Contact() {
  const uid = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const fd = new FormData(ev.currentTarget)
    const get = (k: string) => String(fd.get(k) ?? '')
    const payload: ContactPayload = {
      name: get('name'),
      email: get('email'),
      company: get('company') || undefined,
      companySize: (get('companySize') || undefined) as ContactPayload['companySize'],
      interest: (get('interest') || undefined) as ContactPayload['interest'],
      message: get('message'),
      website: get('website'),
    }

    const found = validate(payload)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      setStatus({ kind: 'error', message: 'Please fix the highlighted fields.' })
      return
    }

    setStatus({ kind: 'sending' })
    try {
      const { status: code, data } = await submitContact(payload)
      if (data.ok) {
        formRef.current?.reset()
        setStatus({ kind: 'success', message: data.message ?? 'Thanks! We will be in touch shortly.' })
        return
      }
      if (data.issues?.length) {
        const serverErrors: Errors = {}
        for (const i of data.issues) if (i.field in inputLabels) serverErrors[i.field as Field] = i.message
        setErrors(serverErrors)
      }
      setStatus({
        kind: 'error',
        message: data.error ?? (code === 429 ? 'Too many requests. Please try again later.' : 'Something went wrong.'),
      })
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError'
      setStatus({
        kind: 'error',
        message: aborted
          ? 'The request timed out. Please try again.'
          : `We couldn't reach our servers. Please check your connection or email us at ${company.email}.`,
      })
    }
  }

  const fieldProps = (name: Field) => ({
    id: `${uid}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-error` : undefined,
    className: `${inputCls} ${errors[name] ? 'border-rose-400' : 'border-white/10'}`,
  })

  const errorText = (name: Field) =>
    errors[name] ? (
      <p id={`${uid}-${name}-error`} className="mt-2 text-sm text-rose-300">
        {errors[name]}
      </p>
    ) : null

  const sending = status.kind === 'sending'

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[120px]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHeading
            id="contact-title"
            align="left"
            eyebrow="Request a demo"
            title="See Lumora in action"
            lead="Tell us about your team and a product specialist will set up a tailored 30-minute walkthrough — usually within one business day."
          />
          <ul className="mt-8 space-y-3 text-slate-300">
            {['Personalised product tour', 'Pricing for your volume', 'Migration & integration plan'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-mint-300" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <address className="mt-10 space-y-2 not-italic text-slate-300">
            <p>
              <span className="text-slate-400">Email: </span>
              <a className="text-white underline-offset-4 hover:underline" href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </p>
            <p>
              <span className="text-slate-400">Phone: </span>
              <a className="text-white underline-offset-4 hover:underline" href={`tel:${company.phone.replace(/\s/g, '')}`}>
                {company.phone}
              </a>
            </p>
            <p>
              <span className="text-slate-400">Office: </span>
              {company.address}
            </p>
          </address>
        </div>

        <form ref={formRef} onSubmit={onSubmit} noValidate className="glass rounded-3xl p-6 sm:p-10" aria-describedby={`${uid}-req`}>
          <p id={`${uid}-req`} className="mb-6 text-sm text-slate-400">
            Fields marked <span aria-hidden="true">*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-name`} className="text-sm font-medium text-slate-200">
                Full name <span aria-hidden="true">*</span>
              </label>
              <input {...fieldProps('name')} type="text" autoComplete="name" required maxLength={100} placeholder="Jane Doe" />
              {errorText('name')}
            </div>
            <div>
              <label htmlFor={`${uid}-email`} className="text-sm font-medium text-slate-200">
                Work email <span aria-hidden="true">*</span>
              </label>
              <input {...fieldProps('email')} type="email" autoComplete="email" required maxLength={254} placeholder="jane@company.com" />
              {errorText('email')}
            </div>
            <div>
              <label htmlFor={`${uid}-company`} className="text-sm font-medium text-slate-200">
                Company
              </label>
              <input {...fieldProps('company')} type="text" autoComplete="organization" maxLength={120} placeholder="Acme Inc." />
              {errorText('company')}
            </div>
            <div>
              <label htmlFor={`${uid}-companySize`} className="text-sm font-medium text-slate-200">
                Company size
              </label>
              <select {...fieldProps('companySize')} defaultValue="">
                <option value="">Select…</option>
                {companySizes.map((s) => (
                  <option key={s} value={s}>
                    {s} employees
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${uid}-interest`} className="text-sm font-medium text-slate-200">
                I&apos;m most interested in
              </label>
              <select {...fieldProps('interest')} defaultValue="">
                <option value="">Select…</option>
                {interests.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${uid}-message`} className="text-sm font-medium text-slate-200">
                How can we help? <span aria-hidden="true">*</span>
              </label>
              <textarea
                {...fieldProps('message')}
                rows={5}
                required
                maxLength={5000}
                placeholder="Tell us about your team, your current tools and what you'd like to see."
              />
              {errorText('message')}
            </div>

            {/* Honeypot: invisible to people and assistive tech; bots that fill it are silently dropped by the API. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={`${uid}-website`}>Website</label>
              <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              We&apos;ll only use your details to respond to this request.
            </p>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-ink-950 shadow-xl shadow-brand-500/25 transition hover:bg-brand-300 disabled:cursor-wait disabled:opacity-70"
            >
              {sending && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
                  <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              )}
              {sending ? 'Sending…' : 'Request a demo'}
            </button>
          </div>

          <div role="status" aria-live="polite" className="mt-6 min-h-6">
            {status.kind === 'success' && (
              <p className="rounded-xl border border-mint-300/30 bg-mint-300/10 px-4 py-3 text-sm text-mint-300">{status.message}</p>
            )}
            {status.kind === 'error' && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{status.message}</p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}

const inputLabels: Record<Field, true> = { name: true, email: true, company: true, companySize: true, interest: true, message: true }

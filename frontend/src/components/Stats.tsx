import { stats } from '@/lib/content'

export function Stats() {
  return (
    <section aria-label="Lumora in numbers" className="py-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse bg-ink-900 p-8">
              <dt className="mt-2 text-sm text-slate-400">{s.label}</dt>
              <dd className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

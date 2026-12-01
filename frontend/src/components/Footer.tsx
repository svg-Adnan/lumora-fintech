import { company, nav } from '@/lib/content'
import { Logo } from './Icon'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-white/10 bg-ink-950" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">Footer</h2>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <a href="#top" className="flex items-center gap-2.5 font-semibold text-white">
            <Logo className="h-8 w-8" /> Lumora
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Corporate cards, global payments and real-time treasury for modern finance teams.
          </p>
        </div>
        <nav aria-label="Footer – product">
          <h3 className="text-sm font-semibold text-white">Product</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            {nav.map((n) => (
              <li key={n.href}>
                <a className="hover:text-white" href={n.href}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li><a className="hover:text-white" href={`mailto:${company.email}`}>{company.email}</a></li>
            <li><a className="hover:text-white" href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a></li>
            <li>{company.hq}</li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Legal</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>Privacy policy</li>
            <li>Terms of service</li>
            <li>Cookie settings</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs leading-relaxed text-slate-500 sm:px-8">
          © {year} Lumora Ltd. A demo product built for the Olentra 3D website challenge — Lumora is a fictional company and
          this site is not a real financial service.
        </p>
      </div>
    </footer>
  )
}

import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'], display: 'swap' })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'], display: 'swap' })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Lumora — Payments infrastructure for modern finance teams',
    template: '%s · Lumora',
  },
  description:
    'Lumora unifies corporate cards, global payments and real-time treasury in one secure platform. Issue cards in seconds, pay in 140+ countries and close the books faster.',
  keywords: ['fintech', 'payments', 'corporate cards', 'treasury', 'SaaS', 'Lumora'],
  openGraph: {
    title: 'Lumora — Payments infrastructure for modern finance teams',
    description: 'Corporate cards, global payments and real-time treasury in one secure platform.',
    type: 'website',
    siteName: 'Lumora',
  },
  twitter: { card: 'summary_large_image', title: 'Lumora', description: 'Money that moves at the speed of your business.' },
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#05070f',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-ink-950"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}

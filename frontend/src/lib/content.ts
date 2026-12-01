export const nav = [
  { href: '#features', label: 'Product' },
  { href: '#security', label: 'Security' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#about', label: 'Company' },
  { href: '#faq', label: 'FAQ' },
] as const

export type IconName =
  | 'card' | 'globe' | 'bolt' | 'chart' | 'shield' | 'code' | 'lock' | 'eye' | 'key' | 'check' | 'server' | 'users'

export const features: { icon: IconName; title: string; body: string }[] = [
  { icon: 'card', title: 'Smart corporate cards', body: 'Issue physical and virtual cards in seconds with per-merchant limits, approvals and real-time spend controls.' },
  { icon: 'globe', title: 'Global payments', body: 'Pay vendors and contractors in 140+ countries and 38 currencies with transparent FX and same-day settlement.' },
  { icon: 'bolt', title: 'Real-time treasury', body: 'See every balance across banks and entities in one live view, and sweep idle cash into yield automatically.' },
  { icon: 'chart', title: 'Automated reconciliation', body: 'Receipts, GL codes and ERP sync happen as transactions settle, so month-end close drops from days to hours.' },
  { icon: 'shield', title: 'Fraud intelligence', body: 'Machine-learning risk scoring flags anomalies before they clear, with one-tap freeze from any device.' },
  { icon: 'code', title: 'Developer-first API', body: 'Well-documented REST and webhook APIs, typed SDKs and a full sandbox to embed payments in your product.' },
]

export const steps = [
  { n: '01', title: 'Connect', body: 'Link your bank accounts and ERP in minutes with secure, read-only connections.' },
  { n: '02', title: 'Configure', body: 'Set policies, approval chains and card limits per team, project or vendor.' },
  { n: '03', title: 'Operate', body: 'Spend, pay and reconcile from one dashboard — everything audited automatically.' },
]

export const security: { icon: IconName; title: string; body: string }[] = [
  { icon: 'lock', title: 'Bank-grade encryption', body: 'AES-256 at rest and TLS 1.3 in transit, with keys managed in FIPS 140-2 Level 3 HSMs.' },
  { icon: 'check', title: 'Certified & audited', body: 'PCI DSS Level 1, SOC 2 Type II and ISO 27001, with annual third-party penetration tests.' },
  { icon: 'key', title: 'Granular access', body: 'SSO/SAML, SCIM provisioning, hardware-key 2FA and role-based permissions down to the card.' },
  { icon: 'eye', title: 'Full audit trail', body: 'Every action is immutably logged and exportable for auditors, regulators and your own team.' },
]

export const stats = [
  { value: '$48B+', label: 'Payment volume processed annually' },
  { value: '12,000+', label: 'Finance teams running on Lumora' },
  { value: '99.99%', label: 'Platform uptime over the last 12 months' },
  { value: '140+', label: 'Countries supported for payouts' },
]

export type Plan = {
  name: string
  blurb: string
  monthly: number | null
  features: string[]
  cta: string
  featured?: boolean
}

export const plans: Plan[] = [
  {
    name: 'Starter',
    blurb: 'For startups getting spend under control.',
    monthly: 0,
    features: ['Up to 10 virtual cards', 'Domestic transfers', 'Receipt capture', 'Email support'],
    cta: 'Start free',
  },
  {
    name: 'Growth',
    blurb: 'For scaling teams that pay globally.',
    monthly: 49,
    features: ['Unlimited cards', 'Global payments in 38 currencies', 'ERP sync (NetSuite, Xero, QuickBooks)', 'Approval workflows', 'Priority support'],
    cta: 'Request a demo',
    featured: true,
  },
  {
    name: 'Enterprise',
    blurb: 'For multi-entity organisations.',
    monthly: null,
    features: ['Multi-entity treasury', 'Custom limits & policies', 'SSO, SCIM & audit exports', 'Dedicated success manager', '99.99% uptime SLA'],
    cta: 'Talk to sales',
  },
]

export const testimonials = [
  {
    quote: 'Lumora took our month-end close from six days to under one. Our controllers finally spend time on analysis instead of chasing receipts.',
    name: 'Priya Raman',
    role: 'VP Finance, Northwind Logistics',
  },
  {
    quote: 'We pay 900 contractors across 31 countries every month. With Lumora it is a single approval and the FX is transparent.',
    name: 'Daniel Okafor',
    role: 'CFO, Brightlane Studios',
  },
  {
    quote: 'The API is a joy. We embedded card issuing into our marketplace in two sprints, with the sandbox mirroring production perfectly.',
    name: 'Sofia Lindqvist',
    role: 'Head of Engineering, Mercato',
  },
]

export const faqs = [
  { q: 'How long does onboarding take?', a: 'Most teams are live within 48 hours. KYB verification is completed online and our onboarding specialists help you connect your banks and ERP.' },
  { q: 'Is my money safe with Lumora?', a: 'Funds are held with regulated partner banks in segregated accounts. Lumora is PCI DSS Level 1 and SOC 2 Type II certified and all data is encrypted at rest and in transit.' },
  { q: 'Which accounting tools do you integrate with?', a: 'NetSuite, Xero, QuickBooks, Sage Intacct and Microsoft Dynamics out of the box, plus a REST API and webhooks for anything custom.' },
  { q: 'Are there FX or hidden fees?', a: 'No hidden fees. FX is charged at the mid-market rate plus a transparent margin shown before every payment — from 0.35% on Growth and lower on Enterprise.' },
  { q: 'Can I cancel any time?', a: 'Yes. Monthly plans can be cancelled at any time and annual plans are pro-rated. You can export all of your data whenever you like.' },
]

export const company = {
  founded: '2019',
  hq: 'London, UK',
  offices: 'London · New York · Singapore · Bengaluru',
  team: '420+ people',
  backers: 'Backed by leading fintech investors',
  email: 'hello@lumora.finance',
  phone: '+44 20 4525 0199',
  address: '30 Finsbury Square, London EC2A 1AG, United Kingdom',
}

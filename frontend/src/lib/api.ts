export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/+$/, '')

export const companySizes = ['1-10', '11-50', '51-200', '201-1000', '1000+'] as const
export const interests = ['Payments', 'Corporate cards', 'Treasury', 'Payouts', 'Other'] as const

export interface ContactPayload {
  name: string
  email: string
  company?: string
  companySize?: (typeof companySizes)[number]
  interest?: (typeof interests)[number]
  message: string
  website?: string // honeypot
}

export interface ContactResponse {
  ok: boolean
  message?: string
  error?: string
  issues?: { field: string; message: string }[]
}

export async function submitContact(payload: ContactPayload, timeoutMs = 20_000): Promise<{ status: number; data: ContactResponse }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const data = (await res.json().catch(() => ({ ok: false, error: 'Unexpected response from server.' }))) as ContactResponse
    return { status: res.status, data }
  } finally {
    clearTimeout(timer)
  }
}

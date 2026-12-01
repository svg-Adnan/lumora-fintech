import { describe, expect, it } from 'bun:test'
import { createApp } from '../src/create-app'
import { loadConfig } from '../src/config'
import type { Mailer } from '../src/mailer'
import { escapeHtml, oneLine } from '../src/templates'

const ORIGIN = 'http://localhost:3000'
const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: 'Analytical Engines Ltd',
  companySize: '11-50',
  interest: 'Payments',
  message: 'We would love a demo of the corporate card product.',
  website: '',
}

const baseEnv = { FRONTEND_ORIGIN: ORIGIN, RATE_LIMIT_MAX: '100' }

function fakeMailer() {
  const sent: unknown[] = []
  const mailer: Mailer = {
    verify: async () => true,
    sendContact: async (body) => {
      sent.push(body)
    },
  }
  return { mailer, sent }
}

const post = (app: ReturnType<typeof createApp>, body: unknown, headers: Record<string, string> = {}) =>
  app.handle(
    new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-forwarded-for': '203.0.113.1', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  )

describe('GET /health', () => {
  it('responds ok', async () => {
    const app = createApp({ config: loadConfig(baseEnv), mailer: null })
    const res = await app.handle(new Request('http://localhost/health'))
    expect(res.status).toBe(200)
    const json = (await res.json()) as any
    expect(json.status).toBe('ok')
    expect(json.emailConfigured).toBe(false)
  })
})

describe('POST /api/contact', () => {
  it('returns 503 with a clear error when SMTP is not configured', async () => {
    const app = createApp({ config: loadConfig(baseEnv) })
    const res = await post(app, valid)
    expect(res.status).toBe(503)
    const json = (await res.json()) as any
    expect(json.ok).toBe(false)
    expect(json.error).toContain('not configured')
  })

  it('rejects invalid input with 422 and field issues', async () => {
    const { mailer, sent } = fakeMailer()
    const app = createApp({ config: loadConfig(baseEnv), mailer })
    const res = await post(app, { ...valid, email: 'not-an-email', message: 'short' })
    expect(res.status).toBe(422)
    const json = (await res.json()) as any
    expect(json.ok).toBe(false)
    expect(Array.isArray(json.issues)).toBe(true)
    expect(json.issues.length).toBeGreaterThan(0)
    expect(sent.length).toBe(0)
  })

  it('strips unknown fields and rejects malformed JSON', async () => {
    const { mailer, sent } = fakeMailer()
    const app = createApp({ config: loadConfig(baseEnv), mailer })
    expect((await post(app, { ...valid, admin: true })).status).toBe(200)
    expect(sent[0]).not.toHaveProperty('admin')
    expect((await post(app, '{oops')).status).toBe(400)
  })

  it('sends mail for a valid request', async () => {
    const { mailer, sent } = fakeMailer()
    const app = createApp({ config: loadConfig(baseEnv), mailer })
    const res = await post(app, valid)
    expect(res.status).toBe(200)
    expect(((await res.json()) as any).ok).toBe(true)
    expect(sent.length).toBe(1)
  })

  it('silently drops honeypot submissions', async () => {
    const { mailer, sent } = fakeMailer()
    const app = createApp({ config: loadConfig(baseEnv), mailer })
    const res = await post(app, { ...valid, website: 'http://spam.example' })
    expect(res.status).toBe(200)
    expect(sent.length).toBe(0)
  })

  it('rate-limits per IP', async () => {
    const { mailer } = fakeMailer()
    const app = createApp({ config: loadConfig({ ...baseEnv, RATE_LIMIT_MAX: '2' }), mailer })
    expect((await post(app, valid)).status).toBe(200)
    expect((await post(app, valid)).status).toBe(200)
    const blocked = await post(app, valid)
    expect(blocked.status).toBe(429)
    expect(blocked.headers.get('retry-after')).toBeTruthy()
    // A different IP is unaffected
    expect((await post(app, valid, { 'x-forwarded-for': '198.51.100.7' })).status).toBe(200)
  })

  it('maps SMTP failures to 502', async () => {
    const app = createApp({
      config: loadConfig(baseEnv),
      mailer: { verify: async () => false, sendContact: async () => Promise.reject(new Error('auth failed')) },
    })
    expect((await post(app, valid)).status).toBe(502)
  })
})

describe('CORS', () => {
  it('only allows the configured origin', async () => {
    const app = createApp({ config: loadConfig(baseEnv), mailer: null })
    const ok = await app.handle(new Request('http://localhost/health', { headers: { origin: ORIGIN } }))
    expect(ok.headers.get('access-control-allow-origin')).toBe(ORIGIN)
    const bad = await app.handle(new Request('http://localhost/health', { headers: { origin: 'https://evil.example' } }))
    expect(bad.headers.get('access-control-allow-origin')).not.toBe('https://evil.example')
  })
})

describe('templates', () => {
  it('escapes html and strips header newlines', () => {
    expect(escapeHtml('<script>"x"</script>')).toBe('&lt;script&gt;&quot;x&quot;&lt;/script&gt;')
    expect(oneLine('a\r\nBcc: x@y.z')).toBe('a Bcc: x@y.z')
  })
})

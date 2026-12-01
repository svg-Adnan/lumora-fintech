import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import { loadConfig, type AppConfig } from './config'
import { createMailer, type Mailer } from './mailer'
import { RateLimiter } from './rate-limit'
import { contactSchema } from './schema'

interface AppDeps {
  config?: AppConfig
  /** Injected in tests to avoid real SMTP traffic. */
  mailer?: Mailer | null
}

export function createApp({ config = loadConfig(), mailer }: AppDeps = {}) {
  const mail = mailer !== undefined ? mailer : config.smtp ? createMailer(config.smtp) : null
  const limiter = new RateLimiter(config.rateLimit.max, config.rateLimit.windowMs)
  const startedAt = Date.now()

  return (
    new Elysia()
      .use(
        cors({
          origin: config.allowedOrigins,
          methods: ['GET', 'POST', 'OPTIONS'],
          allowedHeaders: ['Content-Type'],
          exposeHeaders: ['Retry-After', 'X-RateLimit-Remaining'],
          maxAge: 600,
        }),
      )
      // Basic hardening headers for an API that only returns JSON.
      .onAfterHandle(({ set }) => {
        set.headers['x-content-type-options'] = 'nosniff'
        set.headers['referrer-policy'] = 'no-referrer'
        set.headers['x-frame-options'] = 'DENY'
      })
      .onError(({ code, error, set }) => {
        if (code === 'VALIDATION') {
          set.status = 422
          const issues = collectIssues(error)
          return { ok: false, error: 'Validation failed. Please check the highlighted fields.', issues }
        }
        if (code === 'PARSE') {
          set.status = 400
          return { ok: false, error: 'Request body must be valid JSON.' }
        }
        if (code === 'NOT_FOUND') {
          set.status = 404
          return { ok: false, error: 'Not found.' }
        }
        console.error('[api] unhandled error:', error)
        set.status = 500
        return { ok: false, error: 'Unexpected server error.' }
      })
      // Per-IP rate limit for the contact endpoint. Runs in onRequest — before body parsing and
      // validation — so malformed or invalid floods are throttled too.
      .onRequest(({ request, server, set }) => {
        if (request.method !== 'POST' || new URL(request.url).pathname !== '/api/contact') return
        const ip = clientIp(request, server?.requestIP(request)?.address, config.trustProxy)
        const limit = limiter.check(ip)
        set.headers['x-ratelimit-limit'] = String(config.rateLimit.max)
        set.headers['x-ratelimit-remaining'] = String(limit.remaining)
        if (!limit.allowed) {
          set.status = 429
          set.headers['retry-after'] = String(limit.retryAfterSeconds)
          return {
            ok: false,
            error: `Too many requests. Please try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).`,
          }
        }
      })
      .get('/', () => ({ name: 'lumora-api', status: 'ok', docs: '/health, POST /api/contact' }))
      .get('/health', () => ({
        status: 'ok',
        uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
        emailConfigured: Boolean(mail),
        timestamp: new Date().toISOString(),
      }))
      .post(
        '/api/contact',
        async ({ body, request, server, set }) => {
          const ip = clientIp(request, server?.requestIP(request)?.address, config.trustProxy)

          // Honeypot tripped: pretend success so bots learn nothing, but send nothing.
          if (body.website && body.website.trim() !== '') {
            console.warn(`[contact] honeypot triggered from ${ip}`)
            return { ok: true, message: 'Thanks! We will be in touch shortly.' }
          }

          if (!mail) {
            console.error(`[contact] SMTP not configured (missing: ${config.missingSmtpVars.join(', ')})`)
            set.status = 503
            return {
              ok: false,
              error: 'Email service is not configured on the server. Please try again later or email us directly.',
            }
          }

          const clean = {
            ...body,
            name: body.name.trim(),
            email: body.email.trim(),
            company: body.company?.trim() || undefined,
            message: body.message.trim(),
          }

          try {
            await mail.sendContact(clean, { ip, receivedAt: new Date().toISOString() }, config.autoReply)
          } catch (err) {
            console.error('[contact] SMTP send failed:', (err as Error).message)
            set.status = 502
            return { ok: false, error: 'We could not send your message right now. Please try again shortly.' }
          }

          return { ok: true, message: 'Thanks! Your demo request is in — check your inbox for a confirmation.' }
        },
        { body: contactSchema },
      )
  )
}

function clientIp(request: Request, socketIp: string | undefined, trustProxy: boolean) {
  if (trustProxy) {
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    if (forwarded) return forwarded
    const real = request.headers.get('x-real-ip')?.trim()
    if (real) return real
  }
  return socketIp ?? 'unknown'
}

function collectIssues(error: unknown): { field: string; message: string }[] {
  const out: { field: string; message: string }[] = []
  const e = error as { all?: Array<{ path?: string; summary?: string; message?: string; schema?: { error?: unknown } }> }
  try {
    for (const issue of e.all ?? []) {
      const field = (issue.path ?? '').replace(/^\//, '') || 'body'
      const custom = issue.schema?.error
      const message = typeof custom === 'string' ? custom : (issue.summary ?? issue.message ?? 'Invalid value')
      if (!out.some((o) => o.field === field)) out.push({ field, message })
    }
  } catch {
    /* fall through */
  }
  return out
}

/**
 * Centralised, typed access to environment variables.
 * Secrets (SMTP_PASS etc.) are only ever read from the environment —
 * never hard-coded and never committed (see .env.example).
 */
const toInt = (value: string | undefined, fallback: number) => {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) ? n : fallback
}

const toBool = (value: string | undefined, fallback: boolean) => {
  if (value === undefined || value === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase())
}

export interface SmtpConfig {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  mailTo: string
  mailFrom: string
}

export interface AppConfig {
  port: number
  allowedOrigins: string[]
  rateLimit: { max: number; windowMs: number }
  autoReply: boolean
  trustProxy: boolean
  smtp: SmtpConfig | null
  missingSmtpVars: string[]
}

export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const smtpPort = toInt(env.SMTP_PORT, 465)
  const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_TO'] as const
  const missingSmtpVars = required.filter((key) => !env[key]?.trim())

  const smtp: SmtpConfig | null =
    missingSmtpVars.length === 0
      ? {
          host: env.SMTP_HOST!.trim(),
          port: smtpPort,
          // Port 465 = implicit TLS; 587 = STARTTLS (secure: false + requireTLS)
          secure: toBool(env.SMTP_SECURE, smtpPort === 465),
          user: env.SMTP_USER!.trim(),
          pass: env.SMTP_PASS!.replace(/\s+/g, ''), // Gmail shows app passwords with spaces
          mailTo: env.MAIL_TO!.trim(),
          mailFrom: env.MAIL_FROM?.trim() || `Lumora Website <${env.SMTP_USER!.trim()}>`,
        }
      : null

  return {
    port: toInt(env.PORT, 3001),
    allowedOrigins: (env.FRONTEND_ORIGIN ?? 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean),
    rateLimit: {
      max: toInt(env.RATE_LIMIT_MAX, 5),
      windowMs: toInt(env.RATE_LIMIT_WINDOW_MS, 10 * 60 * 1000),
    },
    autoReply: toBool(env.AUTO_REPLY, true),
    trustProxy: toBool(env.TRUST_PROXY, true),
    smtp,
    missingSmtpVars,
  }
}

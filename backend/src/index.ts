import type { Elysia } from 'elysia'
import { createApp } from './create-app'
import { loadConfig } from './config'

const config = loadConfig()

/**
 * Vercel runs Elysia apps natively: it imports this module and uses the DEFAULT EXPORT as the
 * request handler (app.listen() is not supported there). Locally / in Docker we start a real
 * server instead. Vercel sets the VERCEL env var at build and run time.
 */
const app: Elysia<any, any, any, any, any, any, any> = createApp({ config })

if (!process.env.VERCEL) {
  app.listen({ port: config.port, hostname: '0.0.0.0' })
  console.log(`🦊 Lumora API listening on http://localhost:${config.port}`)
  console.log(`   CORS origins: ${config.allowedOrigins.join(', ')}`)
  console.log(
    config.smtp
      ? `   SMTP: ${config.smtp.host}:${config.smtp.port} (secure=${config.smtp.secure}) → ${config.smtp.mailTo}`
      : `   SMTP: NOT configured (missing ${config.missingSmtpVars.join(', ')}) — /api/contact will return 503`,
  )

  const shutdown = () => {
    app.stop()
    process.exit(0)
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

export default app

import { createApp } from './app'
import { loadConfig } from './config'

const config = loadConfig()
const app = createApp({ config }).listen({ port: config.port, hostname: '0.0.0.0', reusePort: false })

console.log(`🦊 Lumora API listening on http://${app.server?.hostname}:${app.server?.port}`)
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

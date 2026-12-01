import nodemailer, { type Transporter } from 'nodemailer'
import type { SmtpConfig } from './config'
import type { ContactBody } from './schema'
import { autoReplyEmail, internalEmail } from './templates'

export interface Mailer {
  sendContact(body: ContactBody, meta: { ip: string; receivedAt: string }, autoReply: boolean): Promise<void>
  verify(): Promise<boolean>
}

export function createMailer(smtp: SmtpConfig): Mailer {
  const transporter: Transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    requireTLS: !smtp.secure, // force STARTTLS upgrade on 587
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })

  return {
    async verify() {
      try {
        await transporter.verify()
        return true
      } catch {
        return false
      }
    },

    async sendContact(body, meta, autoReply) {
      const mail = internalEmail(body, meta)
      await transporter.sendMail({
        from: smtp.mailFrom,
        to: smtp.mailTo,
        replyTo: { name: body.name.replace(/[\r\n"]/g, ''), address: body.email },
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      })

      if (autoReply) {
        const reply = autoReplyEmail(body)
        // The confirmation is best-effort: never fail the request because of it.
        await transporter
          .sendMail({ from: smtp.mailFrom, to: body.email, subject: reply.subject, text: reply.text, html: reply.html })
          .catch((err: unknown) => console.warn('[mail] auto-reply failed:', (err as Error).message))
      }
    },
  }
}

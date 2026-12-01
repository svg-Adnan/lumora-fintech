import type { ContactBody } from './schema'

/** Escape user input before interpolating it into HTML email bodies. */
export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** Strip CR/LF so user input can never inject extra mail headers (e.g. via subject). */
export const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

const row = (label: string, value?: string) =>
  value
    ? `<tr><td style="padding:8px 12px;color:#64748b;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:8px 12px;color:#0f172a;font-size:14px">${escapeHtml(value)}</td></tr>`
    : ''

export function internalEmail(body: ContactBody, meta: { ip: string; receivedAt: string }) {
  const subject = oneLine(`New demo request: ${body.name}${body.company ? ` (${body.company})` : ''}`)
  const text = [
    'New demo request from the Lumora website',
    '',
    `Name:          ${body.name}`,
    `Email:         ${body.email}`,
    `Company:       ${body.company ?? '-'}`,
    `Company size:  ${body.companySize ?? '-'}`,
    `Interest:      ${body.interest ?? '-'}`,
    '',
    'Message:',
    body.message,
    '',
    `Received: ${meta.receivedAt} · IP: ${meta.ip}`,
  ].join('\n')

  const html = `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden">
      <tr><td style="background:#0b1020;padding:20px 24px;color:#fff;font-size:18px;font-weight:600">Lumora · New demo request</td></tr>
      <tr><td style="padding:16px 12px"><table role="presentation" cellpadding="0" cellspacing="0">
        ${row('Name', body.name)}${row('Email', body.email)}${row('Company', body.company)}${row('Company size', body.companySize)}${row('Interest', body.interest)}
      </table></td></tr>
      <tr><td style="padding:0 24px 8px;color:#64748b;font-size:13px">Message</td></tr>
      <tr><td style="padding:0 24px 24px;color:#0f172a;font-size:14px;line-height:1.6;white-space:pre-wrap">${escapeHtml(body.message)}</td></tr>
      <tr><td style="padding:12px 24px;background:#f8fafc;color:#94a3b8;font-size:12px">Received ${escapeHtml(meta.receivedAt)} · IP ${escapeHtml(meta.ip)}</td></tr>
    </table>
  </td></tr></table></body></html>`

  return { subject, text, html }
}

export function autoReplyEmail(body: ContactBody) {
  const first = oneLine(body.name).split(' ')[0] || 'there'
  const subject = 'We received your demo request — Lumora'
  const text = `Hi ${first},

Thanks for reaching out to Lumora. Our solutions team has received your request and will get back to you within one business day to schedule a tailored demo.

For reference, here's what you sent us:

${body.message}

— The Lumora team
(This is an automated confirmation. Simply reply to this email if you need to add anything.)`

  const html = `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden">
      <tr><td style="background:linear-gradient(135deg,#0b1020,#312e81);padding:24px;color:#fff;font-size:20px;font-weight:600">Lumora</td></tr>
      <tr><td style="padding:24px;color:#0f172a;font-size:15px;line-height:1.6">
        <p style="margin:0 0 12px">Hi ${escapeHtml(first)},</p>
        <p style="margin:0 0 12px">Thanks for reaching out to Lumora. Our solutions team has received your request and will get back to you <strong>within one business day</strong> to schedule a tailored demo.</p>
        <p style="margin:16px 0 6px;color:#64748b;font-size:13px">Your message</p>
        <blockquote style="margin:0;padding:12px 16px;background:#f8fafc;border-left:3px solid #6366f1;white-space:pre-wrap">${escapeHtml(body.message)}</blockquote>
        <p style="margin:20px 0 0">— The Lumora team</p>
      </td></tr>
      <tr><td style="padding:12px 24px;background:#f8fafc;color:#94a3b8;font-size:12px">This is an automated confirmation. Reply to this email if you need to add anything.</td></tr>
    </table>
  </td></tr></table></body></html>`

  return { subject, text, html }
}

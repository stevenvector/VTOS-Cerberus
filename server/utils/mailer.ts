import nodemailer from 'nodemailer'

let cached: nodemailer.Transporter | null = null

export function getMailer() {
  if (cached) return cached
  const cfg = useRuntimeConfig().smtp
  if (!cfg.host) {
    // Dev fallback — log to console instead of sending
    cached = nodemailer.createTransport({ jsonTransport: true })
  } else {
    cached = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    })
  }
  return cached
}

export async function sendMail(opts: { to: string; subject: string; html: string; text?: string }) {
  const cfg = useRuntimeConfig().smtp
  const mailer = getMailer()
  const info = await mailer.sendMail({
    from: cfg.from,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  })
  if (!cfg.host) {
    console.log('[Cerberus mailer — DEV] would send:', { to: opts.to, subject: opts.subject })
  }
  return info
}

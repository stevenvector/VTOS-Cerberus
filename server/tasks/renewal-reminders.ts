import { db } from '../utils/db'
import { sendMail } from '../utils/mailer'

// Run daily via Nitro scheduled tasks. See nuxt.config.ts -> nitro.scheduledTasks.
// For now this task can be invoked manually via POST /api/admin/tasks/renewal-reminders
// (added separately) or wired to a cron / Nitro scheduler later.

export default defineTask({
  meta: {
    name: 'renewal-reminders',
    description: 'Email clients whose license expires within the reminder window.',
  },
  async run() {
    const now = new Date()
    const windowDays = [30, 14, 7, 1]  // notify at these thresholds
    const maxDate = new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000)

    const due = await db.client.findMany({
      where: {
        licenseStatus: 'ACTIVE',
        licenseEnd: { gte: now, lte: maxDate },
      },
    })

    let sent = 0
    for (const c of due) {
      const daysLeft = Math.ceil((c.licenseEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
      if (!windowDays.includes(daysLeft)) continue

      // De-dupe: skip if a reminder was sent within the last 20 hours
      if (c.lastReminderSentAt && now.getTime() - c.lastReminderSentAt.getTime() < 20 * 60 * 60 * 1000) {
        continue
      }

      await sendMail({
        to: c.contactEmail,
        subject: `Your VTOS Cerberus license expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
        html: `
          <div style="font-family:Inter,system-ui,sans-serif;color:#1a1a1a">
            <h2 style="font-family:Cinzel,Georgia,serif">Cerberus is watching — but not for long</h2>
            <p>Hi ${c.contactName || c.name},</p>
            <p>This is a friendly reminder that <strong>${c.name}</strong>'s VTOS Cerberus service license
            expires on <strong>${c.licenseEnd.toDateString()}</strong> — ${daysLeft} day${daysLeft === 1 ? '' : 's'} from now.</p>
            <p>Once the license lapses, new bug reports from your apps will be rejected.
            Reply to this email to renew, or contact V-tech Online Solutions.</p>
            <p style="color:#666;font-size:12px;margin-top:24px">— VTOS Cerberus, the watchdog for your applications</p>
          </div>
        `,
      })

      await db.client.update({
        where: { id: c.id },
        data: { lastReminderSentAt: new Date() },
      })
      sent++
    }

    return { result: { checked: due.length, sent } }
  },
})

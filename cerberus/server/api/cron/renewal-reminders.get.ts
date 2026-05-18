// Cron endpoint hit by Vercel cron (see vercel.json).
// Vercel cron requests include header `x-vercel-cron: 1` and are signed with the
// `Authorization: Bearer <CRON_SECRET>` header when CRON_SECRET is set in project env.
// We accept either signal so it also works on other schedulers.

export default defineEventHandler(async (event) => {
  const cfg = useRuntimeConfig()
  const auth = getHeader(event, 'authorization') || ''
  const isVercelCron = getHeader(event, 'x-vercel-cron') === '1'
  const tokenOk = cfg.cronSecret && auth === `Bearer ${cfg.cronSecret}`

  if (!isVercelCron && !tokenOk) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const res = await runTask('renewal-reminders')
  return res
})

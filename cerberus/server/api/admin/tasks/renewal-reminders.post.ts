import { requireRole } from '../../../utils/auth'

// Manual trigger for the renewal-reminder task (for testing or ad-hoc runs).
export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const res = await runTask('renewal-reminders')
  return res
})

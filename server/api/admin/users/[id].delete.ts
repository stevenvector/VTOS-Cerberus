import { db } from '../../../utils/db'
import { requireRole } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const me = await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')!

  if (id === me.id) {
    throw createError({ statusCode: 400, statusMessage: "You can't delete your own account." })
  }

  // Ensure at least one active admin remains
  const adminCount = await db.user.count({ where: { role: 'ADMIN', isActive: true, NOT: { id } } })
  if (adminCount === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Cannot delete the last active admin.' })
  }

  await db.user.delete({ where: { id } })
  return { ok: true }
})

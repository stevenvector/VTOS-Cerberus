import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '../../utils/db'
import { requireAdminUser } from '../../utils/auth'

const Body = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
})

export default defineEventHandler(async (event) => {
  const me = await requireAdminUser(event)
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message ?? 'Invalid payload' })
  }

  const user = await db.user.findUnique({ where: { id: me.id } })
  if (!user) throw createError({ statusCode: 404, statusMessage: 'User not found' })

  const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash)
  if (!ok) throw createError({ statusCode: 401, statusMessage: 'Current password is incorrect' })

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
  await db.user.update({ where: { id: me.id }, data: { passwordHash } })

  return { ok: true }
})

import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '../../../../utils/db'
import { requireRole } from '../../../../utils/auth'

const Body = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')!
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message ?? 'Invalid payload' })
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
  await db.user.update({ where: { id }, data: { passwordHash } })
  return { ok: true }
})

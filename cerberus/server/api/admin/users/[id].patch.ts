import { z } from 'zod'
import { db } from '../../../utils/db'
import { requireRole } from '../../../utils/auth'

const Body = z.object({
  role: z.enum(['ADMIN', 'AGENT', 'VIEWER']).optional(),
  isActive: z.boolean().optional(),
  name: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const me = await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')!
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  if (id === me.id && parsed.data.isActive === false) {
    throw createError({ statusCode: 400, statusMessage: "You can't deactivate your own account." })
  }
  if (id === me.id && parsed.data.role && parsed.data.role !== 'ADMIN') {
    throw createError({ statusCode: 400, statusMessage: "You can't demote your own account." })
  }

  return db.user.update({
    where: { id },
    data: parsed.data,
    select: { id: true, email: true, name: true, role: true, isActive: true, lastLoginAt: true },
  })
})

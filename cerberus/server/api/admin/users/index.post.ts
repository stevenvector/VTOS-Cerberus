import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { db } from '../../../utils/db'
import { requireRole } from '../../../utils/auth'

const Body = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  password: z.string().min(8),
  role: z.enum(['ADMIN', 'AGENT', 'VIEWER']).default('AGENT'),
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  const passwordHash = await bcrypt.hash(parsed.data.password, 12)
  return db.user.create({
    data: {
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.name,
      passwordHash,
      role: parsed.data.role,
    },
    select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
  })
})

import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '../../utils/db'

const Body = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export default defineEventHandler(async (event) => {
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid credentials' })
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  })

  // Same error message + same timing for unknown email and bad password
  // (the bcrypt compare on a fake hash keeps timing consistent).
  const fakeHash = '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalid'
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? fakeHash)

  if (!user || !user.isActive || !ok) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  await db.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  })

  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  })

  return { ok: true }
})

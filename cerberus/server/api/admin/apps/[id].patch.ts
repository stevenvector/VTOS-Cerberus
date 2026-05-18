import { z } from 'zod'
import { db } from '../../../utils/db'
import { requireRole } from '../../../utils/auth'

const Body = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  url: z.string().url().optional().or(z.literal('')),
  isActive: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')!
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  const data: any = { ...parsed.data }
  if (data.url === '') data.url = null

  return db.clientApp.update({ where: { id }, data })
})

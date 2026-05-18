import { z } from 'zod'
import { db } from '../../../utils/db'
import { requireRole } from '../../../utils/auth'

const Body = z.object({
  name: z.string().min(1).optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
  licenseStatus: z.enum(['ACTIVE', 'EXPIRED', 'SUSPENDED', 'CANCELLED']).optional(),
  licenseEnd: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')!
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  const data: any = { ...parsed.data }
  if (data.licenseEnd) data.licenseEnd = new Date(data.licenseEnd)

  return db.client.update({ where: { id }, data })
})

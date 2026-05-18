import { z } from 'zod'
import { db } from '../../../utils/db'
import { requireRole } from '../../../utils/auth'

const Body = z.object({
  name: z.string().min(1),
  contactName: z.string().optional(),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
  licenseEnd: z.string().datetime().or(z.string()),  // ISO date
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  return db.client.create({
    data: {
      name: parsed.data.name,
      contactName: parsed.data.contactName,
      contactEmail: parsed.data.contactEmail,
      contactPhone: parsed.data.contactPhone,
      notes: parsed.data.notes,
      licenseEnd: new Date(parsed.data.licenseEnd),
    },
  })
})

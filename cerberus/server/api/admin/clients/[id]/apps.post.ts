import { z } from 'zod'
import { db } from '../../../../utils/db'
import { requireRole } from '../../../../utils/auth'
import { generateApiKey } from '../../../../utils/apiKey'

const Body = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  url: z.string().url().optional().or(z.literal('')),
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const clientId = getRouterParam(event, 'id')!
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  const client = await db.client.findUnique({ where: { id: clientId } })
  if (!client) throw createError({ statusCode: 404, statusMessage: 'Client not found' })

  const key = generateApiKey()

  const app = await db.clientApp.create({
    data: {
      clientId,
      name: parsed.data.name,
      description: parsed.data.description,
      url: parsed.data.url || null,
      apiKeyHash: key.hash,
      apiKeyLast4: key.last4,
    },
  })

  // Return plaintext key ONCE — never stored, never retrievable again.
  return { app, apiKey: key.plaintext }
})

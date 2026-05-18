import { db } from '../../../utils/db'
import { requireAdminUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminUser(event)
  const id = getRouterParam(event, 'id')!
  const client = await db.client.findUnique({
    where: { id },
    include: {
      apps: { orderBy: { createdAt: 'desc' } },
      _count: { select: { tickets: true } },
    },
  })
  if (!client) throw createError({ statusCode: 404, statusMessage: 'Client not found' })
  return client
})

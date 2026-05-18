import { db } from '../../../utils/db'
import { requireAdminUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminUser(event)
  const q = getQuery(event)
  const status = typeof q.status === 'string' ? q.status : undefined

  const tickets = await db.ticket.findMany({
    where: status ? { status: status as any } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { client: true, app: true, assignedTo: true },
  })
  return tickets
})

import { db } from '../../../utils/db'
import { requireAdminUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminUser(event)
  const id = getRouterParam(event, 'id')!
  const ticket = await db.ticket.findUnique({
    where: { id },
    include: {
      client: true,
      app: true,
      assignedTo: true,
      events: { orderBy: { createdAt: 'desc' }, include: { actor: true } },
    },
  })
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })
  return ticket
})

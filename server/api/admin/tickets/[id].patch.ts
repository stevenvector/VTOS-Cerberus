import { z } from 'zod'
import { db } from '../../../utils/db'
import { requireAdminUser } from '../../../utils/auth'

const Body = z.object({
  status: z.enum(['LOGGED', 'IN_PROGRESS', 'AWAITING_CLIENT', 'RESOLVED', 'CLOSED', 'REJECTED']).optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'CRITICAL']).optional(),
  assignedToId: z.string().nullable().optional(),
  comment: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const me = await requireAdminUser(event)
  const id = getRouterParam(event, 'id')!
  const parsed = Body.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  const existing = await db.ticket.findUnique({ where: { id } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })

  const updates: any = {}
  const events: Array<{ type: string; data: any }> = []

  if (parsed.data.status && parsed.data.status !== existing.status) {
    updates.status = parsed.data.status
    if (parsed.data.status === 'RESOLVED') updates.resolvedAt = new Date()
    events.push({ type: 'STATUS_CHANGE', data: { from: existing.status, to: parsed.data.status } })
  }
  if (parsed.data.priority && parsed.data.priority !== existing.priority) {
    updates.priority = parsed.data.priority
    events.push({ type: 'PRIORITY_CHANGE', data: { from: existing.priority, to: parsed.data.priority } })
  }
  if (parsed.data.assignedToId !== undefined && parsed.data.assignedToId !== existing.assignedToId) {
    updates.assignedToId = parsed.data.assignedToId
    events.push({ type: 'ASSIGNED', data: { to: parsed.data.assignedToId } })
  }
  if (parsed.data.comment) {
    events.push({ type: 'COMMENT', data: { text: parsed.data.comment } })
  }

  const ticket = await db.ticket.update({
    where: { id },
    data: {
      ...updates,
      events: {
        create: events.map((e) => ({ ...e, actorId: me.id })),
      },
    },
    include: { events: { include: { actor: true } }, client: true, app: true, assignedTo: true },
  })

  return ticket
})

import { db } from '../../../utils/db'
import { requireAdminUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminUser(event)
  return db.client.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { apps: true, tickets: true } },
    },
  })
})

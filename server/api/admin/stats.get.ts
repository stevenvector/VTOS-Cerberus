import { db } from '../../utils/db'
import { requireAdminUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminUser(event)

  const [byStatus, totalClients, activeClients, totalApps, recent] = await Promise.all([
    db.ticket.groupBy({ by: ['status'], _count: { _all: true } }),
    db.client.count(),
    db.client.count({ where: { licenseStatus: 'ACTIVE' } }),
    db.clientApp.count(),
    db.ticket.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: { client: true, app: true },
    }),
  ])

  const statusCounts = Object.fromEntries(byStatus.map((r) => [r.status, r._count._all]))
  return {
    statusCounts: {
      LOGGED: statusCounts.LOGGED ?? 0,
      IN_PROGRESS: statusCounts.IN_PROGRESS ?? 0,
      AWAITING_CLIENT: statusCounts.AWAITING_CLIENT ?? 0,
      RESOLVED: statusCounts.RESOLVED ?? 0,
      CLOSED: statusCounts.CLOSED ?? 0,
      REJECTED: statusCounts.REJECTED ?? 0,
    },
    totals: {
      clients: totalClients,
      activeClients,
      apps: totalApps,
    },
    recent,
  }
})

import type { H3Event } from 'h3'

export async function requireAdminUser(event: H3Event) {
  const session = await requireUserSession(event)
  if (!session.user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  return session.user as { id: string; email: string; name?: string | null; role: 'ADMIN' | 'AGENT' | 'VIEWER' }
}

export async function requireRole(event: H3Event, roles: Array<'ADMIN' | 'AGENT' | 'VIEWER'>) {
  const user = await requireAdminUser(event)
  if (!roles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  return user
}

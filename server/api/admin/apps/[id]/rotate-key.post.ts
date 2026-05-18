import { db } from '../../../../utils/db'
import { requireRole } from '../../../../utils/auth'
import { generateApiKey } from '../../../../utils/apiKey'

// Rotates the API key for a registered app.
// Returns the new plaintext key ONCE — old key stops working immediately.
export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')!

  const app = await db.clientApp.findUnique({ where: { id } })
  if (!app) throw createError({ statusCode: 404, statusMessage: 'App not found' })

  const key = generateApiKey()
  const updated = await db.clientApp.update({
    where: { id },
    data: {
      apiKeyHash: key.hash,
      apiKeyLast4: key.last4,
      isActive: true,
    },
  })

  return { app: updated, apiKey: key.plaintext }
})

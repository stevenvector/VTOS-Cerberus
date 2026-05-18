import { z } from 'zod'
import { db } from '../../utils/db'
import { hashApiKey } from '../../utils/apiKey'
import { nextTicketReference } from '../../utils/reference'

// Public endpoint — called by the embedded Cerberus widget on client apps.
// Auth: API key in `x-cerberus-key` header OR `apiKey` field in the body.
// License gating: if the client's license is not ACTIVE, ingest is rejected with 402.

const Body = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(10_000),
  reporterName: z.string().max(200).optional(),
  reporterEmail: z.string().email().optional(),
  pagePath: z.string().max(500).optional(),
  appVersion: z.string().max(60).optional(),
  errorData: z.unknown().optional(),
  // Allow apiKey in body as a fallback so widget can be configured without custom headers.
  apiKey: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  // CORS — the widget runs on third-party origins
  setResponseHeaders(event, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-cerberus-key',
  })
  if (event.method === 'OPTIONS') return ''

  const headerKey = getHeader(event, 'x-cerberus-key')
  const body = await readBody(event)
  const parsed = Body.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })

  const apiKey = headerKey || parsed.data.apiKey
  if (!apiKey) throw createError({ statusCode: 401, statusMessage: 'Missing API key' })

  const app = await db.clientApp.findUnique({
    where: { apiKeyHash: hashApiKey(apiKey) },
    include: { client: true },
  })
  if (!app || !app.isActive) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid API key' })
  }

  // License gate — block ingest for clients without an active license
  const now = new Date()
  const licenseExpired = app.client.licenseEnd < now
  if (app.client.licenseStatus !== 'ACTIVE' || licenseExpired) {
    throw createError({
      statusCode: 402,
      statusMessage: 'Client license is not active. Please contact VTOS to renew.',
    })
  }

  // Retry on unique-constraint collision (two concurrent ingests racing for the same reference).
  let ticket
  let attempt = 0
  while (true) {
    const reference = await nextTicketReference()
    try {
      ticket = await db.ticket.create({
        data: {
          reference,
          clientId: app.clientId,
          appId: app.id,
          status: 'LOGGED',
          title: parsed.data.title,
          description: parsed.data.description,
          reporterName: parsed.data.reporterName,
          reporterEmail: parsed.data.reporterEmail,
          pagePath: parsed.data.pagePath,
          userAgent: getHeader(event, 'user-agent') || null,
          appVersion: parsed.data.appVersion,
          errorData: (parsed.data.errorData as any) ?? undefined,
        },
      })
      break
    } catch (e: any) {
      // Prisma P2002 = unique constraint violation
      if (e?.code === 'P2002' && attempt < 5) {
        attempt++
        continue
      }
      throw e
    }
  }

  await db.clientApp.update({
    where: { id: app.id },
    data: { updatedAt: new Date() },
  })

  return { ok: true, reference: ticket.reference }
})

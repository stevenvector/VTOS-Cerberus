import { db } from './db'

// Generate a human-friendly ticket reference like CER-000123.
// Strategy: take the current MAX(reference) numeric tail, increment.
// Caller wraps the create() in retry-on-unique-violation in case of races.
export async function nextTicketReference(): Promise<string> {
  // Lexicographic max == numeric max for the zero-padded format.
  const latest = await db.ticket.findFirst({
    orderBy: { reference: 'desc' },
    select: { reference: true },
  })
  const lastN = latest ? parseInt(latest.reference.replace(/^CER-/, ''), 10) : 0
  return `CER-${String(lastN + 1).padStart(6, '0')}`
}

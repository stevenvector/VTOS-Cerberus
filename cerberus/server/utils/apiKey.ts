import { createHash, randomBytes } from 'node:crypto'

const PREFIX = 'ck_' // "cerberus key"

export function generateApiKey() {
  const raw = randomBytes(24).toString('base64url')
  const plaintext = `${PREFIX}${raw}`
  const hash = createHash('sha256').update(plaintext).digest('hex')
  const last4 = plaintext.slice(-4)
  return { plaintext, hash, last4 }
}

export function hashApiKey(plaintext: string) {
  return createHash('sha256').update(plaintext).digest('hex')
}

// Fail fast at server start if critical secrets are missing in production.
// Runs once per server instance (per cold start on Vercel).

const DEV_SESSION_FALLBACK = 'dev-only-change-me-to-a-long-random-string-32-plus'

export default defineNitroPlugin(() => {
  if (process.env.NODE_ENV !== 'production') return

  const sessionPassword = process.env.NUXT_SESSION_PASSWORD
  if (!sessionPassword || sessionPassword === DEV_SESSION_FALLBACK || sessionPassword.length < 32) {
    throw new Error(
      'NUXT_SESSION_PASSWORD must be set to a strong secret (32+ chars) in production. ' +
      'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64\'))"',
    )
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be set in production.')
  }
})

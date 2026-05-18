// https://nuxt.com/docs/api/configuration/nuxt-config
// Runtime validation that NUXT_SESSION_PASSWORD is set lives in
// server/plugins/check-config.ts — it fires at server start, not build time.

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    'nuxt-auth-utils',
  ],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'VTOS Cerberus — Service Desk',
      meta: [
        { name: 'description', content: 'The watchdog for your applications. Centralized error and bug reporting for client apps in the VTOS Service Stack.' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },
  nitro: {
    // Vercel auto-detects; this makes it explicit and works for `nuxt build` locally too.
    preset: process.env.NITRO_PRESET || undefined,
    experimental: { tasks: true },
    // Note: scheduledTasks here is for the node-server preset. On Vercel, the
    // renewal-reminders task runs via a Vercel cron hitting /api/cron/renewal-reminders
    // (see vercel.json).
    scheduledTasks: {
      '0 9 * * *': ['renewal-reminders'],
    },
  },
  runtimeConfig: {
    sessionPassword: process.env.NUXT_SESSION_PASSWORD || 'dev-only-change-me-to-a-long-random-string-32-plus',
    cronSecret: process.env.CRON_SECRET || '',
    smtp: {
      host: process.env.SMTP_HOST || '',
      port: Number(process.env.SMTP_PORT || 587),
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
      from: process.env.SMTP_FROM || 'no-reply@vtos.co.za',
    },
    public: {
      appName: 'VTOS Cerberus',
    },
  },
})

# Deploying VTOS Cerberus to Vercel

First-deploy checklist. Read top to bottom.

## 0. Prerequisites

- Vercel account + Vercel CLI (`npm i -g vercel`) or use the GitHub integration
- Postgres database reachable from the public internet — Prisma Postgres, Neon, Supabase Postgres, or Railway are all fine. **Use the direct (non-pooled) connection string** — the app uses `@prisma/adapter-pg` which manages its own pool, and pooled URLs break Prisma Migrate.

## 1. Push the repo to GitHub

The Nuxt app lives at the repo root. Make sure everything is committed and pushed to `main`.

## 2. Create the Vercel project

Either:

**A. GitHub integration (recommended)** — Import the repo. Leave **Root Directory** at the default (`/`). Framework preset should auto-detect as Nuxt.js.

**B. CLI** — From the repo root:
```bash
vercel link
```

## 3. Configure environment variables

In Vercel → Project → Settings → **Environment Variables**, add (for Production, Preview, Development):

| Key | Required? | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Direct Postgres URL (not pooled) |
| `NUXT_SESSION_PASSWORD` | yes | 32+ chars random. `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"` |
| `SEED_ADMIN_EMAIL` | first deploy | `james@vtos.co.za` |
| `SEED_ADMIN_PASSWORD` | first deploy | Strong password — you'll rotate it on first login |
| `SEED_ADMIN_NAME` | first deploy | `James Ferreira` |
| `CRON_SECRET` | optional | Auth for the renewal-reminder cron. Any long random string. Vercel cron also works without this. |
| `SMTP_HOST` etc. | optional | Without these, reminder emails just log to the server console |

`NODE_ENV=production` is set automatically by Vercel.

## 4. Run the initial migration

Vercel's build does NOT run database migrations. You run them once from your machine against the production DB:

```powershell
# from cerberus/, with .env pointing at the PRODUCTION DATABASE_URL
$env:DATABASE_URL="postgres://...prod..."
npx prisma migrate deploy

# Seed the admin user (one-time)
npm run db:seed
```

For every future migration you've added locally, repeat `npx prisma migrate deploy` against prod before/after the Vercel deploy lands. (You can automate this later by adding it to a CI step.)

## 5. Deploy

GitHub integration: a push to `main` triggers production. PR branches get preview deployments automatically.

CLI:
```bash
vercel --prod
```

## 6. Post-deploy verification

After the first deploy succeeds, check:

1. **Landing page** loads at your Vercel URL.
2. **`/admin/login`** accepts the seeded credentials.
3. **`POST /api/ingest/ticket`** — register a test client + app from the admin, then:
   ```bash
   curl -X POST https://YOUR-DOMAIN.vercel.app/api/ingest/ticket \
     -H "Content-Type: application/json" \
     -H "x-cerberus-key: ck_..." \
     -d '{"title":"deploy smoke test","description":"hello"}'
   ```
   Expect `{ "ok": true, "reference": "CER-..." }`.
4. **Cron job** — Vercel → Project → Cron Jobs should list `/api/cron/renewal-reminders` running daily at 09:00 UTC.
5. **Widget endpoint discovery** — visit `https://YOUR-DOMAIN.vercel.app/widget.js` and confirm it responds. The widget auto-derives the ingest endpoint from its own URL, so embedders only need `data-cerberus-key`.

## 7. Custom domain

Vercel → Project → Domains. Point `cerberus.vtos.co.za` (or chosen subdomain) at the deployment. Once DNS propagates, that becomes the widget host clients embed.

## Known caveats

- **Prisma Postgres connection limits**: the direct URL is fine for low traffic but each serverless cold start opens a connection. If you grow, switch to a Prisma Accelerate URL (`prisma+postgres://accelerate.prisma-data.net/...`) and the app's data layer will need a small refactor to use it.
- **Nitro `scheduledTasks` does NOT run on Vercel.** That's why we use `vercel.json` cron hitting `/api/cron/renewal-reminders` instead. Don't remove `vercel.json`.
- **Migrations are manual**. By design — letting CI auto-migrate prod from PRs is a fast way to lose data.
- **First login race**: the admin login flow refreshes the client session before navigating, so this should "just work" — if you ever see a redirect loop back to `/admin/login`, hard-refresh once.

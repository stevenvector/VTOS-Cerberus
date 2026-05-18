# VTOS Cerberus

The watchdog for your applications — a central error & bug-report service desk in the **VTOS Service Stack** by V-tech Online Solutions.

Each client and each of their apps is registered in Cerberus; each app gets a unique API key. A drop-in branded report widget runs on the client's app and pipes bug reports back to one central desk, tagged with client, app, page, and error context. If a client's license lapses, ingest is blocked automatically and renewal reminders go out via email.

## Repo layout

```
VTOS Cerberus/
├── README.md                 ← this file
└── cerberus/                 Nuxt 4 + Vue 3 + TS + Tailwind + Prisma + Postgres
    ├── DEPLOY.md             ← step-by-step Vercel deploy guide
    └── …
```

## Local dev

Prereqs: Node 22+, Postgres reachable.

```powershell
cd cerberus
copy .env.example .env
# edit .env — set DATABASE_URL, NUXT_SESSION_PASSWORD, SEED_ADMIN_*

npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Then visit:
- `http://localhost:3000/` — public landing page
- `http://localhost:3000/admin/login` — staff sign-in (also reachable via the "•" in the landing footer)
- `http://localhost:3000/embed-example.html` — preview the embedded widget

## Deploy to Vercel

See [cerberus/DEPLOY.md](cerberus/DEPLOY.md).

## How a ticket gets in

1. VTOS registers a client (Admin → Clients → New client), setting a license end date.
2. From that client's detail page, register an app — Cerberus returns a one-time `ck_…` API key.
3. The client's app embeds:
   ```html
   <script src="https://cerberus.vtos.co.za/widget.js"
           data-cerberus-key="ck_..."
           defer></script>
   ```
4. End-users click the floating "Report a bug" button → ticket lands in `/admin/tickets` with status `LOGGED`.

The widget auto-derives the ingest endpoint from its own URL, so wherever `widget.js` is served from, that origin's `/api/ingest/ticket` is what gets called.

## Licensing

- Status `ACTIVE` and `licenseEnd > now` → ingest accepted.
- Anything else → ingest endpoint returns **HTTP 402**, no ticket is written.
- The daily `renewal-reminders` job emails clients at 30 / 14 / 7 / 1 days before expiry.
  Locally it runs via Nitro scheduled tasks; on Vercel it runs via Vercel Cron hitting `/api/cron/renewal-reminders`.

## Key files

- [cerberus/prisma/schema.prisma](cerberus/prisma/schema.prisma) — data model
- [cerberus/server/api/ingest/ticket.post.ts](cerberus/server/api/ingest/ticket.post.ts) — public ingest endpoint
- [cerberus/public/widget.js](cerberus/public/widget.js) — drop-in client widget
- [cerberus/server/tasks/renewal-reminders.ts](cerberus/server/tasks/renewal-reminders.ts) — email reminder task
- [cerberus/app/middleware/admin.ts](cerberus/app/middleware/admin.ts) — admin route guard
- [cerberus/app/components/CerberusLogo.vue](cerberus/app/components/CerberusLogo.vue) — brand mark

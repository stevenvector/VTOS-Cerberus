<script setup lang="ts">
useHead({ title: 'VTOS Cerberus — The watchdog for your applications' })

const heads = [
  { title: 'Catch errors', body: 'A drop-in page lets your users report bugs from inside your app. Stack traces, breadcrumbs, page context — captured.' },
  { title: 'Centralised desk', body: 'Every ticket lands in one Cerberus console. Filter by client, app, severity, status. Triage faster.' },
  { title: 'Always watching', body: 'License-gated ingest, automated renewal reminders, and an audit trail on every ticket. The hound never sleeps.' },
]
</script>

<template>
  <main class="min-h-screen bg-cerberus-ink text-cerberus-bone">
    <!-- Backdrop -->
    <div class="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.18),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(220,38,38,0.18),transparent_45%)]" />
      <div class="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-cerberus-ink" />
    </div>

    <header class="relative z-10 border-b border-cerberus-line/60">
      <div class="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <NuxtLink to="/">
          <CerberusLogo :size="36" with-wordmark />
        </NuxtLink>
        <nav class="text-sm text-cerberus-mute flex items-center gap-6">
          <a href="#what" class="hover:text-cerberus-bone transition">What it does</a>
          <a href="#how" class="hover:text-cerberus-bone transition">How it works</a>
          <a href="mailto:james@vtos.co.za" class="hover:text-cerberus-bone transition">Contact</a>
        </nav>
      </div>
    </header>

    <!-- Hero -->
    <section class="relative z-10 mx-auto max-w-6xl px-6 pt-20 pb-28 grid gap-10 md:grid-cols-[1.4fr_1fr] items-center">
      <div>
        <p class="text-cerberus-flame text-xs font-semibold uppercase tracking-[0.3em]">VTOS Service Stack</p>
        <h1 class="mt-4 font-display text-5xl md:text-7xl leading-[1.02] tracking-tight">
          The watchdog<br />
          <span class="bg-gradient-to-r from-cerberus-flame to-cerberus-ember bg-clip-text text-transparent">for your applications.</span>
        </h1>
        <p class="mt-6 max-w-xl text-lg text-cerberus-mute">
          Cerberus is the centralised error and bug-report desk for every site and application
          V-tech Online Solutions stands behind. Three heads. One pane of glass. Nothing slips past.
        </p>
        <div class="mt-10 flex flex-wrap gap-3">
          <a href="mailto:james@vtos.co.za" class="btn-ember">Request access</a>
          <a href="#how" class="btn-ghost">See how it works</a>
        </div>
      </div>
      <div class="hidden md:flex items-center justify-center">
        <div class="relative">
          <div class="absolute inset-0 -m-10 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.25),transparent_60%)] blur-2xl" />
          <CerberusLogo :size="280" />
        </div>
      </div>
    </section>

    <!-- Heads -->
    <section id="what" class="relative z-10 border-t border-cerberus-line/60">
      <div class="mx-auto max-w-6xl px-6 py-20">
        <h2 class="font-display text-3xl text-cerberus-bone">Three heads. One purpose.</h2>
        <p class="mt-3 text-cerberus-mute max-w-2xl">
          Cerberus guards the gates of your client applications — capturing what fails,
          who reported it, and what was happening when it broke.
        </p>
        <div class="mt-10 grid gap-4 md:grid-cols-3">
          <div
            v-for="h in heads"
            :key="h.title"
            class="panel p-6 hover:border-cerberus-flame/40 transition"
          >
            <div class="h-10 w-10 rounded-md bg-gradient-to-b from-cerberus-flame to-cerberus-ember" />
            <h3 class="mt-5 font-display text-xl">{{ h.title }}</h3>
            <p class="mt-3 text-sm text-cerberus-mute">{{ h.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- How -->
    <section id="how" class="relative z-10 border-t border-cerberus-line/60 bg-black/30">
      <div class="mx-auto max-w-6xl px-6 py-20 grid gap-12 md:grid-cols-2">
        <div>
          <h2 class="font-display text-3xl">How Cerberus works</h2>
          <ol class="mt-6 space-y-5 text-cerberus-mute">
            <li class="flex gap-4">
              <span class="font-display text-cerberus-flame text-2xl leading-none">1</span>
              <span>VTOS registers your client and each of their apps. Each app gets a unique API key.</span>
            </li>
            <li class="flex gap-4">
              <span class="font-display text-cerberus-flame text-2xl leading-none">2</span>
              <span>A branded Cerberus report page drops into the client's app. Users file bugs directly from there.</span>
            </li>
            <li class="flex gap-4">
              <span class="font-display text-cerberus-flame text-2xl leading-none">3</span>
              <span>Reports stream into the central desk, tagged with client, app, page, and error context — ready for triage.</span>
            </li>
            <li class="flex gap-4">
              <span class="font-display text-cerberus-flame text-2xl leading-none">4</span>
              <span>License-gated. If a client lapses, ingest is blocked and reminders go out automatically.</span>
            </li>
          </ol>
        </div>
        <div class="panel p-6 font-mono text-xs text-cerberus-mute">
          <div class="text-cerberus-flame text-[10px] uppercase tracking-widest mb-3">Embed snippet</div>
<pre class="whitespace-pre-wrap leading-relaxed">&lt;script
  src="https://cerberus.vtos.co.za/widget.js"
  data-cerberus-key="ck_•••••••••"
  defer&gt;&lt;/script&gt;</pre>
        </div>
      </div>
    </section>

    <footer class="relative z-10 border-t border-cerberus-line/60">
      <div class="mx-auto max-w-6xl px-6 py-10 flex flex-wrap items-center justify-between gap-4 text-sm text-cerberus-mute">
        <div class="flex items-center gap-3">
          <CerberusLogo :size="24" />
          <span>© {{ new Date().getFullYear() }} V-tech Online Solutions — VTOS Cerberus</span>
        </div>
        <NuxtLink to="/admin/login" class="text-cerberus-mute/60 hover:text-cerberus-flame transition" aria-label="Staff login">
          <span class="sr-only">Staff login</span>
          <span aria-hidden>•</span>
        </NuxtLink>
      </div>
    </footer>
  </main>
</template>

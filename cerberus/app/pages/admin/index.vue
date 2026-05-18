<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })
useHead({ title: 'Cerberus — Dashboard' })

const { data: stats, refresh } = await useFetch('/api/admin/stats')

const statusCards = computed(() => {
  if (!stats.value) return []
  const s = stats.value.statusCounts
  return [
    { label: 'Logged', value: s.LOGGED, color: 'border-cerberus-flame/40 text-cerberus-flame' },
    { label: 'In progress', value: s.IN_PROGRESS, color: 'border-sky-500/40 text-sky-400' },
    { label: 'Awaiting client', value: s.AWAITING_CLIENT, color: 'border-violet-500/40 text-violet-400' },
    { label: 'Resolved', value: s.RESOLVED, color: 'border-emerald-500/40 text-emerald-400' },
    { label: 'Closed', value: s.CLOSED, color: 'border-neutral-500/40 text-neutral-400' },
    { label: 'Rejected', value: s.REJECTED, color: 'border-cerberus-ember/40 text-cerberus-ember' },
  ]
})
</script>

<template>
  <div class="p-8">
    <div class="flex items-end justify-between">
      <div>
        <h1 class="font-display text-3xl">Dashboard</h1>
        <p class="text-cerberus-mute text-sm mt-1">A glance at the gates.</p>
      </div>
      <button class="btn-ghost text-xs" @click="refresh()">Refresh</button>
    </div>

    <div class="mt-8 grid gap-4 md:grid-cols-3 lg:grid-cols-6">
      <div v-for="c in statusCards" :key="c.label" class="panel p-4">
        <div class="text-xs uppercase tracking-widest text-cerberus-mute">{{ c.label }}</div>
        <div class="mt-2 font-display text-3xl" :class="c.color.split(' ')[1]">{{ c.value }}</div>
      </div>
    </div>

    <div class="mt-8 grid gap-4 md:grid-cols-3">
      <div class="panel p-5">
        <div class="text-xs uppercase tracking-widest text-cerberus-mute">Clients</div>
        <div class="mt-2 font-display text-3xl">{{ stats?.totals.clients ?? 0 }}</div>
        <div class="mt-1 text-xs text-cerberus-mute">
          {{ stats?.totals.activeClients ?? 0 }} with active licenses
        </div>
      </div>
      <div class="panel p-5">
        <div class="text-xs uppercase tracking-widest text-cerberus-mute">Registered apps</div>
        <div class="mt-2 font-display text-3xl">{{ stats?.totals.apps ?? 0 }}</div>
      </div>
      <NuxtLink to="/admin/tickets" class="panel p-5 hover:border-cerberus-flame/40 transition">
        <div class="text-xs uppercase tracking-widest text-cerberus-mute">Open tickets</div>
        <div class="mt-2 font-display text-3xl">
          {{ (stats?.statusCounts.LOGGED ?? 0) + (stats?.statusCounts.IN_PROGRESS ?? 0) + (stats?.statusCounts.AWAITING_CLIENT ?? 0) }}
        </div>
        <div class="mt-1 text-xs text-cerberus-flame">View tickets →</div>
      </NuxtLink>
    </div>

    <section class="mt-10">
      <h2 class="font-display text-xl">Recent tickets</h2>
      <div class="mt-3 panel divide-y divide-cerberus-line">
        <div v-if="!stats?.recent?.length" class="p-5 text-sm text-cerberus-mute">No tickets yet.</div>
        <NuxtLink
          v-for="t in stats?.recent ?? []"
          :key="t.id"
          :to="`/admin/tickets/${t.id}`"
          class="block p-5 hover:bg-black/30 transition"
        >
          <div class="flex items-center justify-between gap-4">
            <div class="min-w-0">
              <div class="text-sm text-cerberus-mute">{{ t.reference }} · {{ t.client.name }} / {{ t.app.name }}</div>
              <div class="mt-1 truncate font-medium">{{ t.title }}</div>
            </div>
            <span class="badge border-cerberus-flame/40 text-cerberus-flame">{{ t.status }}</span>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

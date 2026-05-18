<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })
useHead({ title: 'Cerberus — Tickets' })

const status = ref<string>('')
const { data: tickets, refresh } = await useFetch('/api/admin/tickets', {
  query: computed(() => ({ status: status.value || undefined })),
})

const statuses = ['', 'LOGGED', 'IN_PROGRESS', 'AWAITING_CLIENT', 'RESOLVED', 'CLOSED', 'REJECTED']

function statusClass(s: string) {
  return {
    LOGGED: 'border-cerberus-flame/40 text-cerberus-flame',
    IN_PROGRESS: 'border-sky-500/40 text-sky-400',
    AWAITING_CLIENT: 'border-violet-500/40 text-violet-400',
    RESOLVED: 'border-emerald-500/40 text-emerald-400',
    CLOSED: 'border-neutral-500/40 text-neutral-400',
    REJECTED: 'border-cerberus-ember/40 text-cerberus-ember',
  }[s] || ''
}

function fmt(d: string | Date) {
  return new Date(d).toLocaleString()
}
</script>

<template>
  <div class="p-8">
    <div class="flex items-end justify-between gap-4">
      <div>
        <h1 class="font-display text-3xl">Tickets</h1>
        <p class="text-cerberus-mute text-sm mt-1">Bug reports captured from client applications.</p>
      </div>
      <div class="flex items-center gap-2">
        <select v-model="status" class="input w-48">
          <option v-for="s in statuses" :key="s" :value="s">{{ s || 'All statuses' }}</option>
        </select>
        <button class="btn-ghost text-xs" @click="refresh()">Refresh</button>
      </div>
    </div>

    <div class="mt-6 panel overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-black/40 text-xs uppercase tracking-widest text-cerberus-mute">
          <tr>
            <th class="text-left px-4 py-3">Ref</th>
            <th class="text-left px-4 py-3">Title</th>
            <th class="text-left px-4 py-3">Client / App</th>
            <th class="text-left px-4 py-3">Status</th>
            <th class="text-left px-4 py-3">Received</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-cerberus-line">
          <tr v-if="!tickets?.length"><td colspan="5" class="p-6 text-cerberus-mute">No tickets match.</td></tr>
          <tr
            v-for="t in tickets"
            :key="t.id"
            class="hover:bg-black/30 cursor-pointer"
            @click="navigateTo(`/admin/tickets/${t.id}`)"
          >
            <td class="px-4 py-3 font-mono text-xs text-cerberus-mute">{{ t.reference }}</td>
            <td class="px-4 py-3 truncate max-w-md">{{ t.title }}</td>
            <td class="px-4 py-3 text-cerberus-mute">{{ t.client.name }} / {{ t.app.name }}</td>
            <td class="px-4 py-3"><span class="badge" :class="statusClass(t.status)">{{ t.status }}</span></td>
            <td class="px-4 py-3 text-cerberus-mute">{{ fmt(t.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

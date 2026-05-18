<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })

const route = useRoute()
const id = route.params.id as string

const { data: ticket, refresh } = await useFetch(`/api/admin/tickets/${id}`)
useHead({ title: () => `Cerberus — ${ticket.value?.reference ?? 'Ticket'}` })

const statuses = ['LOGGED', 'IN_PROGRESS', 'AWAITING_CLIENT', 'RESOLVED', 'CLOSED', 'REJECTED']
const priorities = ['LOW', 'NORMAL', 'HIGH', 'CRITICAL']

const comment = ref('')
const pending = ref(false)

async function patch(payload: Record<string, any>) {
  pending.value = true
  try {
    await $fetch(`/api/admin/tickets/${id}`, { method: 'PATCH', body: payload })
    await refresh()
    if (payload.comment) comment.value = ''
  } finally {
    pending.value = false
  }
}

function fmt(d: string | Date) { return new Date(d).toLocaleString() }
</script>

<template>
  <div class="p-8" v-if="ticket">
    <NuxtLink to="/admin/tickets" class="text-xs text-cerberus-mute hover:text-cerberus-bone">← All tickets</NuxtLink>
    <div class="mt-3 flex items-start justify-between gap-4">
      <div>
        <div class="text-xs font-mono text-cerberus-mute">{{ ticket.reference }}</div>
        <h1 class="font-display text-3xl mt-1">{{ ticket.title }}</h1>
        <div class="mt-1 text-cerberus-mute text-sm">
          {{ ticket.client.name }} / {{ ticket.app.name }} · received {{ fmt(ticket.createdAt) }}
        </div>
      </div>
      <span class="badge border-cerberus-flame/40 text-cerberus-flame">{{ ticket.status }}</span>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div class="lg:col-span-2 space-y-6">
        <section class="panel p-5">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">Description</h2>
          <p class="mt-3 whitespace-pre-wrap text-cerberus-bone">{{ ticket.description }}</p>
        </section>

        <section class="panel p-5">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">App context</h2>
          <dl class="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <dt class="text-cerberus-mute">Page</dt><dd class="font-mono">{{ ticket.pagePath || '—' }}</dd>
            <dt class="text-cerberus-mute">App version</dt><dd class="font-mono">{{ ticket.appVersion || '—' }}</dd>
            <dt class="text-cerberus-mute">User agent</dt><dd class="font-mono truncate">{{ ticket.userAgent || '—' }}</dd>
            <dt class="text-cerberus-mute">Reporter</dt>
            <dd>{{ ticket.reporterName || '—' }} <span class="text-cerberus-mute">&lt;{{ ticket.reporterEmail || '—' }}&gt;</span></dd>
          </dl>
        </section>

        <section v-if="ticket.errorData" class="panel p-5">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">Error payload</h2>
          <pre class="mt-3 text-xs font-mono bg-black/40 p-3 rounded-md overflow-x-auto">{{ JSON.stringify(ticket.errorData, null, 2) }}</pre>
        </section>

        <section class="panel p-5">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">Activity</h2>
          <ul class="mt-3 space-y-3">
            <li v-for="e in ticket.events" :key="e.id" class="border-l-2 border-cerberus-line pl-3 text-sm">
              <div class="text-cerberus-mute text-xs">{{ fmt(e.createdAt) }} · {{ e.actor?.email || 'system' }} · {{ e.type }}</div>
              <div class="mt-1">{{ (e.data as any)?.text || JSON.stringify(e.data) }}</div>
            </li>
            <li v-if="!ticket.events.length" class="text-cerberus-mute text-sm">No activity yet.</li>
          </ul>
          <form @submit.prevent="patch({ comment })" class="mt-4 flex gap-2">
            <input v-model="comment" placeholder="Add a comment…" class="input" />
            <button :disabled="!comment || pending" class="btn-ember">Post</button>
          </form>
        </section>
      </div>

      <aside class="space-y-6">
        <section class="panel p-5">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">Manage</h2>
          <label class="label mt-4">Status</label>
          <select :value="ticket.status" @change="(e: any) => patch({ status: e.target.value })" class="input">
            <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
          </select>
          <label class="label mt-3">Priority</label>
          <select :value="ticket.priority" @change="(e: any) => patch({ priority: e.target.value })" class="input">
            <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
          </select>
        </section>

        <section class="panel p-5 text-sm">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">Client</h2>
          <div class="mt-3">{{ ticket.client.name }}</div>
          <div class="text-cerberus-mute">{{ ticket.client.contactName }}</div>
          <a class="text-cerberus-flame" :href="`mailto:${ticket.client.contactEmail}`">{{ ticket.client.contactEmail }}</a>
          <div class="text-cerberus-mute">{{ ticket.client.contactPhone }}</div>
          <NuxtLink :to="`/admin/clients/${ticket.clientId}`" class="mt-3 inline-block text-xs text-cerberus-flame">View client →</NuxtLink>
        </section>
      </aside>
    </div>
  </div>
</template>

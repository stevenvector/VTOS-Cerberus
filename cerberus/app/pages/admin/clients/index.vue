<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })
useHead({ title: 'Cerberus — Clients' })

const { data: clients, refresh } = await useFetch('/api/admin/clients')

const showNew = ref(false)
const form = ref({ name: '', contactName: '', contactEmail: '', contactPhone: '', notes: '', licenseEnd: '' })
const error = ref<string | null>(null)
const pending = ref(false)

async function create() {
  pending.value = true
  error.value = null
  try {
    await $fetch('/api/admin/clients', { method: 'POST', body: form.value })
    showNew.value = false
    form.value = { name: '', contactName: '', contactEmail: '', contactPhone: '', notes: '', licenseEnd: '' }
    await refresh()
  } catch (e: any) {
    error.value = e?.statusMessage || 'Failed to create client'
  } finally {
    pending.value = false
  }
}

function licenseBadge(s: string) {
  return {
    ACTIVE: 'border-emerald-500/40 text-emerald-400',
    EXPIRED: 'border-cerberus-ember/40 text-cerberus-ember',
    SUSPENDED: 'border-amber-500/40 text-amber-400',
    CANCELLED: 'border-neutral-500/40 text-neutral-400',
  }[s] || ''
}

function fmtDate(d: string | Date) {
  return new Date(d).toLocaleDateString()
}
</script>

<template>
  <div class="p-8">
    <div class="flex items-end justify-between">
      <div>
        <h1 class="font-display text-3xl">Clients</h1>
        <p class="text-cerberus-mute text-sm mt-1">Customers whose apps post into Cerberus.</p>
      </div>
      <button class="btn-ember text-sm" @click="showNew = !showNew">
        {{ showNew ? 'Cancel' : '+ New client' }}
      </button>
    </div>

    <form v-if="showNew" class="panel p-5 mt-6 grid gap-4 md:grid-cols-2" @submit.prevent="create">
      <div><label class="label">Client name *</label><input v-model="form.name" required class="input" /></div>
      <div><label class="label">License end date *</label><input v-model="form.licenseEnd" type="date" required class="input" /></div>
      <div><label class="label">Contact name</label><input v-model="form.contactName" class="input" /></div>
      <div><label class="label">Contact email *</label><input v-model="form.contactEmail" type="email" required class="input" /></div>
      <div><label class="label">Contact phone</label><input v-model="form.contactPhone" class="input" /></div>
      <div class="md:col-span-2"><label class="label">Notes</label><textarea v-model="form.notes" rows="2" class="input" /></div>
      <p v-if="error" class="md:col-span-2 text-sm text-cerberus-ember">{{ error }}</p>
      <div class="md:col-span-2"><button :disabled="pending" class="btn-ember">{{ pending ? 'Creating…' : 'Create client' }}</button></div>
    </form>

    <div class="mt-6 panel overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-black/40 text-xs uppercase tracking-widest text-cerberus-mute">
          <tr>
            <th class="text-left px-4 py-3">Client</th>
            <th class="text-left px-4 py-3">License</th>
            <th class="text-left px-4 py-3">Expires</th>
            <th class="text-left px-4 py-3">Apps</th>
            <th class="text-left px-4 py-3">Tickets</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-cerberus-line">
          <tr v-if="!clients?.length"><td colspan="5" class="p-6 text-cerberus-mute">No clients yet.</td></tr>
          <tr
            v-for="c in clients"
            :key="c.id"
            class="hover:bg-black/30 cursor-pointer"
            @click="navigateTo(`/admin/clients/${c.id}`)"
          >
            <td class="px-4 py-3">
              <div class="font-medium">{{ c.name }}</div>
              <div class="text-xs text-cerberus-mute">{{ c.contactEmail }}</div>
            </td>
            <td class="px-4 py-3"><span class="badge" :class="licenseBadge(c.licenseStatus)">{{ c.licenseStatus }}</span></td>
            <td class="px-4 py-3 text-cerberus-mute">{{ fmtDate(c.licenseEnd) }}</td>
            <td class="px-4 py-3">{{ c._count.apps }}</td>
            <td class="px-4 py-3">{{ c._count.tickets }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

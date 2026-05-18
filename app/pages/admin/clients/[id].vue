<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })

const route = useRoute()
const id = route.params.id as string

const { data: client, refresh } = await useFetch(`/api/admin/clients/${id}`)
useHead({ title: () => `Cerberus — ${client.value?.name ?? 'Client'}` })

const newApp = ref({ name: '', description: '', url: '' })
const showApp = ref(false)
const showEdit = ref(false)
const editForm = ref<any>({})
const pending = ref(false)
const justCreatedKey = ref<string | null>(null)
const justCreatedAppName = ref<string | null>(null)

watchEffect(() => {
  if (client.value && !showEdit.value) {
    editForm.value = {
      name: client.value.name,
      contactName: client.value.contactName ?? '',
      contactEmail: client.value.contactEmail,
      contactPhone: client.value.contactPhone ?? '',
      notes: client.value.notes ?? '',
    }
  }
})

async function patchClient(payload: Record<string, any>) {
  await $fetch(`/api/admin/clients/${id}`, { method: 'PATCH', body: payload })
  await refresh()
}

async function saveDetails() {
  pending.value = true
  try {
    await patchClient(editForm.value)
    showEdit.value = false
  } finally { pending.value = false }
}

async function createApp() {
  pending.value = true
  try {
    const res = await $fetch<{ app: any; apiKey: string }>(`/api/admin/clients/${id}/apps`, {
      method: 'POST',
      body: newApp.value,
    })
    justCreatedKey.value = res.apiKey
    justCreatedAppName.value = res.app.name
    newApp.value = { name: '', description: '', url: '' }
    showApp.value = false
    await refresh()
  } finally { pending.value = false }
}

async function rotateKey(appId: string, appName: string) {
  if (!confirm(`Rotate the API key for "${appName}"? The current key stops working immediately.`)) return
  const res = await $fetch<{ apiKey: string; app: any }>(`/api/admin/apps/${appId}/rotate-key`, { method: 'POST' })
  justCreatedKey.value = res.apiKey
  justCreatedAppName.value = appName
  await refresh()
}

async function toggleApp(appId: string, isActive: boolean) {
  await $fetch(`/api/admin/apps/${appId}`, { method: 'PATCH', body: { isActive } })
  await refresh()
}

async function deleteApp(appId: string, appName: string) {
  if (!confirm(`Delete app "${appName}"? Its tickets will be deleted too. This cannot be undone.`)) return
  await $fetch(`/api/admin/apps/${appId}`, { method: 'DELETE' })
  await refresh()
}

async function deleteClient() {
  if (!client.value) return
  const name = client.value.name
  if (!confirm(`Delete client "${name}" and all of its apps and tickets? This cannot be undone.`)) return
  if (!confirm(`Really delete "${name}"? Type-equivalent confirmation.`)) return
  await $fetch(`/api/admin/clients/${id}`, { method: 'DELETE' })
  await navigateTo('/admin/clients')
}

function licenseBadge(s: string) {
  return {
    ACTIVE: 'border-emerald-500/40 text-emerald-400',
    EXPIRED: 'border-cerberus-ember/40 text-cerberus-ember',
    SUSPENDED: 'border-amber-500/40 text-amber-400',
    CANCELLED: 'border-neutral-500/40 text-neutral-400',
  }[s] || ''
}

function isoDate(d: string | Date) { return new Date(d).toISOString().slice(0, 10) }

const embedSnippet = computed(() => {
  if (!justCreatedKey.value) return ''
  const openTag = '<' + 'script'
  const closeTag = '</' + 'script>'
  return `${openTag} src="https://cerberus.vtos.co.za/widget.js" data-cerberus-key="${justCreatedKey.value}" defer>${closeTag}`
})

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text) } catch {}
}
</script>

<template>
  <div class="p-8" v-if="client">
    <NuxtLink to="/admin/clients" class="text-xs text-cerberus-mute hover:text-cerberus-bone">← All clients</NuxtLink>
    <div class="mt-3 flex items-start justify-between gap-4">
      <div class="min-w-0">
        <h1 class="font-display text-3xl truncate">{{ client.name }}</h1>
        <div class="text-cerberus-mute text-sm mt-1">
          {{ client.contactName }} · <a class="text-cerberus-flame" :href="`mailto:${client.contactEmail}`">{{ client.contactEmail }}</a>
          <span v-if="client.contactPhone"> · {{ client.contactPhone }}</span>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="badge" :class="licenseBadge(client.licenseStatus)">{{ client.licenseStatus }}</span>
        <button class="btn-ghost text-xs" @click="showEdit = !showEdit">{{ showEdit ? 'Cancel' : 'Edit' }}</button>
        <button class="btn-ghost text-xs text-cerberus-ember border-cerberus-ember/40" @click="deleteClient">Delete</button>
      </div>
    </div>

    <!-- Edit form -->
    <form v-if="showEdit" class="panel p-5 mt-6 grid gap-4 md:grid-cols-2" @submit.prevent="saveDetails">
      <div><label class="label">Client name</label><input v-model="editForm.name" required class="input" /></div>
      <div><label class="label">Contact name</label><input v-model="editForm.contactName" class="input" /></div>
      <div><label class="label">Contact email</label><input v-model="editForm.contactEmail" type="email" required class="input" /></div>
      <div><label class="label">Contact phone</label><input v-model="editForm.contactPhone" class="input" /></div>
      <div class="md:col-span-2"><label class="label">Notes</label><textarea v-model="editForm.notes" rows="2" class="input" /></div>
      <div class="md:col-span-2"><button :disabled="pending" class="btn-ember">{{ pending ? 'Saving…' : 'Save changes' }}</button></div>
    </form>

    <!-- One-time API key reveal -->
    <div v-if="justCreatedKey" class="mt-6 panel p-5 border-cerberus-flame/40">
      <div class="text-xs uppercase tracking-widest text-cerberus-flame">API key for {{ justCreatedAppName }}</div>
      <p class="mt-2 text-sm text-cerberus-mute">
        Copy this key now — it will not be shown again.
      </p>
      <div class="mt-3 flex items-center gap-2">
        <code class="flex-1 font-mono text-xs bg-black/40 p-3 rounded-md break-all">{{ justCreatedKey }}</code>
        <button class="btn-ghost text-xs" @click="copy(justCreatedKey!)">Copy</button>
      </div>
      <div class="mt-4 text-xs text-cerberus-mute">Embed snippet</div>
      <div class="mt-1 flex items-center gap-2">
        <code class="flex-1 font-mono text-xs bg-black/40 p-3 rounded-md break-all">{{ embedSnippet }}</code>
        <button class="btn-ghost text-xs" @click="copy(embedSnippet)">Copy</button>
      </div>
      <button class="mt-4 btn-ghost text-xs" @click="justCreatedKey = null">Dismiss</button>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <section class="panel p-5">
        <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">License</h2>
        <label class="label mt-3">Status</label>
        <select :value="client.licenseStatus" @change="(e: any) => patchClient({ licenseStatus: e.target.value })" class="input">
          <option v-for="s in ['ACTIVE','EXPIRED','SUSPENDED','CANCELLED']" :key="s" :value="s">{{ s }}</option>
        </select>
        <label class="label mt-3">License end</label>
        <input
          type="date"
          :value="isoDate(client.licenseEnd)"
          @change="(e: any) => patchClient({ licenseEnd: new Date(e.target.value).toISOString() })"
          class="input"
        />
        <div class="mt-3 text-xs text-cerberus-mute">
          When status is not ACTIVE or the end date has passed, ingest is rejected for this client's apps.
        </div>
      </section>

      <section class="panel p-5 lg:col-span-2">
        <div class="flex items-center justify-between">
          <h2 class="text-xs uppercase tracking-widest text-cerberus-mute">Apps</h2>
          <button class="btn-ember text-xs" @click="showApp = !showApp">{{ showApp ? 'Cancel' : '+ Register app' }}</button>
        </div>

        <form v-if="showApp" class="mt-4 grid gap-3 md:grid-cols-2" @submit.prevent="createApp">
          <div><label class="label">App name *</label><input v-model="newApp.name" required class="input" /></div>
          <div><label class="label">URL</label><input v-model="newApp.url" placeholder="https://app.example.com" class="input" /></div>
          <div class="md:col-span-2"><label class="label">Description</label><input v-model="newApp.description" class="input" /></div>
          <div class="md:col-span-2"><button :disabled="pending" class="btn-ember">{{ pending ? 'Creating…' : 'Create & generate API key' }}</button></div>
        </form>

        <div class="mt-4 divide-y divide-cerberus-line">
          <div v-if="!client.apps.length" class="text-sm text-cerberus-mute py-4">No apps registered.</div>
          <div v-for="a in client.apps" :key="a.id" class="py-3 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="font-medium truncate">{{ a.name }}</div>
              <div class="text-xs text-cerberus-mute">
                <span class="font-mono">ck_••••{{ a.apiKeyLast4 }}</span>
                <span v-if="a.url"> · <a :href="a.url" target="_blank" rel="noopener" class="text-cerberus-flame">{{ a.url }}</a></span>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="badge" :class="a.isActive ? 'border-emerald-500/40 text-emerald-400' : 'border-neutral-500/40 text-neutral-400'">
                {{ a.isActive ? 'Active' : 'Disabled' }}
              </span>
              <button class="btn-ghost text-xs py-1" @click="rotateKey(a.id, a.name)">Rotate key</button>
              <button class="btn-ghost text-xs py-1" @click="toggleApp(a.id, !a.isActive)">{{ a.isActive ? 'Disable' : 'Enable' }}</button>
              <button class="btn-ghost text-xs py-1 text-cerberus-ember border-cerberus-ember/40" @click="deleteApp(a.id, a.name)">Delete</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

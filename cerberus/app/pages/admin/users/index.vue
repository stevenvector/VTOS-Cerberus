<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })
useHead({ title: 'Cerberus — Users' })

const { data: users, refresh } = await useFetch('/api/admin/users')

const showNew = ref(false)
const form = ref({ email: '', name: '', password: '', role: 'AGENT' as 'ADMIN' | 'AGENT' | 'VIEWER' })
const error = ref<string | null>(null)
const pending = ref(false)

async function create() {
  error.value = null
  pending.value = true
  try {
    await $fetch('/api/admin/users', { method: 'POST', body: form.value })
    form.value = { email: '', name: '', password: '', role: 'AGENT' }
    showNew.value = false
    await refresh()
  } catch (e: any) {
    error.value = e?.statusMessage || 'Failed to create user'
  } finally {
    pending.value = false
  }
}

async function patch(id: string, payload: Record<string, any>) {
  try {
    await $fetch(`/api/admin/users/${id}`, { method: 'PATCH', body: payload })
    await refresh()
  } catch (e: any) {
    alert(e?.statusMessage || 'Update failed')
    await refresh()
  }
}

async function resetPassword(id: string, email: string) {
  const newPassword = prompt(`Set a new password for ${email} (min 8 chars):`)
  if (!newPassword) return
  if (newPassword.length < 8) { alert('Password must be at least 8 characters'); return }
  try {
    await $fetch(`/api/admin/users/${id}/reset-password`, { method: 'POST', body: { newPassword } })
    alert(`Password reset for ${email}. Share it with them through a secure channel.`)
  } catch (e: any) {
    alert(e?.statusMessage || 'Reset failed')
  }
}

async function removeUser(id: string, email: string) {
  if (!confirm(`Delete user ${email}? This cannot be undone.`)) return
  try {
    await $fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
    await refresh()
  } catch (e: any) {
    alert(e?.statusMessage || 'Delete failed')
  }
}

function roleBadge(r: string) {
  return {
    ADMIN: 'border-cerberus-ember/40 text-cerberus-ember',
    AGENT: 'border-cerberus-flame/40 text-cerberus-flame',
    VIEWER: 'border-neutral-500/40 text-neutral-400',
  }[r] || ''
}
function fmt(d: string | Date | null) { return d ? new Date(d).toLocaleString() : '—' }
</script>

<template>
  <div class="p-8">
    <div class="flex items-end justify-between">
      <div>
        <h1 class="font-display text-3xl">Users</h1>
        <p class="text-cerberus-mute text-sm mt-1">Staff accounts that can sign in to Cerberus.</p>
      </div>
      <button class="btn-ember text-sm" @click="showNew = !showNew">{{ showNew ? 'Cancel' : '+ New user' }}</button>
    </div>

    <form v-if="showNew" class="panel p-5 mt-6 grid gap-4 md:grid-cols-2" @submit.prevent="create">
      <div><label class="label">Email *</label><input v-model="form.email" type="email" required class="input" /></div>
      <div><label class="label">Name</label><input v-model="form.name" class="input" /></div>
      <div><label class="label">Password *</label><input v-model="form.password" type="password" required minlength="8" class="input" /></div>
      <div>
        <label class="label">Role</label>
        <select v-model="form.role" class="input">
          <option value="ADMIN">ADMIN</option>
          <option value="AGENT">AGENT</option>
          <option value="VIEWER">VIEWER</option>
        </select>
      </div>
      <p v-if="error" class="md:col-span-2 text-sm text-cerberus-ember">{{ error }}</p>
      <div class="md:col-span-2"><button :disabled="pending" class="btn-ember">{{ pending ? 'Creating…' : 'Create user' }}</button></div>
    </form>

    <div class="mt-6 panel overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-black/40 text-xs uppercase tracking-widest text-cerberus-mute">
          <tr>
            <th class="text-left px-4 py-3">User</th>
            <th class="text-left px-4 py-3">Role</th>
            <th class="text-left px-4 py-3">Status</th>
            <th class="text-left px-4 py-3">Last login</th>
            <th class="text-right px-4 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-cerberus-line">
          <tr v-for="u in users" :key="u.id" class="hover:bg-black/20">
            <td class="px-4 py-3">
              <div class="font-medium">{{ u.name || u.email }}</div>
              <div class="text-xs text-cerberus-mute">{{ u.email }}</div>
            </td>
            <td class="px-4 py-3">
              <select :value="u.role" @change="(e: any) => patch(u.id, { role: e.target.value })" class="input py-1 text-xs w-32">
                <option value="ADMIN">ADMIN</option>
                <option value="AGENT">AGENT</option>
                <option value="VIEWER">VIEWER</option>
              </select>
            </td>
            <td class="px-4 py-3">
              <span class="badge" :class="u.isActive ? 'border-emerald-500/40 text-emerald-400' : 'border-neutral-500/40 text-neutral-400'">
                {{ u.isActive ? 'Active' : 'Disabled' }}
              </span>
            </td>
            <td class="px-4 py-3 text-cerberus-mute">{{ fmt(u.lastLoginAt) }}</td>
            <td class="px-4 py-3 text-right">
              <div class="inline-flex gap-1">
                <button class="btn-ghost text-xs py-1" @click="patch(u.id, { isActive: !u.isActive })">
                  {{ u.isActive ? 'Disable' : 'Enable' }}
                </button>
                <button class="btn-ghost text-xs py-1" @click="resetPassword(u.id, u.email)">Reset PW</button>
                <button class="btn-ghost text-xs py-1 text-cerberus-ember border-cerberus-ember/40" @click="removeUser(u.id, u.email)">Delete</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

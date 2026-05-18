<script setup lang="ts">
const { user, clear: clearSession } = useUserSession()
const nav = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/tickets', label: 'Tickets' },
  { to: '/admin/clients', label: 'Clients' },
  { to: '/admin/users', label: 'Users' },
]
const showPasswordModal = ref(false)

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clearSession()
  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="min-h-screen bg-cerberus-ink text-cerberus-bone flex">
    <aside class="w-64 shrink-0 border-r border-cerberus-line bg-black/40 flex flex-col">
      <NuxtLink to="/admin" class="px-5 py-5 border-b border-cerberus-line">
        <CerberusLogo :size="32" with-wordmark />
      </NuxtLink>
      <nav class="flex-1 p-3 space-y-1">
        <NuxtLink
          v-for="n in nav"
          :key="n.to"
          :to="n.to"
          class="block px-3 py-2 rounded-md text-sm text-cerberus-mute hover:bg-cerberus-panel hover:text-cerberus-bone transition"
          active-class="bg-cerberus-panel text-cerberus-bone border-l-2 border-cerberus-flame"
          :exact="n.to === '/admin'"
        >
          {{ n.label }}
        </NuxtLink>
      </nav>
      <div class="p-3 border-t border-cerberus-line text-xs">
        <div class="text-cerberus-mute">Signed in</div>
        <div class="text-cerberus-bone truncate">{{ user?.email }}</div>
        <div class="mt-1 inline-flex items-center gap-2">
          <span class="badge border-cerberus-flame/40 text-cerberus-flame">{{ user?.role }}</span>
        </div>
        <button @click="showPasswordModal = true" class="mt-3 w-full btn-ghost text-xs py-1.5">Change password</button>
        <button @click="logout" class="mt-2 w-full btn-ghost text-xs py-1.5">Sign out</button>
      </div>
    </aside>
    <main class="flex-1 overflow-x-hidden">
      <slot />
    </main>
    <ChangePasswordModal v-if="showPasswordModal" @close="showPasswordModal = false" />
  </div>
</template>

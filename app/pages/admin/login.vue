<script setup lang="ts">
useHead({ title: 'Cerberus — Sign in', meta: [{ name: 'robots', content: 'noindex,nofollow' }] })
definePageMeta({ layout: false })

const route = useRoute()
const { fetch: refreshSession } = useUserSession()
const email = ref('')
const password = ref('')
const error = ref<string | null>(null)
const pending = ref(false)

// Only allow internal redirects via ?next — block open-redirect attempts.
function safeNext(raw: unknown): string {
  if (typeof raw !== 'string' || !raw) return '/admin'
  // Must be a same-origin path: starts with "/" but not "//" (which is protocol-relative)
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/admin'
  return raw
}

async function submit() {
  error.value = null
  pending.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    // CRITICAL: pull the new session into the client composable before navigating,
    // otherwise the admin middleware sees loggedIn=false and bounces us back here.
    await refreshSession()
    await navigateTo(safeNext(route.query.next))
  } catch (e: any) {
    error.value = e?.statusMessage || 'Sign-in failed'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-cerberus-ink text-cerberus-bone p-6">
    <div
      class="absolute inset-x-0 top-0 h-[420px] pointer-events-none
             bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.18),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(220,38,38,0.18),transparent_45%)]"
    />
    <div class="relative w-full max-w-md panel p-8">
      <div class="flex flex-col items-center text-center">
        <CerberusLogo :size="56" />
        <h1 class="mt-4 font-display text-2xl tracking-wider">CERBERUS</h1>
        <p class="text-xs uppercase tracking-[0.25em] text-cerberus-mute">Staff sign-in</p>
      </div>

      <form @submit.prevent="submit" class="mt-8 space-y-4">
        <div>
          <label class="label" for="email">Email</label>
          <input id="email" v-model="email" type="email" autocomplete="email" required class="input" />
        </div>
        <div>
          <label class="label" for="password">Password</label>
          <input id="password" v-model="password" type="password" autocomplete="current-password" required class="input" />
        </div>
        <p v-if="error" class="text-sm text-cerberus-ember">{{ error }}</p>
        <button type="submit" :disabled="pending" class="btn-ember w-full">
          {{ pending ? 'Verifying…' : 'Enter the gate' }}
        </button>
      </form>
    </div>
  </div>
</template>

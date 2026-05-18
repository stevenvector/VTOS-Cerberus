<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()

const current = ref('')
const next = ref('')
const confirmPw = ref('')
const error = ref<string | null>(null)
const success = ref(false)
const pending = ref(false)

async function submit() {
  error.value = null
  if (next.value !== confirmPw.value) {
    error.value = 'New passwords do not match.'
    return
  }
  pending.value = true
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword: current.value, newPassword: next.value },
    })
    success.value = true
    setTimeout(() => emit('close'), 1500)
  } catch (e: any) {
    error.value = e?.statusMessage || 'Failed to change password'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" @click.self="$emit('close')">
    <div class="panel p-6 w-full max-w-md">
      <div class="flex items-center justify-between">
        <h2 class="font-display text-xl">Change password</h2>
        <button @click="$emit('close')" class="text-cerberus-mute hover:text-cerberus-bone" aria-label="Close">✕</button>
      </div>

      <form v-if="!success" @submit.prevent="submit" class="mt-5 space-y-4">
        <div>
          <label class="label">Current password</label>
          <input v-model="current" type="password" autocomplete="current-password" required class="input" />
        </div>
        <div>
          <label class="label">New password</label>
          <input v-model="next" type="password" autocomplete="new-password" minlength="8" required class="input" />
        </div>
        <div>
          <label class="label">Confirm new password</label>
          <input v-model="confirmPw" type="password" autocomplete="new-password" minlength="8" required class="input" />
        </div>
        <p v-if="error" class="text-sm text-cerberus-ember">{{ error }}</p>
        <button :disabled="pending" class="btn-ember w-full">{{ pending ? 'Updating…' : 'Update password' }}</button>
      </form>

      <div v-else class="mt-5 text-emerald-400 text-sm">Password updated.</div>
    </div>
  </div>
</template>

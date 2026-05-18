<script setup lang="ts">
defineProps<{ size?: number; withWordmark?: boolean }>()
</script>

<template>
  <div class="inline-flex items-center gap-3">
    <svg
      :width="size ?? 40"
      :height="size ?? 40"
      viewBox="0 0 80 80"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="VTOS Cerberus mark"
    >
      <defs>
        <linearGradient id="cer-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde68a" />
          <stop offset="45%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#b91c1c" />
        </linearGradient>
        <radialGradient id="cer-eye" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fef3c7" />
          <stop offset="50%" stop-color="#fbbf24" />
          <stop offset="100%" stop-color="#7f1d1d" />
        </radialGradient>
        <radialGradient id="cer-aura" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stop-color="rgba(245,158,11,0.35)" />
          <stop offset="70%" stop-color="rgba(220,38,38,0.05)" />
          <stop offset="100%" stop-color="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      <!-- Atmospheric glow -->
      <circle cx="40" cy="44" r="38" fill="url(#cer-aura)" />

      <!-- Three silhouetted hound heads emerging from a torch base.
           Side heads are drawn first (behind), center head on top.
           All filled with the same gradient so the shape reads as one creature. -->

      <!-- LEFT HEAD profile -->
      <path
        d="M 22 36
           C 18 30, 14 30, 12 34
           C 10 38, 12 44, 16 47
           L 18 49
           C 16 52, 17 55, 20 56
           L 26 56
           C 28 53, 30 50, 30 46
           C 30 41, 26 38, 22 36 Z"
        fill="url(#cer-flame)"
        opacity="0.92"
      />
      <!-- left ear -->
      <path d="M 14 32 L 16 24 L 20 30 Z" fill="url(#cer-flame)" opacity="0.92" />
      <!-- left eye -->
      <ellipse cx="18.5" cy="42" rx="1.4" ry="1.8" fill="url(#cer-eye)" />

      <!-- RIGHT HEAD profile (mirror) -->
      <path
        d="M 58 36
           C 62 30, 66 30, 68 34
           C 70 38, 68 44, 64 47
           L 62 49
           C 64 52, 63 55, 60 56
           L 54 56
           C 52 53, 50 50, 50 46
           C 50 41, 54 38, 58 36 Z"
        fill="url(#cer-flame)"
        opacity="0.92"
      />
      <!-- right ear -->
      <path d="M 66 32 L 64 24 L 60 30 Z" fill="url(#cer-flame)" opacity="0.92" />
      <!-- right eye -->
      <ellipse cx="61.5" cy="42" rx="1.4" ry="1.8" fill="url(#cer-eye)" />

      <!-- CENTER HEAD — forward-facing, largest -->
      <path
        d="M 40 14
           C 32 14, 26 20, 26 30
           C 26 36, 28 42, 30 48
           C 32 56, 36 62, 40 64
           C 44 62, 48 56, 50 48
           C 52 42, 54 36, 54 30
           C 54 20, 48 14, 40 14 Z"
        fill="url(#cer-flame)"
      />
      <!-- center ears (pointed) -->
      <path d="M 30 22 L 32 12 L 36 20 Z" fill="url(#cer-flame)" />
      <path d="M 50 22 L 48 12 L 44 20 Z" fill="url(#cer-flame)" />

      <!-- Center eyes — glowing -->
      <ellipse cx="35" cy="30" rx="2.2" ry="2.6" fill="url(#cer-eye)" />
      <ellipse cx="45" cy="30" rx="2.2" ry="2.6" fill="url(#cer-eye)" />

      <!-- Center snout shadow -->
      <path d="M 36 40 Q 40 46 44 40 L 42 44 Q 40 46 38 44 Z" fill="#1a0606" opacity="0.7" />
      <!-- Nose -->
      <ellipse cx="40" cy="40" rx="2" ry="1.4" fill="#0a0a0b" />

      <!-- Fang hints -->
      <path d="M 37 45 L 36 49 L 38 47 Z" fill="#fef3c7" opacity="0.85" />
      <path d="M 43 45 L 44 49 L 42 47 Z" fill="#fef3c7" opacity="0.85" />
    </svg>

    <div v-if="withWordmark" class="leading-tight">
      <div class="font-display text-lg tracking-[0.18em] text-cerberus-bone">CERBERUS</div>
      <div class="text-[10px] uppercase tracking-[0.25em] text-cerberus-mute">VTOS Service Stack</div>
    </div>
  </div>
</template>

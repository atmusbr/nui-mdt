<script setup>
import { theme } from "@stores/theme";
import Spinner from "@icons/Spinner.vue";

defineProps({ label: {}, disabled: { type: Boolean } });
</script>

<template>
  <button
    :class="[
      'w-full rounded-md font-medium transition-colors p-2.5 flex items-center justify-center gap-2 not-disabled:cursor-pointer',
      theme.grayscale
        ? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/50 disabled:hover:bg-white/50'
        : 'bg-main hover:bg-mainHover text-mainText disabled:bg-main/50 disabled:hover:bg-main/50',
    ]"
    :disabled="disabled"
  >
    <p>{{ label }}</p>
    <Spinner v-if="disabled" class="size-4 min-w-4" />
  </button>
</template>

<script setup>
import { computed } from "vue";
import Container from "./Container.vue";

const props = defineProps({
  label: {},
  value: {},
  truncate: { type: Boolean },
});

const classes = computed(() => [
  "w-full pt-7 pb-3 px-5 bg-transparent placeholder:text-white/50",
  { truncate: props.truncate },
]);
</script>

<template>
  <Container class="relative">
    <label
      class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
      >{{ label }}</label
    >
    <p :class="classes" v-html="value"></p>
  </Container>
</template>

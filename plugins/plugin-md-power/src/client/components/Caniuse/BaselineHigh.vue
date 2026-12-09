<script setup lang="ts">
import { computed } from 'vue'

const { dark = false } = defineProps<{ dark?: boolean }>()

const fill1 = computed(() => dark ? '#24A446' : '#0B792B')
const fill2 = computed(() => dark ? '#2B4026' : '#BECDB2')
</script>

<template>
  <svg width="111" height="62" viewBox="0 0 111 62" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M86.3334 6.19922L80.1667 12.3992L98.6667 30.9992L80.1667 49.5992L67.8334 37.1992L61.6667 43.3992L80.1667 61.9992L111 30.9992L86.3334 6.19922Z" :fill="fill2" />
    <path d="M30.8334 0L6.16675 24.8L12.3334 31L30.8334 12.4L43.1667 24.8L49.3334 18.6L30.8334 0Z" :fill="fill2" />
    <path d="M80.1667 0L86.3333 6.2L30.8333 62L0 31L6.16667 24.8L30.8333 49.6L80.1667 0Z" :fill="fill1" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const { dark = false } = defineProps<{ dark?: boolean }>()

const fill1 = computed(() => dark ? '#F09418' : '#D78000')
const fill2 = computed(() => dark ? '#57452B' : '#E5D0AC')
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 111 62">
    <path :fill="fill1" d="m30.833 0 18.5 18.6-6.166 6.2-18.5-18.6z" />
    <path :fill="fill2" d="M86.333 6.2 111 31 86.333 55.8l-6.166-6.2 18.5-18.6-18.5-18.6z" />
    <path :fill="fill1" d="m67.833 37.2-6.166 6.2 18.5 18.6 6.166-6.2z" />
    <path :fill="fill2" d="m24.667 6.2 6.166 6.2-18.5 18.6 18.5 18.6-6.166 6.2L0 31z" />
    <path :fill="fill1" d="m80.167 0 6.166 6.2-55.5 55.8-6.166-6.2z" />
  </svg>
</template>

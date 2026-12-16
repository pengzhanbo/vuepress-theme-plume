<script setup lang="ts">
import { toRef } from 'vue'
import { useCaniuseData } from '../composables/caniuse.js'
import CaniuseBaseline from './Caniuse/Baseline.vue'
import CaniuseTable from './Caniuse/Table.vue'
import Loading from './icons/Loading.vue'

import '../styles/caniuse-icon.css'
import '../styles/caniuse.css'

const { feature, baseline = false, past, future } = defineProps<{
  feature: string
  baseline?: boolean
  past?: number
  future?: number
}>()

const { data, loaded } = useCaniuseData(toRef(() => feature))
</script>

<template>
  <ClientOnly>
    <div class="vp-caniuse" :data-caniuse="feature">
      <Loading v-if="!loaded" />
      <template v-else-if="data">
        <CaniuseBaseline v-if="baseline" :data />
        <CaniuseTable v-else :data :past :future />
      </template>
      <p v-else class="error-unknown">
        <strong>[Caniuse]</strong> Unknown Feature: <code>{{ feature }}</code>
      </p>
    </div>
  </ClientOnly>
</template>

<style>
.vp-caniuse {
  position: relative;
  margin: 16px 0;
}

.vp-caniuse .error-unknown {
  padding: 8px 12px;
  margin: 16px -24px;
  color: var(--vp-c-text-1);
  background-color: var(--vp-c-danger-soft);
  transition: background-color var(--vp-t-color), color var(--vp-t-color);
}

@media (min-width: 640px) {
  .vp-caniuse .error-unknown {
    margin: 16px 0;
    border-radius: 8px;
  }
}
</style>

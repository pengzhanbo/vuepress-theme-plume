<script setup lang="ts">
import type { CaniuseFeatureData } from '../../../shared/index.js'
import { useDarkMode } from '@vuepress/helper/client'
import { toRef } from 'vue'
import { useCaniuseBaseline } from '../../composables/caniuse.js'
import Deprecated from './BaselineDeprecated.vue'
import Discouraged from './BaselineDiscouraged.vue'
import Experimental from './BaselineExperimental.vue'
import High from './BaselineHigh.vue'
import Limit from './BaselineLimit.vue'
import Low from './BaselineLow.vue'

const { data } = defineProps<{
  data: CaniuseFeatureData
}>()

const icons = {
  deprecated: Deprecated,
  discouraged: Discouraged,
  experimental: Experimental,
  high: High,
  limit: Limit,
  low: Low,
}

const { baseline, supportList } = useCaniuseBaseline(toRef(() => data))
const isDark = useDarkMode()
</script>

<template>
  <section class="vp-caniuse-baseline" :class="[baseline.type]">
    <p class="title">
      <a v-if="data.url" :href="data.url" target="_blank" rel="noopener noreferrer" v-html="data.title" />
      <span v-else v-html="data.title" />
    </p>
    <div class="baseline-container">
      <component :is="icons[baseline.type]" :key="baseline.type" class="logo" :dark="isDark" />
      <div class="baseline-content">
        <p class="header">
          <span v-if="baseline.title">{{ baseline.title }}</span>
          <span v-if="baseline.label" class="label">{{ baseline.label }}</span>
        </p>
        <p class="supports">
          <span v-for="item in supportList" :key="item[0]" :class="item[1] ? 'y' : 'n'">
            <i class="bg" :class="`vpi-browser-${item[0]}`" />
            <i class="ver">{{ item[1] || '' }}</i>
          </span>
        </p>
      </div>
    </div>
    <p v-if="baseline.description" class="description" v-html="baseline.description" />
    <p v-if="baseline.reason" class="reason" v-html="baseline.reason" />
  </section>
</template>

<style>
.vp-caniuse-baseline {
  padding: 16px 20px;
  margin: 16px -24px;
  color: var(--vp-c-text-1);
  background-color: var(--vp-caniuse-baseline-bg);
  transition: background-color var(--vp-t-color), color var(--vp-t-color);
}

@media (min-width: 640px) {
  .vp-caniuse-baseline {
    margin: 16px 0;
    border-radius: 8px;
  }
}

.vp-caniuse-baseline {
  --vp-caniuse-baseline-unsupport: #ea8600;
}

.vp-caniuse-baseline:where(.high) {
  --vp-caniuse-baseline-bg: #e6f4ea;
  --vp-caniuse-baseline-engine-bg: #ceead6;
  --vp-caniuse-baseline-engine-text: #1e8e3e;
}

.vp-caniuse-baseline:where(.low) {
  --vp-caniuse-baseline-bg: #e8f0fe;
  --vp-caniuse-baseline-engine-bg: #d2e3fc;
  --vp-caniuse-baseline-engine-text: #1a73e8;
  --vp-caniuse-baseline-label-text: #f1f3f4;
  --vp-caniuse-baseline-label-bg: #3367d6;
}

.vp-caniuse-baseline:where(.limit, .deprecated, .discouraged, .experimental, .unknown) {
  --vp-caniuse-baseline-engine-bg: #e3e6e8;
  --vp-caniuse-baseline-engine-text: #1e8e3e;
}

.vp-caniuse-baseline:where(.limit, .experimental) {
  --vp-caniuse-baseline-bg: #f1f3f4;
}

.vp-caniuse-baseline:where(.deprecated, .discouraged, .unknown) {
  --vp-caniuse-baseline-bg: #ffe6ea;
}

[data-theme="dark"] .vp-caniuse-baseline:where(.high) {
  --vp-caniuse-baseline-bg: #0e2a10;
  --vp-caniuse-baseline-engine-bg: #031b05;
}

[data-theme="dark"] .vp-caniuse-baseline:where(.low) {
  --vp-caniuse-baseline-bg: #041e49;
  --vp-caniuse-baseline-engine-bg: #020d20;
}

[data-theme="dark"] .vp-caniuse-baseline:where(.limit, .deprecated, .discouraged, .experimental, .unknown) {
  --vp-caniuse-baseline-engine-bg: #1d1e1f;
}

[data-theme="dark"] .vp-caniuse-baseline:where(.limit, .experimental) {
  --vp-caniuse-baseline-bg: #282a2c;
}

[data-theme="dark"] .vp-caniuse-baseline:where(.deprecated, .discouraged, .unknown) {
  --vp-caniuse-baseline-bg: #4b0b16;
}

.vp-caniuse-baseline .title {
  margin: 0;
}

.vp-caniuse-baseline .title :where(a, span) {
  font-size: 18px;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.vp-caniuse-baseline .title a::after {
  display: none !important;
}

.vp-caniuse-baseline :where(.baseline-container, .baseline-content, .supports) {
  display: flex;
  gap: 4px 8px;
  align-items: center;
}

.vp-caniuse-baseline .baseline-container {
  margin: 8px 0;
}

.vp-caniuse-baseline .logo {
  display: inline-block;
  width: 36px;
  height: 30px;
}

.vp-caniuse-baseline:where(.deprecated, .experimental) .logo {
  height: 20px;
}

.vp-caniuse-baseline .baseline-content {
  flex: 1;
  flex-wrap: wrap;
  justify-content: space-between;
}

.vp-caniuse-baseline p {
  margin: 0 !important;
  line-height: 24px;
}

.vp-caniuse-baseline .header {
  font-weight: bold;
}

.vp-caniuse-baseline .header .label {
  padding: 2px 4px;
  margin-left: 4px;
  font-weight: normal;
  color: var(--vp-caniuse-baseline-label-text, inherit);
  background-color: var(--vp-caniuse-baseline-label-bg, transparent);
  border-radius: 4px;
  transition: background-color var(--vp-t-color), color var(--vp-t-color);
}

.vp-caniuse-baseline .supports {
  justify-content: flex-start;
}

.vp-caniuse-baseline .supports span {
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 6px;
  line-height: 1;
  background-color: var(--vp-caniuse-baseline-engine-bg);
  border-radius: 14px;
  transition: background-color var(--vp-t-color);
}

.vp-caniuse-baseline .supports [class*="vpi-browser-"] {
  width: 20px;
  height: 20px;
}

.vp-caniuse-baseline .supports .y .ver {
  margin-left: 4px;
  font-size: 14px;
  font-style: normal;
  color: var(--vp-caniuse-baseline-engine-text);
  transition: color var(--vp-t-color);
}

.vp-caniuse-baseline .supports .n .ver {
  --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='%23000' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m18 18l-6-6m0 0L6 6m6 6l6-6m-6 6l-6 6'/%3E%3C/svg%3E");

  display: inline-block;
  width: 1em;
  height: 1em;
  margin-left: 4px;
  color: var(--vp-caniuse-baseline-unsupport);
  vertical-align: middle;
  background-color: currentcolor;
  -webkit-mask: var(--icon) no-repeat;
  mask: var(--icon) no-repeat;
  -webkit-mask-size: 100% 100%;
  mask-size: 100% 100%;
}
</style>

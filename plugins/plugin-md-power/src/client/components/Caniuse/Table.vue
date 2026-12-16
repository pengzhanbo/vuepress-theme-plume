<script setup lang="ts">
import type { CaniuseFeatureData } from '../../../shared/index.js'
import { useDarkMode } from '@vuepress/helper/client'
import { toRef } from 'vue'
import { useCaniuse, useCaniuseBaseline } from '../../composables/caniuse.js'
import Deprecated from './BaselineDeprecated.vue'
import Discouraged from './BaselineDiscouraged.vue'
import Experimental from './BaselineExperimental.vue'
import High from './BaselineHigh.vue'
import Limit from './BaselineLimit.vue'
import Low from './BaselineLow.vue'

const { data, past = 2, future = 1 } = defineProps<{
  data: CaniuseFeatureData
  past?: number
  future?: number
}>()

const icons = {
  deprecated: Deprecated,
  discouraged: Discouraged,
  experimental: Experimental,
  high: High,
  limit: Limit,
  low: Low,
}

const { supportList, browsers, usage, updated } = useCaniuse(
  toRef(() => data),
  toRef(() => past),
  toRef(() => future),
)
const { baseline } = useCaniuseBaseline(toRef(() => data))
const isDark = useDarkMode()
</script>

<template>
  <div class="vp-caniuse-table">
    <p class="title">
      <a v-if="data.url" :href="data.url" target="_blank" rel="noopener noreferrer" v-html="data.title" />
      <span v-else v-html="data.title" />
    </p>
    <div class="vp-caniuse-baseline" :class="[baseline.type]">
      <component :is="icons[baseline.type]" :key="baseline.type" class="logo" :dark="isDark" />
      <p class="header">
        <span v-if="baseline.title">{{ baseline.title }}</span>
        <span v-if="baseline.label" class="label">{{ baseline.label }}</span>
      </p>
    </div>
    <div v-if="data.description" class="description" v-html="data.description" />

    <div class="supports-container">
      <div
        class="supports" role="table" aria-label="Browser support by version" :aria-colcount="browsers.length"
      >
        <div role="rowgroup">
          <div class="head" role="row">
            <div
              v-for="(browser, index) in browsers" :key="browser.value" role="columnheader" :aria-colindex="index + 1"
              :class="browser.value"
            >
              <span>{{ browser.label }}</span>
            </div>
          </div>
        </div>
        <div role="rowgroup">
          <div
            v-for="([periodName, periods], index) in supportList"
            :key="periodName + index" class="period" role="row" :class="periodName"
          >
            <div
              v-for="period in periods" :key="periodName + index + period.period"
              role="cell" :aria-colindex="period.colindex" :aria-label="period.label"
              :tabindex="period.tabindex" :class="period.stats"
            >
              <span v-if="period.hasVersion" class="ver" aria-hidden="true">{{ period.version }}</span>
              <span v-if="period.hasFlag" class="state" />
              <span v-if="period.hasVersion" class="usage" aria-hidden="true">{{ period.usage }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="usage" class="caniuse-usage">
      <span class="sr-only">{{ usage.label }}</span>
      <span aria-hidden="true">
        Globals: {{ ' ' }}
        <span v-if="usage.supported" class="y">{{ usage.supported }}</span>
        <span v-if="usage.supported && usage.partial">{{ ' + ' }}</span>
        <span v-if="usage.partial" class="p">{{ usage.partial }}</span>
        <span v-if="usage.total && usage.partial" class="t">{{ ' = ' }}{{ usage.total }}</span>
      </span>
    </div>

    <div class="caniuse-legend" role="group" aria-label="Legend">
      <div class="y" title="Support">
        &#x2713;<span class="sr-only">Supported</span>
      </div>
      <div class="n" title="Not Support">
        &#x2717;<span class="sr-only">Not supported</span>
      </div>
      <div v-if="data.unknown" class="u" title="Unknown Support">
        ?<span class="sr-only">Unknown support</span>
      </div>
      <div class="a">
        Partial support
      </div>
      <div v-if="data.prefixed" class="x">
        Prefixed
      </div>
      <div class="d">
        <span class="vpi-caniuse-flag bg" aria-hidden="true" />
        Behind a Flag
      </div>
    </div>

    <div class="caniuse-footer">
      <span>data: </span>
      <a :href="`https://caniuse.com/${data.id}`" target="_blank" rel="noopener noreferrer" aria-label="caniuse">{{ data.source === 'caniuse' ? 'caniuse' : 'MDN' }}</a>
      {{ ' | ' }}
      <span>embed: </span>
      <a href="https://caniuse.pengzhanbo.cn" target="_blank" rel="noopener noreferrer" aria-label="caniuse-embed">caniuse.pengzhanbo.cn</a>
      <time :datetime="updated.datetime"><span>updated: </span>{{ updated.label }}</time>
    </div>
  </div>
</template>

import type { Ref, ShallowRef } from 'vue'
import type { CaniuseFeatureData, CaniuseFeatureSupport, CaniuseFeatureSupportPeriod, CaniuseStats } from '../../shared/index.js'
import { computed, onMounted, ref, shallowRef, toValue, watch } from 'vue'
import { http } from '../utils/http.js'
import { stripHtmlTags } from '../utils/strip-html-tags.js'

const baselineInfo: Record<
  'low' | 'high' | 'limit' | 'discouraged' | 'deprecated' | 'experimental' | 'unknown',
  { title?: string, label?: string, description: string }
> = {
  low: {
    title: 'Baseline {date}',
    label: 'Newly available',
    description: 'Since <strong>{date}</strong>, this feature works across the latest devices and browser versions. This feature might not work in older devices or browsers.',
  },
  high: {
    title: 'Baseline',
    label: 'Widely available',
    description: 'This feature is well established and works across many devices and browser versions. It\'s been available across browsers since <strong>{date}</strong>.',
  },
  limit: {
    label: 'Limited availability',
    description: 'This feature is not Baseline because it does not work in some of the most widely-used browsers.',
  },
  discouraged: {
    title: 'Discouraged',
    description: 'This feature may be a candidate for removal from web standards or browsers.',
  },
  deprecated: {
    title: 'Deprecated',
    description: 'This feature is no longer recommended.',
  },
  experimental: {
    title: 'Experimental',
    description: 'This is an experimental technology.',
  },
  unknown: {
    label: 'Baseline status unknown',
    description: 'This feature is not covered by web-features yet, so its Baseline status is unknown.',
  },
}
const baselineBrowsers: string[] = ['chrome', 'edge', 'firefox', 'safari']

const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' })

export const BROWSERS = [
  'ie',
  'edge',
  'firefox',
  'chrome',
  'safari',
  'ios_saf',
  'op_mini',
  'and_chr',
  'android',
  'samsung',
] as const

export const BROWSERS_NAME = {
  ie: 'IE',
  edge: 'Edge',
  firefox: 'Firefox',
  chrome: 'Chrome',
  safari: 'Safari',
  ios_saf: 'Safari iOS',
  op_mini: 'Opera Mini',
  and_chr: 'Chrome Android',
  android: 'Android Browser',
  samsung: 'Samsung Internet',
}

export function useCaniuseData(feature: Ref<string>) {
  const data = shallowRef<CaniuseFeatureData | null>(null)
  const loaded = ref<boolean>(false)
  const isMounted = ref<boolean>(false)

  onMounted(() => isMounted.value = true)

  watch(
    [feature, isMounted],
    () => isMounted.value && getData(),
    { immediate: true, flush: 'post' },
  )

  async function getData() {
    const name = toValue(feature)
    if (!name)
      return

    try {
      loaded.value = false
      const res = await http.get<CaniuseFeatureData>(`https://caniuse.pengzhanbo.cn/${name}.json`)
      data.value = {
        ...res,
        title: res.title ? simpleMdRender(stripHtmlTags(res.title, ['code'])) : '',
        description: res.description ? simpleMdRender(stripHtmlTags(res.description, ['code', 'strong', 'em'])) : '',
      }
    }
    catch {
      data.value = null
    }
    loaded.value = true
  }

  return { data, loaded }
}

export function useCaniuseBaseline(data: ShallowRef<CaniuseFeatureData>) {
  const baseline = computed(() => {
    const status = data.value.status
    const type = status?.baseline === 'discouraged'
      ? 'discouraged'
      : data.value.experimental
        ? 'experimental'
        : data.value.deprecated
          ? 'deprecated'
          : status
            ? status.baseline === false ? 'limit' : status.baseline
            : 'unknown'
    const { title, label, description } = baselineInfo[type]
    const date = status?.date ? dateFormat.format(new Date(status.date)) : ''
    const [year] = status?.date?.split('-') || []
    const finalTitle = title?.replace('{date}', year || '')
    let finalDesc = description.replace('{date}', date)
    if (type === 'discouraged' && date)
      finalDesc = `${finalDesc} Removal is expected as early as ${date}.`

    return {
      type,
      title: finalTitle,
      description: simpleMdRender(stripHtmlTags(finalDesc, ['code', 'strong', 'em'])),
      label,
      reason: status?.reason ? simpleMdRender(stripHtmlTags(status?.reason || '', ['code', 'strong', 'em'])) : '',
    }
  })

  const supportList = computed<[string, string | false][]>(() => {
    const support = data.value.status?.support
    return baselineBrowsers.map(browser => [browser, support?.[browser] || false])
  })

  return { baseline, supportList }
}

export function useCaniuse(
  data: ShallowRef<CaniuseFeatureData>,
  past: Ref<number>,
  future: Ref<number>,
) {
  const supportList = computed(() => zipFeatureSupports(data.value?.supports || [], past.value, future.value))
  const usage = computed(() => {
    const usage = data.value?.usage
    if (!usage)
      return null
    const supported = usage.supported > 0 ? formatUsage(usage.supported) : ''
    const partial = usage.partial > 0 ? formatUsage(usage.partial) : ''
    const total = formatUsage(usage.total)
    let label = `Globals: ${total} of all users can use this feature`
    if (supported)
      label += `, ${supported} fully supported`
    if (partial)
      label += `, ${partial} partially supported`
    label += '.'

    return { supported, partial, total, label }
  })

  const updated = computed(() => {
    const [label, datetime] = formatDate(data.value.updated)
    return { label, datetime }
  })

  return {
    supportList,
    usage,
    updated,
    browsers: BROWSERS.map(browser => ({ label: BROWSERS_NAME[browser], value: browser })),
  }
}

function zipFeatureSupports(
  supports: CaniuseFeatureSupport[],
  past?: number,
  future?: number,
) {
  const map: Record<string, Map<string, CaniuseFeatureSupportPeriod>> = {}
  for (const { periods, browser } of supports) {
    for (const period of periods) {
      const item = (map[period.period] ??= new Map())
      item.set(browser, period)
    }
  }

  const periodList: string[] = ['current']
  if (past)
    periodList.unshift(...Array.from({ length: past }, (_, i) => `past_${past - i}`))
  if (future)
    periodList.push(...Array.from({ length: future }, (_, i) => `future_${i + 1}`))

  return periodList.map((period) => {
    const byBrowser = map[period]
    return [period, BROWSERS.map((browser) => {
      const item = byBrowser?.get(browser)
      const result: CaniuseFeatureSupportPeriod & { browser: string } = item
        ? { browser, ...item }
        : { browser, period: period as any, version: [''], usage: 0 }
      const hasVersion = !!result.version[0]
      const hasFlag = hasState(result.stats)
      return {
        ...result,
        hasVersion,
        hasFlag,
        version: hasVersion ? formatVersion(result.version) : '',
        usage: hasVersion ? formatUsage(result.usage) : '',
        tabindex: hasVersion && result.usage > 0 ? 0 : undefined,
        colindex: BROWSERS.indexOf(browser) + 1,
        label: cellLabel(browser, result),
      }
    })] as const
  })
    // 过滤掉没有任何浏览器存在该周期的行（全部为空占位）
    .filter(([, periods]) => periods.some(period => period.hasVersion))
}

function simpleMdRender(text: string): string {
  // 将已渲染的内容替换为占位符，避免后续规则再次解析其内部语法
  const tokens: string[] = []
  const tokenize = (html: string) => `\uE000${tokens.push(html) - 1}\uE001`

  let html = text.trim()
    // 内联代码 `code`
    .replaceAll(/`([^`\n]+)`/g, (_, code: string) => tokenize(`<code>${code}</code>`))
    // 链接 [text](url)
    .replaceAll(/\[([^\]]+)\]\(([^)\n]+)\)/g, (_, label: string, url: string) =>
      tokenize(`<a href="${url.replaceAll('"', '&quot;')}" target="_blank" rel="noopener noreferrer">${renderEmphasis(label)}</a>`))

  html = renderEmphasis(html)
    // 换行
    .replaceAll(/\n+/g, '<br>')

  // 从后往前还原占位符，保证链接文本中的内联代码等也能正确还原
  for (let i = tokens.length - 1; i >= 0; i--)
    html = html.replaceAll(`\uE000${i}\uE001`, tokens[i])

  return html
}

function renderEmphasis(text: string): string {
  return text
    // 加粗 + 斜体 ***text*** / ___text___
    .replaceAll(/(\*\*\*)(?=\S)([\s\S]*?\S)\1/g, '<strong><em>$2</em></strong>')
    // 加粗 **text** / __text__
    .replaceAll(/(\*\*)(?=\S)([\s\S]*?\S)\1/g, '<strong>$2</strong>')
    .replaceAll(/\b__(?=\S)([\s\S]*?\S)__\b/g, '<strong>$1</strong>')
    // 斜体 *text* / _text_（下划线要求单词边界，避免误伤 snake_case）
    .replaceAll(/(\*)(?=\S)([\s\S]*?\S)\1/g, '<em>$2</em>')
    .replaceAll(/\b_(?=\S)([\s\S]*?\S)_\b/g, '<em>$1</em>')
}

function formatVersion(version: [string] | [string, string]): string {
  if (version.length === 1)
    return version[0]
  return `${sortVersion(version[0])}-${sortVersion(version[1], 1)}`
}

function sortVersion(version: string, index = 0): string {
  if (version.includes('-'))
    return version.split('-')[index]!
  return version
}

function toFixed(n: number) {
  n = n * 100
  return Math.round(n) / 100
}

function formatUsage(usage: number): string {
  if (usage === 0)
    return '0%'
  return `${toFixed(usage)}%`
}

/** 只有 flag / 前缀标记才需要空的状态占位 span */
function hasState(stats: CaniuseStats[] | undefined): boolean {
  return Boolean(stats?.includes('d') || stats?.includes('x'))
}

function describeStats(stats: CaniuseStats[] | undefined): string {
  if (!stats?.length)
    return 'no data'

  const parts: string[] = []
  if (stats.includes('n'))
    parts.push('not supported')
  if (stats.includes('a'))
    parts.push('partial support')
  if (stats.includes('x'))
    parts.push('requires a vendor prefix')
  if (stats.includes('d'))
    parts.push('behind a flag')
  if (stats.includes('u'))
    parts.push('unknown support')
  if (stats.includes('y'))
    parts.push('supported')

  return parts.join(', ') || 'not supported'
}

function cellLabel(browser: string, period: { version: [string] | [string, string], stats?: CaniuseStats[], usage: number }): string {
  const name = BROWSERS_NAME[browser as keyof typeof BROWSERS_NAME] || browser
  const version = formatVersion(period.version) || 'unknown version'
  const usage = period.version[0] ? `, ${formatUsage(period.usage)} usage` : ''
  return `${name} ${version}: ${describeStats(period.stats)}${usage}`
}

function formatDate(date: number | string | Date) {
  const d = new Date(date)
  if (Number.isNaN(d.getTime()))
    return ['', ''] as const
  const iso = d.toISOString()
  return [iso.slice(0, 10), iso] as readonly [string, string]
}

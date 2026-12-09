/**
 * @[caniuse embed{-2,4}](feature_name)
 * @[caniuse baseline](feature_name)
 * @[caniuse image](feature_name)  // 弃用
 */

import type { Markdown } from 'vuepress/markdown'
import type { CanIUseMode, CanIUseOptions, CanIUseTokenMeta } from '../../shared/index.js'
import { createContainerPlugin } from '../container/createContainer.js'
import { stringifyAttrs } from '../utils/stringifyAttrs.js'
import { createEmbedRuleBlock } from './createEmbedRuleBlock.js'

const UNDERLINE_RE = /_+/g
/**
 * @example
 * ```md
 * @[caniuse](feature_name)
 * ```
 */
export function caniusePlugin(md: Markdown, { mode: defaultMode = 'table' }: CanIUseOptions = {}): void {
  createEmbedRuleBlock<CanIUseTokenMeta>(md, {
    type: 'caniuse',
    meta: (info, source) => {
      const [mode, versions = ''] = info.split('{')
      return {
        feature: source,
        mode: (mode.trim() as CanIUseMode) || defaultMode,
        versions: versions.replace(/\}/g, ''),
      }
    },
    content: meta => resolveCanIUse(meta),
  })
}

/**
 * @deprecated use caniuse plugin
 *
 * 兼容旧语法
 * @example
 * ```md
 * :::caniuse <feature_name>
 * :::
 * ```
 */
export function legacyCaniuse(
  md: Markdown,
  { mode = 'table' }: CanIUseOptions = {},
): void {
  const modeMap: CanIUseMode[] = ['table', 'baseline']
  const isMode = (mode: CanIUseMode): boolean => modeMap.includes(mode)

  mode = isMode(mode) ? mode : modeMap[0]
  createContainerPlugin(md, 'caniuse', {
    before: (info, _t, _i, _o) => {
      const feature = info.split(/\s+/)[0]
      const versions = info.match(/\{(.*)\}/)?.[1] || ''
      return feature ? resolveCanIUse({ feature, mode, versions }) : ''
    },
    after: () => '',
  })
}

function resolveCanIUse({ feature, mode, versions }: CanIUseTokenMeta): string {
  if (!feature)
    return ''

  feature = feature.replace(UNDERLINE_RE, '_')
  const { past, future } = resolveVersions(versions)

  return `<VPCaniuse${stringifyAttrs({ feature, past, future, baseline: mode === 'baseline' })} />`
}

function resolveVersions(versions: string): { past: number, future: number } {
  if (!versions)
    return { past: 2, future: 1 }

  const list = versions
    .split(',')
    .map(v => Number(v.trim()))
    .filter(v => !Number.isNaN(v) && v >= -5 && v <= 3)

  list.push(0)

  const uniq = [...new Set(list)].sort((a, b) => b - a)
  return {
    future: uniq[0],
    past: Math.abs(uniq[uniq.length - 1]),
  }
}

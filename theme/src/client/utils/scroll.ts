// 滚动到锚点时预留的固定导航栏高度（px）
export const ANCHOR_SCROLL_OFFSET = 64

// 检测激活锚点时预留的固定导航栏高度（px）。
export const ACTIVE_ANCHOR_OFFSET = 80

// 窗口滚动位置
export interface ScrollPosition {
  left: number
  top: number
}

// 需要跳过滚动恢复的导航
interface SkippedRestoration {
  fullPath: string
  at: number
}

/**
 * 待处理跳过标记的有效期（毫秒）。
 *
 * 匹配的导航会消费该标记，超时仅用于避免残留标记影响之后导航到同一位置时的滚动。
 */
const SKIP_TTL = 2000

// 待处理的跳过标记
let skippedRestoration: SkippedRestoration | null = null

/**
 * 解码 hash，它可能来自 `location.hash`，此时是百分号编码的。
 *
 * @param hash - Hash to decode / 需要解码的 hash
 * @returns Decoded hash / 解码后的 hash
 */
export function decodeHash(hash: string): string {
  if (!hash)
    return ''

  let decoded!: string
  let count = 0
  try {
    while (decoded !== hash && count < 5) {
      decoded = decodeURIComponent(hash)
      count++
    }

    return decoded
  }
  catch {
    return hash
  }
}

/**
 * 标记一次需要跳过滚动恢复的导航。
 *
 * 供滚动监听同步 URL hash 时使用：该导航只更新地址栏，不能移动页面。
 * 这里记录的是「跳过恢复」而不是导航前的位置，因为在平滑滚动过程中记录的位置
 * 只是动画的中间态，按它恢复会中断正在前往锚点的滚动。
 *
 * @param fullPath - Full path of the navigation / 导航的完整路径
 */
export function skipScrollRestoration(fullPath: string): void {
  skippedRestoration = { fullPath, at: Date.now() }
}

/**
 * 当匹配的导航没有发生时，清除待处理的跳过标记。
 *
 * @param fullPath - Full path of the navigation / 导航的完整路径
 */
export function clearSkippedScrollRestoration(fullPath: string): void {
  if (skippedRestoration?.fullPath === fullPath)
    skippedRestoration = null
}

/**
 * 获取并消费指定导航的跳过标记。
 *
 * @param fullPath - Full path of the navigation / 导航的完整路径
 * @returns Whether the scroll restoration should be skipped / 是否跳过滚动恢复
 */
export function consumeSkippedScrollRestoration(fullPath: string): boolean {
  if (!skippedRestoration || skippedRestoration.fullPath !== fullPath)
    return false

  const { at } = skippedRestoration
  skippedRestoration = null

  return Date.now() - at < SKIP_TTL
}

/**
 * 解析锚点的滚动位置，并补偿导航栏高度。
 *
 * @param hash - Hash of the anchor / 锚点的 hash
 * @param offset - Offset reserved for the navbar / 为导航栏预留的偏移量
 * @returns Position to scroll to, or `null` when the anchor does not exist / 需要滚动到的位置，锚点不存在时为 `null`
 */
export function resolveAnchorScrollPosition(
  hash: string,
  offset = ANCHOR_SCROLL_OFFSET,
): ScrollPosition | null {
  const id = hash.startsWith('#') ? hash.slice(1) : hash

  if (!id)
    return null

  // 标题 id 是原始文本，但 hash 也可能来自 `location.hash`（已编码）。
  const element = document.getElementById(id) ?? document.getElementById(decodeHash(id))

  if (!element)
    return null

  const { top } = element.getBoundingClientRect()

  return { left: 0, top: Math.max(top + window.scrollY - offset, 0) }
}

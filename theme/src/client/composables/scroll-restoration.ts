import type { RouteLocationNormalized } from 'vue-router'
import type { ScrollRestorationSessionEntry } from 'vue-router/experimental'
import { nextTick, onMounted, onScopeDispose, watch } from 'vue'
import { useScrollRestoration } from 'vue-router/experimental'
import { useRoute, useRouter } from 'vuepress/client'
import { consumeSkippedScrollRestoration, inBrowser, resolveAnchorScrollPosition } from '../utils/index.js'

// 已触发但尚未进入路由守卫的浏览器前进/后退标记
let pendingHistoryNavigation = false

// 已绑定到具体导航（以目标 fullPath 标识）的浏览器前进/后退标记
let historyNavigationTarget: string | null = null

// 是否刚发生了页内锚点点击
let pendingFragmentClick = false

/**
 * 记录一次页内锚点点击。
 *
 * 页内锚点点击在部分浏览器中同样以 `pop` 形式触发导航，需要与浏览器前进/后退区分：
 * 前者应滚动到标题，后者才还原已保存的阅读位置。
 */
function markFragmentClick(): void {
  pendingFragmentClick = true
}

/**
 * 获取并消费页内锚点点击的标记。
 *
 * @returns Whether the pending navigation is a fragment click / 待处理的导航是否由页内锚点点击触发
 */
function consumeFragmentClick(): boolean {
  const isFragmentClick = pendingFragmentClick

  pendingFragmentClick = false

  return isFragmentClick
}

/**
 * 标记一次浏览器前进/后退导航。
 *
 * 标记会在紧随其后的路由守卫中绑定到那一次导航，因此不依赖超时，
 * 导航或渲染较慢时依然能还原已保存的阅读位置。
 */
function markHistoryNavigation(): void {
  pendingHistoryNavigation = true
}

/**
 * 清除尚未绑定到导航的标记。
 *
 * 主动导航会替代尚未完成的历史导航时调用，避免标记残留到之后的导航。
 */
function clearPendingMarks(): void {
  pendingHistoryNavigation = false
  pendingFragmentClick = false
}

/**
 * 将待处理的前进/后退标记绑定到紧随其后的导航。
 *
 * @param fullPath - Full path of the navigation / 导航的完整路径
 */
function bindHistoryNavigation(fullPath: string): void {
  historyNavigationTarget = pendingHistoryNavigation ? fullPath : null
  pendingHistoryNavigation = false
}

/**
 * 清除指定导航自己的前进/后退标记。
 *
 * 只清除匹配的导航，较早导航的回调不会清除之后导航的标记。
 *
 * @param fullPath - Full path of the navigation / 导航的完整路径
 */
function clearHistoryNavigation(fullPath: string): void {
  if (historyNavigationTarget === fullPath)
    historyNavigationTarget = null
}

/**
 * 获取并消费指定导航的前进/后退标记。
 *
 * @param fullPath - Full path of the navigation / 导航的完整路径
 * @returns Whether the navigation is a history traversal / 该导航是否来自浏览器前进/后退
 */
function consumeHistoryNavigation(fullPath: string): boolean {
  if (historyNavigationTarget !== fullPath)
    return false

  historyNavigationTarget = null

  return true
}

/**
 * 还原一次导航的滚动位置
 *
 * @param entry - Saved positions of the target route, already restored by VuePress / VuePress 已恢复的目标路由存档位置
 * @param to - Target route / 目标路由
 */
function restoreScroll(
  entry: ScrollRestorationSessionEntry | null | undefined,
  to: RouteLocationNormalized,
): void {
  // 仅同步 hash 的导航：页面保持当前位置，正在进行的锚点平滑滚动不会被中断。
  if (consumeSkippedScrollRestoration(to.fullPath))
    return

  // 浏览器前进/后退：保留存档的阅读位置，命中了存档就不再滚动到标题。
  if (consumeHistoryNavigation(to.fullPath) && entry?.default)
    return

  // 没有锚点：保持内置恢复的结果（存档位置或页面顶部）。
  if (!to.hash)
    return

  const position = resolveAnchorScrollPosition(to.hash)

  if (position)
    window.scrollTo(position)
}

/**
 * Setup the scroll restoration of the theme.
 *
 * Must be called in a `setup()` of the root component.
 *
 * 初始化主题的滚动恢复。
 *
 * 必须在根组件的 `setup()` 中调用。
 */
export function setupScrollRestoration(): void {
  if (!inBrowser)
    return

  const router = useRouter()
  const route = useRoute()
  const { scroll } = useScrollRestoration({
    key: to => `plume:${to.path}${to.hash}`,
    manual: true,
    restore: restoreScroll,
  })

  // VuePress 自带的恢复会先执行，主题的恢复需要在其之后，才能覆盖锚点的滚动目标。
  const restoreLater = (): void => {
    void nextTick(scroll)
  }

  onMounted(restoreLater)

  watch(() => route.fullPath, restoreLater, { flush: 'post' })

  // 记录浏览器前进/后退导航：后退时需还原存档的阅读位置，而不是滚动到标题。
  const stopHistoryListen = router.options.history.listen((_to, _from, { type }) => {
    if (String(type) !== 'pop') {
      // 主动导航会替代尚未完成的历史导航，标记不能留给这次导航
      clearPendingMarks()
      return
    }

    // 页内锚点点击在部分浏览器中也会以 `pop` 触发导航，它仍需滚动到标题
    if (consumeFragmentClick())
      return

    markHistoryNavigation()
  })

  onScopeDispose(stopHistoryListen)

  // 记录页内锚点点击：它和浏览器前进/后退都会以 `pop` 触发导航，需在点击阶段区分。
  // 使用冒泡阶段以便其它链接组件已决定是否阻止默认行为。
  const onDocumentClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return

    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')

    if (!anchor || anchor.target || anchor.hasAttribute('download'))
      return

    const url = new URL(anchor.href, location.href)

    // 仅关注跳转到当前页面其它标题的锚点
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash)
      return

    // 与当前地址相同的锚点不产生新的历史记录，也不会触发导航
    if (url.hash === location.hash)
      return

    // 锚点不存在时浏览器不会滚动，保持原样
    if (!resolveAnchorScrollPosition(url.hash))
      return

    markFragmentClick()
  }

  document.addEventListener('click', onDocumentClick)
  onScopeDispose(() => document.removeEventListener('click', onDocumentClick))

  // 页面切换时先关闭平滑滚动，避免新旧页面之间出现滚动动画，导航结束后再恢复。
  router.beforeEach((to, from) => {
    // 前进/后退标记只属于紧随其后的这次导航，导航开始时即完成绑定
    bindHistoryNavigation(to.fullPath)

    if (from.path !== to.path)
      document.documentElement.classList.remove('smooth')
  })

  let smoothTimer: ReturnType<typeof setTimeout> | undefined

  router.afterEach((to, _from, failure) => {
    // 该导航被取消或被替代：只让它自己的标记失效，
    // 避免较早导航的回调清除之后导航的标记
    if (failure)
      clearHistoryNavigation(to.fullPath)

    void nextTick(() => {
      clearTimeout(smoothTimer)
      smoothTimer = setTimeout(() => {
        document.documentElement.classList.add('smooth')
      }, 1000)
    })
  })
}

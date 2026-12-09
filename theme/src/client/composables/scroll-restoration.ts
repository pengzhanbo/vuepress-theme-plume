import type { RouteLocationNormalized } from 'vue-router'
import type { ScrollRestorationSessionEntry } from 'vue-router/experimental'
import { nextTick, onMounted, watch } from 'vue'
import { useScrollRestoration } from 'vue-router/experimental'
import { useRoute, useRouter } from 'vuepress/client'
import { consumeSkippedScrollRestoration, inBrowser, resolveAnchorScrollPosition } from '../utils/index.js'

/**
 * 还原一次导航的滚动位置
 *
 * @param _entry - Saved positions of the target route, already restored by VuePress / VuePress 已恢复的目标路由存档位置
 * @param to - Target route / 目标路由
 */
function restoreScroll(
  _entry: ScrollRestorationSessionEntry | null | undefined,
  to: RouteLocationNormalized,
): void {
  // 仅同步 hash 的导航：页面保持当前位置，正在进行的锚点平滑滚动不会被中断。
  if (consumeSkippedScrollRestoration(to.fullPath))
    return

  // 没有锚点：保持内置恢复的结果（存档位置或页面顶部）。
  if (!to.hash)
    return

  // 锚点导航：滚动到锚点位置，并补偿导航栏高度。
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

  // 页面切换时先关闭平滑滚动，避免新旧页面之间出现滚动动画，导航结束后再恢复。
  router.beforeEach((to, from) => {
    if (from.path !== to.path)
      document.documentElement.classList.remove('smooth')
  })

  let smoothTimer: ReturnType<typeof setTimeout> | undefined

  router.afterEach(() => nextTick(() => {
    clearTimeout(smoothTimer)
    smoothTimer = setTimeout(() => {
      document.documentElement.classList.add('smooth')
    }, 1000)
  }))
}

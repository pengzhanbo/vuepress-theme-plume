import type { FunctionalComponent } from 'vue'

/**
 * `<Layout />` exposes a large, evolving set of slots (see the layout slots
 * guide). Any slot name is accepted so custom slots never break type checking.
 *
 * `<Layout />` 提供了大量且会持续演进的插槽（见布局插槽文档）。
 * 这里接受任意插槽名，避免自定义插槽导致类型检查失败。
 */
declare const Layout: FunctionalComponent<Record<string, any>, Record<string, any>, Record<string, any>>

export default Layout

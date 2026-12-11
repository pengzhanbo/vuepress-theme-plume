import type { DefineComponent } from 'vue'

/**
 * Permissive declaration shared by published components without a dedicated stub.
 *
 * Any prop name is accepted, so consumers can import any theme component
 * without the type checker walking into its raw `.vue` source.
 *
 * 未提供专属类型声明的组件的通用声明。
 *
 * 接受任意 prop，使使用者导入主题组件时，类型检查不会进入其 `.vue` 源码。
 */
declare const component: DefineComponent<Record<string, any>, Record<string, any>, any>

export default component

import type { ResolvedConfig } from 'tsdown'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Matches relative `.vue` module specifiers inside generated declarations,
 * e.g. `import VPButton from './components/VPButton.vue'`
 *
 * 匹配生成的声明文件中的相对 `.vue` 模块说明符，
 * 例如 `import VPButton from './components/VPButton.vue'`
 */
const VUE_MODULE_RE = /(from\s+)(['"])(\.\.?\/[^'"]+\.vue)\2/g

/**
 * Point the emitted client type entry (`dist/client/index.d.ts`) at declaration
 * stubs instead of the published SFC sources.
 *
 * Theme components are shipped as raw `.vue` so that users can override them
 * through the `@theme/*` path alias. Those sources are only compilable inside
 * the theme's own VuePress context (aliases, virtual modules, globals), so a
 * consumer's type checker must never follow them. Every `.vue` import is
 * rewritten to a stub under `dist/client/types/`, falling back to
 * `component.js` (a permissive component declaration) when no stub exists.
 *
 * 将产出的客户端类型入口指向声明桩，而不是已发布的 SFC 源码。
 *
 * 主题组件以 `.vue` 源码形式发布，以便使用者通过 `@theme/*` 路径别名覆盖。
 * 这些源码只在主题自身的 VuePress 上下文中可编译（别名、虚拟模块、全局常量），
 * 因此使用者的类型检查不能顺着它们走。这里把所有 `.vue` 导入改写为
 * `dist/client/types/` 下的声明桩，缺少桩时回退到 `component.js`。
 */
export async function rewriteClientTypeImports(
  { outDir, watch }: ResolvedConfig,
  /**
   * Source directory holding the hand written stubs. Defaults to the stubs
   * emitted next to the declarations.
   *
   * 手写声明桩的源目录。默认为与声明文件同级产出的桩目录。
   */
  stubDir = path.resolve(outDir, 'types'),
): Promise<void> {
  // watch 模式下产物不可靠，类型入口保持原样即可
  // In watch mode the output is not final, keep the type entry as is
  if (watch)
    return

  const entry = path.resolve(outDir, 'index.d.ts')
  if (!fs.existsSync(entry))
    return

  const stubs = path.resolve(stubDir)
  const source = await fs.promises.readFile(entry, 'utf-8')
  const result = source.replace(VUE_MODULE_RE, (_, from: string, quote: string, specifier: string) => {
    const name = path.basename(specifier, '.vue')
    const stub = fs.existsSync(path.join(stubs, `${name}.d.ts`))
      ? `./types/${name}.js`
      : './types/component.js'
    return `${from}${quote}${stub}${quote}`
  })

  if (result !== source)
    await fs.promises.writeFile(entry, result)
}

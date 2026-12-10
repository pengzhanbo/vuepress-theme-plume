declare module '*.vue' {
  import type { ComponentOptions } from 'vue'

  const comp: ComponentOptions
  export default comp
}

/**
 * `@theme/*` is a bundler-only alias registered by the theme itself
 * (see `node/config/setupAlias.ts`), used to publish overridable SFC sources.
 *
 * It has no TypeScript counterpart, so type checkers fall back to this
 * declaration when the alias cannot be resolved. Consumers who map the alias
 * in `tsconfig.json#paths` keep precise types, because a successful module
 * resolution takes precedence over ambient declarations.
 *
 * `@theme/*` 是主题自身注册的、仅存在于打包器的别名
 * （见 `node/config/setupAlias.ts`），用于发布可被覆盖的 SFC 源码。
 *
 * 它没有对应的 TypeScript 解析规则，因此在无法解析时由本声明兜底。
 * 使用者在 `tsconfig.json#paths` 中映射该别名时仍会得到精确类型，
 * 因为成功的模块解析优先于环境声明。
 */
declare module '@theme/*' {
  import type { DefineComponent } from 'vue'

  const comp: DefineComponent<Record<string, any>, Record<string, any>, any>
  export default comp
}

/**
 * Fallback for `@internal/*` virtual modules generated at build time by
 * VuePress/theme that have no dedicated declaration below.
 *
 * Only a default export is declared so the shim stays valid under ESM
 * (`module: ESNext` + `verbatimModuleSyntax`); every module that is imported
 * with named bindings must declare them explicitly.
 *
 * `@internal/*` 是 VuePress 与主题在构建期生成的虚拟模块，这里是通用兜底声明。
 *
 * 仅声明默认导出，以保证本声明在 ESM（`module: ESNext` + `verbatimModuleSyntax`）
 * 下合法；任何以具名导入方式使用的模块，都必须在下文显式声明。
 */
declare module '@internal/*' {
  const mod: any
  export default mod
}

declare module '@internal/encrypt-snippets' {
  const snippets: Record<string, () => Promise<{ default: string }>>
  export default snippets
}

declare module '@internal/md-power/replEditorData' {
  const editorData: any
  export default editorData
}

declare module '@internal/articleTagColors' {
  const articleTagColors: Record<string, string>
  export {
    articleTagColors,
  }
}

declare module '@internal/themePlumeData' {
  const themeData: import('../shared/index.js').ThemeData
  export {
    themeData,
  }
}

declare module '@internal/postsData' {
  const postsData: Record<string, import('../shared/index.js').ThemePosts>
  export {
    postsData,
  }
}

declare module '@internal/seriesData' {
  const seriesData: import('../shared/index.js').ThemeSeriesData
  export {
    seriesData,
  }
}

declare module '@internal/collectionsData' {
  const collections: Record<string, import('../shared/index.js').ThemeCollectionItem[]>
  export {
    collections,
  }
}

declare module '@internal/sidebar' {
  const sidebar: import('../shared/index.js').ThemeSidebarData
  export {
    sidebar,
  }
}

declare module '@internal/encrypt' {

  const encrypt: readonly [
    keys: string,
    rules: string,
    global: number,
    admin: string,
  ]

  export {
    encrypt,
  }
}

declare module '@internal/iconify' {
  const icons: {
    co: string[]
    bg: Record<number, string[]>
    mask: Record<number, string[]>
  }
  export {
    icons,
  }
}

declare module '@internal/home-hero-effects' {
  import type { Component } from 'vue'

  const effectComponents: Record<string, () => Promise<{ default: Component }>>
  const effects: string[]

  export {
    effectComponents,
    effects,
  }
}

declare module '@internal/bulletin-data' {
  const bulletinData: Record<string, import('../shared/index.js').BulletinOptions>
  export {
    bulletinData,
  }
}

declare module '@internal/reader.css' {
  const res: string
  export default res
}

declare module 'swiper/css' {
  const res: string
  export default res
}

declare module 'swiper/css/*' {
  const res: string
  export default res
}

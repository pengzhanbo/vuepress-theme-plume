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
 * `@internal/*` are virtual modules generated at build time by VuePress/theme.
 *
 * `@internal/*` 是 VuePress 与主题在构建期生成的虚拟模块。
 */
declare module '@internal/*' {
  const mod: any
  export = mod
}

declare module '*.module.css' {
  const classes: { [key: string]: string }
  export default classes
}

declare module '*.css' {
  const styles: string
  export default styles
}

declare module '@internal/articleTagColors' {
  const articleTagColors: Record<string, string>
  export {
    articleTagColors,
  }
}

declare module '@internal/themePlumeData' {
  import type { PlumeThemeData } from '../shared/index.js'

  const themeData: PlumeThemeData
  export {
    themeData,
  }
}

declare module '@internal/postsData' {
  import type { ThemePosts } from '../shared/index.js'

  const postsData: Record<string, ThemePosts>
  export {
    postsData,
  }
}

declare module '@internal/seriesData' {
  import type { ThemeSeriesData } from '../shared/index.js'

  const seriesData: ThemeSeriesData
  export {
    seriesData,
  }
}

declare module '@internal/collectionsData' {
  import type { ThemeCollectionItem } from '../shared/index.js'
  const collections: Record<string, ThemeCollectionItem[]>
  export {
    collections,
  }
}

declare module '@internal/sidebar' {
  import type { ThemeSidebarData } from '../shared/index.js'

  const sidebar: ThemeSidebarData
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
  import type { BulletinOptions } from '../shared/index.js'

  const bulletinData: Record<string, BulletinOptions>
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

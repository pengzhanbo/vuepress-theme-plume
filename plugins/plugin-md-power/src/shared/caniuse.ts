/**
 * CanIUse Display Mode
 *
 * CanIUse 显示模式
 */
export type CanIUseMode = 'table' | 'baseline'

/**
 * CanIUse Token Metadata
 *
 * CanIUse 令牌元数据
 */
export interface CanIUseTokenMeta {
  /**
   * Feature name
   *
   * 特性名称
   */
  feature: string
  /**
   * Display mode
   *
   * 显示模式
   */
  mode: CanIUseMode
  /**
   * Browser versions to display
   *
   * 要显示的浏览器版本
   */
  versions: string
}

/**
 * CanIUse Options
 *
 * CanIUse 配置选项
 */
export interface CanIUseOptions {
  /**
   * Display mode
   *
   * - `table`: Table of support status for different versions of various browsers
   * - `baseline`: Display baseline status for the feature
   *
   * 显示模式
   *
   * - `table`: 各个浏览器不同版本支持情况表格
   * - `baseline`: 基线显示，包括基线广泛可用、基线新近可用、阻塞使用此功能、非基线
   *
   * @default 'table'
   */
  mode?: CanIUseMode
}

export interface CaniuseBaselineSupport {
  chrome?: string
  chrome_android?: string
  edge?: string
  firefox?: string
  firefox_android?: string
  safari?: string
  safari_ios?: string
}

export interface CaniuseStatus {
  /**
   * 该功能是基线广泛可用、基线新近可用，还是非基线
   * - 'high': 基线广泛可用 widely available
   * - 'low': 基线新近可用 newly available
   * - 'discouraged': 劝阻使用此功能
   * - false: 非基线 limited availability
   */
  baseline: 'high' | 'low' | 'discouraged' | false
  /** 该功能的基线日期，格式为 `YYYY-MM-DD` */
  date?: string | undefined
  /** 劝阻使用此功能的原因 */
  reason?: string
  /** 该功能在各个浏览器开始支持的版本 */
  support: CaniuseBaselineSupport
}

export interface CaniuseFeatureUsage {
  /**
   * 可稳定使用的浏览器占有率
   */
  supported: number
  /**
   * 未完全稳定支持的浏览器占有率
   */
  partial: number
  /**
   * 总的浏览器占有率
   */
  total: number

}

export interface CaniuseFeatureSupport {
  browser: 'ie' | 'edge' | 'firefox' | 'chrome' | 'safari' | 'ios_saf' | 'op_mini' | 'and_chr' | 'android' | 'samsung'
  periods: CaniuseFeatureSupportPeriod[]
}

/**
 * 支持情况，根据不同的浏览器，以该浏览器的 latest 发行版本为基准，
 * 过去的 5 个版本，当前版本，未来的 3 个版本
 */
export interface CaniuseFeatureSupportPeriod {
  /**
   * 版本相对于 current 发行版本的时期
   */
  period: 'past_5' | 'past_4' | 'past_3' | 'past_2' | 'past_1' | 'current' | 'future' | 'future_1' | 'future_2' | 'future_3'
  /**
   * 版本号
   */
  version: [string] | [string, string]
  /**
   * 该版本号的使用率
   */
  usage: number

  /**
   * 各个浏览器的支持情况
   */
  stats?: CaniuseStats[]
}

/**
 * 特性的支持状态标识
 */
export type CaniuseStats =
  | 'n' // 不支持
  | 'a' // 仅部分支持，即表示该特性仅部分可用
  | 'u' // 未知
  | 'y' // 支持
  | 'x' // 支持，但是需要前缀
  | 'd' // 通过浏览器标识启用

export interface CaniuseFeatureData {
  /**
   * 特性唯一 id
   */
  id: string
  /**
   * 来源
   */
  source: 'mdn' | 'caniuse'
  /**
   * 路径 e.g: api.navigator.requestMediaKeySystemAccess
   */
  paths: string
  /**
   * 名称
   */
  title: string

  /**
   * 描述
   */
  description?: string

  /**
   * 特性相关文档链接
   */
  url: string

  /**
   * 在任意浏览器中是否存在 实验性支持
   */
  experimental: boolean
  /**
   * 在任意浏览器中是否存在 已被废弃
   */
  deprecated: boolean
  /**
   * 在任意浏览器中是否存在需要使用前缀，  如 `--webkit-` 等
   */
  prefixed: boolean
  /**
   * 在任意浏览器中是否存在 使用情况未知
   */
  unknown: boolean
  /**
   * 在任意浏览器中是否存在 需要通过浏览器标识启用功能
   */
  flag: boolean
  /**
   * 该特性的广泛使用情况
   *
   * 统计各种浏览器的各种版本的市场占有率，计算得出的特性支持率
   */
  usage?: CaniuseFeatureUsage

  /**
   * 在各个浏览器中的支持情况
   */
  supports: CaniuseFeatureSupport[]

  /**
   * 该特性的基线支持情况，baseline 表示该特性是否被视为基线平台功能
   */
  status?: CaniuseStatus

  /**
   * 该特性的最后更新时间，时间戳
   */
  updated: number
}

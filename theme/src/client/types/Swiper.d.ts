import type { DefineComponent } from 'vue'

interface SlideItem {
  /**
   * 图片地址
   */
  link: string
  /**
   * 跳转链接
   */
  href?: string
  alt?: string
}

interface Props {
  items?: (string | SlideItem)[]
  /** 轮播区域宽度，单位 px */
  width?: number | string
  /** 轮播区域高度，单位 px */
  height?: number | string
  /** banner: 轮播图模式; carousel: 走马灯模式; broadcast: 信息展播模式 */
  mode?: 'banner' | 'carousel' | 'broadcast'
  /** 是否显示导航 */
  navigation?: boolean
  /** 切换动画效果 */
  effect?: 'slide' | 'fade' | 'cube' | 'flip' | 'coverflow' | 'cards' | 'creative'
  /** 自动切换的时间间隔，仅当 mode 为 banner 时生效，单位 ms */
  delay?: number
  /** 切换过渡的动画持续时间，单位 ms */
  speed?: number
  /** 是否循环切换 */
  loop?: boolean
  /** 当鼠标移入时，是否暂停自动轮播 */
  pauseOnMouseEnter?: boolean
  /** 是否可以鼠标拖动 */
  swipe?: boolean
}

declare const Swiper: DefineComponent<Props>

export default Swiper

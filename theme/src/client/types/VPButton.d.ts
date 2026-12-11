import type { DefineComponent } from 'vue'

interface Props {
  tag?: string
  size?: 'medium' | 'big'
  theme?: 'brand' | 'alt' | 'sponsor'
  text?: string
  href?: string
  target?: string
  rel?: string
  icon?: string
  suffixIcon?: string
}

declare const VPButton: DefineComponent<Props>

export default VPButton

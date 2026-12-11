import type { DefineComponent } from 'vue'

interface Props {
  tag?: string
  href?: string
  text?: string
  noIcon?: boolean
  target?: string
  rel?: string
}

declare const VPLink: DefineComponent<Props>

export default VPLink

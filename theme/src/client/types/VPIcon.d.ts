import type { DefineComponent } from 'vue'

interface Props {
  provider?: 'iconify' | 'iconfont' | 'fontawesome'
  name: string | { svg: string }
  size?: string | number
  color?: string
  extra?: string
}

declare const VPIcon: DefineComponent<Props>

export default VPIcon

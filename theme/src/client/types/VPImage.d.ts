import type { DefineComponent } from 'vue'
import type { ThemeImage } from '../../shared/index.js'

interface Props {
  image: ThemeImage
  alt?: string
}

declare const VPImage: DefineComponent<Props>

export default VPImage

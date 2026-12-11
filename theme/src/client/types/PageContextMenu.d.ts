import type { DefineComponent } from 'vue'

interface Props {
  /**
   * Claude AI
   * @see https://claude.ai/new
   */
  claude?: boolean
  /**
   * Chat GPT
   * @see https://chat.openai.com
   */
  chatgpt?: boolean
  /**
   * Perplexity
   * @see https://perplexity.ai/
   */
  perplexity?: boolean
}

declare const PageContextMenu: DefineComponent<Props>

export default PageContextMenu

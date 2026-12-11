import type { DefineComponent } from 'vue'

interface Props {
  repo: string
  fullname?: boolean
  provider?: 'github' | 'gitee'
}

declare const RepoCard: DefineComponent<Props>

export default RepoCard

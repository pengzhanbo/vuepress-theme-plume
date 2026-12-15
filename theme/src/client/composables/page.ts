import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { useData } from './data.js'

const postLayouts = ['posts', 'posts-archives', 'posts-tags', 'posts-categories', 'posts-series', 'posts-series-index']

/**
 * Use posts page data
 *
 * 获取文章页面数据，判断当前页面是否为文章类型或文章列表布局
 */
export function usePostsPageData(): {
  isPosts: ComputedRef<boolean>
  isPostsLayout: ComputedRef<boolean>
  /**
   * Whether the current page is a post detail page rather than a home or list layout.
   *
   * 当前页面是否为文章详情页（排除首页与文章列表布局）
   */
  isPostsDetail: ComputedRef<boolean>
} {
  const { collection, page, frontmatter } = useData<'page', 'post'>()

  const isPosts = computed(() => collection.value?.type === 'post')

  const isPostsLayout = computed(() => postLayouts.includes(page.value.type))

  const isPostsDetail = computed(() => isPosts.value && !isPostsLayout.value && !(frontmatter.value.home ?? frontmatter.value.pageLayout === 'home'))

  return {
    isPosts,
    isPostsLayout,
    isPostsDetail,
  }
}

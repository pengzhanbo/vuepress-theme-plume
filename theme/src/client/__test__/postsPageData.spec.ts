import { beforeEach, describe, expect, it, vi } from 'vitest'

const hoisted = vi.hoisted(() => ({
  collection: { value: undefined as any },
  page: { value: {} as any },
  frontmatter: { value: {} as any },
}))

vi.mock('../composables/data.js', () => ({
  useData: () => ({
    collection: hoisted.collection,
    page: hoisted.page,
    frontmatter: hoisted.frontmatter,
  }),
}))

const { usePostsPageData } = await import('../composables/page.js')

beforeEach(() => {
  hoisted.collection.value = { type: 'post' }
  hoisted.page.value = {}
  hoisted.frontmatter.value = {}
})

describe('usePostsPageData', () => {
  it('treats a post page as a post detail page', () => {
    const { isPosts, isPostsLayout, isPostsDetail } = usePostsPageData()

    expect(isPosts.value).toBe(true)
    expect(isPostsLayout.value).toBe(false)
    expect(isPostsDetail.value).toBe(true)
  })

  it('does not treat a home page with a post collection as a post detail page', () => {
    hoisted.frontmatter.value = { pageLayout: 'home' }
    const { isPosts, isPostsLayout, isPostsDetail } = usePostsPageData()

    expect(isPosts.value).toBe(true)
    expect(isPostsLayout.value).toBe(false)
    expect(isPostsDetail.value).toBe(false)
  })

  it('supports the deprecated home frontmatter field', () => {
    hoisted.frontmatter.value = { home: true }

    expect(usePostsPageData().isPostsDetail.value).toBe(false)
  })

  it('still excludes the home layout when `home` is false', () => {
    hoisted.frontmatter.value = { home: false, pageLayout: 'home' }

    expect(usePostsPageData().isPostsDetail.value).toBe(false)
  })

  it('does not treat posts list layouts as post detail pages', () => {
    hoisted.page.value = { type: 'posts' }
    const { isPosts, isPostsLayout, isPostsDetail } = usePostsPageData()

    expect(isPosts.value).toBe(true)
    expect(isPostsLayout.value).toBe(true)
    expect(isPostsDetail.value).toBe(false)
  })

  it('does not treat non-post collections as post detail pages', () => {
    hoisted.collection.value = { type: 'doc' }
    const { isPosts, isPostsDetail } = usePostsPageData()

    expect(isPosts.value).toBe(false)
    expect(isPostsDetail.value).toBe(false)
  })
})

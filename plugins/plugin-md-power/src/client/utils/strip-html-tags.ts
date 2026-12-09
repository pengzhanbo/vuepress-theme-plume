/**
 * Remove HTML tags from a string, while keeping the specified tags.
 *
 * 移除字符串中的 HTML 标签，同时保留指定的标签。
 *
 * @param input - 待处理的字符串
 * @param keepTags - 需要保留的标签名列表，如 `['code', 'strong']`
 * @returns 处理后的字符串
 */
export function stripHtmlTags(input: string, keepTags: string[] = []): string {
  const keep = new Set(keepTags.map(tag => tag.toLowerCase()))
  let current = input
  let previous: string
  do {
    previous = current
    current = current.replace(/<[^<>]*>/g, (tag) => {
      const match = tag.match(/^<(\/?)\s*([a-z][\w-]*)/i)
      const name = match?.[2]
      return name && keep.has(name.toLowerCase()) ? `<${match?.[1] ?? ''}${name}>` : ''
    })
  } while (current !== previous)
  return current
}

import { iconCategories, type IconMatch } from './icon-catalog'

function normalize(text: string) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
}

/** Filter by category id and search by Chinese label, icon name or common aliases. */
export function searchIcons(query = '', category = ''): IconMatch[] {
  const key = normalize(query)
  const terms = query.trim().split(/\s+/).map(normalize)
  const exact: IconMatch[] = []
  const starts: IconMatch[] = []
  const other: IconMatch[] = []
  for (const group of iconCategories) {
    if (category && group.id !== category) continue
    const groupMatch = key && (group.zh === key || group.id === key || normalize(group.en) === key)
    for (const [name, zh, keywords = ''] of group.icons) {
      const item = { name, zh, category: group.id }
      if (!key) {
        other.push(item)
        continue
      }
      const id = name.toLowerCase()
      if (id === key || zh === key) exact.push(item)
      else if (id.startsWith(key) || zh.startsWith(key)) starts.push(item)
      else {
        const words = id + ' ' + zh + ' ' + keywords.toLowerCase()
        if (groupMatch || terms.every((term) => words.includes(term))) other.push(item)
      }
    }
  }
  return [...exact, ...starts, ...other]
}

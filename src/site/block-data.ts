import blockGroups from '../../generated/block-index.json'

export { blockGroups }
export const blockList = blockGroups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group })),
)
export type BlockItem = (typeof blockList)[number]
export const blockPath = (slug: string) => 'blocks/' + slug
export const categoryPath = (id: string) => 'blocks/category/' + id
export const findBlock = (path: string) => blockList.find((b) => blockPath(b.slug) === path)
export const findCategory = (path: string) => blockGroups.find((g) => categoryPath(g.id) === path)
export function matchBlocks(query: string, category?: string) {
  const words = query.trim().toLowerCase().split(/\s+/)
  return blockList.filter((b) => {
    if (category && category !== b.group.id) return false
    const text = [b.zh, b.en, b.slug, b.desc, b.help, b.group.zh, b.group.en, ...b.components]
      .join(' ')
      .toLowerCase()
    return words.every((w) => text.includes(w))
  })
}

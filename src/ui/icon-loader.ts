import { iconBucket } from './icon-bucket'
import { builtinNames, iconChunks } from './icon-chunks.js'

type Paths = Readonly<Record<string, string>>
const loaded = new Map<number, Paths | Promise<Paths>>()

// Concurrent controls share the same request. Cache resolved data, so a switch
// back to any name in the chunk can paint in the same update.
function chunk(index: number) {
  const hit = loaded.get(index)
  if (hit) return hit
  const data = iconChunks[index]()
  if (data instanceof Promise) {
    data.then(
      (paths) => loaded.set(index, paths),
      () => loaded.delete(index),
    )
  }
  loaded.set(index, data)
  return data
}

export function iconPath(name: string): string | Promise<string> {
  if (typeof name !== 'string' || !/^[a-z][a-zA-Z0-9]*$/.test(name)) return ''
  const get = (paths: Paths) => (Object.hasOwn(paths, name) ? paths[name] : '')
  const data = chunk(iconChunks.length === 1 ? 0 : iconBucket(name, builtinNames))
  return data instanceof Promise ? data.then(get) : get(data)
}

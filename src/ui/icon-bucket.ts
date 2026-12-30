// Shared by the package builder and the runtime. Keep the full list of names
// and search metadata out of the entry chunk. Only literal imports are emitted.
// Pack the 54 short built-in paths separately. A common dynamic name should
// never fetch the extended drawings. Limit each built-in group to 16 keys.
// Use a power of two so the mask below distributes roughly 16 drawings per group.
export const extendedBuckets = 64

export function iconBucket(name: string, builtinNames: readonly string[]) {
  const i = builtinNames.indexOf(name)
  if (i !== -1) return Math.floor(i / 16)
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0
  return Math.ceil(builtinNames.length / 16) + (hash & (extendedBuckets - 1))
}

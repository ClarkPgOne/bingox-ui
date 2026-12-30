import { component } from 'bingox'
import { Icon, type IconSource } from './icon'

// Resolve reactive props in the render expression, including string ↔ component changes.
export function IconSlot(p: { source: IconSource; size?: number }) {
  return (
    <>
      {typeof p.source === 'string' ? (
        <Icon name={p.source} size={p.size} />
      ) : (
        component(p.source, { size: p.size })
      )}
    </>
  )
}

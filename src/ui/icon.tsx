import { effect, onCleanup, signal } from 'bingox'
import { iconPath } from './icon-loader'
import { paths } from './icon-paths'
import { renderIcon, type IconComponent, type IconOptions } from './icon-shape'

export { paths }
export type { IconComponent, IconOptions } from './icon-shape'
export type IconName = keyof typeof paths
// Component references render synchronously. String names resolve on first use.
export type IconSource = IconName | IconComponent
export interface IconProps extends IconOptions {
  name: IconName
}
export function Icon(p: IconProps) {
  return <IconView options={p} />
}

function IconView({ options: p }: { options: IconProps }) {
  const path = signal('')
  effect(() => {
    const result = iconPath(p.name)
    if (typeof result === 'string') {
      path.value = result
      return
    }

    // Keep the SVG and its layout stable while the name changes. A late
    // response must never repaint a different icon or an unmounted control.
    path.value = ''
    let current = true
    onCleanup(() => {
      current = false
    })
    result.then(
      (d) => {
        if (current) path.value = d
      },
      () => {
        if (current) path.value = ''
      },
    )
  })
  return renderIcon(p, () => path.value)
}

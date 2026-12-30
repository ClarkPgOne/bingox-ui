// The renderer is shared by named icons and the string API. Keep the registry out of this module.
export interface IconOptions {
  size?: number
  label?: string
}

export type IconComponent = (props: IconOptions) => ReturnType<typeof renderIcon>

export function renderIcon(p: IconOptions, path: () => string) {
  return (
    <svg
      class="bx-icon"
      width={p.size ?? 18}
      height={p.size ?? 18}
      viewBox="0 0 24 24"
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label}
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d={path()} />
    </svg>
  )
}

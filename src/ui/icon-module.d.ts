// Library declaration builds run before the individual icon modules exist.
// The site typecheck and package tests resolve each concrete export afterwards.
import type { IconComponent } from './icon-shape'

declare const icon: IconComponent
export default icon

import { directory, type Language } from './seo'

// Nested static documents have a depth-relative base. Freeze it before pushState.
const base = document.querySelector('base') ?? document.createElement('base')
if (!base.isConnected) {
  base.href = '/'
  document.head.prepend(base)
} else base.href = base.href
const root = new URL(base.href).pathname
export const href = (slug: string, lang: Language) => root + directory(slug, lang).slice(1)

export function readLocation(preferred: Language) {
  const legacy = location.hash.startsWith('#/')
  const path = location.pathname.slice(root.length)
  const english = path === 'en' || path.startsWith('en/')
  const lang = legacy ? preferred : english ? 'en' : 'zh'
  const fragment = legacy ? location.hash.slice(2) : ''
  const route = legacy ? fragment.split('?')[0] : path.replace(/^en(\/|$)/, '')
  const slug = route
    .replace(/(^|\/)index\.html$/, '')
    .replace(/\/$/, '')
    .toLowerCase()
  if (legacy && /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]*$/.test(slug)) {
    const query = fragment.includes('?') ? fragment.slice(fragment.indexOf('?')) : ''
    history.replaceState(history.state, '', href(slug, lang) + query)
  }
  return { lang, slug } as const
}

export function navigate(target: string) {
  if (target !== location.pathname + location.search + location.hash)
    history.pushState(null, '', target)
  window.dispatchEvent(new Event('bx-doc-navigation'))
}

export function followLink(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
    return
  const a = e.target instanceof Element ? e.target.closest('a') : null
  if (
    !(a instanceof HTMLAnchorElement) ||
    a.target ||
    a.hasAttribute('download') ||
    !a.hasAttribute('href') ||
    a.origin !== location.origin ||
    a.hash ||
    !a.pathname.startsWith(root) ||
    !a.pathname.endsWith('/')
  )
    return
  e.preventDefault()
  navigate(a.pathname + a.search)
}

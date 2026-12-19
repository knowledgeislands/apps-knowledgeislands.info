// @ts-check
// @externalise candidate — generic semantic icon rendering, with vendored geometry.
import { esc } from '../internal/html.js'
import { ICON_DATA } from './data.js'
import { ICON_NAMES } from './mapping.js'

export { ICON_NAMES } from './mapping.js'

/**
 * Decorative SVG; the containing control owns its accessible name.
 * `state` opts into fill for aria-current=page, aria-selected/checked=true or aria-pressed=true.
 * `weight` is an explicit exception; hover, expanded and disabled alone do not fill an icon.
 * @param {string} name Semantic name or mapped Phosphor name.
 * @param {{className?: string, size?: number, weight?: 'duotone'|'fill', state?: boolean}} [options]
 */
export function renderIcon(name, options = {}) {
  const familyName = Object.hasOwn(ICON_NAMES, name) ? ICON_NAMES[name] : name
  const data = Object.hasOwn(ICON_DATA, familyName) ? ICON_DATA[familyName] : undefined
  if (!data) throw new Error(`Unknown Stoa icon: ${name}; add its semantic mapping upstream`)
  const { className = '', size = 24, weight = 'duotone', state = false } = options
  if (!Number.isFinite(size) || size <= 0) throw new Error('Icon size must be positive')
  if (!['duotone', 'fill'].includes(weight)) throw new Error('Unknown icon weight')
  const body = state
    ? `<g class="stoa-icon__duotone">${data.duotone}</g><g class="stoa-icon__fill" display="none">${data.fill}</g>`
    : data[weight]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="${size}" height="${size}" fill="currentColor" class="${esc(`stoa-icon ${className}`.trim())}" data-stoa-icon="${esc(name)}" data-icon-weight="${weight}"${state ? ' data-icon-state' : ''} aria-hidden="true" focusable="false">${body}</svg>`
}

/** Replace build-time placeholders; complete SVGs already render without hydration.
 * @param {string} html
 */
export function inlineIcons(html) {
  return html.replace(/<i\b([^>]*\bdata-stoa-icon="([\w-]+)"[^>]*)>\s*<\/i>/g, (_match, attrs, name) =>
    renderIcon(name, {
      className: /\bclass="([^"]*)"/.exec(attrs)?.[1] ?? '',
      state: /\bdata-icon-state\b/.test(attrs)
    })
  )
}

/** Hydrate site-owned dynamic placeholders. Never uses a global icon library.
 * @param {ParentNode} [root]
 */
export function hydrateIcons(root = document) {
  for (const placeholder of root.querySelectorAll('i[data-stoa-icon]')) {
    const template = document.createElement('template')
    template.innerHTML = renderIcon(placeholder.getAttribute('data-stoa-icon') ?? '', {
      className: placeholder.getAttribute('class') ?? '',
      state: placeholder.hasAttribute('data-icon-state')
    })
    placeholder.replaceWith(template.content)
  }
}

// @ts-check
// The shared tooltip part: a visible, app-drawn name for an icon-only control, in place of the browser's native
// `title`. Markup is `<span class="stoa-tip"><button aria-label="Name" aria-describedby="id">…</button><span
// class="stoa-tip__bubble" role="tooltip" id="id">Name</span></span>`; the control keeps its accessible name and the
// bubble describes it. The bubble shows on hover and on keyboard focus (`:focus-visible`), stays while the pointer
// is over it, and Escape dismisses it until the reader leaves and returns. Styles are in `styles/parts.css`.
// `initTooltips()` adds the one delegated script that positions the bubble (fixed, so a scrolling box does not clip
// it, kept inside the viewport and placed again on scroll and resize while shown) and handles Escape; call it once from any unit that draws tips (it is idempotent).

import { esc } from '../internal/html.js'

/** The bubble's markup, to sit after the control inside `.stoa-tip`.
 * @param {string} id  The id the control's `aria-describedby` names.
 * @param {string} text
 */
export function renderTipBubble(id, text) {
  return `<span class="stoa-tip__bubble" role="tooltip" id="${esc(id)}">${esc(text)}</span>`
}

/** Wraps a control in a tip in the DOM, as the markup above, and returns the wrapper.
 * @param {HTMLElement} control  It must already have its accessible name (`aria-label` or text).
 * @param {string} text
 * @param {string} id
 */
export function tipFor(control, text, id) {
  const tip = document.createElement('span')
  tip.className = 'stoa-tip'
  control.replaceWith(tip)
  const bubble = document.createElement('span')
  bubble.className = 'stoa-tip__bubble'
  bubble.setAttribute('role', 'tooltip')
  bubble.id = id
  bubble.textContent = text
  control.setAttribute('aria-describedby', id)
  tip.append(control, bubble)
  return tip
}

let ready = false

/** @param {Element} tip */
function place(tip) {
  const bubble = /** @type {HTMLElement | null} */ (tip.querySelector('.stoa-tip__bubble'))
  const control = tip.firstElementChild
  if (!bubble || !control) return
  const anchor = control.getBoundingClientRect()
  const { width, height } = bubble.getBoundingClientRect()
  const gap = 6
  const edge = 8
  const left = Math.min(Math.max(anchor.left + anchor.width / 2 - width / 2, edge), innerWidth - width - edge)
  const below = anchor.bottom + gap
  const flip = below + height > innerHeight - edge
  const top = flip ? Math.max(edge, anchor.top - gap - height) : below
  bubble.style.left = `${Math.round(left)}px`
  bubble.style.top = `${Math.round(top)}px`
  // The arrow points at the control's centre, kept clear of the bubble's rounded corners.
  bubble.dataset.side = flip ? 'above' : 'below'
  const arrow = Math.min(Math.max(anchor.left + anchor.width / 2 - left, 10), Math.max(10, width - 10))
  bubble.style.setProperty('--stoa-tip-arrow', `${Math.round(arrow)}px`)
}

/** Places every bubble that is showing again, as the page scrolls or resizes under it. */
function replace() {
  for (const tip of document.querySelectorAll('.stoa-tip')) {
    const bubble = tip.querySelector('.stoa-tip__bubble')
    if (bubble && getComputedStyle(bubble).display !== 'none') place(tip)
  }
}

/** Starts the delegated script that places the bubbles and lets Escape dismiss them. Safe to call again. */
export function initTooltips() {
  if (ready || typeof document === 'undefined') return
  ready = true
  /** @param {Event} event */
  const enter = (event) => {
    const target = /** @type {Element | null} */ (event.target)
    if (!(target instanceof Element)) return
    for (const tip of document.querySelectorAll('.stoa-tip[data-dismissed]'))
      if (!tip.contains(target)) tip.removeAttribute('data-dismissed')
    const tip = target.closest('.stoa-tip')
    if (tip) place(tip)
  }
  document.addEventListener('pointerover', enter)
  document.addEventListener('focusin', enter)
  // A bubble is fixed, so it is placed again while shown: a scrolling box or a resize moves its control away.
  /** @type {number} */
  let queued = 0
  const again = () => {
    if (queued) return
    queued = requestAnimationFrame(() => {
      queued = 0
      replace()
    })
  }
  addEventListener('scroll', again, { capture: true, passive: true })
  addEventListener('resize', again, { passive: true })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    for (const tip of document.querySelectorAll('.stoa-tip'))
      if (tip.matches(':hover') || tip.matches(':has(:focus-visible)')) tip.setAttribute('data-dismissed', '')
  })
}

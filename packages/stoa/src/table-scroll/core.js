// @ts-check
// @externalise candidate
// Wide tables that scroll sideways in their box. A site marks the box with `data-stoa-table-scroll`; the style
// makes it scroll sideways, so a wide table is readable without script. `enhanceTableScroll` then marks each box
// while its table is wider than the box (`data-stoa-overflow`), once it has moved from the left edge
// (`data-stoa-scrolled`) and while more lies to the right (`data-stoa-more`), and the style fixes the first column
// and draws the edge shadows from those marks.

/** The attribute that makes an element a table scroll box. */
export const TABLE_SCROLL_ATTRIBUTE = 'data-stoa-table-scroll'

/**
 * The three states of a scroll box from its measurements, as the marks `data-stoa-overflow`, `data-stoa-scrolled`
 * and `data-stoa-more` carry them. A pixel of slack keeps rounding from marking a table that fits.
 * @param {{ scrollWidth: number, clientWidth: number, scrollLeft: number }} box
 * @returns {{ overflow: boolean, scrolled: boolean, more: boolean }}
 */
export function tableScrollState({ scrollWidth, clientWidth, scrollLeft }) {
  const overflow = scrollWidth > clientWidth + 1
  return {
    overflow,
    scrolled: overflow && scrollLeft > 0,
    more: overflow && scrollLeft + clientWidth < scrollWidth - 1
  }
}

/** The boxes some call already follows. */
const following = new WeakSet()

/** @param {HTMLElement} box */
function mark(box) {
  const state = tableScrollState(box)
  box.toggleAttribute('data-stoa-overflow', state.overflow)
  box.toggleAttribute('data-stoa-scrolled', state.scrolled)
  box.toggleAttribute('data-stoa-more', state.more)
}

/**
 * Marks every table scroll box in `root` (and `root` itself when it is one), now and as the box scrolls or is
 * resized. Calling it again for a box already followed does nothing. A box added later needs another call.
 * @param {ParentNode & { matches?: Element['matches'] }} [root]  The document by default.
 * @returns {() => void}  Stops following the boxes this call began to follow, and clears their marks.
 */
export function enhanceTableScroll(root = globalThis.document) {
  const selector = `[${TABLE_SCROLL_ATTRIBUTE}]`
  const found = /** @type {HTMLElement[]} */ ([...root.querySelectorAll(selector)])
  if (root.matches?.(selector)) found.unshift(/** @type {HTMLElement} */ (root))
  const abort = new AbortController()
  /** @type {ResizeObserver[]} */
  const observers = []
  /** @type {HTMLElement[]} */
  const followed = []
  for (const box of found) {
    if (following.has(box)) continue
    following.add(box)
    followed.push(box)
    box.addEventListener('scroll', () => mark(box), { passive: true, signal: abort.signal })
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => mark(box))
      observer.observe(box)
      observers.push(observer)
    }
    mark(box)
  }
  return () => {
    abort.abort()
    for (const observer of observers) observer.disconnect()
    for (const box of followed) {
      following.delete(box)
      for (const name of ['data-stoa-overflow', 'data-stoa-scrolled', 'data-stoa-more']) box.removeAttribute(name)
    }
  }
}

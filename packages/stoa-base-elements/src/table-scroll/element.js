// @ts-check
import { enhanceTableScroll, TABLE_SCROLL_ATTRIBUTE } from './core.js'

const Base = /** @type {typeof HTMLElement} */ (globalThis.HTMLElement ?? class {})

/**
 * A box for a wide table that scrolls it sideways, with the first column fixed and edge shadows where more lies out
 * of view: the same behaviour `data-stoa-table-scroll` and `enhanceTableScroll` give a box a site marks itself. The
 * element is the box. Its style scrolls the table without script; once connected it carries the attribute and
 * follows its own scrolling and resizing, and disconnecting stops that and takes back an attribute it added. It
 * measures the box, so a table added to it after connection shows its marks at the next resize or scroll.
 * Has no observed attributes and sends no events.
 * @tagname stoa-table-scroll
 */
export class StoaTableScroll extends Base {
  /** @type {(() => void) | undefined} */
  #stop
  #added = false

  connectedCallback() {
    if (this.#stop) return
    if (!this.hasAttribute(TABLE_SCROLL_ATTRIBUTE)) {
      this.setAttribute(TABLE_SCROLL_ATTRIBUTE, '')
      this.#added = true
    }
    this.#stop = enhanceTableScroll(this)
  }

  disconnectedCallback() {
    this.#stop?.()
    this.#stop = undefined
    if (this.#added) this.removeAttribute(TABLE_SCROLL_ATTRIBUTE)
    this.#added = false
  }
}

/** Defines the element once. @param {string} [name] */
export function defineStoaTableScroll(name = 'stoa-table-scroll') {
  if (!customElements.get(name)) customElements.define(name, StoaTableScroll)
}

// @ts-check
import { solarEnabled } from './core.js'
import { initStoaTheme, stoaTheme } from './engine.js'
import { SOLAR_PHASES } from './solar.js'
import { solarScrub } from './solar-scrub.js'
import { defineStoaSunDial } from './sun-dial.js'

export { solarScrub } from './solar-scrub.js'

const Base = /** @type {typeof HTMLElement} */ (globalThis.HTMLElement ?? class {})

class ThemeSwitch extends Base {
  /** @type {AbortController | undefined} */
  #abort
  connectedCallback() {
    if (!this.isConnected || this.#abort) return
    initStoaTheme()
    this.#abort = new AbortController()
    const listen = { signal: this.#abort.signal }
    document.addEventListener('stoa-theme-applied', () => this.#mark(), listen)
    this.addEventListener(
      'click',
      (event) => {
        const axis = this.getAttribute('axis')
        const choice = axis ? 'data-theme-choice' : 'data-appearance-choice'
        const button = /** @type {Element | null} */ (event.target)?.closest(`button[${choice}]`)
        const value = button?.getAttribute(choice)
        if (!value || !stoaTheme.active) return
        if (axis) stoaTheme.set({ axes: { [axis]: value } })
        else stoaTheme.set({ appearancePreference: /** @type {import('./core.js').AppearancePreference} */ (value) })
      },
      listen
    )
    this.#mark()
  }
  disconnectedCallback() {
    this.#abort?.abort()
    this.#abort = undefined
    this.hidden = true
  }
  #mark() {
    const axis = this.getAttribute('axis')
    const state = stoaTheme.state
    this.hidden =
      !stoaTheme.active ||
      (!!axis && (!stoaTheme.system?.axes?.some((a) => a.id === axis) || stoaTheme.offer?.axes?.[axis]?.show === false))
    // A theme that supports one appearance fixes it: the control shows that value, disabled, while the theme is chosen.
    const fixed = axis ? undefined : state?.appearanceFixed
    const value = axis ? state?.axes[axis] : (fixed ?? state?.appearancePreference)
    const choice = axis ? 'data-theme-choice' : 'data-appearance-choice'
    for (const element of this.querySelectorAll(`button[${choice}]`)) {
      const button = /** @type {HTMLButtonElement} */ (element)
      button.setAttribute('aria-pressed', String(button.getAttribute(choice) === value))
      button.disabled = !!fixed
    }
    if (fixed) this.setAttribute('data-appearance-fixed', fixed)
    else this.removeAttribute('data-appearance-fixed')
  }
}
/**
 * The appearance switch: a light-DOM toggle group for System, Light, Dark and Solar, as `renderAppearanceSwitch` writes it.
 * Shown from the first paint where scripts run, and hidden once connected unless a Theme Engine is active. Each button requests its choice through the engine, and the group marks the applied choice on `stoa-theme-applied`. While the chosen theme supports only one appearance the buttons are disabled and the group shows that appearance as its value, with `data-appearance-fixed` set to it.
 * @tagname stoa-appearance-switch
 */
export class StoaAppearanceSwitch extends ThemeSwitch {}
/**
 * An axis switch: a light-DOM toggle group for one of the theme system's axes, such as density, as
 * `renderAxisSwitch` writes it. Shown from the first paint where scripts run, and hidden once connected unless a Theme Engine is active. Each button requests its choice through the engine, and the group marks the applied choice on `stoa-theme-applied`.
 * @tagname stoa-axis-switch
 * @attr {string} axis - The registry axis id. Set it before connection; not observed.
 */
export class StoaAxisSwitch extends ThemeSwitch {}
/** @param {string} [name] */
export function defineStoaAppearanceSwitch(name = 'stoa-appearance-switch') {
  if (!customElements.get(name)) customElements.define(name, StoaAppearanceSwitch)
  defineStoaSolarDial()
  defineStoaSunDial()
}
/** @param {string} [name] */
export function defineStoaAxisSwitch(name = 'stoa-axis-switch') {
  if (!customElements.get(name)) customElements.define(name, StoaAxisSwitch)
}

/** Today's sunrise and sunset, and where they are for. @param {import('./solar.js').SolarState} solar */
function solarTimes(solar) {
  const hhmm = (/** @type {number | null} */ m) =>
    m === null ? '—' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const where = solar.place.source === 'device' ? 'your location' : `${solar.place.name}, from your time zone`
  return solar.times.sunrise === null
    ? `No sunrise or sunset today for ${where}.`
    : `Sunrise ${hhmm(solar.times.sunrise)} · Sunset ${hhmm(solar.times.sunset)} · for ${where}`
}

/**
 * `<stoa-solar-dial>`: drag across the day's phases to hold one; Follow the sun releases it. It selects Solar as
 * it holds. It shows while the engine runs with Solar on, and redraws on `stoa-theme-applied` and
 * `stoa-solar-phase`.
 * @tagname stoa-solar-dial
 * @fires {CustomEvent<{ position: number, phase: string | null, solar: object | null }>} stoa-solar-preview - The
 * phase under the dial while it is dragged; `phase` and `solar` null when it is let go. Target: the host; bubbles,
 * not composed, not cancelable.
 */
export class StoaSolarDial extends Base {
  /** @type {AbortController | undefined} */
  #abort
  connectedCallback() {
    if (!this.isConnected || this.#abort) return
    initStoaTheme()
    this.#abort = new AbortController()
    const listen = { signal: this.#abort.signal }
    for (const name of ['stoa-theme-applied', 'stoa-solar-phase'])
      document.addEventListener(name, () => this.#mark(), listen)
    // Dragging scrubs through the day: a preview the page can draw, without holding anything. Letting go snaps to
    // the nearest phase and holds it. The arrow keys step from phase to phase.
    this.addEventListener(
      'input',
      (event) => {
        const range = /** @type {Element | null} */ (event.target)?.closest?.('[data-solar-range]')
        if (!(range instanceof HTMLInputElement) || !stoaTheme.active) return
        const position = Number(range.value)
        this.#scrubbing = true
        const phase = SOLAR_PHASES[Math.round(position) % SOLAR_PHASES.length]
        range.setAttribute('aria-valuetext', phase?.label ?? '')
        const label = this.querySelector('[data-solar-label]')
        if (label && phase) label.textContent = phase.label
        this.dispatchEvent(
          new CustomEvent('stoa-solar-preview', {
            bubbles: true,
            detail: {
              position,
              phase: phase?.code ?? null,
              solar: solarScrub(position, stoaTheme.system?.solar?.sky)
            }
          })
        )
      },
      listen
    )
    this.addEventListener(
      'change',
      (event) => {
        const range = /** @type {Element | null} */ (event.target)?.closest?.('[data-solar-range]')
        if (!(range instanceof HTMLInputElement) || !stoaTheme.active) return
        const position = Math.round(Number(range.value))
        const index = position % SOLAR_PHASES.length
        range.value = String(position)
        this.#scrubbing = false
        this.dispatchEvent(
          new CustomEvent('stoa-solar-preview', {
            bubbles: true,
            detail: { position, phase: null, solar: null }
          })
        )
        stoaTheme.set({ appearancePreference: 'solar', held: SOLAR_PHASES[index]?.code ?? null })
      },
      listen
    )
    this.addEventListener(
      'keydown',
      (event) => {
        const range = /** @type {Element | null} */ (event.target)?.closest?.('[data-solar-range]')
        const steps = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -4, PageUp: 4 }
        if (!(range instanceof HTMLInputElement) || !stoaTheme.active) return
        const key = /** @type {KeyboardEvent} */ (event).key
        // Steps wrap round the day: on from the last phase is midnight again.
        const count = SOLAR_PHASES.length
        const now = Math.round(Number(range.value)) % count
        const next =
          key === 'Home'
            ? 0
            : key === 'End'
              ? count - 1
              : key in steps
                ? (((now + steps[/** @type {keyof typeof steps} */ (key)]) % count) + count) % count
                : null
        if (next === null) return
        event.preventDefault()
        range.value = String(next)
        range.dispatchEvent(new Event('change', { bubbles: true }))
      },
      listen
    )
    this.addEventListener(
      'change',
      (event) => {
        const follow = /** @type {Element | null} */ (event.target)?.closest?.('[data-solar-follow]')
        if (!(follow instanceof HTMLInputElement) || !stoaTheme.active) return
        const phase = stoaTheme.state?.solar?.phase ?? null
        stoaTheme.set({ appearancePreference: 'solar', held: follow.checked ? null : phase })
      },
      listen
    )
    this.addEventListener(
      'click',
      (event) => {
        const target = /** @type {Element | null} */ (event.target)
        if (target?.closest('[data-solar-locate]') && stoaTheme.active) stoaTheme.locate()
        // The Theme Menu's choice: Follow the sun releases the period; Fix to a period holds the one now.
        const choice = target?.closest('[data-solar-period]')?.getAttribute('data-solar-period')
        if (choice && stoaTheme.active)
          stoaTheme.set({
            appearancePreference: 'solar',
            held: choice === 'follow' ? null : (stoaTheme.state?.held ?? stoaTheme.state?.solar?.phase ?? null)
          })
      },
      listen
    )
    // A radio group: the arrow keys move to the other choice and choose it, Home and End go to the first and last.
    this.addEventListener(
      'keydown',
      (event) => {
        const radio = /** @type {Element | null} */ (event.target)?.closest?.('[data-solar-period]')
        if (!radio || event.altKey || event.ctrlKey || event.metaKey) return
        const radios = [...this.querySelectorAll('[data-solar-period]')]
        const at = radios.indexOf(radio)
        const to =
          event.key === 'ArrowRight' || event.key === 'ArrowDown'
            ? (at + 1) % radios.length
            : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
              ? (at - 1 + radios.length) % radios.length
              : event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? radios.length - 1
                  : -1
        if (to < 0) return
        event.preventDefault()
        const next = /** @type {HTMLElement} */ (radios[to])
        next.focus()
        next.click()
      },
      listen
    )
    this.#mark()
  }
  disconnectedCallback() {
    this.#abort?.abort()
    this.#abort = undefined
    this.hidden = true
  }
  /** Whether the reader is dragging the dial: the theme's own updates then leave the thumb and label alone. */
  #scrubbing = false
  #mark() {
    const system = stoaTheme.system
    this.hidden = !stoaTheme.active || !system || !solarEnabled(system)
    const state = stoaTheme.state
    const solar = state?.solar
    const live = state?.appearancePreference === 'solar'
    const index = SOLAR_PHASES.findIndex((p) => p.code === (state?.held ?? solar?.phase))
    const phase = SOLAR_PHASES[index]
    const range = this.querySelector('[data-solar-range]')
    if (this.#scrubbing) return
    if (range instanceof HTMLInputElement && index >= 0) {
      // Midnight sits at both ends; one let go at the end stays there.
      if (!(index === 0 && Number(range.value) === SOLAR_PHASES.length)) range.value = String(index)
      range.setAttribute('aria-valuetext', phase.label)
    }
    const label = this.querySelector('[data-solar-label]')
    if (label) label.textContent = live && phase ? phase.label : 'Drag to hold a period'
    const held = this.querySelector('[data-solar-held]')
    if (held instanceof HTMLElement) held.hidden = !(live && state?.held)
    const follow = this.querySelector('[data-solar-follow]')
    if (follow instanceof HTMLInputElement) follow.checked = live && !state?.held
    // The Theme Menu's form: the choice, and the Sun Dial while a period is fixed. The dial is made when it is
    // shown, so it starts where the engine is, and dropped when Follow the sun is chosen.
    const fixed = live && !!state?.held
    for (const button of this.querySelectorAll('[data-solar-period]')) {
      const on = (button.getAttribute('data-solar-period') === 'fix') === fixed
      button.setAttribute('aria-checked', String(on))
      button.setAttribute('tabindex', on ? '0' : '-1')
    }
    const sundial = this.querySelector('[data-solar-sundial]')
    if (sundial instanceof HTMLElement) {
      sundial.hidden = !fixed
      if (fixed && !sundial.firstElementChild)
        sundial.innerHTML = '<stoa-sun-dial view="dial" knob-label="Period to hold"></stoa-sun-dial>'
      else if (!fixed) sundial.replaceChildren()
    }
    const times = this.querySelector('[data-solar-times]')
    if (times) times.textContent = solar ? solarTimes(solar) : ''
    const locate = this.querySelector('[data-solar-locate]')
    if (locate instanceof HTMLElement) locate.hidden = !('geolocation' in navigator) || solar?.place.source === 'device'
  }
}
/** @param {string} [name] */
export function defineStoaSolarDial(name = 'stoa-solar-dial') {
  if (!customElements.get(name)) customElements.define(name, StoaSolarDial)
}

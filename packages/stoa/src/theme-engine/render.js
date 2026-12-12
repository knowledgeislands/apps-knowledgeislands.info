import { renderIcon } from '../icons/index.js'
// @ts-check
import { esc } from '../internal/html.js'
import { renderThemeMenu } from '../theme-menu/render.js'
import {
  appearancePreferences,
  applyTheme,
  defaultAppearancePreference,
  previewValues,
  resolveTheme,
  solarEnabled,
  validateThemeConfig
} from './core.js'
import { SOLAR_PHASES, solarState } from './solar.js'

/** JSON safe inside an HTML script, even when a site's labels contain markup.
 * @param {unknown} value
 */
const json = (value) =>
  JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029')

/** Build-only generation; hash covers exactly script, without the surrounding tags.
 * Place html first in head, before styles. CSP uses `'${hash}'`.
 * @param {import('./core.js').ThemeConfig} config
 */
export async function renderThemePrepaint(config) {
  validateThemeConfig(config)
  const data = json(config)
  const script = `(()=>{const c=${data};const pv=(${previewValues.toString()})(typeof location<'u'?location.search:'',c.system);const old={};if(c.system.appearance)for(const n of['appearance','appearance-phase','appearance-place'])old[c.system.keyPrefix+n]=c.system.keyPrefix+n.replace('appearance','mode');for(const[n,o]of Object.entries(c.system.previousKeys||{}))old[c.system.keyPrefix+n]=o;const read=k=>{if(pv)return k in pv?pv[k]:null;try{const v=localStorage.getItem(k);return v===null&&old[k]?localStorage.getItem(old[k]):v}catch{return null}};const solar=(${solarState.toString()});const sky=(c.system.solar&&c.system.solar.sky)||'simulated';const sun=(held,place)=>solar(new Date(),{sky,held,place});const state=(${resolveTheme.toString()})(c,read,matchMedia('(prefers-color-scheme: dark)').matches,{},sun);(${applyTheme.toString()})(c,state,document.documentElement)})();`
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(script))
  const hash = `sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}`
  return {
    script,
    hash,
    html: `<script>${script}</script><script type="application/json" id="stoa-theme-config">${data}</script>`
  }
}

/** Pure engine-backed menu renderer, with only the stoa's offered themes.
 * @param {import('./core.js').ThemeConfig} config
 * @param {Omit<import('../theme-menu/render.js').ThemeMenuConfig, 'themes' | 'attribute' | 'defaultTheme' | 'storageKey' | 'lead' | 'solar'> & {reset?: boolean, appearance?: boolean}} [menu]
 *   `reset: false` leaves out the Reset to default button. `appearance: true` puts the Appearance picker (System,
 *   Light, Dark and, where Solar is offered, Solar) at the head of the panel, above the Palette control, for a site
 *   with no Appearance Switch of its own. Where Solar is offered, the panel also holds Solar's own controls (Follow
 *   the sun, or hold a period), and while Solar is selected they take the Palette control's place; choosing another
 *   appearance brings the Palette control back.
 */
export function renderThemeEngineMenu(config, menu = {}) {
  validateThemeConfig(config)
  const { system, offer = {} } = config
  const ids = offer.themes ?? system.themes.map((t) => t.id)
  // The foot ends with Reset, back to the site's defaults, unless the site turns it off with `reset: false`.
  const reset =
    menu.reset === false
      ? ''
      : '<button type="button" class="theme-menu__reset" data-theme-reset>Reset to default</button>'
  const { appearance, reset: _reset, ...rest } = menu
  const solarOffered = solarEnabled(system) && appearancePreferences(system).includes('solar')
  return renderThemeMenu({
    ...rest,
    ...(appearance ? { lead: renderAppearanceSwitch(config, { panel: false }) } : {}),
    ...(solarOffered ? { solar: renderSolarDial(config, { period: true }) } : {}),
    foot: `${menu.foot ?? ''}${reset}`,
    single: ids.length === 1,
    themes: ids.map(
      (id) => /** @type {import('../theme-menu/render.js').ThemeOption} */ (system.themes.find((t) => t.id === id))
    ),
    attribute: system.attribute,
    defaultTheme: offer.default ?? ids[0]
  })
}

/** @param {string} tag @param {string} label @param {{id: string, label: string, title?: string, icon?: string}[]} values @param {string} fallback @param {string} attribute @param {string} [extra] @param {string} [after] */
function renderSwitch(tag, label, values, fallback, attribute, extra = '', after = '') {
  // The Appearance Switch's buttons are `data-appearance-choice`; an Axis Switch's stay `data-theme-choice`.
  const choice = extra ? 'data-theme-choice' : 'data-appearance-choice'
  const rules = values
    .map((v) => `:root[${attribute}="${v.id}"] ${tag}${extra ? `[axis="${extra}"]` : ''} [${choice}="${v.id}"]`)
    .join(',')
  const icons = values.some((v) => v.icon)
  // The chosen choice shows before the script runs, as the raised chip of a segmented control.
  const chosen = 'background: var(--stoa-card); color: var(--stoa-foreground); box-shadow: var(--stoa-shadow-sm);'
  const fallbackRule = `:root:not([${attribute}]) ${tag}${extra ? `[axis="${extra}"]` : ''} [${choice}="${fallback}"]`
  return `<${tag}${extra ? ` axis="${esc(extra)}"` : ''} data-needs-script><style>@layer stoa-components { ${rules},${fallbackRule} { ${chosen} } }</style><div class="appearance-group stoa-segmented${icons ? ' appearance-group--icons stoa-segmented--icons' : ''}" role="group" aria-label="${esc(label)}">${values.map((v) => `<button type="button" class="stoa-segmented__option" ${choice}="${esc(v.id)}" aria-label="${esc(v.label)}" title="${esc(v.title ?? v.label)}" aria-pressed="${v.id === fallback}">${v.icon ?? esc(v.label)}</button>`).join('')}</div>${after}</${tag}>`
}

const APPEARANCE_LABELS = /** @type {const} */ ({
  system: { label: 'System', title: 'Follow your computer’s light or dark setting' },
  light: { label: 'Light', title: 'Always light' },
  dark: { label: 'Dark', title: 'Always dark' },
  solar: { label: 'Solar', title: 'Follow the sun where you are: light from sunrise, dark from sunset' }
})

/** Shared icons for the mode choices; selected modes explicitly opt into fill. */
export const APPEARANCE_ICONS = /** @type {const} */ ({
  system: renderIcon('monitor', { size: 18, state: true }),
  light: renderIcon('sun', { size: 18, state: true }),
  dark: renderIcon('moon', { size: 18, state: true }),
  solar: renderIcon('sun-horizon', { size: 18, state: true })
})

/** Where each scale label sits on the dial, by phase. */
const DIAL_SCALE = /** @type {const} */ ([
  ['solar-midnight', 'Midnight'],
  ['sunrise', 'Sunrise'],
  ['solar-noon', 'Noon'],
  ['sunset', 'Sunset']
])

/**
 * The Solar dial: a slider across the day's phases, in order from solar midnight, to hold the look of the one you
 * like, with Follow the sun to release it; today's sunrise and sunset and where they are for; and, with
 * `solar.location: 'ask'`, Use my location. Without `solar.hold` it shows only the times. The element fills it in;
 * without script it stays hidden. Place it where it suits: in the Appearance Switch's panel, or a menu's foot.
 * With `view` it is the Sun Dial instead (0.28.0): the day as a ring (`dial`) or a track (`track`), turning on past
 * midnight, with a lunar mode and the cycle chart. Both need `solar.hold`.
 * @param {import('./core.js').ThemeConfig} config
 * With `period` (the Theme Menu's Solar controls) it is a choice of Follow the sun or Fix to a period, and fixing
 * shows the Sun Dial's ring to hold one; the straight track is not drawn.
 * @param {import('./core.js').ThemeConfig} config
 * @param {{view?: 'dial' | 'track', period?: boolean}} [options]
 */
export function renderSolarDial(config, options = {}) {
  validateThemeConfig(config)
  if (!solarEnabled(config.system)) return ''
  const solar = config.system.solar ?? {}
  if (options.period && !options.view) {
    const choose =
      solar.hold === false
        ? ''
        : '<div class="appearance-group stoa-segmented solar-dial__period" role="radiogroup" aria-label="Solar period"><button type="button" role="radio" class="stoa-segmented__option" data-solar-period="follow" aria-checked="true" tabindex="0">Follow the sun</button><button type="button" role="radio" class="stoa-segmented__option" data-solar-period="fix" aria-checked="false" tabindex="-1">Fix to a period</button></div><div class="solar-dial__sundial" data-solar-sundial hidden></div>'
    const locate =
      solar.location === 'ask'
        ? '<button type="button" class="solar-dial__locate" data-solar-locate>Use my location</button>'
        : ''
    return `<stoa-solar-dial hidden data-period><div class="solar-dial">${choose}<p class="solar-dial__times" data-solar-times></p>${locate}</div></stoa-solar-dial>`
  }
  // The Sun Dial (0.28.0): the ring or the track, with the moon. It holds a phase, so it needs `hold`.
  if (options.view && solar.hold !== false) {
    if (options.view !== 'dial' && options.view !== 'track') throw new Error('Sun Dial view must be dial or track')
    return `<stoa-sun-dial view="${options.view}"></stoa-sun-dial>`
  }
  const last = SOLAR_PHASES.length
  const at = (/** @type {number} */ i) => `${((i / last) * 100).toFixed(2)}%`
  const dial =
    solar.hold === false
      ? ''
      : `<div class="solar-dial__head"><p class="solar-dial__now"><span data-solar-label>Solar</span><span class="solar-dial__held" data-solar-held hidden>Held</span></p><label class="solar-dial__follow"><span>Follow the sun</span><input type="checkbox" role="switch" data-solar-follow checked></label></div><div class="solar-dial__track"><input type="range" class="solar-dial__range" min="0" max="${last}" step="any" value="0" aria-label="Period to hold" data-solar-range><div class="solar-dial__ticks" aria-hidden="true">${SOLAR_PHASES.map((p, i) => `<span class="solar-dial__tick${p.kind === 'moment' ? ' solar-dial__tick--moment' : ''}" style="left:${at(i)}"></span>`).join('')}<span class="solar-dial__tick solar-dial__tick--moment" style="left:${at(last)}"></span></div><div class="solar-dial__scale" aria-hidden="true">${DIAL_SCALE.map(([code, text]) => `<span style="left:${at(SOLAR_PHASES.findIndex((p) => p.code === code))}">${text}</span>`).join('')}<span style="left:${at(last)}">Midnight</span></div></div>`
  const locate =
    solar.location === 'ask'
      ? '<button type="button" class="solar-dial__locate" data-solar-locate>Use my location</button>'
      : ''
  return `<stoa-solar-dial hidden><div class="solar-dial">${dial}<p class="solar-dial__times" data-solar-times></p>${locate}</div></stoa-solar-dial>`
}

/** The appearance selection: the site's offered choices of System, Light, Dark and Solar. With `icons` each choice is a
 * line icon, named for assistive technology and in its tooltip. Unless `panel` is false, Solar brings its dial,
 * shown while Solar is selected; a site that places the dial elsewhere (`renderSolarDial`) passes `panel: false`.
 * @param {import('./core.js').ThemeConfig} config
 * @param {{icons?: boolean, panel?: boolean}} [options]
 */
export function renderAppearanceSwitch(config, options = {}) {
  validateThemeConfig(config)
  return renderSwitch(
    'stoa-appearance-switch',
    'Appearance',
    appearancePreferences(config.system).map((id) => ({
      id,
      ...APPEARANCE_LABELS[id],
      ...(options.icons ? { icon: APPEARANCE_ICONS[id] } : {})
    })),
    defaultAppearancePreference(config.system),
    'data-appearance-preference',
    '',
    solarEnabled(config.system) && options.panel !== false
      ? `<div class="appearance-solar" data-appearance-solar>${renderSolarDial(config)}</div>`
      : ''
  )
}

/** @param {import('./core.js').ThemeConfig} config @param {string} id */
export function renderAxisSwitch(config, id) {
  validateThemeConfig(config)
  const axis = config.system.axes?.find((a) => a.id === id)
  if (!axis) throw new Error(`Unknown axis ${id}`)
  if (config.offer?.axes?.[id]?.show === false) return ''
  return renderSwitch(
    'stoa-axis-switch',
    axis.label,
    axis.values,
    config.offer?.axes?.[id]?.default ?? axis.default,
    axis.attribute,
    id
  )
}

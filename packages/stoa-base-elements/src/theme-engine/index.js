// @ts-check
// @externalise later — the theme contract, independent of any site's scheme.

/** @typedef {import('./core.js').Appearance} Appearance */
/** @typedef {import('./core.js').AppearancePreference} AppearancePreference */

export { checkThemeSystem, MEANING_THEME_FIELDS, REQUIRED_THEME_FIELDS, themeContrast } from './conformance.js'
export {
  appearancePreferences,
  applyTheme,
  daylight,
  defaultAppearancePreference,
  fixedAppearance,
  legacyKeys,
  previewValues,
  resolveTheme,
  solarEnabled,
  storageKeys,
  validateThemeConfig
} from './core.js'
export {
  defineStoaAppearanceSwitch,
  defineStoaAxisSwitch,
  defineStoaSolarDial,
  StoaAppearanceSwitch,
  StoaAxisSwitch,
  StoaSolarDial,
  solarScrub
} from './element.js'
export { initStoaTheme, StoaThemeEngine, stoaTheme } from './engine.js'
export {
  APPEARANCE_ICONS,
  renderAppearanceSwitch,
  renderAxisSwitch,
  renderSolarDial,
  renderThemeEngineMenu,
  renderThemePrepaint
} from './render.js'
export { SOLAR_PHASES, solarState } from './solar.js'
export { defineStoaSunDial, LUNAR_PHASES, lunarState, moonAge, StoaSunDial } from './sun-dial.js'

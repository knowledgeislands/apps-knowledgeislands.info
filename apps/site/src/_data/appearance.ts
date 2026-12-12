// The header's appearance setting: Stoa's Theme Engine and its Appearance Switch (CHOICE-APPEARANCE a, SWITCH-LOOK a).
// The site offers one palette and the appearances System, Light, Dark and Solar (THEMES-SOLAR a), so the switch shows
// four choices. Solar follows the sun by the reader's time zone; its dial panel is left out of the header (`panel:
// false`), which has no room for it. The pre-paint script and the switch are rendered here, at build time, from the
// vendored Stoa; assets/js/appearance.js starts the engine in the browser.
//
// The vendored Stoa is left out of this site's typecheck (AGENTS.md, Vendored Stoa), so it is loaded by a computed
// address and given the two signatures this file uses, rather than imported for the checker to read.
type StoaThemeEngine = {
  renderThemePrepaint(config: unknown): Promise<{ html: string }>
  renderAppearanceSwitch(config: unknown, options?: { icons?: boolean; panel?: boolean }): string
}
const stoaAddress = new URL('../../../../packages/stoa/src/theme-engine/index.js', import.meta.url).href

// The site's own earlier key was `ki-theme`, holding light or dark (and once night). The engine's keys are this prefix
// plus a name, so the prefix cannot be `ki-`: `ki-theme` would then be a live key. Its previousKeys move the old
// choice to `ki-site-appearance` once.
const config = {
  system: {
    id: 'ki-site',
    themes: [{ id: 'ki', name: 'Knowledge Islands' }],
    keyPrefix: 'ki-site-',
    appearance: { default: 'system' as const },
    solar: {},
    previousKeys: { appearance: 'ki-theme' }
  },
  offer: { themes: ['ki'], default: 'ki' }
}

export default async function appearance(): Promise<{ prepaint: string; switchHtml: string }> {
  const { renderAppearanceSwitch, renderThemePrepaint } = (await import(stoaAddress)) as StoaThemeEngine
  const prepaint = await renderThemePrepaint(config)
  return { prepaint: prepaint.html, switchHtml: renderAppearanceSwitch(config, { icons: true, panel: false }) }
}

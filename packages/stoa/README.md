# stoa

The base of Stoa: the styles and tokens, the Theme Engine and Theme Menu, the Shortcut Registry, the icons and the vendoring tools. Stoa is one monorepo with one version and five packages. A site vendors the base and the packages it uses, and never edits its copy. Nothing in a site's build fetches Stoa.

| Package | Holds |
| --- | --- |
| `stoa` | Base: styles and tokens, Theme Engine, Theme Menu, Shortcut Registry, icons, tooling |
| `stoa-site` | Header, Side Menu, Command Bar, Search Index Contract, Page Foot, Help page and Site Map, build commit helper |
| `stoa-calendar` | Calendar, Timeline, Today board |
| `stoa-plan` | Plan views and the Timeline Chart |
| `stoa-review` | Issues List, Filter Bar, Comment Mode, Diagram Viewer, Image Actions |

Every package imports the base by relative path (`../../stoa/...`) and imports no other package, so a site always vendors `stoa` and then whichever of the others it uses. Each package has its own README, `units.json5` and `custom-elements.json`.

## Units

| Unit | Entry | Element | Eleventy plugin |
| --- | --- | --- | --- |
| Styles and tokens | `styles/index.css` | none | none |
| Shortcut Registry | `src/shortcuts/index.js` | `<stoa-shortcuts-help>` | none |
| Theme Menu | `src/theme-menu/index.js` | `<stoa-theme-menu>` | none |
| Theme Engine | `src/theme-engine/index.js` | none | none |
| Icons | `src/icons/index.js` | none | none |
| Table scroll | `src/table-scroll/index.js` | `<stoa-table-scroll>` | none |
| Tooltip | `src/tooltip/index.js` | none | none |

The other units are in the READMEs of [`stoa-site`](../stoa-site/README.md), [`stoa-calendar`](../stoa-calendar/README.md), [`stoa-plan`](../stoa-plan/README.md) and [`stoa-review`](../stoa-review/README.md).

Each package's `units.json5` lists its units with their `externalise` marking. `custom-elements.json` is the [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest): each element's tag, attributes, public members and events, generated per package from the elements' JSDoc in the Stoa repository (`bun run self:elements`), and named by `customElements` in each package's `package.json`. Editors, Storybook and a site's own documentation may read it.

Every element uses light DOM. A build writes the full markup through the unit's pure `render*()` functions, so a reader without script still gets the content, and the element then upgrades it in place. The modules are plain ES modules with JSDoc types, checked by `tsc --checkJs`; they have no runtime dependency.

## Lifecycle and events

Load definitions from a deferred module after the complete build-rendered markup exists. Supply initial attributes, render configuration and site adapters before connecting an element. Creating a bare element or defining it while the parser is still adding its children does not construct the required markup. Attribute changes and replacement children are not a supported reconfiguration API; use documented methods or reconnect complete markup. Properties assigned before upgrade are replayed on connection.

Use one Command Bar, one Shortcut Help and one Calendar per document: they share global keys, dialog ownership or document-level controls and IDs. Filter Bars need separate scopes and URL parameters; Theme Menus need distinct rendered IDs. Neither element rewrites the site's content.

Opening the Command Bar or Help dispatches `stoa-command-bar-open` or `stoa-shortcuts-open` on `document` for dialog handover; these events do not bubble and are not cancelable. Opening an already open dialog does nothing. Closing does not dispatch a public change event. Setting `FilterBar.query` while connected applies the filter and fires bubbling `stoa-filter-change`, even for an unchanged query; initial connection and `refresh()` apply silently. Setting `ThemeMenu.value` requests a cancelable, bubbling `stoa-theme-change` before changing the root attribute and storage; unknown values do nothing, while setting the current value still requests the event. Canceling it leaves the choice unchanged. External root theme changes update the checked option silently. A disconnected property assignment is held until connection. Opening Calendar entries fires bubbling, non-cancelable `stoa-calendar-select` on the host with `{ entries }`; changing views does not fire a public setter-change event. Listeners that manage theme themselves should cancel the menu event and apply their own choice.

The Theme Menu trigger is disabled until connection, and not shown without script. The site still owns its pre-paint theme script, palette registry and persistence policy.

## Styles

Each package has its own `styles/index.css`, which imports only that package's stylesheets in the three cascade layers `stoa-base`, `stoa-bridge` and `stoa-components`, and repeats the `@layer stoa-base, stoa-bridge, stoa-components;` line so the order holds whichever file loads first. A site loads the base first, then `stoa-site`, `stoa-calendar`, `stoa-plan` and `stoa-review` as it uses them; that order keeps the cascade exactly as when Stoa was one package. The units read only `--stoa-*` custom properties, which `styles/tokens.css` defines from a small set of hue and lightness anchors, with light and dark appearances. A site that already has its own tokens maps them in its own `stoa-bridge` layer; `styles/bridge-shadcn.css` is that mapping for shadcn-style tokens, and is not imported by default.

## Using it in an Eleventy site

```js
import stoaCalendar from './packages/stoa-calendar/src/calendar/eleventy.js'
import stoaSearchIndex from './packages/stoa-site/src/search-index/eleventy.js'

// A typed configuration adapter may use:
// @param {import('./packages/stoa/src/internal/eleventy.js').StoaEleventyConfig} eleventyConfig
eleventyConfig.addPlugin(stoaCalendar, { set, siteUrl, producer, resolveSource })
eleventyConfig.addPlugin(stoaSearchIndex, { kinds, entries, badges })
```

The calendar plugin is in `stoa-calendar` and the search index plugin in `stoa-site`. Both write virtual `.11ty.js` templates. If the site's configuration restricts `templateFormats`, include `'11ty.js'` in that list so feeds and the search index are emitted. The exported `StoaEleventyConfig` describes only the plugin-facing methods, so a site's Eleventy `UserConfig` is accepted directly. `addTemplate` is optional in this structural type because published Eleventy types can omit it; feed and index plugins check for it at runtime and require Eleventy 3.1 or later. No Eleventy runtime dependency is added.

In `stoa-site`, the Command Bar's markup comes from `renderCommandBar(config)`, whose configuration sets the placeholder, the kinds an empty query offers, the kinds whose code the badge already shows, and the results per group. A site served from a folder rather than a host's root sets `base` to that folder (`/docs/`, say): the index and every result's root-relative URL resolve against it. The site's index entries carry badges as `b: ['<group>:<code>']`, which the index's `badges[group][code]` turns into ready-made HTML.

## Composite TypeScript renderer and plugin imports

A TypeScript consumer with `composite: true` that imports a unit's `render.js` must explicitly include that JavaScript file and its transitive source dependencies. With `allowJs: true`, omitting `render.js` or its `internal/html.js` import from `include` causes TS6307 even though TypeScript resolves the import. Merge these entries with the site's existing inputs; retain the DOM libraries required by browser-facing types:

```json
{
  "compilerOptions": { "composite": true, "allowJs": true, "lib": ["ES2024", "DOM", "DOM.Iterable"] },
  "include": [
    "src/**/*",
    "packages/stoa-review/src/diagram-viewer/render.js",
    "packages/stoa/src/internal/html.js"
  ]
}
```

Eleventy plugins also import the type-only `src/internal/eleventy.js` through JSDoc. A composite site must name it in `include` even though it adds no runtime dependency. For example, an Issues List plugin integration includes `packages/stoa-review/src/issues-list/**/*.js`, `packages/stoa/src/internal/html.js` and `packages/stoa/src/internal/eleventy.js`.

For another renderer or plugin, include its own transitive helpers too, or include `packages/stoa*/src/**/*.js` when the consumer can type-check the whole source tree. The browser's published import-map subset and the build's TypeScript inputs serve separate purposes.

## Extension points

A consuming site shapes Stoa only through these, whichever packages it vendors,, and never by editing the vendored copy. Anything else it needs goes upstream as a record on Stoa's roadmap.

- **Tokens.** Every unit reads only `--stoa-*` custom properties. `styles/tokens.css` defines them from hue and chroma anchors (`--stoa-h-*`, `--stoa-c-*`) with light and dark appearances, and the Header has its own (`--stoa-header-bg`, `-fg`, `-border`, `-gap`, `-pad`, `-height`, and the control size, edge, fill, hover and pressed tokens). A site sets them in `:root`.
- **The `stoa-bridge` layer.** Each package's `styles/index.css` imports its stylesheets in the layers `stoa-base`, `stoa-bridge` and `stoa-components`. A site that has its own tokens maps them to `--stoa-*` in `stoa-bridge`; `styles/bridge-shadcn.css` is that mapping for shadcn-style tokens and is not imported by default.
- **Render configuration.** The build-time `render*()` functions and Eleventy plugins take a configuration object: the Header's brand, nav, `collapseAt`, `current`, `identity` and `identityLinks`; the Command Bar's placeholder, `emptyKinds`, `base` and `sites`; the Search Index's `kinds`, `entries` and `badges`; the Page Foot's `resolveSource`, `canonicalNote` and `headings`; the Calendar plugin's `feeds` and calendar selection; the Filter Bar's `valueSeparator` and `hideDone`; and the Theme Engine's `system` and `offer`.
- **Slots.** The Header takes trusted build HTML in named slots: `search` (`compact` and `full`), `tools`, `theme`, `appearance`, `prefs` and `end`. The Header draws `tools`, `theme` and `appearance` in a fixed order in the row, and `prefs` and `end` in the folding panel.
- **Site adapters.** The Filter Bar's `parseQuery` and `matches` leave hiding, counting and URL updates to the site, and the Theme Engine leaves its identities, CSS, icons and persistence policy to it.
- **Attributes and events.** Elements take their documented attributes (the Side Menu's `mode`, `side` and `storage-key`, the Filter Bar's `value-separator`) and fire the events set out under Lifecycle and events, such as `stoa-filter-change`, `stoa-theme-change` and `stoa-calendar-select`.
- **The Header's layout.** The Header's `layout` configuration and its `--stoa-header-*` tokens set how it is laid out, so a site never edits the vendored Header. `layout.panel` is `stack` (the default: the folded links stack in the page's flow) or `beneath` (one line, the panel opening under the row over the page, `fullWidthBelow` wide at the full row); `layout.groups` is `menu` (default) or `inline`, with `groupNames` `visible` or `assistive`; `layout.burger` is `text` or `icon`; and `layout.bands` lists `{ from, below, tokens }` container-width ranges in which tokens take other values, so a site has as many breakpoints as it needs beyond `collapseAt`. `brand.lockup` draws the logo, the site's own name (a child marked `data-header-brand-name`) and the tag as a grid. The tokens (frame, row, gaps, links, current link, group toggle and menu, brand, logo, tag, lockup, burger, separator, search and panel) each default to the Header's own rendering, so a site sets only what differs. A rule of a site's own in a later layer beats the component-layer tokens, so a global rule such as `.site a` or `.site button` must exclude the Header (for example `:where(:not(.stoa-header__links a))`), or it overrides the tokens. Details are in the stoa-site README's Header frame section.

### Sync and verify

A site's own styles go in its own layer or selectors after Stoa's, never in the vendored copy, and the site's `AGENTS.md` carries the sync rule word for word:

> `packages/stoa*/` are vendored copies of `packages-stoa` at the one release in `stoa-lock.json`, which lists the packages the site uses. Never edit it here. Change it upstream first, as a request to the Stoa keeper or in that repository where your brief allows, then re-vendor with `bun run self:stoa:sync`. `self:stoa:verify` fails the build on any local edit or unlisted Stoa folder; `self:stoa:drift` shows what upstream has changed since, to accept with `sync` or reject with `defer`.

A site that also vendors the built Storybook adds this line to that paragraph:

> The folder `<folder>` is Stoa's built Storybook at the same release, built by `self:stoa:sync` and locked in `stoa-lock.json`; never edit it here, and change a story upstream, then re-sync.

Run `verify` in `test` and list `stoa-lock.json` in Turborepo's `globalDependencies`, as Consumer build inputs and Vendoring below set out.

## Consumer build inputs

The vendored copies are not workspaces, so Turborepo does not automatically invalidate other workspaces when it changes. Add `stoa-lock.json` to the root `turbo.json` global dependencies (merge with existing entries):

```json
{ "globalDependencies": ["stoa-lock.json"] }
```

Every sync changes that lock, invalidating cached tasks across the repository. Keep `self:stoa:verify` in the build so hand edits cannot bypass the lock.

A Node-typed build importing theme renderers also checks `theme-engine/core.js`, whose JSDoc names `HTMLElement`. Include `"DOM"` in `compilerOptions.lib` alongside the site's ES library (and `"DOM.Iterable"` when checking browser modules). This adds type declarations only; the pure build renderers do not require a browser at runtime.

## Vendoring

For a first vendor, start with a clean consumer checkout and an existing local Stoa checkout at the intended release. There is no tool in the consumer yet: invoke the upstream tool by its absolute path from the consumer root. Set `STOA_CHECKOUT` when the upstream checkout is not the default: the first that exists of the sibling `../packages-stoa`, `../../ki/packages-stoa` (the estate layout, `~/kis/<territory>/<repo>` beside `~/kis/ki/packages-stoa`) and the old `../../knowledge-islands/packages-stoa`. Name every package the site uses; the base `stoa` is always included.

```sh
STOA_CHECKOUT=/path/to/packages-stoa \
  bun /path/to/packages-stoa/packages/stoa/tooling/stoa.js sync --packages stoa,stoa-site --to <version> --no-commit
```

This writes each listed `packages/<name>/` tree and `stoa-lock.json`. Review them, add the scripts below and the repository's required vendoring rule, run `verify`, and commit those explicit paths with the adoption setup. Do not hand-edit a vendored package. Subsequent syncs use its local tool (`packages/stoa/tooling/stoa.js`); no build fetches upstream. A sync without `--packages` keeps the packages the lock already lists; `--packages` adds or drops packages, and a package taken out of the list has its folder removed.

**Migrating a version 1 lock.** A site that vendored the single package before the split has a version 1 lock and one `packages/stoa/` folder holding every unit. `sync` reads that lock and writes a version 2 lock. Because the old tool in the site cannot split packages, run the first migration from the checkout, naming the packages the site's imports need:

```sh
bun ../packages-stoa/packages/stoa/tooling/stoa.js sync --packages stoa,stoa-site
```

It replaces `packages/stoa/` with the base alone and adds the listed packages beside it. Then move the site's imports from `packages/stoa/src/<unit>/...` to the package that now holds the unit (the READMEs list them), load each package's `styles/index.css` after the base's, and run `verify`. Until that first sync, a version 1 lock still verifies and diffs as before.

**The built Storybook.** A site that serves Stoa's Storybook (the replacement for the old workbench, ADR-STOA-058) vendors and locks it with the packages, as ADR-STOA-070 sets out. Stoa commits nothing built: `sync` builds the Storybook of the tagged tree, offline, from the checkout's installed dependencies. The checkout needs `node` and `bun install` run at that tag's `bun.lock`; a sync from one that is not so prepared stops before it writes anything.

```sh
bun run self:stoa:sync --to <version> --storybook public/stoa/storybook
```

The folder is the site's own choice, inside the site and outside `packages/`. It is built at the same release and commit as the packages, and `stoa-lock.json` records it as a `storybook` entry: the folder, release, commit, date, a SHA-256 of every file and one content hash. A later `sync` keeps the folder and rebuilds it at the new release; `--storybook <other-folder>` moves it, and `--no-storybook` drops it and its entry. `verify` fails on a modified, missing or extra file in the folder, offline. `drift` reports the Storybook behind when `apps/storybook`, `packages/` (apart from tests and `packages/boundaries/`) or `bun.lock` changed since its commit, and a `defer` of the release covers it. `diff` writes no patch for it: it is built output, so a change goes upstream and a `sync` brings it back. A story is framed by its Storybook id as `<folder>/iframe.html?id=<story-id>&viewMode=story`, not the old workbench's `story.html#<story>`, and the whole Storybook opens at `<folder>/index.html`. A site's own old tool that rewrites the lock drops the `storybook` entry, so run the first `--storybook` sync with the checkout's tool, as the version 1 migration above does.

A consuming site adds these scripts to its root `package.json`:

```json
"self:stoa:verify": "bun packages/stoa/tooling/stoa.js verify",
"self:stoa:drift": "bun packages/stoa/tooling/stoa.js drift",
"self:stoa:sync": "bun packages/stoa/tooling/stoa.js sync",
"self:stoa:defer": "bun packages/stoa/tooling/stoa.js defer",
"self:stoa:diff": "bun packages/stoa/tooling/stoa.js diff"
```

| Script | What it does |
| --- | --- |
| `verify` | Offline. Recomputes the digest of every file of every listed package against `stoa-lock.json`, and fails on any modified, missing or extra file, or on an unlisted `packages/stoa*` folder; the same for the Storybook folder the lock names. Run it in `test`, before each commit and in the hosted build. |
| `drift` | Reads a local checkout of Stoa, `../packages-stoa` or `STOA_CHECKOUT`, and lists the changelog entries and files changed in the listed packages since the vendored revision (and, for a locked Storybook, the files that build it), marking a `main` that is a snapshot after its release and showing its `Unreleased` entries. It exits 1 when the copy is behind and that release is not deferred. It never fetches. |
| `sync [--packages <a,b>] [--to <version>] [--storybook <folder> \| --no-storybook] [--no-commit] [--co-author "Name <email>"]` | Accepts a release: copies the packages from the checkout's `main`, or from tag `v<version>`, rewrites the lock, and commits both paths as `chore(stoa): vendor packages-stoa v<version>`. With `--storybook` it also builds the Storybook of that revision into the folder and locks it; with a `storybook` entry in the lock it keeps and rebuilds the folder. |
| `defer <version> --reason "<why>" [--by <name>]` | Rejects a release on record. `drift` then reports "behind, deferred" and passes. When the checkout's `main` carries that release, the deferral records its commit and covers only that snapshot, so a later change under the same release fails `drift` again. A deferral without a `revision` covers the whole release. |
| `diff` | Writes the copies' local edits as a patch against the vendored revision, with Stoa's paths, for a change request. |

For subsequent agent-run syncs, replace the example identity with the actual model name and email from the launch record or runtime:

```sh
bun run self:stoa:sync --to <version> --co-author "Actual model <model@example.invalid>"
```

Human-run syncs may omit the trailer. The tool does not infer an identity from the environment. The first-vendor example above uses `--no-commit` so its reviewed adoption commit supplies attribution separately.

An agent making a sync commit supplies `--co-author "<actual model> <model-email>"` with its real attribution, or uses `--no-commit` and makes the reviewed commit itself. The tool validates the supplied identity and adds a `Co-authored-by` trailer; it never invents a model identity for human use.

`stoa-lock.json` follows the shape of `skills-lock.json`. One lock covers every package, which share one release; a package's `test/` folder is never vendored or locked. The optional `storybook` entry is present only for a site that vendors the built Storybook:

```json
{
  "version": 2,
  "source": "packages-stoa",
  "release": "0.64.2",
  "revision": "<Stoa commit>",
  "vendored": "2026-12-06",
  "packages": ["stoa", "stoa-site"],
  "files": {
    "stoa": { "src/theme-engine/index.js": "<sha-256>" },
    "stoa-site": { "src/header/index.js": "<sha-256>" }
  },
  "storybook": {
    "path": "public/stoa/storybook",
    "release": "0.64.2",
    "revision": "<Stoa commit>",
    "vendored": "2026-12-06",
    "hash": "<sha-256 over every path and digest>",
    "files": { "index.html": "<sha-256>", "iframe.html": "<sha-256>" }
  },
  "deferred": [{ "version": "0.64.2", "revision": "<Stoa commit>", "reason": "<why>", "decidedBy": "<name>", "date": "2026-12-10" }]
}
```

## Tests

Each package keeps its tests in its own `test/` folder, run by `bun test test` there; `test/` is never vendored. `packages/boundaries` holds the checks that span packages (the import graph, the manifests, the cascade order) and the vendoring tools' tests against throwaway Git repositories.

## Theme Engine

The engine owns theme semantics, resolution and controls; a theme may change any design token, a palette changes colour only, and the bundled themes are palettes. Your site owns its identities, CSS, icons and offer. One system is active per document. Import `src/theme-engine/index.js` in a build; in the browser use the runtime entry `src/theme-engine/engine.js` and the controls in `src/theme-engine/element.js`.

```js
const config = {
  system: {
    id: 'my-scheme',
    themes: [{ id: 'calm', name: 'Calm' }, { id: 'bright', name: 'Bright' }],
    keyPrefix: 'my-scheme-',
    appearance: { default: 'system' },
    axes: [{
      id: 'palette', attribute: 'data-palette', label: 'Palette',
      default: 'exact',
      values: [{ id: 'exact', label: 'Exact' }, { id: 'tuned', label: 'Tuned' }]
    }],
    previousKeys: { theme: 'theme' },
    retiredKeys: [],
    themeColor: true
  },
  offer: { themes: ['calm', 'bright'], default: 'calm', axes: { palette: { show: true } } }
}
// Every key is the keyPrefix plus a name: my-scheme-theme, my-scheme-appearance, my-scheme-appearance-phase,
// my-scheme-appearance-place and my-scheme-palette. previousKeys moves a reader's choice from an older key once.
const prepaint = await renderThemePrepaint(config)
// Put prepaint.html first in head, before any stylesheet.
// A CSP script-src hash source is `'${prepaint.hash}'` (including quotes).
const menu = renderThemeEngineMenu(config, { foot: renderAxisSwitch(config, 'palette') })
const appearance = renderAppearanceSwitch(config)
```

The generator returns `{ script, hash, html }`. The hash covers the exact inline script bytes, without its tags. HTML also includes one `application/json` block with id `stoa-theme-config`. Include it once. The generated script and runtime use the same resolution and attribute functions. Keep inline output unchanged if using its CSP hash. The generated menu/control styles also need your site's normal CSP style policy; script hashing alone does not authorise inline styles.

```js
import { initStoaTheme, stoaTheme } from './stoa/src/theme-engine/engine.js'
import { defineStoaAppearanceSwitch, defineStoaAxisSwitch } from './stoa/src/theme-engine/element.js'
import { defineStoaThemeMenu } from './stoa/src/theme-menu/element.js'
initStoaTheme() // read the generated JSON after head/styles exist (a deferred module)
defineStoaThemeMenu()
defineStoaAppearanceSwitch()
defineStoaAxisSwitch()
stoaTheme.set({ appearancePreference: 'system' })
```

`state` is a snapshot of `{ theme, appearance, appearancePreference, axes }`; `offer` and `system` are snapshots too. `set(partial)` returns whether its cancellable request was accepted. `destroy()` removes engine listeners before intentional replacement; a second active system is rejected. Configuration is fixed at initialisation. Controls use the singleton. `StoaThemeEngine` is exported for isolated hosts/tests; do not create multiple active engines on one document.

The default palette attribute is `data-theme`; a system can choose another `data-*` name. `data-appearance` is resolved light/dark; `data-appearance-preference` is system/light/dark. Axis attributes are registry-defined. Keys and attributes must be unique; retired keys cannot overlap live keys. Invalid stored identities, preferences or axes fall back to the offered default. Hidden axes stay at their offered default (or the system default), ignoring stored/requested values. Storage access is guarded; disabled storage leaves controls usable. Other tabs' relevant storage changes, including clears, reload the stored choices. OS changes affect the resolved mode only while preference is system.

Requests and application are separate events on `document`. `stoa-theme-change` is cancellable, bubbles, and has `{ theme?, appearancePreference?, axes?, previous }`, where `previous` is the full state. External controls may dispatch it directly; external dispatch is applied after propagation in a microtask so all listeners can cancel. `set()` and built-in controls dispatch the request synchronously. `stoa-theme-applied` is non-cancellable, does not bubble, and has `{ theme, appearance, appearancePreference, axes, cause }`. Causes are `choice`, `system`, `storage`, `load`; attributes and optional theme-color metadata are updated before notification. These are light-DOM events, not composed. Charts should observe application. A temporary site shim can re-fire its old theme event from this notification.

The Theme Menu keeps its standalone behaviour when no engine is active, including its existing host-targeted request and string `previous`. With an engine it delegates to `stoaTheme.set()` and uses the engine's keys; legacy menu `storageKey` is ignored. Use `renderThemeEngineMenu()` to derive the menu from the offer. Its foot ends with Reset to default, which calls `stoaTheme.reset()`: the reader's theme, appearance, held phase and axis choices are forgotten and the site's defaults apply (a shared place stays). Pass `reset: false` to leave it out. Appearance and Palette in one panel: `renderThemeEngineMenu(config, { appearance: true })` puts the Appearance picker (System, Light, Dark and, where Solar is offered, Solar) at the head of the panel, above the Palette control, for a site with no Appearance Switch of its own. Where `solar` is configured and offered, the panel also holds Solar's own controls (Follow the sun, or Fix to a period and hold one on the Sun Dial's ring, with today's sunrise and sunset; the choice is a radio group and the knob is named Period to hold), hidden until Solar is selected; while it is, they replace the Palette control (the list, its heading and swatch tags), and choosing System, Light or Dark brings the Palette control back. Solar chooses the appearance and supplies the solar phase; it never sets the palette. Each choice (appearance, held period, palette) is stored apart, so switching back restores it. The keyboard opens the panel on the current palette, or on the first Solar control while those show; Tab moves between the Appearance picker, the controls and Reset to default, and Escape closes it. The menu trigger (disabled) and the appearance/axis groups render `data-needs-script`: shown from the first paint where scripts run, not shown without them, and hidden by their script when not functional. Switches use labelled groups, named buttons with tooltips and `aria-pressed`; their generated style follows root attributes before upgrade. Their configuration attributes are not observed: configure before connection, or reconnect after a change.

Your CSS adapter maps required fields in both appearances to `--stoa-*` properties in `stoa-bridge`, or uses `styles/bridge-shadcn.css` for shadcn-style fields. The full required list is exported as `REQUIRED_THEME_FIELDS`. Brand and brand foreground default to primary; brand backdrop defaults to background. Shape, fonts, depth, status and calendar defaults come from `tokens.css`. Every system must paint its default on bare `:root`, and follow `prefers-color-scheme` under `:root:not([data-appearance])`, for no-script readers. Status and calendar colours can vary by mode only, never theme or axis.

Call `checkThemeSystem({ system, offer, resolve, hueTolerance })` in site tests. It returns `{ valid, issues }`, with theme, appearance, axes, field, issue and optional contrast ratio for each failure. The resolver accepts `{ theme, appearance, axes }` and returns a record keyed by full property name, each value `{ rgb: [r, g, b], hue }`: opaque sRGB channels in 0..1 and perceptual hue in degrees, or null for achromatic colours. Resolve inherited Stoa meaning fields too. CSS parsing, alpha compositing and conversion to these values belong in the adapter. The explicit hue tolerance is in degrees (0..180). The checker visits all system identities (even unoffered ones), both appearances and every axis combination, measures foreground/surface pairs, muted on background/card, primary on background, ring, status and calendar text/soft pairs, checks hue wraparound and meaning invariance. Text uses 4.5:1, ring 3:1; site-specific large-text pairs can use `themeContrast()` with 3:1 in the site's additional checks.

## Table scroll

Mark the box around a wide table with `data-stoa-table-scroll`, and load `styles/index.css` or `styles/table-scroll.css`. The box then scrolls its table sideways, so without script the whole table is still readable. Call `enhanceTableScroll(root?)` from `stoa/table-scroll` once the markup exists, and it marks each box: `data-stoa-overflow` while the table is wider than the box, `data-stoa-scrolled` once it has moved from the left edge, and `data-stoa-more` while more lies to the right. While the box overflows, the style fixes the first column (body cells in `--stoa-table-scroll-bg`, the header cell in `--stoa-table-scroll-head-bg`), draws a shadow beside it once the table has moved under it (`--stoa-table-scroll-shadow`) and fades the right edge while more lies beyond (`--stoa-table-scroll-fade`). It follows scrolling and resizing; the returned function stops following. A box added later needs another call, and calling twice for one box does nothing. `tableScrollState({ scrollWidth, clientWidth, scrollLeft })` gives the three states as a pure function. The unit is its own and does not extend the Issues List or Filter Bar tables, which a site may put in a marked box. It sets nothing on the table, so a site keeps its own table styles and gives no cell a background of its own beyond the fixed column.

`<stoa-table-scroll>` (`defineStoaTableScroll()`, from `stoa/table-scroll`) is the same box as a thin element: write the table inside it and it scrolls without script, and once upgraded it carries the attribute, follows its own scrolling and resizing and marks the three states, with no call to `enhanceTableScroll`. Disconnecting stops that and takes back an attribute the element added. The attribute and `enhanceTableScroll` work as before, and the element is for pages that write their markup as elements.

## Icons

Import `renderIcon`, `inlineIcons`, `hydrateIcons` and `ICON_NAMES` from `stoa/icons` (or the vendored `src/icons/index.js`). `renderIcon('search', {className: 'my-icon', size: 20})` emits a complete decorative Phosphor Duotone SVG. The containing control owns its accessible name. Unknown names fail rather than disappear; add semantic mappings centrally in `src/icons/mapping.js` before using a new name. Caller-supplied trusted artwork remains possible in Header slots.

The foreground uses `currentColor`. The secondary geometry follows the same `currentColor` at `--stoa-icon-secondary-opacity`, which defaults to the upstream 0.2, so it stays visible and quiet in every palette and appearance; tune the opacity per surface (a header, a page, a dark page) rather than per palette. Set `--stoa-icon-secondary` to give the secondary layer a colour of its own where an icon should carry a hue, such as a theme's row in a menu. Load `styles/index.css` or `styles/icons.css`. `{state: true}` opts into filled active navigation, selected/checked or pressed controls through their ARIA state. Disabled, hover and expanded alone do not fill. `{weight: 'fill'}` is a deliberate fixed-state exception. `inlineIcons` and `hydrateIcons` handle site-owned `i[data-stoa-icon]` placeholders; Stoa units already emit SVG and need no hydration library. Keep any local classes when migrating legacy adapters.

`bun packages/stoa/tooling/icons.js` regenerates the vendored subset and MIT licence from the locked build-only `@phosphor-icons/core` dependency. Sites neither install nor fetch the icon family. Add a semantic alias, regenerate, and verify the renderers and the Storybook before releasing. A future family switch changes this shared module and mapping rather than site templates.

## Shared small parts

Small parts that larger units share, in `styles/parts.css` (imported by `styles/index.css`; a site that lists Stoa's CSS files individually must add it, after `switch.css`), built to the look of Atrium's parts of the same name (Canon's shared small parts rule); a unit adds its own class beside them for where the part sits, never for how it looks.

- The field (`.stoa-field`) is one framed box `--stoa-control-size` (26px) high, with an optional icon (`__icon`), a name inside the frame (`__label`) and the bare native input (`__input`). Hover and focus change an edge or an outline, never the box. The Filter Bar's search box and the Site Map's filter are fields.
- The chip (`.stoa-chip`) is a small labelled value: an optional field name (`__field`, drawn with a colon), its text (`__text`) and an optional remove button (`__remove`). `.stoa-chip--choice` is a chip that toggles a value: a button with `aria-pressed`, so the chosen one is never shown by colour alone, and kept visible in forced colours. The Filter Bar's filters are chips and its quick filters are choice chips.
- The tooltip (`.stoa-tip`, with `__bubble`) is the visible name of an icon-only control, in place of the browser's native `title`: `<span class="stoa-tip"><button aria-label="Name" aria-describedby="id">…</button><span class="stoa-tip__bubble" role="tooltip" id="id">Name</span></span>`. The control keeps its accessible name and the bubble describes it. It shows on hover and on keyboard focus (`:focus-visible`), stays while the pointer is over it, and Escape dismisses it until the reader leaves and comes back. The bubble is fixed, so a scrolling box never clips it, and `initTooltips()` (from `stoa/tooltip`, idempotent) places it inside the viewport; `renderTipBubble(id, text)` writes the bubble and `tipFor(control, text, id)` wraps a control built in the DOM. The Filter Bar's Quick filters, Filter help and Close help buttons and each pill's remove button use it. It needs script; the Filter Bar is hidden without it.
- `--stoa-control-size` (26px) is the one height of a control and a field. The Header's own 36px controls are its approved exception and do not read it.
- Cards in one row share one height (the Site Map's sister sites, the Status Dashboard's cards): the tallest sets it and the others fill it.

## Spacing and switches

`--stoa-bar-gap` (1.5rem, the page padding's step) is the space between a bar and the section heading or content beneath it. A bar is a filter bar, a search bar or any toolbar-like card; each leaves `--stoa-bar-gap` below itself (the Filter Bar, the Site Map's filter), and a site's own bar takes `margin-block-end: var(--stoa-bar-gap)`. A site changes the space by setting the token once.

A control that switches what a page shows is one of two shared forms, in `styles/switch.css`:

- A segmented control (`.stoa-segmented` with `.stoa-segmented__option` buttons) redraws the same view: the Calendar's Months, Runway, List and Gantt, the Status Dashboard's Current and Over time, the Gantt's zoom and trace, the Appearance Switch and axis switch, the Sun Dial's modes. It is `role="group"` with a label, and the chosen option is `aria-pressed="true"`, raised as a chip on a muted track. The chip sits an even inset inside the track on every side and its corner is concentric with the track's: `--stoa-segmented-inset` (3px), `--stoa-segmented-border` (1px) and `--stoa-segmented-radius` set the geometry, and the chip's radius is the track's less the border and the inset. The icon form (`.stoa-segmented--icons`, as the Header's Appearance Switch) has square options of `--stoa-segmented-icon`, the track's radius following from it so each chip is a circle. Every option is a tab stop; Space and Enter choose.
- Folder tabs (`.stoa-tabs` with `.stoa-tabs__tab` buttons and `.stoa-tabs__panel` panels) switch between separate panels: the Plan's Overview and Gantt. It is `role="tablist"`, each tab `role="tab"` with `aria-selected` and `aria-controls`, and the chosen tab is joined to its panel with no rule between them. One tab is a tab stop; the arrow keys, Home and End move between tabs.

The Calendar, Plan and Review units rely on the base `stoa` sheet for their switch look: a site that loads a unit's CSS without `stoa/styles` loses the segmented and folder-tab looks, so it must load the base sheet. A bar inside a flex or grid container that has its own `gap` adds the two, so such a container should set `gap: 0` on that axis or leave the spacing to the bar.

A unit adds its own class beside these for where the control sits (such as `.cal-tabs`), never for how it looks. The Appearance Switch's icon form and the toggles that open or close one thing (Critical path, Full view, the Filter Bar's quick filters) are not switches and keep their own looks.

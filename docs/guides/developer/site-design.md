# Site design

How to design or change a page of the Knowledge Islands website so it looks and behaves like the rest. After reading this you can pick the right tokens, classes and layout for a page and know which checks to run. The values live in the token source, `apps/site/src/assets/css/ki-design/tokens.css` (vendored from Tessera), with the site's own aliases in `apps/site/src/assets/css/tokens.css`; the checks and the tests win where they disagree with this guide.

The design system folder, `docs/design/design-system/`, holds the token map (`site-tokens.design.md`), the components document (`site-components.design.md`) and the design book (`site-design-book.design.md`). [Site interface](site-interface.md) gives the structure of the site and its patterns, and [Prose styling](prose-styling.md) the rules for Markdown pages. The guide names no projection of the design system, because the site publishes none outside this repository.

## Principles

- **One fixed light appearance.** The site is branded. The base layout sets the light appearance on the root, the stylesheet holds no dark page rules, and the header offers no theme selector. A navy surface, such as the header, the footer and the hero, carries the dark appearance in its template, so the dark roles apply inside it.
- **Hairlines, not shadows.** A card is a faint paper wash with one hairline. Elevation is a hairline and a change of surface, never blur.
- **Name a role, never a colour.** CSS and templates use `var(--color-*)` or a Tailwind utility from the theme, and a page role such as `--color-inset` where one exists. A literal colour in a new rule is a defect.
- **Compose, do not restyle.** `main.css` composes tokens into classes. A page takes a class from the components document before it adds a rule, and a Markdown page takes its looks from `.prose-ki` and adds no inline style.
- **Everything reads without script.** Pages render and navigate fully without JavaScript; `apps/site/src/assets/js/site.js` only adds behaviour.
- **Never edit a vendored layer.** `ki-design/`, `packages/tessera-*` and `packages/stoa` are refreshed from upstream under their locks.

## Colour

- Chrome and text: `--color-paper`, `--color-ink`, `--color-muted`, `--color-rule` and `--color-boundary` follow the surface's appearance. Use them for backgrounds, text and hairlines.
- Selection and links: `--color-accent`, drawn from the surface's roles, with a 2 px focus outline in the same role.
- Call to action: the gold of the brand palette, `--color-gold`, with navy text. One brass button per view.
- Meaning: `--color-ok`, `--color-warn`, `--color-bad` and `--color-teal`, with the matching `--color-wash-*` for backgrounds. A status also carries a word, so colour is never its only carrier.
- Section bands: parchment, mist, ocean or navy, through `.section-parchment`, `.section-mist`, `.section-ocean` and `.section-navy`. Alternate bands so adjacent sections read apart.
- Terrain: the `--color-terrain-*` and `--color-tile-water` tokens belong to the Field Guide's map symbols and the Arcadia chart.

## Type

| Use | Class or element | Face | Notes |
| --- | --- | --- | --- |
| Page title | `h1`, or `.display-xl` | Display (Cormorant Garamond) | Fluid size; balanced wrapping |
| Section heading | `h2`, or `.display-l`, `.display-m` | Display | Fluid sizes |
| Card or sub heading | `.display-s`, `.display-xs` | Display | Fixed sizes; the display face is for 24 px and up |
| Smaller headings | `h3`, `h4` | Body (Inter) | Weight 600 |
| Kicker | `.kicker` | Small caps (Cormorant SC) | Lowercase text, gold text colour |
| Label | `.label`, `.label-caps` | Small caps, or body uppercase | |
| Lead | `.lead` | Body | Muted; 60 ch measure |
| Body | `.prose-ki`, `p` | Body | 65 ch measure |
| Meta and captions | `.meta`, `.caption-xs`, `.caption-sm`, `.caption-md` | Body | Muted |

Code and monospace use the monospace token stack. The fonts load from Google Fonts in the base layout.

## Layout

- A hand-built page is a stack of `.section` bands, each with a `.page-container` (72 rem wide with the gutter token) inside, and a `.section-head` for a centred heading. `.section` pads 6 rem above and below, 4 rem from 900 px down.
- A Markdown page uses `layouts/page.njk`: a parchment band, a 64 rem container and a `.prose-ki` article.
- Columns are `.grid-2col`, `.grid-3col`, `.grid-sidebar`, `.grid-5col` and `.cards-4`; each collapses to one column at phone width, `.cards-4` to two first.
- The header shows the full navigation from 1001 px. Below that the groups fold into the Menu (a `<details>`), and below 360 px the header row tightens further.
- Breakpoints in `main.css` are at 1100, 1000, 900, 768, 720, 600, 460 and 360 px. The site is responsive, and the header test measures it down to 320 px.

## Components

The components document lists every class, partial, layout and macro, sorted by atomic design, with what each owns and does not own. Reach for an existing atom or molecule before a new class, and add a new class to that document in the same change. Glyphs come from `kiGlyph(name, size, label)`, which draws the Tessera glyph sprite; use it rather than the older `kiIcon` macro for new work.

## Showing state

| State | How it looks | Second carrier |
| --- | --- | --- |
| Current page in navigation | The navigation link marked by `aria-current="page"` | The attribute itself, for assistive technology |
| Pressed chip or toggle | `aria-pressed="true"` styling | The attribute |
| Journey rail current step | The current badge is marked | The step's number and title |
| Status badge (Official, Agreed) | Badge colour role | The status word in the badge |
| Keyboard focus | A 2 px outline in the accent role, offset 2 px | The outline's shape |
| Motion off | Reduced motion removes transitions on buttons and cards and the lamp flicker | Not applicable |

## Interaction and accessibility

- A skip link is the first focusable element, and `<main>` carries the `main` id it targets.
- The compact Menu is a `<details>`, so it opens and closes without script; `site.js` adds Escape to close and returns focus to its summary.
- Filter chips are buttons with `aria-pressed`. Without script the filter row is hidden and every group shows.
- A glyph with no label is decorative (`aria-hidden`); one that carries meaning is given a label.
- Buttons keep a minimum height of 48 px, text links with an arrow 44 px and filter chips 40 px.
- Tessera's accessibility specification holds the contrast floors the palette meets. The site has no contrast test of its own yet.

## Enhancement

- Without script: every page, the navigation, the Menu, the Field Guide with every group shown, and the Stoa pages' captions and links to the workbench.
- With script (`site.js`): Escape closes the Menu; the Field Guide filter; and the Stoa story frames, which start in the light appearance, size themselves to their story and offer a theme choice and a light or dark mode button.
- The Stoa story frames are same-origin frames of the vendored Storybook at `/stoa/workbench/`. The site does not run Stoa's Theme Engine on its own pages.
- The site keeps no reader preference: it stores nothing in the browser.

## Words

Sentence case for headings, buttons and labels, British English, and plain words. Page copy follows the voice of the pages around it and [Deciding what this site publishes](what-to-publish.md). A heading says what the section is about.

## Before you merge

Run these from the repository root unless a command says otherwise:

```bash
bun run ki:site:build                       # builds the site and runs every verify gate, including provenance and prose coverage
bun run --cwd apps/site test                # includes the branded-appearance check
(cd apps/site && HEADER_FIT=1 /usr/bin/lockf -k /tmp/sol-browser.lock bun test scripts/header-fit.test.ts)   # header geometry at the widths that matter (opt-in; needs a built dist and Chrome)
ki repo audit --skill ki-design-system --repo .
```

Then review by hand: the page at a phone width, a tablet width and a wide desktop; with script switched off; with the keyboard alone; and in both the light page and any navy surface it carries. If the page adds a class, update the components document. If a token's value needs to change, change it upstream in Tessera and re-vendor; do not edit the vendored copy.

## Known gaps

- `main.css` still holds some literal colour values in its own rules, which the rule above forbids for new work. They are replaced by tokens or page roles when a rule is next touched.
- `prose-styling.md` says colour rules are mirrored into a dark colour-scheme block; the site has one fixed appearance, so no such block is kept.
- There is no automated contrast check.

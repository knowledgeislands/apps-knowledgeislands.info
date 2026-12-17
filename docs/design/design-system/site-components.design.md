# Components

The components of the Knowledge Islands website, sorted by atomic design. The site has no component library of its own: it composes CSS classes in `apps/site/src/assets/css/main.css`, Nunjucks partials, layouts and macros under `apps/site/src/_includes/`, and pages under `apps/site/src/`. This document gives each part its signature, what it owns, what it does not own and its hand-offs. A signature is the contract later work builds to: names may be added, but not change meaning.

Class names are those of `main.css`. Values come from the tokens in [Tokens](site-tokens.design.md); no row repeats one. The patterns the pages follow, with their anatomy and rules, are in [Site interface](../../guides/developer/site-interface.md), and how to apply them is in [Site design](../../guides/developer/site-design.md).

## Contents

- [Tokens](#tokens)
- [Atoms](#atoms)
- [Molecules](#molecules)
- [Organisms](#organisms)
- [Templates](#templates)
- [Pages](#pages)
- [Not part of the site's own library](#not-part-of-the-sites-own-library)

## Tokens

Tokens are not components; they are held in [Tokens](site-tokens.design.md). Every class below reads them and defines none of its own colour.

## Atoms

| Component | Signature | Owns | Does not own | Hand-offs |
| --- | --- | --- | --- | --- |
| Display heading | `.display-xl`, `.display-l`, `.display-m`, `.display-s`, `.display-xs` on a heading element | Display face, weight, line height and the fluid size of each step; balanced wrapping | Heading level (the template chooses it); colour on a navy surface (the surface's roles) | Used by hero, section heads and cards |
| Page heading elements | `h1` to `h4` in `@layer base` | `h1` and `h2` in the display face; `h3` and `h4` in the body face, since the display face is for 24 px and up | Spacing (the container's) | Prose pages take them through `.prose-ki` |
| Kicker | `.kicker` | The small-caps lowercase label above a heading, in the text-gold colour | The heading it introduces | Section heads, hero copy, parchment panels |
| Label | `.label`, `.label-caps` | Small-caps label (`.label`) and uppercase tracked label (`.label-caps`) | Placement | Cards, tables, status keys |
| Lead | `.lead` | The larger muted opening paragraph and its measure | The heading above it | Section heads, hero copy |
| Meta and captions | `.meta`, `.caption-xs`, `.caption-sm`, `.caption-md`, `.text-muted` | Small muted text sizes | Layout | Cards, tables, captions |
| Button | `.btn` with `.btn-brass` (primary gold), `.btn-outline` (boundary outline), `.btn-ghost`, `.btn-ghost-light`; `.btn-primary` is the older name for the brass look | Minimum tap height, padding, radius, focus-visible outline, 160 ms colour transition (off under reduced motion) | The label, the link target, how many are shown (one primary per view) | `.btn-row` groups them |
| Link with arrow | `.link-arrow` | Inline-flex link with a 44 px minimum height | Destination | Cards, section ends |
| Glyph | `kiGlyph(name, size, label)` macro, `.ki-glyph` | A Tessera line glyph drawn from the inline sprite `_includes/ki-design/glyphs.svg`: stroke in the current colour, decorative unless given a label | The glyph set (Tessera's icon layer) | Menu button, rail badges, cards |
| Symbol icon | `kiIcon(name, size)` macro | The older hand-drawn island, lighthouse, compass and similar icons, in the current colour | New work (the macro's own note says to prefer `kiGlyph`) | Philosophy and Model pages |
| Roundel | `.roundel`, `.compass-mark` | The logo roundel image and the compass mark | The image files (the vendored `tessera-assets`) | Header, footer, hero |
| Badge | `.badge`, `.badge-official`, `.badge-agreed` | Small status pill: size, radius, colour role | The status words, which are the second, non-colour carrier | Field Guide status key and symbol cards |
| Chip | `.chip` with `aria-pressed` | A filter button with a boundary outline and 40 px minimum height | What it filters (`site.js` toggles `hidden` on groups) | `.guide-filters` |
| Skip link | `.skip-link` | Hidden until focused; first element in `<body>` | The `#main` target (the base layout's) | Base layout |
| Divider and rules | `.brass-rule`, `.divider-gold`, `.rule-top`, `.dash-divide` | Hairline rules | Spacing around them | Hero, sections, tables |
| Lamp | `.lamp` | The 12 fps stepped flicker of a lit window; frame 0 under reduced motion | The chart it sits on | Home and Arcadia charts |

## Molecules

| Component | Signature | Owns | Does not own | Hand-offs |
| --- | --- | --- | --- | --- |
| Section head | `.section-head` (kicker, display heading, lead) | Centred measure and the space below | The words | Every section band |
| Card | `.card-ki`, `.card-dark`, with `.card-title`, `.card-heading`, `.card-text` | The faint paper wash (`--color-surface`), hairline, radius, padding | One hairline and no shadow: elevation is a change of surface; the card's content | `.cards-4`, `.grid-3col` |
| Parchment panel | `.deckle` | The hairline frame on paper | Its content | Home page |
| Hex badge | `.hexbadge` with `.hexframe`, `.rail-num` | The 56 by 64 px hexagon frame with a glyph or number; the current step is marked | The step's words | `.rail` |
| Symbol cell | `.sym` with `.sym-meta` | One symbol of the Field Guide: drawing, name, status badge | The symbol data (`src/_data/kiSymbols.ts`) | `.sym-grid` |
| Process card | `.process-card` with `.process-head`, `.process-icon`, `.process-title`, `.process-text`, `.process-note` | One process on the Model page | The process's content | Model page |
| Agent card and tool tile | `.agent-card`, `.tool-tile` | One agent role (Philosophy page) or tool (Model page) | The role's or tool's content | `.agent-grid`, `.tool-grid` |
| Dark callout | `.dark-callout` | A navy statement panel | The statement | Model page |
| Breadcrumb | `.crumbs` | The trail above a page title | The trail's links | `.page-head` |
| Status key | `.status-key` | The legend of badge meanings | The meanings | Field Guide |
| Story figure | `figure.stoa-story` with `.stoa-story__frame`, `.stoa-story__controls`, `.stoa-story__field`, `.stoa-story__select`, `.stoa-story__modes` | The frame of a live Stoa story, its caption and its theme and mode controls | The story (Stoa's Storybook); the shortcodes `stoaStory` and `stoaThemes` in `eleventy.config.ts` | Stoa docs pages, `site.js` |
| Provenance footer | `partials/sources.njk`, `partials/provided-by.njk`, `partials/section-contents.njk`, `partials/up-link.njk` | The sources table, the Provided by box, the section contents with next page, and the link up to the section | The `sources` frontmatter, the feature-area crosswalk and the docs-section data they read | Markdown layout |

## Organisms

| Component | Signature | Owns | Does not own | Hand-offs |
| --- | --- | --- | --- | --- |
| Site header | `partials/nav.njk`: `.site-header`, `.header-wrap`, `.brand`, `.site-nav` with `.nav-group` and `.nav-label`, `.header-cta`, `.nav-menu` (a `<details>`) with `.menu-panel` | The brand, the Voyage and Atlas groups, the one brass call to action, and the compact Menu below 1001 px; `aria-current="page"` on the current link | The nav entries and the call to action (`src/_data/site.ts`); no theme selector, since the site is branded | `site.js` closes the Menu on Escape; `header-fit.test.ts` measures it |
| Site footer | `partials/footer.njk`: `.site-footer`, `.foot-grid`, `.foot-base` | Brand, blurb, the two nav groups as lists, copyright and tagline | The entries (`site.ts`) | Base layout |
| Painted hero | `.painted-hero` with `.painted-hero-stage`, `.hero-painting`, `.hero-copy`, `.districts` | The full-bleed painting, the copy placed from the hero's own width, the scrim and the district list beneath | The painting (`paintingPicture` macro and `arcadiaPainting.json5`) | Home page |
| Painting hero | `.painting-hero`, `.painting-title`, `.painting-frame` | The Arcadia page's painting and its title | The caption and licence note (the page's) | Arcadia page |
| Journey rail | `.rail` with `.hexbadge`, `.rail-num` and `--rail-steps` | The joined row of steps; a vertical list at phone width | The steps, which are the canon sequence | Home page |
| Islands chart | `.islands-chart`, `.chart-islands`, `.arcadia-chart`, `.chart-map` | The chart drawn from Tessera's hex map renderer at sync time | The chart's data (`arcadiaArchipelago.json5`, `arcadiaSnapshot.json5`) | Arcadia page |
| Layers and cycle | `.layers`, `.layer`, `.cycle`, `.tide`, `.layer-stack`, `.cycle-steps`, `.capital-map` | The three-layer cross-section, the tide cycle (Home page) and the Capital's zone map (Philosophy page) | The text | Home and Philosophy pages |
| Model index | `.model-index`, `.model-index-section`, `.model-pillars` | The index of concepts on the Model page | The concepts | Model page |
| Table of contents | `.philosophy-toc` with `.toc-list`, `.toc-link` | The sticky contents of the Philosophy page | The headings it lists | Philosophy page |
| Symbol grid | `.sym-grid` with `.guide-section` and `.guide-filters` | The Field Guide's grouped grid and its filter row, hidden without script | The filter logic (`site.js`) | Field Guide |
| Prose | `.prose-ki`, `.prose-provenance`, `.prose-full` | Every Markdown element's type, spacing and colour; the 65 ch measure | Page structure | `layouts/page.njk`; `verify:prose` |

## Templates

| Component | Signature | Owns | Does not own | Hand-offs |
| --- | --- | --- | --- | --- |
| Base layout | `layouts/base.njk` | The root `data-appearance="light"` and `color-scheme`, the head (fonts, stylesheet, `site.js`, SEO), the glyph sprite, skip link, header, `<main id="main" class="site-main">` and footer | Page content | Every page |
| Page layout | `layouts/page.njk` | The Markdown page chrome: a parchment band, a 64 rem container, a `.prose-ki` article, then up link, section contents, Provided by box and sources | Page content and its `sources` | Docs, projects and guidance pages |
| Section bands | `.section` and `.section-pad` with `.section-parchment`, `.section-mist`, `.section-ocean`, `.section-navy` (and `.on-parchment`, `.on-mist`, `.on-navy`) | Full-bleed background, text colour and vertical padding of a band | The band's content | Hand-built `.njk` pages |
| Container and grids | `.page-container`, `.grid-2col`, `.grid-3col`, `.grid-sidebar`, `.grid-5col`, `.cards-4`, `.home-grid` | The 72 rem content width with the gutter, and the column layouts, each one column at phone width | The cells | Every band |
| Page head | `.page-head` with `.crumbs` (Field Guide); `.page-title` and `.page-lead` (Philosophy and Model) | The navy head of a page with its title and lead | The title | Field Guide, Philosophy, Model |

## Pages

| Page | Source | Composed from |
| --- | --- | --- |
| Home | `src/index.njk` | Painted hero, then bands for the three layers, the tide cycle, the home grid with its parchment panel, the wider archipelago on a lattice, the Arcadia band and the journey rail |
| Philosophy | `src/philosophy/index.njk` | Page head, sticky contents list, sections, the Capital map and agent cards |
| Model | `src/model/index.njk` | Page head, model index, process cards, tool tiles and a dark callout |
| Arcadia | `src/arcadia/index.njk` | Painting hero and the islands chart |
| Field Guide | `src/field-guide/index.njk` | Page head with breadcrumb, status key, chips and the symbol grid |
| Docs | `src/docs/index.njk`, the sections under `src/docs/<section>/` | Navy and mist bands with cards; Markdown pages in the page layout |
| Projects | `src/projects/index.njk`, `project.njk` | Navy and mist bands with cards; one page per project |
| Machine and route pages | `redirects.njk`, `robots.njk`, `sitemap.njk` | No visible design |

## Not part of the site's own library

- The Tessera layers (`packages/tessera-*`) and Stoa (`packages/stoa`) are vendored whole and never edited here; the site uses their tokens, glyphs, symbols, hex map renderer and assets, and two Stoa stylesheets whose classes no page uses yet.
- Stoa's built Storybook at `/stoa/workbench/` is served as built output and shown through the story figures above.

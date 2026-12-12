# Site interface

The interface of the Knowledge Islands website: how the site is structured, and the patterns its pages are built from. It was part of Tessera, the rendering kit in [`packages-tessera`](https://github.com/knowledgeislands/packages-tessera), until Kris decided on 12 December 2026 (TESSERA-EXTRACT a) that Tessera is a rendering kit only: the hex map, tiles, symbols, icons and art, and in time ready-made renderings. How a website is laid out and what its buttons and panels look like is the site's own business, so it is held here. The patterns are built from Tessera's tokens (`--paper`, `--rule`, `--boundary`, `--accent` and the type and space scales) and never restate their values.

Tessera's [colour](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/spec/colour.md), [typography](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/spec/typography.md) and [accessibility](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/spec/accessibility.md) specifications still hold the values and floors these patterns meet.

## Structure: the Voyage and the Atlas

The site has two halves ([GDR-KI-DESIGN-011](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/decisions/GDR-KI-DESIGN-011-voyage-and-atlas-site-navigation.md)). Navigation: **Philosophy · Model · Arcadia · Landscapes · Docs · Projects**, with **Enter Arcadia** as the one brass call to action. Stable routes (`/install/ki`, `/harness/bootstrap`, `/specifications/…`) never move.

| Half | Read how | Pages |
| --- | --- | --- |
| **Voyage** | Once, in order, to understand | Home → Philosophy → Model → Arcadia → Landscapes → Create |
| **Atlas** | Returned to, to look things up | Field Guide (symbols, structures, terrain, roles, "How the map works"), Docs, Specifications, Projects / Journal |

Every Voyage page links to the Atlas entries it mentions; every Atlas entry links back to where the Voyage explains it.

| Page | Purpose | Key components |
| --- | --- | --- |
| Home | One-screen promise, then the journey | The painting as hero ([GDR-KI-DESIGN-014](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/decisions/GDR-KI-DESIGN-014-the-painting-as-the-home-hero.md)) with district cartouches; "Knowledge is a civilisation question."; journey rail (The Problem · A New Paradigm · The Islands · Stewardship · Landscapes · Create); principle strip (six principles); "Tools change. Landscapes endure." banner |
| Philosophy | Information → Knowledge → Wisdom; the cycle | Three-layer island cross-section; tide-cycle diagram of Capture / Connect / Reflect |
| Model | Island, Capital, Territory, Archipelago, Agents | Living Map with legend; click a structure to read its concept |
| Arcadia | The reference island | The painting, then the Arcadia chart; districts link to source repositories |
| Landscapes | Archetypes | Filterable archetype cards: Engineering, Research, Creative, Learning, Enterprise, Personal, Community |
| Create | Start an island | Six-step wizard (archetype → governance → stewards & agents → landscape → ports → launch) ending in the real bootstrap command |
| Docs | Get started, `ki`, harness, prompting | Quiet parchment layout, glyph sidebar, section-header illustration only |
| Projects / Journal | Repositories and updates | Card per project with structure glyph and condition state |

## Site patterns

The Chart dialect: atmospheric, illustrated, narrative. The cartouche, which labels a place on a map, stays with Tessera's [maps specification](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/spec/maps.md).

| Pattern | Anatomy | Rules |
| --- | --- | --- |
| **Journey rail** | Six hex badges (56 px) joined by a hairline; number, title (Inter 600), one-line description (muted); current step in a navy badge with a gold ring | Always the canon sequence; links to its Voyage page; vertical list on phones |
| **Archetype card** | Painted thumbnail (Ancient set) 4:5 at top, `--radius-lg`, title in Cormorant `display-xs` on a navy scrim, one-line purpose in Inter | Filter chips above (All · Research · Engineering · Creative · Personal · Enterprise · Community); no ratings or counts |
| **Principle strip** | Six roundel glyphs on parchment, each with the principle's two halves on two lines ("Stewardship / over extraction") | Exact canon words and order; no added principles |
| **Painted hero** | Full-bleed painting of Arcadia; headline left in Cormorant `display-xl` parchment; brass rule; lead; primary brass call to action plus an outline one; district cartouches; the logo roundel in the header | 400 KB or less; headline never over busy art (scrim from the left at navy 0 → 70 %); a text list of districts beneath for no-JS and screen readers |
| **Parchment panel** | `--paper` with the deckled hairline frame (the [deckled frame](#deckled-hairline-frame)), Cormorant SC kicker with a brass rule beneath | The default container for Voyage content |
| **Buttons** | Primary: gold fill, ink text (6.1:1), `--radius-sm`. Secondary: 1 px boundary outline, ink or parchment text | One primary per view; sentence case; no icon-only buttons without labels |
| **Night toggle** | A small header control drawn with the `theme` glyph, labelled "Night chart" or "Day chart"; sets `data-theme` on the root and remembers the visitor's choice in that browser | Follows the OS until chosen, and can return to it; never brass, never a call to action; hidden without JavaScript ([GDR-KI-DESIGN-025](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/decisions/GDR-KI-DESIGN-025-night-on-the-public-site-follow-the-os-with-a-manual-toggle.md)) |

### Deckled hairline frame

A parchment panel with a 1 px `--rule` outer line and a second 1 px line inset 4 px, corners optionally marked with a small brass tick. It is the printed-atlas frame. Everywhere else borders are one hairline, and there are no drop shadows: elevation is a hairline and a change of surface, never blur.

### Phone width

At phone width the gutter is 16 px, the hero map crops to the Capital and Port, the cartouches collapse into a district list beneath, and the journey rail becomes a vertical list.

## Shell patterns from the local app

These two patterns were specified for the Observatory, the local app's shell, and moved here with the rest of the interface specification. The Observatory's own build owns its implementation.

| Pattern | Anatomy | Rules |
| --- | --- | --- |
| **Job switch** | Four text segments **Observe · Attend · Act · Extend**; current in accent text on a gold underline | Shows only that job's instruments; Act is visibly distinct (it mutates). See [GDR-KI-DESIGN-016](https://github.com/knowledgeislands/packages-tessera/blob/main/docs/decisions/GDR-KI-DESIGN-016-the-local-app-s-four-jobs.md) |
| **Instrument tabs** | A 14 px glyph before each title, one distinct glyph per tab ([PDR-KI-OBSERVA-008](https://github.com/knowledgeislands/apps-observatory.local/blob/main/docs/decisions/PDR-KI-OBSERVA-008-line-glyphs-beside-tabs-and-subjects.md)): current = accent text on a gold underline; others muted | One row; scrolls inside its own width with an edge fade; the active tab kept clear of the fade |

Both follow the ARIA tabs pattern, so they are operable by keyboard.

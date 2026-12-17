# Design system

The design system of the Knowledge Islands website: the one home for what its pages look like and how they are built, kept as files in this folder and beside it. It describes what the site already uses and changes nothing the reader sees. The site is branded, with one light appearance, so there is no theme selector and no dark page.

## What is here

- [Tokens](site-tokens.design.md) maps the token source: the vendored Tessera token build, the site's own aliases, and the two Stoa stylesheets the main stylesheet imports.
- [Components](site-components.design.md) lists every component of the site sorted by atomic design (tokens, atoms, molecules, organisms, templates and pages), each with its signature, what it owns and does not own, and its hand-offs.
- [Design book](site-design-book.design.md) says where agreed designs are recorded, and that the site holds no boards of its own yet.

## Where the rest of the design knowledge lives

| Question | Home |
| --- | --- |
| What is the value? | The token source, `apps/site/src/assets/css/ki-design/tokens.css`, with the site's aliases in `apps/site/src/assets/css/tokens.css` |
| How do I build a page? | [Site design](../../guides/developer/site-design.md), the design guide, with [Site interface](../../guides/developer/site-interface.md) for the site's structure and patterns and [Prose styling](../../guides/developer/prose-styling.md) for Markdown pages |
| Why is it this way? | [Decision Records](../../decisions/_index.md) for the site's own choices; Tessera's Decision Records for the design canon |
| When will it change? | [Roadmap](../../roadmap/_index.md) |
| Is it still true? | `apps/site/scripts/brand-appearance.test.ts`, `apps/site/scripts/header-fit.test.ts` and `apps/site/scripts/sync-ki-design.test.ts`, and the `verify:provenance` and `verify:prose` build gates |

## Views published elsewhere

None. The site publishes no design-system artifact or canvas outside this repository, so there is no `projections/` folder. A view added later keeps its copy under `projections/<name>/` with an `index.json` naming the account that publishes it. The vendored Stoa Storybook served at `/stoa/workbench/` is Stoa's own built output, locked in `stoa-lock.json`; it is not a view of this design system.

## Where the values come from

Tessera, the design canon, owns the values. The site vendors its token layer whole under `tessera-tokens-lock.json` and renders the files it uses with `bun run --cwd apps/site sync:design`; never edit the vendored copies here. Stoa owns the shared interface units and is vendored whole under `stoa-lock.json`. A change to either goes upstream first, then is re-vendored.

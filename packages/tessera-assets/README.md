# tessera-assets

Tessera's own brand art, the assets that belong to the design package itself: the chosen Arcadia painting (`art/arcadia.png`), the logo roundel and favicon (`brand/`), and the site preview's hero and daylight plate (`preview/`). A site that shows them takes them through this layer under a lock, never as a separately pinned copy (the package repository standard, 4.8).

The layer carries only Tessera's own brand, never a consumer organisation's: no site's name, mark or logo stands here (4.11). Material a site draws from its own data, such as a chart of its own figures, stays the site's own.

`src/index.ts` lists the assets by name and path. The files are generated or copied from their sources in this repository by `bun scripts/assets.ts`, and `bun scripts/assets.ts --check` fails when a copy has drifted; edit the source, never the copy:

| Asset | Source in this repository |
| --- | --- |
| `art/arcadia.png` | `docs/briefs/references/arcadia.png` |
| `brand/logo-roundel.png`, `brand/favicon.png` | `apps/storybook/site-preview/assets/` |
| `preview/hero-arcadia.svg` | `apps/storybook/site-preview/hero-arcadia.svg` |
| `preview/arcadia-plate.svg` | the block between the `arcadia` markers in `apps/storybook/site-preview/index.html` |

## Licence

The art is Kris Brown's, all rights reserved, and outside the MIT licence; it is reused only with his permission ([GDR-KI-DESIGN-039](../../docs/decisions/GDR-KI-DESIGN-039-the-art-is-kris-brown-s-and-reuse-is-by-his-permission.md)). The painting is generated reference art whose licence is not yet recorded ([GDR-KI-DESIGN-035](../../docs/decisions/GDR-KI-DESIGN-035-art-is-unlicensed-until-its-licensing-is-recorded.md)).

## Vendoring

A consumer copies this folder whole into `packages/tessera-assets/` and records the release in `tessera-assets-lock.json` at its root, with a SHA-256 digest of every file; it never edits the copy. The tools in `tooling/` are run from the consumer's root, usually as `self:tessera-assets:<verb>` scripts:

```sh
bun packages/tessera-assets/tooling/tessera.ts verify                      # fails on any local edit
bun packages/tessera-assets/tooling/tessera.ts drift                       # what Tessera changed since the locked release
bun packages/tessera-assets/tooling/tessera.ts sync [--to <version>]       # re-vendors and rewrites the lock
bun packages/tessera-assets/tooling/tessera.ts defer <version> --reason "<why>"
bun packages/tessera-assets/tooling/tessera.ts diff                        # a local edit as a patch for upstream
```

They read a checkout of `packages-tessera` beside the consumer, or the one `TESSERA_CHECKOUT` names, and never fetch.

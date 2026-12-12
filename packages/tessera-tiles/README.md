# tessera-tiles

The tile-set contract: what a set of isometric tiles must contain for the maps to draw with it, and a validator that checks a set's manifest.

## Sets

- **Modern** (`sets/modern/`): clean, engraved and flat; the default for the apps. v0 is drawn as SVG for every required tile (status `draft`): 12 terrains, 16 structures in the thriving state, 4 decals and 4 connectors. `scripts/generate-modern.ts` writes the SVGs and the manifest's `art` entries from parametric shapes; `contact-sheet.png` shows every tile, and `arcadia-iso.png` is Arcadia rendered with them by `scripts/render-iso.ts`.
- **Ancient** (planned): painterly and legendary, in the spirit of the Aesthetics pillar and mood boards; the default for the site.

The art in the sets is Kris Brown's, as part of Knowledge Islands: all rights reserved, outside the repository's MIT licence, and reused only with his permission ([GDR-KI-DESIGN-039](../../docs/decisions/GDR-KI-DESIGN-039-the-art-is-kris-brown-s-and-reuse-is-by-his-permission.md)). Each manifest says so with `"licence": "LicenseRef-KI-All-Rights-Reserved"`, an SPDX `LicenseRef-` identifier for terms SPDX does not list.

### Modern v0 notes

- Each manifest entry's `anchor` stays in cell pixels (the contract keeps it inside the 256 × 196 cell); `art.anchor` is the same point in the SVG's canvas, which extends above the cell for tall art and beside it for the port (pair) and the Capital's compound, `capital` (flower).
- The Capital is drawn civic (GDR-KI-PRINCIPAL-011): the domed Library and the colonnaded Council Hall face an open paved square with a fountain, a stoa on its east side and trees in its south-east corner, on a low dais with open stairs down both front faces. Nothing fortifies it: no tower, keep, battlements or walls.
- The manifest's top-level `aliases` maps deprecated keys to their replacements (`structure/citadel` → `structure/capital` and `structure/bridge` → `structure/causeway`, from `tileAliases` in the contract). `TileSet.tile` in `scripts/compose.ts` follows them, so a map that still says `citadel` renders the Capital and one that says `bridge` renders the Causeway.
- Quiet, weathered and ruined are not separate drawings: the top-level `conditions` block says which layer to hide (`[data-state="thriving"]`: lit windows, smoke, lamps, pennants) and which decals to stack. The contract lists states but cannot yet express this composition, so `validateTileSet` checks only that all four are declared.
- Only frame 0 is drawn; `frames` records the intended loops, which follow the animation standard (the lighthouse 24, the mill 12; GDR-KI-DESIGN-022). No flat SVG twins and no extra variants yet.
- The manifest declares `palette: "archipelago"`, and `family` on the heroes it plainly draws: `classical-observatory` for the Capital, the Library and the Council Hall, `civic-harbour-town` for the Port. The Lighthouse has no family yet.
- Fills are CSS custom properties with token fallbacks (`--terrain-*`, `--tile-*`, `--bld-*`), so colour themes and island palettes can override them. Water in the ocean and coastal tiles is `--tile-water`, from `color.tile.water`.
- `causeway` is the Causeway, the translation layer (GDR-KI-DESIGN-018): a low limestone way on three culvert arches with cutwaters, joining two grounds across shallow water, with a level paved deck between low parapets, a lamp where the deck levels out on each side and a waymark at each landing. Its shallows run edge to edge where a river runs (edges 1 and 4) and widen under the way, so it reads on dry ground too. Nothing about it is military: no gatehouse, towers or battlements.
- Without auto-tiled edges, coastal tiles always face the water to the south and rivers run north-east to south-west.

## Geometry and the lattice

At 1×, the top face is a pointy-top hex 256 wide and 148 tall (2:1 dimetric). A 48 px plinth sits below, making a 256 × 196 cell. Rows step by 111 and odd rows shift right by 128 (odd-r offset). The default anchor, the cell pixel placed on the hex centre, is the middle of the top face, (128, 74). `tessera-hexmap` takes its isometric constants and its neighbour directions from the same export.

The package exports that structure as `lattice`: plain data, with no artwork, so any application can draw on it with its own art or none. The values are also published in the package's `catalogue.json` as `tiles.lattice`.

```ts
import { cellAt, cellCentre, cellCorners, cellNeighbours, lattice } from 'tessera-tiles'

lattice.width // 256: the top face's width
lattice.top // 148: its height
lattice.plinth // 48: the height below it
lattice.canvas // [256, 196]: the whole cell
lattice.anchor // [128, 74]: the pixel placed on the hex centre
lattice.rowStep // 111
lattice.oddRowOffset // 128
lattice.shiftedRows // 'odd'
lattice.maskOrder // ['E', 'NE', 'NW', 'W', 'SW', 'SE']: neighbour-mask bits, lowest first
lattice.neighbours // each side's bit, its axial step and its offset step for even and odd rows
```

Cells are addressed by column and row in odd-r offset coordinates, or by axial `q` and `r`. The helpers are pure and take an optional tile width, so the same lattice draws at any scale:

- `cellCentre`, `cellOrigin` and `cellCorners` give where a cell's top face sits: its centre, its canvas corner and its six corners, clockwise from the top.
- `cellAt` finds the cell under a point.
- `cellNeighbour`, `cellNeighbours`, `neighbourStep` and `neighbourMaskOf` follow the neighbour rules, which differ between even and odd rows.
- `cellToAxial` and `axialToCell` convert between the two coordinate systems.

## The contract

A set is valid only when it covers the whole inventory, every structure in every condition state, at 1× and 2×:

- **Terrain** (12): grassland, forest, hills, mountain, coastal, cliffs, sand, river, marsh, snow, volcanic, ocean.
- **Structures** (16): capital (the Capital's compound; `citadel` is accepted as a deprecated alias, and the validator counts a tile listed under it as the Capital), library, council-hall, observatory, lighthouse, port, dock, rail-depot, airport, customs-house, causeway (the translation layer; `bridge` is accepted as a deprecated alias, as `citadel` is), workshop, mill, ruins, ancient-forest, cottage. Each in thriving, quiet, weathered and ruined.
- **Decals** (4): ivy, cracks, moss, fallen-roof.
- **Connectors** (4): road, river, bridge-span, quay.

**Footprints are each set's choice, apart from the Capital's flower**, which the contract fixes (GDR-KI-DESIGN-022). The `edge` footprint, along one hex edge with `orientation` naming the edge, is for connectors only.

Four fields are optional, so a set without them stays valid, and are checked when present: `flat`, a relative path to the tile's flat SVG twin; `family`, the architectural family, on the five hero structures only (capital, library, council-hall, port, lighthouse); `palette`, the island palette (archipelago, savanna, natural-colours or glass-and-stone), on the manifest and as a per-tile override; and the `edge` footprint above.

A tile is identified by kind and id together, so `terrain/river` and `connector/river` are different tiles. Each entry:

```ts
interface TileEntry {
  id: string
  kind: 'terrain' | 'structure' | 'decal' | 'connector'
  footprint: 'single' | 'pair' | 'flower' | 'edge' // one hex, two adjacent hexes, a hex and its six neighbours, or one edge (connectors)
  orientation: 0 | 1 | 2 | 3 | 4 | 5 // sixths of a turn
  anchor: { x: number; y: number } // inside the 256 × 196 cell
  variants: number // at least 1
  states?: ('thriving' | 'quiet' | 'weathered' | 'ruined')[] // all four for structures
  scales: (1 | 2)[] // both
  frames?: { loop: 4 | 6 | 8 | 12 | 16 | 24 | 48 } // on the 12 fps clock; frame 0 is the still
  status?: 'planned' | 'draft' | 'final' // defaults to final
  flat?: string // the flat SVG twin, relative to the manifest
  family?: ArchitecturalFamily // hero structures only
  palette?: IslandPalette // overrides the manifest's palette
}
```

## Community sets

Anyone may make a set. Put a `manifest.json` (`schema: 'tileset/v1'`) beside the art, cover the whole inventory, and run `validateTileSet`. Extra tiles are welcome and are listed as `extras`; they do not fail validation. A set is `complete` when it is valid and every tile is `final`.

## API

```ts
import { validateTileSet } from 'tessera-tiles'

const report = validateTileSet(manifest)
// { ok, complete, errors, missing, unfinished, extras }
```

Also exported: `requiredInventory`, `requiredIds`, `tileKey`, `tileGeometry`, `defaultAnchor`, `tileKinds`, `footprints`, `tileStates`, `tileScales`, `tileStatuses`, `loopLengths`, `heroStructures`, `architecturalFamilies`, `islandPalettes` and the types.

## Vendoring

A consumer copies this folder whole into `packages/tessera-tiles/` and records the release in `tessera-tiles-lock.json` at its root, with a SHA-256 digest of every file; it never edits the copy. It needs `tessera-tokens` vendored beside it, each under its own lock. The tools in `tooling/` are run from the consumer's root, usually as `self:tessera-tiles:<verb>` scripts:

```sh
bun packages/tessera-tiles/tooling/tessera.ts verify                      # fails on any local edit
bun packages/tessera-tiles/tooling/tessera.ts drift                       # what Tessera changed since the locked release
bun packages/tessera-tiles/tooling/tessera.ts sync [--to <version>]       # re-vendors and rewrites the lock
bun packages/tessera-tiles/tooling/tessera.ts defer <version> --reason "<why>"
bun packages/tessera-tiles/tooling/tessera.ts diff                        # a local edit as a patch for upstream
```

They read a checkout of `packages-tessera` beside the consumer, or the one `TESSERA_CHECKOUT` names, and never fetch.

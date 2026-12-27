/**
 * Renders the site's design-system files from the Tessera layers it vendors.
 *
 * Tessera is a layered package. The site vendors each layer it uses whole, under that layer's own lock
 * (`packages/<layer>/` and `<layer>-lock.json`, kept by `bun run self:<layer>:sync`), and this command renders from
 * those copies and nothing else: never a sibling checkout, never the network. The package repository standard
 * settles it (4.8). It runs after the layers are synced, never inside the vendoring tools, and commits its output
 * with its provenance: `src/_data/tesseraRender.json5` records the release, commit and tree hash of every layer the
 * output was rendered from, and `verify:provenance` fails the build when a lock has moved on without a re-render.
 *
 * The layers are the tokens (the CSS), the icons (the glyph sprite), the symbols (the library), the hex map renderer
 * (the islands chart) and the assets (Tessera's own brand art: the Arcadia painting, the logo roundel and favicon,
 * and the site preview's hero and plate). The copies are checked in Tessera and only verified here, against their
 * locks; they are left out of this repository's own lint, format, typecheck, unused-code and dependency checks.
 *
 * Every symbol is kept: the snapshot, `data/tesseraSymbols.json5`, holds proposed symbols as well as official and
 * agreed ones (GDR-KI-DESIGN-002). Withholding the proposals is a matter of presentation, done where the Field Guide's
 * data is made (`src/_data/kiSymbols.ts`, through `src/lib/symbols.ts`), so no filtering happens here.
 *
 * The chosen Arcadia painting comes from the assets layer and is re-encoded here into responsive images. Its
 * manifest, `src/_data/arcadiaPainting.json5`, records the source and every variant, and `verify:provenance` holds it
 * to the ref /arcadia/ cites.
 *
 * The islands chart on /arcadia/ is the one rendered file drawn from this site's own data, so it stays the site's
 * own and sits outside the vendoring contract. Tessera's archipelago renderer (the hex map layer) draws the committed
 * dated snapshot, `src/_data/arcadiaSnapshot.json5` (GDR-KI-DESIGN-031), here at sync time, so the build stays
 * offline. Its manifest, `src/_data/arcadiaArchipelago.json5`, records the renderer's commit and the snapshot it
 * drew, and `verify:provenance` fails the build when the chart and the snapshot disagree. After `sync:arcadia`,
 * re-run this.
 *
 * Usage: bun scripts/sync-ki-design.ts
 * See docs/guides/developer/page-provenance.md.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import JSON5 from 'json5'
import sharp from 'sharp'
import type { ArcadiaSnapshot } from './lib/arcadia-snapshot.ts'
import {
  LAYERS,
  type LayerRecord,
  layerFile,
  layerRecord,
  resolveLayersWithin,
  verifyLayer
} from './lib/tessera-layers.ts'
import { isPrivateRepositoryUrl, readPrivateRepositories } from './lib/visitor-links.ts'

export const SOURCE_REPOSITORY = 'knowledgeislands/packages-tessera'
export const SYMBOLS_PATH = 'packages/tessera-symbols/src/symbols.ts'

const commitPattern = /^[0-9a-f]{40}$/

/** Where the assets layer keeps each file the site takes (its `src/index.ts` is the list). */
export const ASSETS = {
  layer: 'tessera-assets',
  painting: 'art/arcadia.png',
  roundel: 'brand/logo-roundel.png',
  favicon: 'brand/favicon.png',
  hero: 'preview/hero-arcadia.svg',
  plate: 'preview/arcadia-plate.svg'
} as const

/**
 * The chosen Arcadia painting (Tessera docs/briefs/arcadia-handoff.md), as the assets layer carries it. It is
 * generated reference art whose licence Tessera has yet to record, and the manifest says so.
 */
export const PAINTING = {
  path: `packages/${ASSETS.layer}/${ASSETS.painting}`,
  width: 1672,
  height: 941,
  licence: 'generated reference art; licence to be recorded (KI-DESIGN-ART-002)',
  name: 'arcadia-painting',
  outDir: 'src/assets/images/ki-design/arcadia'
} as const

export type PaintingFormat = 'avif' | 'webp' | 'jpeg'

/**
 * The responsive set. AVIF and WebP at every width, one JPEG fallback at full width. Qualities are high because
 * this is a painting: banding in the dusk sky is the first thing a lower setting gives away.
 */
export const PAINTING_VARIANTS: readonly { format: PaintingFormat; widths: readonly number[] }[] = [
  { format: 'avif', widths: [1672, 960, 480] },
  { format: 'webp', widths: [1672, 960, 480] },
  { format: 'jpeg', widths: [1672] }
]

const encoderOptions = {
  avif: { quality: 64, effort: 6 },
  webp: { quality: 88, effort: 6, smartSubsample: true },
  jpeg: { quality: 84, mozjpeg: true }
} as const

const extension: Record<PaintingFormat, string> = { avif: 'avif', webp: 'webp', jpeg: 'jpg' }

export interface PaintingVariant {
  format: PaintingFormat
  width: number
  height: number
  src: string
  bytes?: number
}

/**
 * Plans the variants for a source of the given size. Refuses a width wider than the source, because the site
 * must not publish an upscaled painting as if it carried more detail than the generator delivered.
 */
export function planPainting(sourceWidth: number, sourceHeight: number): PaintingVariant[] {
  const plan: PaintingVariant[] = []
  for (const { format, widths } of PAINTING_VARIANTS) {
    for (const width of widths) {
      if (width > sourceWidth) throw new Error(`${width}px ${format} would upscale a ${sourceWidth}px painting`)
      plan.push({
        format,
        width,
        height: Math.round((sourceHeight * width) / sourceWidth),
        src: `/assets/images/ki-design/arcadia/${PAINTING.name}-${width}.${extension[format]}`
      })
    }
  }
  return plan
}

/** The full-width JPEG, which every browser can draw. */
export const paintingFallback = (variants: readonly PaintingVariant[]): string => {
  const jpeg = variants.filter((v) => v.format === 'jpeg').sort((a, b) => b.width - a.width)[0]
  if (!jpeg) throw new Error('the painting plan has no JPEG fallback')
  return jpeg.src
}

export interface PaintingManifest {
  source: { repository: string; path: string; ref: string }
  licence: string
  width: number
  height: number
  /** The `<img>` source for a browser that takes neither AVIF nor WebP. */
  fallback: string
  variants: PaintingVariant[]
}

const renderPaintingManifest = (manifest: PaintingManifest): string =>
  [
    '// Rendered manifest of the chosen Arcadia painting and the responsive images made from it.',
    '//',
    '// GENERATED FILE — do not edit. Regenerate with:',
    '//   bun run --cwd apps/site sync:design',
    '//',
    `// Taken from ${SOURCE_REPOSITORY} ${PAINTING.path}, the file the locked assets layer carries.`,
    `// Licence: ${PAINTING.licence}.`,
    '// The ref below must match the ref declared in the sources frontmatter of src/arcadia/index.njk;',
    '// verify:provenance fails the build when they disagree.',
    '//',
    `// Painting taken at ${manifest.source.ref}.`,
    JSON.stringify(manifest, null, 2),
    ''
  ].join('\n')

/** Encodes the painting of the locked assets layer into every planned variant and writes its manifest. */
export async function vendorPainting(
  root: string,
  ref: string,
  out: (path: string) => string
): Promise<PaintingManifest> {
  const png = await readFile(layerFile(root, ASSETS.layer, ASSETS.painting))
  const { width, height } = await sharp(png).metadata()
  if (width !== PAINTING.width || height !== PAINTING.height) {
    throw new Error(`${PAINTING.path} is ${width}x${height}, not ${PAINTING.width}x${PAINTING.height}`)
  }
  await mkdir(out(PAINTING.outDir), { recursive: true })
  const variants = planPainting(width, height)
  for (const variant of variants) {
    const image = sharp(png).resize({ width: variant.width, withoutEnlargement: true })
    const encoded = await image[variant.format](encoderOptions[variant.format]).toBuffer()
    await writeFile(out(`src${variant.src}`), encoded)
    variant.bytes = encoded.length
  }
  const manifest: PaintingManifest = {
    source: { repository: SOURCE_REPOSITORY, path: PAINTING.path, ref },
    licence: PAINTING.licence,
    width,
    height,
    fallback: paintingFallback(variants),
    variants
  }
  await writeFile(out('src/_data/arcadiaPainting.json5'), renderPaintingManifest(manifest))
  return manifest
}

/** One symbol of the library, as `tessera-symbols` types it. */
export interface UpstreamSymbol {
  id: string
  name: string
  meaning: string
  status: string
  category: string
  icon?: string
  notes?: string
}

/**
 * The snapshot of the library: every symbol, proposed ones included, with the fields the site may present and not
 * the upstream `notes`, which hold open questions and asides. Which symbols are shown is decided where they are
 * presented (`src/lib/symbols.ts`), never here.
 */
export interface SymbolSnapshot {
  source: { repository: string; path: string; ref: string }
  counts: { symbols: number }
  categories: string[]
  symbols: { id: string; name: string; meaning: string; status: string; category: string; icon?: string }[]
}

/** Takes the library whole. Refuses an empty library, a duplicate id or a ref that is not a commit. */
export function snapshotSymbols(
  library: readonly UpstreamSymbol[],
  categories: readonly string[],
  ref: string
): SymbolSnapshot {
  if (!commitPattern.test(ref)) throw new Error(`"${ref}" is not a 40-character commit`)
  if (library.length === 0) throw new Error('the symbol library is empty; refusing to take an empty snapshot')
  const seen = new Set<string>()
  for (const entry of library) {
    if (seen.has(entry.id)) throw new Error(`${entry.id}: duplicate symbol id`)
    seen.add(entry.id)
  }
  return {
    source: { repository: SOURCE_REPOSITORY, path: SYMBOLS_PATH, ref },
    counts: { symbols: library.length },
    categories: [...categories],
    symbols: library.map((entry) => ({
      id: entry.id,
      name: entry.name,
      meaning: entry.meaning,
      status: entry.status,
      category: entry.category,
      ...(entry.icon ? { icon: entry.icon } : {})
    }))
  }
}

/**
 * The islands chart on /arcadia/: Arcadia's public islands drawn as an archipelago (GDR-KI-DESIGN-015) by
 * Tessera's renderer, from the committed snapshot. Two layouts of one chart: a round cluster, and a tall one
 * a phone can read. The page shows one by width; the list beside them is the text equivalent (GDR-KI-DESIGN-032).
 */
export const ARCHIPELAGO = {
  renderer: 'packages/tessera-hexmap/src/archipelago.ts',
  snapshot: 'src/_data/arcadiaSnapshot.json5',
  manifest: 'src/_data/arcadiaArchipelago.json5',
  layouts: {
    wide: { file: 'src/_includes/ki-design/arcadia-archipelago.svg', aspect: 1, labelSize: 0.6 },
    tall: { file: 'src/_includes/ki-design/arcadia-archipelago-tall.svg', aspect: 0.5, labelSize: 0.8 }
  }
} as const

export type ArchipelagoLayoutName = keyof typeof ARCHIPELAGO.layouts

/**
 * A single-purpose repository is a small isle typed by its dominant building (Tessera docs/spec/maps.md, "How
 * islands are typed"): the Capital's own civic glyph, the Workshop for a tool, the Causeway for an MCP server. Every
 * other role keeps the island glyph.
 */
export const ISLAND_GLYPHS: Readonly<Record<string, string>> = {
  Capital: 'capital',
  Tool: 'workshop',
  MCP: 'causeway',
  default: 'island'
}

export const islandGlyph = (role: string): string => ISLAND_GLYPHS[role] ?? (ISLAND_GLYPHS.default as string)

/** The renderer's input, as `tessera-hexmap` types it. */
export interface ArchipelagoInput {
  id: string
  name: string
  islands: { id: string; role: string; href?: string; glyph: string; title: string; capital?: true }[]
}

/**
 * The snapshot as an archipelago: each island linked to its repository, titled with its role and concern. An island
 * whose repository src/_data/privateRepositories.json5 declares private is drawn without a link, since a signed-out
 * reader following one gets GitHub's 404.
 */
export function archipelagoFromSnapshot(
  snapshot: ArcadiaSnapshot,
  privateRepositories: readonly string[] = []
): ArchipelagoInput {
  const capitals = snapshot.islands.filter((island) => island.role === 'Capital')
  if (capitals.length !== 1) throw new Error(`the snapshot names ${capitals.length} Capitals, not one`)
  return {
    id: 'arcadia',
    name: `The islands of Arcadia, charted ${snapshot.charted}`,
    islands: snapshot.islands.map((island) => ({
      id: island.name,
      role: island.role,
      ...(isPrivateRepositoryUrl(island.repository, privateRepositories) ? {} : { href: island.repository }),
      glyph: islandGlyph(island.role),
      title: `${island.name} — ${island.role} · ${island.concern}${isPrivateRepositoryUrl(island.repository, privateRepositories) ? ' · private repository' : ''}`,
      ...(island.role === 'Capital' ? { capital: true as const } : {})
    }))
  }
}

export interface ArchipelagoManifest {
  source: { repository: string; path: string; ref: string }
  drawnFrom: { path: string; ref: string; charted: string; islands: string[] }
  glyphs: Readonly<Record<string, string>>
  files: Record<ArchipelagoLayoutName, string>
}

export const renderArchipelagoManifest = (manifest: ArchipelagoManifest): string =>
  [
    "// Vendored manifest of the islands chart on /arcadia/: Arcadia's public islands drawn as an archipelago.",
    '//',
    '// GENERATED FILE — do not edit. Regenerate with:',
    '//   bun run --cwd apps/site sync:design',
    '//',
    `// Drawn by ${SOURCE_REPOSITORY} ${ARCHIPELAGO.renderer} from ${ARCHIPELAGO.snapshot}.`,
    '// The source ref must match the ref declared in the sources frontmatter of src/arcadia/index.njk, and',
    '// drawnFrom must match the snapshot; verify:provenance fails the build when either disagrees.',
    '//',
    `// Drawn at ${manifest.source.ref}.`,
    JSON.stringify(manifest, null, 2),
    ''
  ].join('\n')

interface Hexmap {
  renderArchipelagoSvg: (archipelago: ArchipelagoInput, options: Record<string, unknown>) => string
}

/** Draws the snapshot in every layout and writes the SVGs and their manifest. */
export async function vendorArchipelago(
  hexmap: Hexmap,
  glyph: (id: string) => string | undefined,
  ref: string,
  out: (path: string) => string
): Promise<ArchipelagoManifest> {
  const snapshot = JSON5.parse(await readFile(out(ARCHIPELAGO.snapshot), 'utf-8')) as ArcadiaSnapshot
  const archipelago = archipelagoFromSnapshot(
    snapshot,
    readPrivateRepositories(out('src/_data/privateRepositories.json5'))
  )
  const files = {} as Record<ArchipelagoLayoutName, string>
  for (const [name, layout] of Object.entries(ARCHIPELAGO.layouts) as [
    ArchipelagoLayoutName,
    (typeof ARCHIPELAGO.layouts)[ArchipelagoLayoutName]
  ][]) {
    const svg = hexmap.renderArchipelagoSvg(archipelago, {
      appearance: 'system',
      frame: false,
      glyph,
      variant: name,
      aspect: layout.aspect,
      labelSize: layout.labelSize,
      margin: 1
    })
    const note = `renderArchipelagoSvg drawing ${ARCHIPELAGO.snapshot} (${snapshot.source.repository} at ${snapshot.source.ref}, charted ${snapshot.charted}), unchanged below this comment`
    await writeFile(out(layout.file), `<!-- ${provenance(ARCHIPELAGO.renderer, ref, note)} -->\n${svg}`)
    files[name] = layout.file
  }
  const manifest: ArchipelagoManifest = {
    source: { repository: SOURCE_REPOSITORY, path: ARCHIPELAGO.renderer, ref },
    drawnFrom: {
      path: ARCHIPELAGO.snapshot,
      ref: snapshot.source.ref,
      charted: snapshot.charted,
      islands: snapshot.islands.map((island) => island.name)
    },
    glyphs: ISLAND_GLYPHS,
    files
  }
  await writeFile(out(ARCHIPELAGO.manifest), renderArchipelagoManifest(manifest))
  return manifest
}

/** The provenance line every rendered file carries, in the comment syntax of its own format. */
export const provenance = (path: string, ref: string, note = 'unchanged below this comment'): string =>
  `Vendored from ${SOURCE_REPOSITORY} at ${ref}: ${path}, ${note}. Do not edit here; refresh with ` +
  '`bun run --cwd apps/site sync:design` (GDR-KI-WEBSITE-002, ADR-KI-WEBSITE-001).'

const renderSnapshot = (snapshot: SymbolSnapshot): string =>
  [
    '// Snapshot of the Tessera symbol library, taken from the locked symbols layer: every symbol, proposed ones',
    '// included, without their notes. It sits outside src/ so no template can read it; the Field Guide takes its',
    '// symbols through src/_data/kiSymbols.ts, which withholds the proposals.',
    '//',
    '// GENERATED FILE — do not edit. Regenerate with:',
    '//   bun run --cwd apps/site sync:design',
    '//',
    `// Taken from ${SOURCE_REPOSITORY} ${SYMBOLS_PATH}. The ref below must match the ref declared in the sources`,
    '// frontmatter of src/field-guide/index.njk; verify:provenance fails the build when they disagree.',
    '//',
    `// Snapshot taken at ${snapshot.source.ref}.`,
    JSON.stringify(snapshot, null, 2),
    ''
  ].join('\n')

/** What a render is recorded as: the layers it read, by release, commit and tree hash, and the files it wrote. */
export interface RenderManifest {
  layers: LayerRecord[]
  files: string[]
}

const renderRenderManifest = (manifest: RenderManifest): string =>
  [
    '// Provenance of everything `sync:design` rendered from the locked Tessera layers.',
    '//',
    '// GENERATED FILE — do not edit. Regenerate with:',
    '//   bun run --cwd apps/site sync:design',
    '//',
    '// Each layer is the release, Tessera commit and tree hash its lock recorded when the files were rendered.',
    '// verify:provenance compares them with the locks now, and fails the build when a layer was synced again',
    '// without a re-render.',
    JSON.stringify(manifest, null, 2),
    ''
  ].join('\n')

async function main(): Promise<void> {
  const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const root = resolve(siteRoot, '../..')

  // The copies are only verified against their locks here: a local edit would render as if it were Tessera's.
  for (const layer of LAYERS) {
    const result = verifyLayer(root, layer)
    if (!result.ok) throw new Error(`${layer} does not match its lock:\n${result.output}`)
  }
  const layers = LAYERS.map((layer) => layerRecord(root, layer))
  const revisionOf = (layer: string): string => {
    const record = layers.find((candidate) => candidate.layer === layer)
    if (!record) throw new Error(`${layer} is not a layer the site vendors`)
    return record.revision
  }

  resolveLayersWithin(root)
  const load = async <T>(layer: string, path: string): Promise<T> =>
    (await import(pathToFileURL(layerFile(root, layer, path)).href)) as T

  const css = await load<{ renderCss: () => string; renderTailwindTheme: () => string }>('tessera-tokens', 'src/css.ts')
  const icons = await load<{
    sprite: () => string
    iconBodies: Record<string, string>
    isIconName: (id: string) => boolean
  }>('tessera-icons', 'src/index.ts')
  const hexmap = await load<Hexmap>('tessera-hexmap', 'src/index.ts')
  const library = await load<{ symbols: readonly UpstreamSymbol[]; symbolCategories: readonly string[] }>(
    'tessera-symbols',
    'src/index.ts'
  )

  const out = (path: string): string => resolve(siteRoot, path)
  await mkdir(out('src/assets/css/ki-design'), { recursive: true })
  await mkdir(out('src/_includes/ki-design'), { recursive: true })
  await mkdir(out('src/assets/images/ki-design'), { recursive: true })
  await mkdir(out('data'), { recursive: true })

  const asset = (path: string): string => layerFile(root, ASSETS.layer, path)
  const assetPath = (path: string): string => `packages/${ASSETS.layer}/${path}`
  const cssHeader = (path: string, layer: string): string =>
    `/* ${provenance(path, revisionOf(layer), 'the build output of the locked tokens layer, unchanged below this comment')}\n The site's own aliases live in ../tokens.css. */\n`
  const svgHeader = (path: string, layer: string, note?: string): string =>
    `<!-- ${provenance(path, revisionOf(layer), note)} -->\n`

  const symbolsRef = revisionOf('tessera-symbols')
  const snapshot = snapshotSymbols(library.symbols, library.symbolCategories, symbolsRef)
  const assetsRef = revisionOf(ASSETS.layer)
  const [hero, plate] = await Promise.all([
    readFile(asset(ASSETS.hero), 'utf-8'),
    readFile(asset(ASSETS.plate), 'utf-8')
  ])
  await Promise.all([
    writeFile(
      out('src/assets/css/ki-design/tokens.css'),
      cssHeader('packages/tessera-tokens/dist/tokens.css', 'tessera-tokens') + css.renderCss()
    ),
    writeFile(
      out('src/assets/css/ki-design/theme.css'),
      cssHeader('packages/tessera-tokens/dist/theme.css', 'tessera-tokens') + css.renderTailwindTheme()
    ),
    writeFile(
      out('src/_includes/ki-design/glyphs.svg'),
      `${svgHeader('packages/tessera-icons (sprite() of every glyph)', 'tessera-icons', 'as rendered by the package')}${icons.sprite()}\n`
    ),
    writeFile(out('src/_includes/ki-design/hero-arcadia.svg'), svgHeader(assetPath(ASSETS.hero), ASSETS.layer) + hero),
    writeFile(
      out('src/_includes/ki-design/arcadia-plate.svg'),
      svgHeader(assetPath(ASSETS.plate), ASSETS.layer) + plate
    ),
    writeFile(out('data/tesseraSymbols.json5'), renderSnapshot(snapshot))
  ])

  const painting = await vendorPainting(root, assetsRef, out)
  const archipelago = await vendorArchipelago(
    hexmap,
    (id) => (icons.isIconName(id) ? icons.iconBodies[id] : undefined),
    revisionOf('tessera-hexmap'),
    out
  )

  const manifest: RenderManifest = {
    layers,
    files: [
      'src/assets/css/ki-design/tokens.css',
      'src/assets/css/ki-design/theme.css',
      'src/_includes/ki-design/glyphs.svg',
      'src/_includes/ki-design/hero-arcadia.svg',
      'src/_includes/ki-design/arcadia-plate.svg',
      'data/tesseraSymbols.json5',
      'src/_data/arcadiaPainting.json5',
      ...Object.values(archipelago.files),
      ARCHIPELAGO.manifest
    ]
  }
  await writeFile(out('src/_data/tesseraRender.json5'), renderRenderManifest(manifest))

  console.log(
    `sync-ki-design: rendered from ${layers.map((l) => `${l.layer} v${l.release} (${l.revision.slice(0, 7)})`).join(', ')}`
  )
  console.log(`sync-ki-design: ${snapshot.counts.symbols} symbols in the snapshot, proposed ones included`)
  console.log(`sync-ki-design: ${PAINTING.path} as ${painting.variants.length} responsive images`)
  console.log(
    `sync-ki-design: drew ${archipelago.drawnFrom.islands.length} islands charted ${archipelago.drawnFrom.charted} as ${Object.keys(archipelago.files).length} archipelago layouts`
  )
  console.log(
    'Advance the packages-tessera refs in the sources of src/field-guide/index.njk and src/arcadia/index.njk to match.'
  )
}

if (import.meta.main) {
  await main()
}

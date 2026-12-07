/**
 * The Tessera layers this site vendors, each whole under its own lock (`packages/<layer>/` and
 * `<layer>-lock.json` at the repository root), and what the site needs to know about them.
 *
 * The site renders from these copies and never from a sibling checkout (the package repository standard, 4.8). The
 * vendoring tools inside each copy own the lock; this module only reads it, to record which release and tree a
 * rendering came from, and to run each copy's own `verify`.
 */
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** The layers the site uses: the tokens, the glyphs, the symbols, the tile-set contract, the hex map renderer and the brand art. */
export const LAYERS = [
  'tessera-tokens',
  'tessera-icons',
  'tessera-symbols',
  'tessera-tiles',
  'tessera-hexmap',
  'tessera-assets'
] as const

export type Layer = (typeof LAYERS)[number]

/** What a rendering records of a layer: the release, the Tessera commit and a hash of the locked tree. */
export interface LayerRecord {
  layer: string
  release: string
  revision: string
  treeHash: string
}

interface Lock {
  package: string
  release: string
  revision: string
  files: Record<string, string>
}

/** A hash of a locked tree: the lock's per-file digests, by path in order. */
export const treeHash = (files: Record<string, string>): string =>
  createHash('sha256')
    .update(
      Object.keys(files)
        .sort()
        .map((path) => `${path}\0${files[path]}\n`)
        .join('')
    )
    .digest('hex')

export const readLock = (root: string, layer: string): Lock =>
  JSON.parse(readFileSync(resolve(root, `${layer}-lock.json`), 'utf-8')) as Lock

/** The release, commit and tree hash a layer's lock records now. */
export function layerRecord(root: string, layer: string): LayerRecord {
  const lock = readLock(root, layer)
  return { layer, release: lock.release, revision: lock.revision, treeHash: treeHash(lock.files) }
}

/** Where a file of a vendored layer sits. */
export const layerFile = (root: string, layer: string, path: string): string => resolve(root, 'packages', layer, path)

/** Runs the copy's own `verify`, which fails on any local edit, missing file or extra file. */
export function verifyLayer(root: string, layer: string): { ok: boolean; output: string } {
  const run = spawnSync(process.execPath, [resolve(root, 'packages', layer, 'tooling/tessera.ts'), 'verify'], {
    cwd: root,
    encoding: 'utf-8'
  })
  return { ok: run.status === 0, output: `${run.stdout}${run.stderr}`.trim() }
}

/**
 * Lets the vendored layers import one another by name. They are not workspaces here, so nothing links
 * `tessera-tokens` into `node_modules`; each layer's name is registered as a module that re-exports the copy's own
 * entry point.
 */
export function resolveLayersWithin(root: string): void {
  Bun.plugin({
    name: 'tessera-layers',
    setup(build) {
      for (const layer of LAYERS) {
        build.module(layer, () => ({
          contents: `export * from ${JSON.stringify(layerFile(root, layer, 'src/index.ts'))}`,
          loader: 'ts'
        }))
      }
    }
  })
}

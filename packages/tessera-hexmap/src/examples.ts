/**
 * Renders every `examples/*.islandmap.json` and `examples/*.archipelago.json` to sibling light and dark SVGs. Run with
 * `bun run build`.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { appearances } from 'tessera-tokens'
import { renderArchipelagoSvg } from './archipelago.ts'
import { archipelagoExampleOptions, exampleOptions } from './example-options.ts'
import { assertIslandMap } from './model.ts'
import { renderFlatSvg } from './render.ts'

const dir = new URL('../examples/', import.meta.url)
const files = (await readdir(dir)).sort()
const out = (base: string, appearance: string): string => `${base}${appearance === 'light' ? '' : `-${appearance}`}.svg`

for (const file of files.filter((f) => f.endsWith('.islandmap.json'))) {
  const map = assertIslandMap(JSON.parse(await readFile(new URL(file, dir), 'utf8')))
  const base = file.replace(/\.islandmap\.json$/, '')
  for (const appearance of appearances) {
    await writeFile(new URL(out(base, appearance), dir), renderFlatSvg(map, exampleOptions(appearance)))
    console.log(`hexmap: wrote examples/${out(base, appearance)}`)
  }
}

for (const file of files.filter((f) => f.endsWith('.archipelago.json'))) {
  const archipelago = JSON.parse(await readFile(new URL(file, dir), 'utf8'))
  const base = file.replace(/\.archipelago\.json$/, '')
  for (const appearance of appearances) {
    await writeFile(
      new URL(out(base, appearance), dir),
      renderArchipelagoSvg(archipelago, archipelagoExampleOptions(appearance))
    )
    console.log(`hexmap: wrote examples/${out(base, appearance)}`)
  }
}

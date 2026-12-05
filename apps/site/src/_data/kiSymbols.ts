/**
 * The Field Guide's symbols: the snapshot of Tessera's library, filtered for presentation.
 *
 * `data/tesseraSymbols.json5` holds every symbol, proposed ones included, and sits outside `src/` so no template can
 * reach it. This is the one place the site decides what it presents; see `src/lib/symbols.ts`.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import JSON5 from 'json5'
import { presentSymbols, type SymbolsSnapshot } from '../lib/symbols.ts'

const snapshot = JSON5.parse(
  readFileSync(resolve(import.meta.dirname, '../../data/tesseraSymbols.json5'), 'utf-8')
) as SymbolsSnapshot

export default presentSymbols(snapshot)

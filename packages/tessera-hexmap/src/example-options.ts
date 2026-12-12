/**
 * Options for the committed example renders. The glyph set is a development dependency only: the engine itself takes
 * any `GlyphResolver`, and the icons package is injected here as consumers would inject it.
 */
import { iconBodies, isIconName } from 'tessera-icons'
import type { ArchipelagoOptions } from './archipelago.ts'
import type { FlatAppearance, FlatOptions, GlyphResolver } from './render.ts'

export const iconGlyph: GlyphResolver = (id) => (isIconName(id) ? iconBodies[id] : undefined)

export const exampleOptions = (appearance: FlatAppearance): FlatOptions => ({
  appearance,
  glyph: iconGlyph,
  selected: { q: 0, r: 0 }
})

export const archipelagoExampleOptions = (appearance: FlatAppearance): ArchipelagoOptions => ({
  appearance,
  glyph: iconGlyph
})

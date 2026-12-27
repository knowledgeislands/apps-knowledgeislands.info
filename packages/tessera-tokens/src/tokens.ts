import doc from '../tokens.json' with { type: 'json' }
import { mix } from './colour.ts'

export const coreNames = [
  'navy',
  'ocean',
  'teal',
  'forest',
  'moss',
  'sandstone',
  'parchment',
  'gold',
  'text-gold',
  'rust',
  'mist',
  'ink',
  'ink-light',
  'border',
  'border-light'
] as const
export type CoreName = (typeof coreNames)[number]

/** The appearance a surface is drawn in: light or dark. */
export type Appearance = 'light' | 'dark'

/** An appearance setting: a fixed `Appearance`, or `system`, which follows the operating system. */
export type AppearancePreference = Appearance | 'system'

/**
 * The appearances a palette supports, as the palette declares them (tokens.json,
 * `uk.knowledgeislands.appearances`). A palette is the colours only; this palette supports both. A palette
 * that supports one appearance fixes the appearance setting to it (`fixedAppearance`).
 */
export const appearances: readonly Appearance[] = doc['$extensions']['uk.knowledgeislands.appearances'] as Appearance[]

/** The one appearance a palette supports, or `undefined` when it supports both and the setting stays free. */
export function fixedAppearance(supported: readonly Appearance[] = appearances): Appearance | undefined {
  return supported.length === 1 ? supported[0] : undefined
}

/**
 * An appearance setting on a surface that enables Solar: `AppearancePreference`, or `solar`, which follows the sun.
 * Solar always resolves to `light` or `dark`, so `data-appearance` never holds `solar`.
 */
export type SolarAppearancePreference = AppearancePreference | 'solar'

/** One option of an Appearance control: the preference it sets and the words on screen. */
export interface AppearanceChoice {
  readonly value: SolarAppearancePreference
  readonly label: 'System' | 'Light' | 'Dark' | 'Solar'
}

/** What `appearanceChoices` takes. */
export interface AppearanceChoiceOptions {
  /** Offer Solar as a fourth choice. Off by default: Tessera does not enable it for a surface that does not ask. */
  readonly solar?: boolean
  /** The appearances the palette supports; defaults to this palette's (`appearances`). */
  readonly supported?: readonly Appearance[]
}

/**
 * The choices an Appearance control offers: System, Light and Dark, and Solar only when `solar` is true. A palette
 * that supports one appearance fixes the setting (`fixedAppearance`), so the control offers that value alone and never
 * Solar. While Solar is selected, the surface shows Solar's own controls in place of its Palette control; Tessera has
 * no palette control to hide, so that swap belongs to the consumer.
 */
export function appearanceChoices(options: AppearanceChoiceOptions = {}): readonly AppearanceChoice[] {
  const fixed = fixedAppearance(options.supported)
  if (fixed) return [{ value: fixed, label: fixed === 'dark' ? 'Dark' : 'Light' }]
  const choices: AppearanceChoice[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' }
  ]
  if (options.solar === true) choices.push({ value: 'solar', label: 'Solar' })
  return choices
}

export const roleNames = ['paper', 'ink', 'muted', 'accent', 'ok', 'teal', 'warn', 'bad', 'rule', 'boundary'] as const
export type RoleName = (typeof roleNames)[number]

/** Roles drawn as text on paper; each must hold the 4.5:1 text floor. */
export const textRoles = ['ink', 'muted', 'accent', 'ok', 'teal', 'warn', 'bad'] as const satisfies readonly RoleName[]
export type TextRole = (typeof textRoles)[number]

export const washNames = ['ok', 'warn', 'bad'] as const
export type WashName = (typeof washNames)[number]

/** How far each wash's source colour is mixed into paper. */
export const washAmount: Readonly<Record<WashName, number>> = { ok: 0.12, warn: 0.08, bad: 0.12 }

/** The land terrains, each with a flat fill token (`color.terrain.<name>`). */
export const landTerrainNames = [
  'grassland',
  'forest',
  'hills',
  'mountain',
  'coastal',
  'cliffs',
  'sand',
  'river',
  'marsh',
  'snow',
  'volcanic'
] as const
export type LandTerrainName = (typeof landTerrainNames)[number]

/** Every terrain a hex can have: the land terrains and `ocean`, whose flat fill is the appearance's `color.sea.sea`. */
export const terrainNames = [...landTerrainNames, 'ocean'] as const
export type TerrainName = (typeof terrainNames)[number]

export const seaNames = ['deep', 'sea', 'shallow', 'current', 'lane'] as const
export type SeaName = (typeof seaNames)[number]

export const fontNames = ['display', 'smallcaps', 'body', 'sans', 'serif', 'mono'] as const
export type FontName = (typeof fontNames)[number]

export const spaceSteps = [2, 4, 8, 12, 16, 24, 32, 48, 64, 96] as const
export type SpaceStep = (typeof spaceSteps)[number]

export const radiusNames = ['sm', 'md', 'lg', 'round'] as const
export type RadiusName = (typeof radiusNames)[number]

export const loopLengths = [4, 6, 8, 12, 16, 24, 48] as const
export type LoopLength = (typeof loopLengths)[number]

export const durationNames = ['state', 'panel', 'map'] as const
export type DurationName = (typeof durationNames)[number]

interface Token<T> {
  readonly $value: T
  readonly $description?: string
}

/** A DTCG alias, such as `{color.tile.water}`, names another token by its dotted path. */
const aliasPattern = /^\{([a-z0-9.-]+)\}$/i

/** A token value with any alias followed to the token it names. */
export function resolveValue<T>(value: T, seen: readonly string[] = []): T {
  const path = typeof value === 'string' ? aliasPattern.exec(value)?.[1] : undefined
  if (!path) return value
  if (seen.includes(path)) throw new Error(`tokens: alias cycle through {${path}}`)
  let node: unknown = doc
  for (const part of path.split('.')) node = (node as Record<string, unknown> | undefined)?.[part]
  if (!node || typeof node !== 'object' || !('$value' in node)) throw new Error(`tokens: unknown alias {${path}}`)
  return resolveValue((node as Token<T>).$value, [...seen, path])
}

function values<K extends string, T>(group: { readonly [P in K]: Token<T> }, keys: readonly K[]): Record<K, T> {
  const out = {} as Record<K, T>
  for (const key of keys) out[key] = resolveValue(group[key].$value)
  return out
}

const loops = doc.motion.cycle.$extensions['uk.knowledgeislands.loops']

/** The token document as authored, for tools that want the DTCG tree. */
export const tokenDocument = doc

/** Every token value, resolved and typed. */
export const tokens = {
  core: values<CoreName, string>(doc.color.core, coreNames),
  roles: {
    light: values<RoleName, string>(doc.color.role.light, roleNames),
    dark: values<RoleName, string>(doc.color.role.dark, roleNames)
  },
  washes: {
    light: values<WashName, string>(doc.color.wash.light, washNames),
    dark: values<WashName, string>(doc.color.wash.dark, washNames)
  },
  /** Flat land fills. The flat chart paints water in `sea`, and the isometric tiles paint it in `tile.water`. */
  terrain: values<LandTerrainName, string>(doc.color.terrain, landTerrainNames),
  /** Isometric tile colours: `water` is the Modern tiles' water, never the flat chart's sea. */
  tile: { water: doc.color.tile.water.$value },
  /** The fog hatch, a map state over any terrain (docs/specs/colour.md). */
  fog: { light: doc.color.fog.light.$value, dark: doc.color.fog.dark.$value } satisfies Record<Appearance, string>,
  /** Map water by appearance (docs/specs/colour.md). */
  sea: {
    light: values<SeaName, string>(doc.color.sea.light, seaNames),
    dark: values<SeaName, string>(doc.color.sea.dark, seaNames)
  },
  fonts: {
    display: doc.font.site.display.$value,
    smallcaps: doc.font.site.smallcaps.$value,
    body: doc.font.site.body.$value,
    sans: doc.font.app.sans.$value,
    serif: doc.font.app.serif.$value,
    mono: doc.font.mono.$value
  } satisfies Record<FontName, readonly string[]>,
  space: Object.fromEntries(spaceSteps.map((step) => [step, doc.space[step].$value])) as Record<SpaceStep, string>,
  radius: values<RadiusName, string>(doc.radius, radiusNames),
  motion: {
    fps: doc.motion.fps.$value,
    cycle: doc.motion.cycle.$value,
    loops: loops as readonly LoopLength[],
    easing: doc.motion.easing.standard.$value as unknown as readonly [number, number, number, number],
    duration: values<DurationName, string>(doc.motion.duration, durationNames)
  }
} as const

export type Tokens = typeof tokens

/**
 * The colour mixed into paper to make a wash: the ok and bad roles themselves, and decorative gold for warn (the
 * light warn role is text gold, which would muddy the wash).
 */
export function washSource(appearance: Appearance, wash: WashName, t: Tokens = tokens): string {
  return wash === 'warn' ? t.core.gold : t.roles[appearance][wash]
}

/** How far each light terrain fill is mixed into navy for the dark chart (docs/specs/colour.md). */
export const darkTerrainAmount = 0.45

/**
 * Dark terrain fills: each light fill mixed 45 % into navy, so the chart keeps its hues in the dark appearance. Pass a
 * partial palette to derive dark values for overridden fills too.
 */
export function darkTerrain(
  fills: Readonly<Record<LandTerrainName, string>> = tokens.terrain,
  t: Tokens = tokens
): Record<LandTerrainName, string> {
  const out = {} as Record<LandTerrainName, string>
  for (const name of landTerrainNames) out[name] = mix(t.core.navy, fills[name], darkTerrainAmount)
  return out
}

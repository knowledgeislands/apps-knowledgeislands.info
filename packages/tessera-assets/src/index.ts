/**
 * Tessera's own brand art, each file named by what it is and kept at a path inside this package. The list is the
 * contract: a consumer reads these paths from its vendored copy and renders from them, never from a sibling checkout.
 */
export const assets = {
  /** The chosen Arcadia painting, generated reference art, 1672 × 941. */
  arcadiaPainting: 'art/arcadia.png',
  /** The Knowledge Islands logo roundel. */
  logoRoundel: 'brand/logo-roundel.png',
  /** The favicon. */
  favicon: 'brand/favicon.png',
  /** The site preview's hero: Arcadia drawn from its hex map, in the Modern tile set. */
  heroArcadia: 'preview/hero-arcadia.svg',
  /** The site preview's daylight plate of Arcadia, one `<svg>`. */
  arcadiaPlate: 'preview/arcadia-plate.svg'
} as const

export type AssetName = keyof typeof assets

/** The path of an asset inside the package. */
export const assetPath = (name: AssetName): string => assets[name]

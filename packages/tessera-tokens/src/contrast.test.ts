import { describe, expect, test } from 'bun:test'
import { mix, parseHex, toHex } from './colour.ts'
import { contrastFloor, contrastRatio, relativeLuminance } from './contrast.ts'
import {
  appearances,
  darkTerrain,
  landTerrainNames,
  resolveValue,
  roleNames,
  textRoles,
  tokenDocument,
  tokens,
  washAmount,
  washNames,
  washSource
} from './tokens.ts'

describe('colour helpers', () => {
  test('parseHex and toHex round-trip', () => {
    expect(parseHex('#0f2440')).toEqual([15, 36, 64])
    expect(toHex([15, 36, 64])).toBe('#0f2440')
    expect(() => parseHex('#fff')).toThrow(TypeError)
  })

  test('mix interpolates channel by channel', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000')
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff')
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(() => mix('#000000', '#ffffff', 1.5)).toThrow(RangeError)
  })
})

describe('WCAG maths', () => {
  test('luminance and ratio match the reference extremes', () => {
    expect(relativeLuminance('#000000')).toBe(0)
    expect(relativeLuminance('#ffffff')).toBe(1)
    expect(contrastRatio('#000000', '#ffffff')).toBe(21)
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })
})

describe('role coverage', () => {
  // Paper is the ground every floor is measured on; rule is the decorative hairline held to no floor.
  const unfloored = ['paper', 'rule']

  test('every role is a text role, the boundary, the paper or the rule', () => {
    const covered = new Set<string>([...textRoles, 'boundary', ...unfloored])
    expect(roleNames.filter((role) => !covered.has(role))).toEqual([])
  })

  test.each(appearances)('the %s source declares exactly the named roles', (appearance) => {
    expect(Object.keys(tokenDocument.color.role[appearance]).sort()).toEqual([...roleNames].sort())
  })
})

describe.each(appearances)('%s appearance contrast floors', (appearance) => {
  const roles = tokens.roles[appearance]

  test.each(textRoles)(`%s holds ${contrastFloor.text}:1 on paper`, (role) => {
    expect(contrastRatio(roles[role], roles.paper)).toBeGreaterThanOrEqual(contrastFloor.text)
  })

  test(`boundary holds ${contrastFloor.boundary}:1 on paper`, () => {
    expect(contrastRatio(roles.boundary, roles.paper)).toBeGreaterThanOrEqual(contrastFloor.boundary)
  })

  test.each(washNames)('%s wash is its source mixed into paper', (wash) => {
    expect(tokens.washes[appearance][wash]).toBe(mix(roles.paper, washSource(appearance, wash), washAmount[wash]))
  })

  test.each(washNames)(`%s role text holds ${contrastFloor.text}:1 on its wash`, (wash) => {
    expect(contrastRatio(roles[wash], tokens.washes[appearance][wash])).toBeGreaterThanOrEqual(contrastFloor.text)
  })

  test.each(washNames)(`ink holds ${contrastFloor.text}:1 on the %s wash`, (wash) => {
    expect(contrastRatio(roles.ink, tokens.washes[appearance][wash])).toBeGreaterThanOrEqual(contrastFloor.text)
  })
})

describe('dark terrain', () => {
  test('mixes every light fill 45 % into navy', () => {
    const dark = darkTerrain()
    expect(Object.keys(dark)).toEqual([...landTerrainNames])
    for (const name of landTerrainNames) expect(dark[name]).toBe(mix(tokens.core.navy, tokens.terrain[name], 0.45))
  })

  // Patterns are drawn in parchment in the dark appearance; labels sit on a halo, so the pattern floor is 3:1, not the text floor.
  test('is darker than light and keeps parchment patterns legible', () => {
    for (const name of landTerrainNames) {
      const dark = darkTerrain()[name]
      expect(relativeLuminance(dark)).toBeLessThan(relativeLuminance(tokens.terrain[name]))
      expect(contrastRatio(tokens.core.parchment, dark)).toBeGreaterThanOrEqual(contrastFloor.boundary)
    }
  })
})

describe('sea', () => {
  test('dark water is the dark paper; shallows sit between sea and land', () => {
    expect(tokens.sea.dark.sea).toBe(tokens.roles.dark.paper)
    for (const appearance of appearances) {
      expect(relativeLuminance(tokens.sea[appearance].shallow)).toBeGreaterThan(
        relativeLuminance(tokens.sea[appearance].sea)
      )
    }
  })
})

describe('fog and tile water', () => {
  // The fog hatch carries hex patterns and halo labels, so its floor is the 3:1 boundary floor, not the text floor.
  test.each(appearances)('the %s ink holds 3:1 on the fog hatch', (appearance) => {
    expect(contrastRatio(tokens.roles[appearance].ink, tokens.fog[appearance])).toBeGreaterThanOrEqual(
      contrastFloor.boundary
    )
  })

  test('tile water is its own token, and flat terrain has no ocean fill', () => {
    expect(tokens.terrain).not.toHaveProperty('ocean')
    expect(resolveValue('{color.tile.water}')).toBe('#2f5878')
    expect(() => resolveValue('{color.nowhere}')).toThrow()
  })
})

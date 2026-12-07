import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { lattice, latticeDirections } from 'tessera-tiles'
import { type Axial, directionNames, directions, hex, neighbourMask, neighbours } from './coords.ts'
import { iso, isoPosition, isoProject, isoSort } from './geometry.ts'

/**
 * The isometric geometry and the neighbour rules, byte for byte as they were before the hex map read them from the
 * lattice in `tessera-tiles`. The golden file was written from the hex map's own constants, so any drift in the
 * lattice shows here.
 */
test('the isometric geometry and neighbour rules match the golden output byte for byte', () => {
  const cells: Axial[] = []
  for (let r = -2; r <= 3; r++) for (let q = -2; q <= 2; q++) cells.push(hex(q, r))
  const widths = [256, 128, 100.5]
  const actual = {
    iso,
    directionNames,
    directions,
    widths: widths.map((w) => ({
      width: w,
      cells: cells.map((h) => ({ q: h.q, r: h.r, position: isoPosition(h, w), face: isoProject(h, w) }))
    })),
    defaultWidth: cells.map((h) => ({ position: isoPosition(h), face: isoProject(h) })),
    sorted: isoSort(cells).map((h) => `${h.q},${h.r}`),
    neighbours: cells.map((h) => neighbours(h)),
    masks: cells.map((h) => neighbourMask(h, (n) => (n.q * 3 + n.r * 5) % 2 === 0))
  }
  const golden = readFileSync(new URL('./iso-parity.golden.json', import.meta.url), 'utf8')
  // Re-serialised, so a formatter's whitespace in the golden file cannot matter; key order and every number do.
  expect(JSON.stringify(actual)).toBe(JSON.stringify(JSON.parse(golden)))
})

test('takes its constants and directions from the lattice, with no copy of its own', () => {
  expect(iso).toEqual({
    width: lattice.width,
    height: lattice.top,
    rowStep: lattice.rowStep,
    oddRowOffset: lattice.oddRowOffset,
    shoulder: lattice.shoulder
  })
  expect(directionNames.map((d) => d.toUpperCase())).toEqual([...latticeDirections])
  expect(directions).toEqual(lattice.neighbours.map((n) => n.axial))
})

import { describe, expect, test } from 'bun:test'
import {
  axialToCell,
  cellAt,
  cellCentre,
  cellCorners,
  cellNeighbour,
  cellNeighbours,
  cellOrigin,
  cellToAxial,
  defaultAnchor,
  type LatticeCell,
  lattice,
  latticeDirections,
  neighbourMaskOf,
  neighbourStep,
  tileGeometry
} from './index.ts'

const cells: LatticeCell[] = []
for (let row = -3; row <= 4; row++) for (let col = -3; col <= 3; col++) cells.push({ col, row })

describe('lattice data', () => {
  test('is the tile geometry, with the plinth under the top face', () => {
    expect(lattice.width).toBe(tileGeometry.width)
    expect(lattice.top).toBe(tileGeometry.height)
    expect(lattice.canvas).toEqual([256, 196])
    expect<number>(lattice.canvas[1]).toBe(lattice.top + lattice.plinth)
    expect<number>(lattice.rowStep).toBe(lattice.top - lattice.shoulder)
    expect<number>(lattice.oddRowOffset).toBe(lattice.width / 2)
    expect(lattice.anchor).toEqual([defaultAnchor.x, defaultAnchor.y])
    expect(lattice.unit).toBe('px')
    expect(lattice.shiftedRows).toBe('odd')
  })

  test('reads its sides east first, then anticlockwise, one bit each', () => {
    expect(lattice.maskOrder).toEqual(['E', 'NE', 'NW', 'W', 'SW', 'SE'])
    expect(lattice.maskOrder).toEqual(latticeDirections)
    expect(lattice.neighbours.map((n) => n.direction)).toEqual([...lattice.maskOrder])
    expect(lattice.neighbours.map((n) => n.bit)).toEqual([1, 2, 4, 8, 16, 32])
  })

  test('has opposite sides three places apart, with opposite steps', () => {
    for (let d = 0; d < 6; d++) {
      const a = lattice.neighbours[d]
      const b = lattice.neighbours[(d + 3) % 6]
      expect(a?.axial.q).toBe(-(b?.axial.q ?? 0) || 0)
      expect(a?.axial.r).toBe(-(b?.axial.r ?? 0) || 0)
    }
  })
})

describe('neighbours', () => {
  test('offset steps agree with the axial steps on every row', () => {
    for (const cell of cells) {
      for (const n of lattice.neighbours) {
        const viaAxial = axialToCell({
          q: cellToAxial(cell).q + n.axial.q,
          r: cellToAxial(cell).r + n.axial.r
        })
        expect(cellNeighbour(cell, n.direction)).toEqual(viaAxial)
      }
    }
  })

  test('steps depend on the row parity, for negative rows too', () => {
    expect(neighbourStep({ col: 0, row: 0 }, 'NE')).toEqual({ col: 0, row: -1 })
    expect(neighbourStep({ col: 0, row: 1 }, 'NE')).toEqual({ col: 1, row: -1 })
    expect(neighbourStep({ col: 0, row: -1 }, 'SW')).toEqual({ col: 0, row: 1 })
  })

  test('are mutual: the neighbour on the opposite side is back where we started', () => {
    for (const cell of cells) {
      latticeDirections.forEach((d, i) => {
        const back = latticeDirections[(i + 3) % 6] as (typeof latticeDirections)[number]
        expect(cellNeighbour(cellNeighbour(cell, d), back)).toEqual(cell)
      })
    }
  })

  test('are six distinct cells, each a row step or a width away', () => {
    const list = cellNeighbours({ col: 1, row: 1 })
    expect(new Set(list.map((c) => `${c.col},${c.row}`)).size).toBe(6)
    const home = cellCentre({ col: 1, row: 1 })
    for (const c of list) {
      const p = cellCentre(c)
      const dx = Math.abs(p.x - home.x)
      const dy = Math.abs(p.y - home.y)
      expect((dx === lattice.width && dy === 0) || (dx === lattice.oddRowOffset && dy === lattice.rowStep)).toBe(true)
    }
  })

  test('builds a mask with the bit of each side that passes', () => {
    const home = { col: 2, row: 2 }
    expect(neighbourMaskOf(home, () => false)).toBe(0)
    expect(neighbourMaskOf(home, () => true)).toBe(63)
    const east = cellNeighbour(home, 'E')
    const sw = cellNeighbour(home, 'SW')
    expect(neighbourMaskOf(home, (n) => n.col === east.col && n.row === east.row)).toBe(1)
    expect(
      neighbourMaskOf(home, (n) => (n.col === east.col && n.row === east.row) || (n.col === sw.col && n.row === sw.row))
    ).toBe(17)
  })
})

describe('coordinates', () => {
  test('convert between offset and axial both ways, with no negative zero', () => {
    for (const cell of cells) expect(axialToCell(cellToAxial(cell))).toEqual(cell)
    expect(Object.is(cellToAxial({ col: 0, row: 0 }).q, 0)).toBe(true)
    expect(Object.is(axialToCell({ q: 0, r: 0 }).col, 0)).toBe(true)
    expect(cellToAxial({ col: 3, row: 3 })).toEqual({ q: 2, r: 3 })
  })
})

describe('positions', () => {
  test('place the centre at the anchor of the cell origin', () => {
    for (const cell of cells) {
      const o = cellOrigin(cell)
      const c = cellCentre(cell)
      expect(c.x).toBe(o.x + (lattice.anchor[0] ?? 0))
      expect(c.y).toBe(o.y + (lattice.anchor[1] ?? 0))
    }
  })

  test('step by a width along a row, and by a row step and half a width between rows', () => {
    expect(cellCentre({ col: 1, row: 0 }).x - cellCentre({ col: 0, row: 0 }).x).toBe(256)
    const a = cellCentre({ col: 0, row: 0 })
    const b = cellCentre({ col: 0, row: 1 })
    expect(b.y - a.y).toBe(111)
    expect(b.x - a.x).toBe(128)
    expect(cellCentre({ col: 0, row: 0 })).toEqual({ x: 128, y: 74 })
  })

  test('scale with the tile width', () => {
    expect(cellCentre({ col: 0, row: 1 }, 128).y - cellCentre({ col: 0, row: 0 }, 128).y).toBe(55.5)
    expect(cellOrigin({ col: 2, row: 1 }, 128)).toEqual({ x: 320, y: 55.5 })
  })

  test('draw a top face that is a hex 256 wide and 148 tall around the centre', () => {
    const face = cellCorners({ col: 0, row: 0 })
    expect(face).toEqual([
      { x: 128, y: 0 },
      { x: 256, y: 37 },
      { x: 256, y: 111 },
      { x: 128, y: 148 },
      { x: 0, y: 111 },
      { x: 0, y: 37 }
    ])
  })

  test('tile without gaps: a face shares two corners with each neighbour', () => {
    const key = (p: { x: number; y: number }) => `${p.x},${p.y}`
    for (const cell of cells.slice(0, 20)) {
      const mine = new Set(cellCorners(cell).map(key))
      for (const n of cellNeighbours(cell)) {
        const shared = cellCorners(n).filter((p) => mine.has(key(p)))
        expect(shared.length).toBe(2)
      }
    }
  })
})

describe('cellAt', () => {
  test('finds the cell for its centre, its corners pulled inwards, and each scale', () => {
    for (const width of [256, 128, 100.5]) {
      for (const cell of cells) {
        const c = cellCentre(cell, width)
        expect(cellAt(c, width)).toEqual(cell)
        for (const corner of cellCorners(cell, width)) {
          const inside = { x: c.x + (corner.x - c.x) * 0.98, y: c.y + (corner.y - c.y) * 0.98 }
          expect(cellAt(inside, width)).toEqual(cell)
        }
      }
    }
  })

  test('puts a point just past an edge in the neighbour on that side', () => {
    const cell = { col: 0, row: 0 }
    const east = cellCentre(cell)
    expect(cellAt({ x: east.x + 129, y: east.y })).toEqual(cellNeighbour(cell, 'E'))
    expect(cellAt({ x: east.x - 129, y: east.y })).toEqual(cellNeighbour(cell, 'W'))
  })
})

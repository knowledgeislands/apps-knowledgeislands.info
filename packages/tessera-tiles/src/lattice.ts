import { defaultAnchor, tileGeometry } from './contract.ts'

/**
 * The lattice: the structure tiles stand on, as data and a few pure helpers. It says where a cell sits, how cells
 * join and in what order a neighbour mask reads its sides. It holds no artwork: each tile set, and each application
 * that draws on the lattice, brings its own. Every number is `tileGeometry`, so the contract, the hex map and the
 * catalogue share one source.
 */

/** The six sides of a cell, in neighbour-mask bit order: east, then anticlockwise. */
export const latticeDirections = ['E', 'NE', 'NW', 'W', 'SW', 'SE'] as const
export type LatticeDirection = (typeof latticeDirections)[number]

/** A cell by column and row, in odd-r offset coordinates: odd rows sit half a cell to the right. */
export interface LatticeCell {
  readonly col: number
  readonly row: number
}

/** A cell by axial coordinates: `q` runs east along a row and `r` grows southward. */
export interface LatticeAxial {
  readonly q: number
  readonly r: number
}

export interface LatticePoint {
  readonly x: number
  readonly y: number
}

/** The cell a neighbour sits at, as a step from the cell: one for even rows and one for odd rows. */
export interface LatticeStep {
  readonly col: number
  readonly row: number
}

export interface LatticeNeighbour {
  readonly direction: LatticeDirection
  /** Bit in a neighbour mask: `1 << index`. */
  readonly bit: number
  /** The step in axial coordinates, the same on every row. */
  readonly axial: LatticeAxial
  /** The step in offset coordinates, which depends on whether the cell's row is even or odd. */
  readonly offset: { readonly even: LatticeStep; readonly odd: LatticeStep }
}

const step = (col: number, row: number): LatticeStep => ({ col, row })

/** The neighbour rules, in mask order. */
const neighbourRules: readonly LatticeNeighbour[] = [
  { direction: 'E', bit: 1, axial: { q: 1, r: 0 }, offset: { even: step(1, 0), odd: step(1, 0) } },
  { direction: 'NE', bit: 2, axial: { q: 1, r: -1 }, offset: { even: step(0, -1), odd: step(1, -1) } },
  { direction: 'NW', bit: 4, axial: { q: 0, r: -1 }, offset: { even: step(-1, -1), odd: step(0, -1) } },
  { direction: 'W', bit: 8, axial: { q: -1, r: 0 }, offset: { even: step(-1, 0), odd: step(-1, 0) } },
  { direction: 'SW', bit: 16, axial: { q: -1, r: 1 }, offset: { even: step(-1, 1), odd: step(0, 1) } },
  { direction: 'SE', bit: 32, axial: { q: 0, r: 1 }, offset: { even: step(0, 1), odd: step(1, 1) } }
]

/** The lattice at 1×, in pixels. */
export const lattice = {
  unit: 'px',
  /** The top face is a pointy-top hex this wide. */
  width: tileGeometry.width,
  /** The top face's height. */
  top: tileGeometry.height,
  /** The height below the top face that the cell keeps for a plinth or cliff face. */
  plinth: tileGeometry.plinth,
  /** The whole image a tile occupies, as [width, height]: the top face plus the plinth. */
  canvas: [tileGeometry.cell.width, tileGeometry.cell.height],
  /** The cell pixel placed on the hex centre, as [x, y]: the centre of the top face. */
  anchor: [defaultAnchor.x, defaultAnchor.y],
  /** Distance from one row's centres to the next row's. */
  rowStep: tileGeometry.rowStep,
  /** How far odd rows shift right. */
  oddRowOffset: tileGeometry.oddRowOffset,
  /** Vertical drop from the top vertex to the upper shoulders of the top face. */
  shoulder: tileGeometry.shoulder,
  /** Which rows shift: `odd` for odd-r offset coordinates. */
  shiftedRows: 'odd',
  /** The neighbour mask's bit order, lowest bit first. */
  maskOrder: latticeDirections,
  /** The neighbour rules, in mask order. */
  neighbours: neighbourRules
} as const

const isOdd = (row: number): boolean => (row & 1) === 1

/** The step to the neighbour of `cell` in `direction`. */
export function neighbourStep(cell: LatticeCell, direction: LatticeDirection): LatticeStep {
  const rule = neighbourRules[latticeDirections.indexOf(direction)] as LatticeNeighbour
  return isOdd(cell.row) ? rule.offset.odd : rule.offset.even
}

/** The neighbour of `cell` in `direction`. */
export function cellNeighbour(cell: LatticeCell, direction: LatticeDirection): LatticeCell {
  const { col, row } = neighbourStep(cell, direction)
  return { col: cell.col + col, row: cell.row + row }
}

/** All six neighbours of `cell`, in mask order. */
export const cellNeighbours = (cell: LatticeCell): LatticeCell[] =>
  latticeDirections.map((direction) => cellNeighbour(cell, direction))

/** Odd-r offset to axial coordinates. */
export function cellToAxial({ col, row }: LatticeCell): LatticeAxial {
  const q = col - (row - (row & 1)) / 2
  return { q: q === 0 ? 0 : q, r: row === 0 ? 0 : row }
}

/** Axial to odd-r offset coordinates. */
export function axialToCell({ q, r }: LatticeAxial): LatticeCell {
  const col = q + (r - (r & 1)) / 2
  return { col: col === 0 ? 0 : col, row: r === 0 ? 0 : r }
}

/** The top-left corner of a cell's canvas, for a tile `width` wide (the lattice's own width by default). */
export function cellOrigin({ col, row }: LatticeCell, width: number = lattice.width): LatticePoint {
  const k = width / lattice.width
  return { x: col * width + (isOdd(row) ? lattice.oddRowOffset * k : 0), y: row * lattice.rowStep * k }
}

/** The centre of a cell's top face, where a tile's anchor lands. */
export function cellCentre({ col, row }: LatticeCell, width: number = lattice.width): LatticePoint {
  const k = width / lattice.width
  return {
    x: col * width + (isOdd(row) ? lattice.oddRowOffset * k : 0) + width / 2,
    y: row * lattice.rowStep * k + (lattice.top * k) / 2
  }
}

/** The top face's six corners, clockwise from the top vertex. */
export function cellCorners(cell: LatticeCell, width: number = lattice.width): LatticePoint[] {
  const k = width / lattice.width
  const { x, y } = cellCentre(cell, width)
  const half = width / 2
  const top = (lattice.top * k) / 2
  const shoulder = top - lattice.shoulder * k
  return [
    { x, y: y - top },
    { x: x + half, y: y - shoulder },
    { x: x + half, y: y + shoulder },
    { x, y: y + top },
    { x: x - half, y: y + shoulder },
    { x: x - half, y: y - shoulder }
  ]
}

/** The cell whose top face contains a point, for a tile `width` wide. Points on a shared edge go to either cell. */
export function cellAt({ x, y }: LatticePoint, width: number = lattice.width): LatticeCell {
  const k = width / lattice.width
  const rowGuess = Math.floor((y - (lattice.top * k) / 2) / (lattice.rowStep * k) + 0.5)
  let best: LatticeCell = { col: 0, row: rowGuess }
  let bestScore = Number.POSITIVE_INFINITY
  for (let row = rowGuess - 1; row <= rowGuess + 1; row++) {
    const colGuess = Math.round((x - width / 2 - (isOdd(row) ? lattice.oddRowOffset * k : 0)) / width)
    for (let col = colGuess - 1; col <= colGuess + 1; col++) {
      const centre = cellCentre({ col, row }, width)
      const u = Math.abs(x - centre.x) / (width / 2)
      const v = (Math.abs(y - centre.y) + lattice.shoulder * k * u) / ((lattice.top * k) / 2)
      const score = Math.max(u, v)
      if (score < bestScore) {
        bestScore = score
        best = { col, row }
      }
    }
  }
  return best
}

/** A neighbour mask: bit `d` is set when the neighbour in `maskOrder[d]` satisfies `test`. */
export function neighbourMaskOf(cell: LatticeCell, test: (neighbour: LatticeCell) => boolean): number {
  let mask = 0
  latticeDirections.forEach((direction, d) => {
    if (test(cellNeighbour(cell, direction))) mask |= 1 << d
  })
  return mask
}

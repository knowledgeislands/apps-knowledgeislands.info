import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { assetPath, assets } from './index.ts'

const root = resolve(import.meta.dirname, '..')

test('every asset is a file in the package', () => {
  for (const [name, path] of Object.entries(assets)) {
    expect(existsSync(resolve(root, path)), `${name}: ${path}`).toBe(true)
  }
})

test('the painting is a 1672 by 941 PNG', () => {
  const png = readFileSync(resolve(root, assetPath('arcadiaPainting')))
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1672, 941])
})

test('the hero and the plate are each one svg', () => {
  for (const name of ['heroArcadia', 'arcadiaPlate'] as const) {
    const svg = readFileSync(resolve(root, assetPath(name)), 'utf8').trim()
    expect(svg.startsWith('<svg'), name).toBe(true)
    expect(svg.endsWith('</svg>'), name).toBe(true)
  }
})

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { presentSymbols, type SnapshotSymbol, type SymbolsSnapshot } from './symbols.ts'

const ref = '002a623d0b39d50a1222660acaffd911507f4853'
const categories = ['geography', 'structure', 'role']

const entry = (overrides: Partial<SnapshotSymbol>): SnapshotSymbol => ({
  id: 'island',
  name: 'Island',
  meaning: 'A body of knowledge with its own shores.',
  status: 'official',
  category: 'geography',
  icon: 'island',
  ...overrides
})

const snapshotOf = (symbols: SnapshotSymbol[]): SymbolsSnapshot => ({
  source: { repository: 'knowledgeislands/packages-tessera', path: 'packages/tessera-symbols/src/symbols.ts', ref },
  categories,
  symbols
})

describe('presentSymbols', () => {
  test('presents official and agreed entries and withholds every proposal', () => {
    const presented = presentSymbols(
      snapshotOf([
        entry({}),
        entry({ id: 'port', name: 'Port', status: 'agreed', category: 'structure', icon: 'port' }),
        entry({ id: 'workshop', name: 'Workshop', status: 'proposed', category: 'structure' }),
        entry({ id: 'role-steward', name: 'Steward', status: 'proposed', category: 'role' })
      ])
    )
    assert.deepEqual(presented.counts, { upstream: 4, published: 2, withheldProposed: 2 })
    assert.deepEqual(
      presented.categories.map((c) => [c.id, c.symbols.map((s) => s.id)]),
      [
        ['geography', ['island']],
        ['structure', ['port']]
      ]
    )
  })

  test('drops a category whose entries are all proposed', () => {
    const presented = presentSymbols(
      snapshotOf([entry({}), entry({ id: 'role-scout', status: 'proposed', category: 'role' })])
    )
    assert.equal(
      presented.categories.some((c) => c.id === 'role'),
      false
    )
  })

  test('presents only the fields a card renders, and never a note', () => {
    const withNote = { ...entry({}), notes: 'Open question naming a proposal.' } as SnapshotSymbol
    const [first] = presentSymbols(snapshotOf([withNote])).categories[0]?.symbols ?? []
    assert.deepEqual(first, {
      id: 'island',
      name: 'Island',
      meaning: 'A body of knowledge with its own shores.',
      status: 'official',
      icon: 'island'
    })
  })

  test('refuses what it does not recognise', () => {
    assert.throws(() => presentSymbols(snapshotOf([entry({ status: 'rumoured' })])), /unknown status/)
    assert.throws(() => presentSymbols(snapshotOf([entry({ category: 'weather' })])), /unknown category/)
    assert.throws(() => presentSymbols(snapshotOf([entry({}), entry({})])), /duplicate/)
    assert.throws(() => presentSymbols(snapshotOf([entry({ meaning: ' ' })])), /no meaning/)
    assert.throws(() => presentSymbols(snapshotOf([entry({ status: 'proposed' })])), /empty library/)
  })
})

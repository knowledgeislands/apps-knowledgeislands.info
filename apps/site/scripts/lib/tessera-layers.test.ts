import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { layerFile, layerRecord, treeHash, verifyLayer } from './tessera-layers.ts'

describe('treeHash', () => {
  test('does not depend on the order of the lock', () => {
    assert.equal(treeHash({ a: '1', b: '2' }), treeHash({ b: '2', a: '1' }))
  })

  test('changes when any file or digest changes', () => {
    const base = treeHash({ a: '1', b: '2' })
    assert.notEqual(base, treeHash({ a: '1', b: '3' }))
    assert.notEqual(base, treeHash({ a: '1', c: '2' }))
    assert.notEqual(base, treeHash({ a: '1' }))
  })
})

describe('layerRecord', () => {
  test('reads the release, commit and tree hash of a lock', () => {
    const root = mkdtempSync(join(tmpdir(), 'layers-'))
    const files = { 'package.json': 'abc' }
    writeFileSync(
      join(root, 'tessera-x-lock.json'),
      JSON.stringify({ version: 1, package: 'tessera-x', release: '1.2.3', revision: 'f'.repeat(40), files })
    )
    assert.deepEqual(layerRecord(root, 'tessera-x'), {
      layer: 'tessera-x',
      release: '1.2.3',
      revision: 'f'.repeat(40),
      treeHash: treeHash(files)
    })
  })
})

describe('layerFile', () => {
  test('sits under packages/<layer>', () => {
    assert.equal(layerFile('/repo', 'tessera-tokens', 'src/index.ts'), '/repo/packages/tessera-tokens/src/index.ts')
  })
})

describe('verifyLayer', () => {
  test('fails for a layer with no tools or no lock', () => {
    const root = mkdtempSync(join(tmpdir(), 'layers-'))
    mkdirSync(join(root, 'packages/tessera-x/tooling'), { recursive: true })
    assert.equal(verifyLayer(root, 'tessera-x').ok, false)
  })
})

import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

// The generator lives in packages-tessera's `scripts/`, which a vendored copy of this package does not carry; there the
// drift test has nothing to regenerate from and is skipped.
const generator = resolve(import.meta.dirname, '../../scripts/catalogue.ts')

test.skipIf(!existsSync(generator))(
  'tessera-symbols: catalogue.json is current, unique, resolves and validates',
  async () => {
    const { catalogueProblems } = (await import(generator)) as typeof import('../../scripts/catalogue.ts')
    expect(catalogueProblems('tessera-symbols')).toEqual([])
  }
)

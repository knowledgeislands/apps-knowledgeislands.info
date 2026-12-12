import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { describe, test } from 'node:test'
import { byExtension, walk } from './lib/walk.ts'

/**
 * BRANDED-APPEARANCE a: the site is branded, so it has one hard-coded light appearance. It does not follow the
 * operating system's light or dark, and its own stylesheets and scripts hold no prefers-color-scheme switching.
 */
const siteRoot = resolve(import.meta.dirname, '..')
const dist = resolve(siteRoot, 'dist')
const standalone = ['stoa', 'diagrams', 'assets'].map((dir) => resolve(dist, dir))

describe('the site has one fixed appearance', () => {
  test('the site own CSS and scripts never switch on prefers-color-scheme', () => {
    const own = [
      resolve(siteRoot, 'src/assets/css/main.css'),
      resolve(siteRoot, 'src/assets/css/tokens.css'),
      ...walk(resolve(siteRoot, 'src/assets/js'), byExtension('.js'))
    ]
    const offenders = own.filter((path) => readFileSync(path, 'utf8').includes('prefers-color-scheme'))
    assert.deepEqual(
      offenders.map((path) => relative(siteRoot, path)),
      []
    )
  })

  test('every built page carries data-appearance="light" and color-scheme light on the root', {
    skip: !existsSync(dist)
  }, () => {
    const pages = walk(dist, byExtension('.html')).filter(
      (path) => !standalone.some((dir) => path.startsWith(`${dir}/`))
    )
    assert.ok(pages.length > 0, 'expected built pages in dist/')
    const offenders = pages.filter((path) => {
      const html = readFileSync(path, 'utf8')
      return (
        !/<html[^>]*data-appearance="light"/.test(html) || !html.includes('<meta name="color-scheme" content="light"')
      )
    })
    assert.deepEqual(
      offenders.map((path) => relative(dist, path)),
      []
    )
  })
})

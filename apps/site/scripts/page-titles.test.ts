import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { describe, test } from 'node:test'
import { byExtension, walk } from './lib/walk.ts'

const siteRoot = resolve(import.meta.dirname, '..')
const dist = resolve(siteRoot, 'dist')
const siteName = 'Knowledge Islands'

/** Standalone artefacts served beside the site (Storybook, diagram viewers) do not use the base layout. */
const standalone = ['stoa', 'diagrams', 'assets'].map((dir) => resolve(dist, dir))

const titleOf = (html: string): string | undefined => /<title>([^<]*)<\/title>/.exec(html)?.[1]

const occurrences = (text: string): number => text.split(siteName).length - 1

describe('page titles carry the site name exactly once', () => {
  test('no front-matter title adds the site name itself', () => {
    const sources = walk(resolve(siteRoot, 'src'), byExtension('.njk', '.md'))
    const offenders = sources.flatMap((path) => {
      const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, 'utf8'))?.[1]
      const title = front && /^title:\s*(.+)$/m.exec(front)?.[1]
      return title?.includes(siteName) ? [`${relative(siteRoot, path)}: ${title}`] : []
    })
    assert.deepEqual(offenders, [])
  })

  test('every built page title ends with the site name once', { skip: !existsSync(dist) }, () => {
    const pages = walk(dist, byExtension('.html')).filter(
      (path) => !standalone.some((dir) => path.startsWith(`${dir}/`))
    )
    assert.ok(pages.length > 0, 'expected built pages in dist/')
    const offenders = pages.flatMap((path) => {
      const title = titleOf(readFileSync(path, 'utf8'))
      const ok = title === siteName || (title?.endsWith(` · ${siteName}`) && occurrences(title) === 1)
      return ok ? [] : [`${relative(dist, path)}: ${title}`]
    })
    assert.deepEqual(offenders, [])
  })
})

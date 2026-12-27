import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { USER_AGENT } from './github.ts'
import { isPrivateRepositoryUrl, linkedRepositories, visitorVerdict } from './visitor-links.ts'

describe('linkedRepositories', () => {
  test('reads each repository an href points into, once, in order of first appearance', () => {
    const html = [
      '<a href="https://github.com/knowledgeislands/tools-ki/blob/v1.0.0/README.md">guide</a>',
      '<a href="https://github.com/knowledgeislands/ki-principal">Principal</a>',
      "<a href='https://github.com/knowledgeislands/tools-ki'>again</a>",
      '<a href="https://github.com/example/tool.git">clone</a>'
    ].join('\n')
    assert.deepEqual(linkedRepositories(html), [
      'knowledgeislands/tools-ki',
      'knowledgeislands/ki-principal',
      'example/tool'
    ])
  })

  test('ignores prose mentions, GitHub pages and account-only links', () => {
    const html = [
      '<p>Clone https://github.com/knowledgeislands/ki-principal by hand.</p>',
      '<code>git clone https://github.com/knowledgeislands/ki-principal</code>',
      '<a href="https://github.com/features/actions">Actions</a>',
      '<a href="https://github.com/orgs/knowledgeislands/repositories">org</a>',
      '<a href="https://github.com/krisb">profile</a>',
      '<a href="https://gist.github.com/someone/abc">gist</a>'
    ].join('\n')
    assert.deepEqual(linkedRepositories(html), [])
  })
})

describe('visitorVerdict', () => {
  const respond = (status: number, seen: { url: string; init: RequestInit }[] = []) =>
    (async (url: string | URL | Request, init?: RequestInit) => {
      seen.push({ url: String(url), init: init ?? {} })
      return new Response(null, { status })
    }) as typeof fetch

  test('asks as a signed-out reader even when a token is in the environment', async () => {
    const before = process.env.GITHUB_TOKEN
    process.env.GITHUB_TOKEN = 'secret'
    try {
      const seen: { url: string; init: RequestInit }[] = []
      assert.deepEqual(await visitorVerdict('knowledgeislands/tools-ki', respond(200, seen)), { kind: 'open' })
      assert.equal(seen[0]?.url, 'https://github.com/knowledgeislands/tools-ki')
      assert.equal(seen[0]?.init.method, 'HEAD')
      assert.equal(seen[0]?.init.credentials, 'omit')
      assert.deepEqual(seen[0]?.init.headers, { 'User-Agent': USER_AGENT })
    } finally {
      if (before === undefined) delete process.env.GITHUB_TOKEN
      else process.env.GITHUB_TOKEN = before
    }
  })

  test('reports a 404 as missing, a refusal as declined and anything else as unknown', async () => {
    assert.deepEqual(await visitorVerdict('knowledgeislands/ki-principal', respond(404)), {
      kind: 'missing',
      status: 404
    })
    assert.deepEqual(await visitorVerdict('a/b', respond(429)), { kind: 'declined', status: 429 })
    assert.deepEqual(await visitorVerdict('a/b', respond(403)), { kind: 'declined', status: 403 })
    assert.deepEqual(await visitorVerdict('a/b', respond(502)), { kind: 'unknown', reason: 'HTTP 502' })
    const offline = (async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    assert.deepEqual(await visitorVerdict('a/b', offline), { kind: 'unknown', reason: 'offline' })
  })
})

describe('isPrivateRepositoryUrl', () => {
  test('matches a repository URL against the declared owner/repo names', () => {
    const declared = ['knowledgeislands/ki-principal']
    assert.equal(isPrivateRepositoryUrl('https://github.com/knowledgeislands/ki-principal', declared), true)
    assert.equal(isPrivateRepositoryUrl('https://github.com/knowledgeislands/ki-principal/', declared), true)
    assert.equal(isPrivateRepositoryUrl('https://github.com/knowledgeislands/tools-ki', declared), false)
  })
})

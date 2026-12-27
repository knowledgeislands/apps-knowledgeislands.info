/**
 * Checks the GitHub links the built site offers as a signed-out reader would follow them.
 *
 * Every other GitHub request a site script makes may carry a token, which lifts the rate limit and also
 * shows private repositories. A link into a private repository therefore resolves for the maintainer
 * and returns GitHub's 404 to every reader, so a token-bearing check passes the one link it most needs
 * to catch. This check sends no credentials at all.
 *
 * It asks once per repository, not once per link. Visibility is a property of the repository: a path
 * that resolves with a token in a public repository resolves without one, so the per-path checks that
 * do carry a token stay sound for public repositories, and this pass covers the one answer a token
 * changes. Asking once per repository keeps a full sweep to a few dozen requests.
 */

import { readFileSync } from 'node:fs'
import JSON5 from 'json5'
import { USER_AGENT } from './github.ts'

/** The `owner/repo` names `src/_data/privateRepositories.json5` declares private, read from `path`. */
export const readPrivateRepositories = (path: string): string[] => {
  const declared: unknown = JSON5.parse(readFileSync(path, 'utf-8'))
  if (
    !Array.isArray(declared) ||
    !declared.every((entry) => typeof entry === 'string' && /^[\w.-]+\/[\w.-]+$/.test(entry))
  ) {
    throw new Error(`${path}: must be an array of owner/repo names`)
  }
  return declared
}

/** Whether a repository URL such as `https://github.com/owner/repo` names a repository in `privateRepositories`. */
export const isPrivateRepositoryUrl = (url: string, privateRepositories: readonly string[]): boolean =>
  privateRepositories.includes(url.replace(/^https:\/\/github\.com\//, '').replace(/\/+$/, ''))

/** First path segments of `github.com` that name a GitHub page rather than an account. */
const RESERVED = new Set([
  'about',
  'apps',
  'collections',
  'contact',
  'customer-stories',
  'enterprise',
  'explore',
  'features',
  'login',
  'marketplace',
  'new',
  'notifications',
  'orgs',
  'pricing',
  'readme',
  'security',
  'settings',
  'site',
  'sponsors',
  'team',
  'topics',
  'trending'
])

const HREF = /\bhref\s*=\s*["']https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)/g

/** The `owner/repo` of every repository an `href` in `html` points into, in order of first appearance. */
export const linkedRepositories = (html: string): string[] => {
  const found = new Set<string>()
  for (const match of html.matchAll(HREF)) {
    const owner = match[1]
    const repository = match[2].replace(/\.git$/, '')
    if (RESERVED.has(owner.toLowerCase()) || repository === '') continue
    found.add(`${owner}/${repository}`)
  }
  return [...found]
}

/** What a signed-out reader gets from a repository. */
export type VisitorVerdict =
  | { kind: 'open' }
  | { kind: 'missing'; status: number }
  | { kind: 'declined'; status: number }
  | { kind: 'unknown'; reason: string }

/**
 * Asks GitHub for `owner/repo` as a signed-out reader: a `HEAD` request carrying only a `User-Agent`, no
 * `Authorization` header and no cookies, following redirects as a browser does, so a renamed repository
 * counts as open.
 */
export const visitorVerdict = async (repository: string, fetcher: typeof fetch = fetch): Promise<VisitorVerdict> => {
  let response: Response
  try {
    response = await fetcher(`https://github.com/${repository}`, {
      method: 'HEAD',
      redirect: 'follow',
      credentials: 'omit',
      headers: { 'User-Agent': USER_AGENT }
    })
  } catch (error) {
    return { kind: 'unknown', reason: (error as Error).message }
  }
  if (response.ok) return { kind: 'open' }
  if (response.status === 404) return { kind: 'missing', status: 404 }
  if (response.status === 403 || response.status === 429) return { kind: 'declined', status: response.status }
  return { kind: 'unknown', reason: `HTTP ${response.status}` }
}

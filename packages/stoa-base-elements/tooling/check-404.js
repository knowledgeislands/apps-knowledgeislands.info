#!/usr/bin/env bun
import { randomUUID } from 'node:crypto'
// @ts-check
import { readFileSync } from 'node:fs'
/** A redirect to Access is not a successful missing-page check.
 * Compare the response with the site's own built, styled 404 document.
 * @param {string} origin
 * @param {{expectedHtml: string, cookie?: string, fetcher?: typeof fetch}} options
 */
export async function check404(origin, { expectedHtml, cookie, fetcher = fetch }) {
  const base = new URL(origin)
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password)
    throw new Error('Supply an HTTP(S) origin without credentials')
  if (!/<main[\s>]/i.test(expectedHtml) || !/<link\b[^>]*rel=["']stylesheet["']/i.test(expectedHtml))
    throw new Error('Expected 404 document must contain main content and a stylesheet')
  const missing = new URL(`/__stoa_missing_${randomUUID()}/`, base.origin)
  const response = await fetcher(missing, { redirect: 'manual', headers: cookie ? { Cookie: cookie } : {} })
  if (response.status !== 404)
    throw new Error(
      `Missing path returned HTTP ${response.status}; expected 404 (authenticate first if Access redirects)`
    )
  if (!response.headers.get('content-type')?.includes('text/html')) throw new Error('Missing path did not return HTML')
  if ((await response.text()) !== expectedHtml)
    throw new Error('Missing path did not return the built styled 404 document')
  return { status: 404, styled: true }
}
if (import.meta.main) {
  try {
    if (!process.argv[2])
      throw new Error('Usage: bun packages/stoa-base-elements/tooling/check-404.js <origin> [built-404.html]')
    await check404(process.argv[2], {
      expectedHtml: readFileSync(process.argv[3] ?? 'apps/site/dist/404.html', 'utf8'),
      cookie: process.env.STOA_ACCESS_COOKIE
    })
    console.log('PASS: made-up path returns HTTP 404 and the built styled page')
  } catch (error) {
    console.error(error instanceof Error ? error.message : '404 check failed')
    process.exitCode = 1
  }
}

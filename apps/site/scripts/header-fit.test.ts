/**
 * The header's geometry, measured in a real browser: at every width that matters the page has no horizontal overflow
 * and nothing in the header sits outside the viewport, in light, its one appearance. The site is branded and carries no theme
 * selector (THEME-BRANDED a), so the header holds no Appearance Switch choice.
 *
 * It drives headless Chrome over the DevTools protocol with no extra dependency, so it needs a built `dist/` and a
 * Chrome binary. It is opt-in, because it starts a browser: run it with
 * `HEADER_FIT=1 /usr/bin/lockf -k /tmp/sol-browser.lock bun test scripts/header-fit.test.ts`. The lock keeps one
 * browser on the machine at a time; the browser is closed when the run ends.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type Subprocess, spawn } from 'bun'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const enabled = process.env.HEADER_FIT === '1'
const DIST = new URL('../dist/', import.meta.url).pathname

// Either side of every breakpoint the header has: the compact Menu up to 1000, the tight row below 360.
const WIDTHS = [
  320, 340, 360, 361, 370, 384, 385, 390, 399, 414, 768, 1000, 1001, 1010, 1020, 1030, 1040, 1060, 1100, 1136, 1150,
  1280
]
const MODES = ['light'] as const

type Fit = { overflow: number; outside: string[]; options: number }

const measure = `(() => {
  const w = innerWidth
  const outside = [...document.querySelectorAll('header *')].filter((e) => {
    const b = e.getBoundingClientRect()
    return b.width > 0 && (b.right > w + 0.5 || b.left < -0.5)
  }).map((e) => e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 40))
  return JSON.stringify({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    outside,
    options: document.querySelectorAll('.appearance-group [data-appearance-choice]').length
  })
})()`

let server: ReturnType<typeof Bun.serve>
let chrome: Subprocess
let profile: string
let ws: WebSocket
let nextId = 0
const waiting = new Map<number, (value: { result?: { result?: { value?: string } } }) => void>()

const send = (method: string, params: object = {}) =>
  new Promise<{ result?: { value?: string } }>((resolve) => {
    const id = ++nextId
    waiting.set(id, (message) => resolve(message as never))
    ws.send(JSON.stringify({ id, method, params }))
  })

describe.skipIf(!enabled)('the header fits', () => {
  beforeAll(async () => {
    server = Bun.serve({
      port: 0,
      async fetch(request) {
        const path = new URL(request.url).pathname
        const file = Bun.file(join(DIST, path.endsWith('/') ? `${path}index.html` : path))
        return (await file.exists()) ? new Response(file) : new Response('not found', { status: 404 })
      }
    })
    profile = mkdtempSync(join(tmpdir(), 'header-fit-'))
    chrome = spawn(
      [
        CHROME,
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        'about:blank'
      ],
      { stdout: 'ignore', stderr: 'ignore' }
    )
    const port = await findDevtoolsPort()
    const target = (await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()) as {
      webSocketDebuggerUrl: string
    }
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve) => {
      ws.onopen = resolve
    })
    ws.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as { id?: number }
      if (message.id) waiting.get(message.id)?.(message as never)
    }
  }, 60_000)

  afterAll(() => {
    ws?.close()
    chrome?.kill()
    server?.stop(true)
    if (profile) rmSync(profile, { recursive: true, force: true })
  })

  for (const mode of MODES)
    for (const width of WIDTHS)
      test(`${width} px, ${mode}`, async () => {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }] })
        await send('Page.navigate', { url: `http://127.0.0.1:${server.port}/` })
        await Bun.sleep(1500)
        const reply = (await send('Runtime.evaluate', { expression: measure, returnByValue: true })) as unknown as {
          result: { result: { value: string } }
        }
        const fit = JSON.parse(reply.result.result.value) as Fit

        expect(fit.options).toBe(0)
        expect(fit.overflow).toBeLessThanOrEqual(0)
        expect(fit.outside).toEqual([])
      }, 30_000)
})

/** Chrome writes the port it chose to its DevToolsActivePort file in the profile. */
async function findDevtoolsPort(): Promise<number> {
  const file = join(profile, 'DevToolsActivePort')
  for (let attempt = 0; attempt < 400; attempt++) {
    if (existsSync(file)) {
      const port = Number(readFileSync(file, 'utf8').split('\n')[0])
      if (port > 0) return port
    }
    await Bun.sleep(100)
  }
  throw new Error('Chrome did not open a DevTools port')
}

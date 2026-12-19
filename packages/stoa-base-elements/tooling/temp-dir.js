/**
 * The one way Stoa's shipped tooling makes a throwaway folder. `tempDir` makes it under the system temp folder and remembers its exact
 * path; the folder is removed when the process exits, however it ends (the end of the run, a thrown error, SIGINT,
 * SIGTERM or SIGHUP). `removeTempDir` removes one at once. Only exact paths made here are removed, never a pattern.
 * `packages/boundaries/test/scan-temp-dirs.test.js` fails when any other tooling or source file makes a temp folder.
 */
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** @type {Set<string>} */
const made = new Set()
let hooked = false

/** Synchronous: safe inside an `exit` handler. */
export function removeAllTempDirs() {
  for (const dir of made) rmSync(dir, { recursive: true, force: true })
  made.clear()
}

function hook() {
  if (hooked) return
  hooked = true
  process.on('exit', removeAllTempDirs)
  for (const [signal, code] of /** @type {const} */ ([
    ['SIGINT', 130],
    ['SIGTERM', 143],
    ['SIGHUP', 129]
  ]))
    process.on(signal, () => {
      removeAllTempDirs()
      process.exit(code)
    })
}

/** @param {string} prefix */
export function tempDir(prefix) {
  hook()
  const dir = mkdtempSync(join(tmpdir(), prefix))
  made.add(dir)
  return dir
}

/** @param {string} dir */
export function removeTempDir(dir) {
  made.delete(dir)
  rmSync(dir, { recursive: true, force: true })
}

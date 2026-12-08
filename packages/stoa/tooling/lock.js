// @ts-check
// The vendoring lock: `stoa-lock.json` at a consuming site's root records
// which release of Stoa the site's `packages/stoa*/` folders are, which
// packages the site takes, and a SHA-256 digest of every file in each, so any
// local edit shows. Its shape follows `skills-lock.json`: a format `version`,
// then the source. Version 2 lists the packages and keeps one release and one
// files map per package. Version 1, which vendored the single `packages/stoa/`
// folder, is still read, and `sync` turns it into version 2. A site that also vendors the
// built Storybook adds a `storybook` entry to the same lock (ADR-STOA-070): the folder it
// lives in, the release and commit it was built from, a SHA-256 of every file and one
// content hash over them.

import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const LOCK_FILE = 'stoa-lock.json'
/** Where a site keeps the packages, and where `packages-stoa` does. */
export const PACKAGES_DIR = 'packages'
/** The package every other needs, and the only one a version 1 lock names. */
export const BASE_PACKAGE = 'stoa'
export const SOURCE = '../packages-stoa'
/** Where `sync` stages new copies at the site's root; one left behind means a sync was interrupted. */
export const STAGING_DIR = '.stoa-sync'

/** The folder a package is vendored into, relative to the site's root. @param {string} name */
export const packageDir = (name) => `${PACKAGES_DIR}/${name}`

/** A package name is a folder name under `packages/`, so it may not hold a path. @param {string} name */
export const isPackageName = (name) => /^stoa(-[a-z][a-z0-9]*)*$/.test(name)

/** Files a checkout may hold that are never part of the vendored tree. */
const IGNORED = new Set(['node_modules', '.DS_Store', 'dist', '.cache'])

/**
 * The folder a package keeps its tests in, at the package root. It is never
 * vendored: a site carries the code it uses, not the tests of it.
 */
export const TEST_DIR = 'test'

/**
 * The built Storybook a site vendors, locked like a package: the folder it is served from.
 * @typedef {object} StorybookLock
 * @property {string} path  The folder, relative to the site's root, `/`-separated.
 * @property {string} release  The Stoa release it was built from.
 * @property {string} revision  The Stoa commit it was built from.
 * @property {string} vendored  The date it was built into the folder, `YYYY-MM-DD`.
 * @property {string} hash  SHA-256 over every file's path and digest, in path order.
 * @property {Record<string, string>} files  SHA-256 by path inside the folder.
 */

/**
 * @typedef {object} Deferral
 * @property {string} version  The release kept out.
 * @property {string} [revision]  The Stoa commit kept out. Without it the
 *   deferral covers every snapshot labelled with the release.
 * @property {string} reason
 * @property {string} decidedBy
 * @property {string} date  `YYYY-MM-DD`.
 */

/**
 * The lock as the tools use it, whichever version the file holds.
 * @typedef {object} StoaLock
 * @property {2} version  The lock format.
 * @property {string} source  The Stoa repository.
 * @property {string} release  The Stoa release vendored, such as `0.1.0`: one for every package.
 * @property {string} revision  The Stoa commit it was copied from.
 * @property {string} vendored  The date it was copied, `YYYY-MM-DD`.
 * @property {string[]} packages  The packages the site takes, the base package first.
 * @property {Record<string, Record<string, string>>} files  SHA-256 by path inside each package, by package.
 * @property {StorybookLock} [storybook]  The built Storybook, when the site vendors it.
 * @property {Deferral[]} deferred
 * @property {true} [legacy]  Read from a version 1 file, which held `packages/stoa/`
 *   whole with its tests, and is written back as one until `sync` replaces it.
 *   Never written to the file.
 */

/**
 * @typedef {object} Comparison
 * @property {string[]} modified
 * @property {string[]} missing
 * @property {string[]} extra
 */

/**
 * Every file under `dir`, as sorted `/`-separated paths relative to it.
 * @param {string} dir  A package folder.
 * @param {{ tests?: boolean, all?: boolean }} [options]  `tests` keeps the package's `test/` folder, which a
 *   vendored tree leaves out; only a version 1 lock lists it. `all` keeps every file but `.DS_Store`, as a
 *   built Storybook is locked whole, where a package leaves out `dist`, `.cache` and `node_modules`.
 * @returns {string[]}
 */
export function listFiles(dir, { tests = false, all = false } = {}) {
  /** @type {string[]} */
  const out = []
  /** @param {string} at */
  const walk = (at) => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (all ? entry.name === '.DS_Store' : IGNORED.has(entry.name)) continue
      const path = join(at, entry.name)
      if (entry.isDirectory()) {
        if (!tests && at === dir && entry.name === TEST_DIR) continue
        walk(path)
      } else if (entry.isFile()) out.push(relative(dir, path).split(sep).join('/'))
    }
  }
  walk(dir)
  return out.sort()
}

/** @param {string | Buffer} content */
export function digest(content) {
  return createHash('sha256').update(content).digest('hex')
}

/**
 * The digest of every file in a package tree.
 * @param {string} dir
 * @param {{ tests?: boolean, all?: boolean }} [options]
 * @returns {Record<string, string>}
 */
export function digestTree(dir, options) {
  return Object.fromEntries(listFiles(dir, options).map((f) => [f, digest(readFileSync(join(dir, f)))]))
}

/**
 * One digest for a whole tree: SHA-256 over each path and digest, in path order.
 * @param {Record<string, string>} files
 */
export function treeHash(files) {
  const hash = createHash('sha256')
  for (const path of Object.keys(files).sort()) hash.update(`${path}\0${files[path]}\n`)
  return hash.digest('hex')
}

/**
 * Whether a folder may hold the vendored Storybook: inside the site, below its root, and clear of the
 * packages, Git and the sync staging folder. @param {string} path
 */
export function isStorybookPath(path) {
  if (!path || path.includes('\\') || path.startsWith('/') || path.endsWith('/')) return false
  const parts = path.split('/')
  if (parts.some((p) => !p || p === '.' || p === '..' || p === '.git' || p === 'node_modules')) return false
  return parts[0] !== PACKAGES_DIR && parts[0] !== STAGING_DIR
}

/**
 * How a tree differs from the digests a lock recorded.
 * @param {Record<string, string>} locked
 * @param {Record<string, string>} actual
 * @returns {Comparison}
 */
export function compare(locked, actual) {
  return {
    modified: Object.keys(locked).filter((f) => f in actual && actual[f] !== locked[f]),
    missing: Object.keys(locked).filter((f) => !(f in actual)),
    extra: Object.keys(actual).filter((f) => !(f in locked))
  }
}

/**
 * The digests of every package a lock names, read from a site's root.
 * @param {string} root
 * @param {StoaLock} lock
 * @returns {Record<string, Record<string, string>>}
 */
export function digestPackages(root, lock) {
  return Object.fromEntries(
    lock.packages.map((name) => {
      const dir = join(root, packageDir(name))
      return [name, existsSync(dir) ? digestTree(dir, { tests: lock.legacy === true }) : {}]
    })
  )
}

/**
 * Reads the lock, a version 1 file as a lock of the one package `stoa`.
 * @param {string} root  The consuming site's root.
 * @returns {StoaLock}
 */
export function readLock(root) {
  const path = join(root, LOCK_FILE)
  if (!existsSync(path)) throw new Error(`${LOCK_FILE} not found in ${root}`)
  const raw = JSON.parse(readFileSync(path, 'utf8'))
  if (raw.version === 1)
    return {
      version: 2,
      source: raw.source,
      release: raw.release,
      revision: raw.revision,
      vendored: raw.vendored,
      packages: [BASE_PACKAGE],
      files: { [BASE_PACKAGE]: raw.files },
      deferred: raw.deferred ?? [],
      legacy: true
    }
  if (raw.version !== 2) throw new Error(`${LOCK_FILE} has an unknown version ${raw.version}`)
  const sb = raw.storybook
  if (sb !== undefined && (!sb || !isStorybookPath(sb.path) || !sb.files || typeof sb.hash !== 'string'))
    throw new Error(`${LOCK_FILE} has a malformed storybook entry`)
  const names = /** @type {string[]} */ (raw.packages)
  if (!Array.isArray(names) || !names.includes(BASE_PACKAGE) || !names.every(isPackageName))
    throw new Error(`${LOCK_FILE} must list its packages, the base package ${BASE_PACKAGE} among them`)
  return raw
}

/** Biome's line width, which a site's `biome.json` sets and every Stoa site keeps. */
const LINE_WIDTH = 120

/**
 * JSON as Biome's formatter leaves it, so a site's pre-commit hook has nothing to change: two-space
 * indent, objects one key to a line, and an array of plain values on one line where it fits the line
 * width (as the `packages` array does), else one value to a line.
 * @param {unknown} value
 * @param {number} [depth]  Nesting level, for the indent.
 * @param {number} [lead]  Characters already on the line before the value (indent, key, colon).
 * @returns {string}
 */
export function formatJson(value, depth = 0, lead = 0) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  const pad = '  '.repeat(depth + 1)
  const close = '  '.repeat(depth)
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    if (value.every((v) => v === null || typeof v !== 'object')) {
      const flat = `[${value.map((v) => JSON.stringify(v)).join(', ')}]`
      // One more column for the comma that may follow it.
      if (lead + flat.length + 1 <= LINE_WIDTH) return flat
    }
    return `[\n${value.map((v) => `${pad}${formatJson(v, depth + 1, pad.length)}`).join(',\n')}\n${close}]`
  }
  const entries = Object.entries(value).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return '{}'
  const lines = entries.map(([k, v]) => {
    const key = `${pad}${JSON.stringify(k)}: `
    return `${key}${formatJson(v, depth + 1, key.length)}`
  })
  return `{\n${lines.join(',\n')}\n${close}}`
}

/**
 * Writes the lock as version 2, or as version 1 when it was read as one and
 * `sync` has not replaced it.
 * @param {string} root
 * @param {StoaLock} lock
 */
export function writeLock(root, lock) {
  const { legacy, ...rest } = lock
  const file = legacy
    ? {
        version: 1,
        source: rest.source,
        release: rest.release,
        revision: rest.revision,
        vendored: rest.vendored,
        files: rest.files[BASE_PACKAGE],
        deferred: rest.deferred
      }
    : {
        version: rest.version,
        source: rest.source,
        release: rest.release,
        revision: rest.revision,
        vendored: rest.vendored,
        packages: rest.packages,
        files: rest.files,
        ...(rest.storybook ? { storybook: rest.storybook } : {}),
        deferred: rest.deferred
      }
  // Written beside and renamed in, so an interruption never leaves half a lock.
  const path = join(root, LOCK_FILE)
  writeFileSync(`${path}.tmp`, `${formatJson(file)}\n`)
  renameSync(`${path}.tmp`, path)
}

/**
 * Compares two releases, `0.10.0` above `0.9.1`.
 * @param {string} a
 * @param {string} b
 */
export function compareVersions(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d) return d
  }
  return 0
}

/**
 * The changelog sections after `since` up to and including `upTo`, newest first.
 * @param {string} changelog  CHANGELOG.md, with `## <version>` headings.
 * @param {string} since
 * @param {string} upTo
 */
export function changelogSince(changelog, since, upTo) {
  return changelog
    .split(/^(?=## )/m)
    .filter((s) => {
      const v = /^## \[?(\d+(?:\.\d+)*)/.exec(s)?.[1]
      return v && compareVersions(v, since) > 0 && compareVersions(v, upTo) <= 0
    })
    .map((s) => s.trim())
}

/**
 * The changelog's `## Unreleased` section, changes on `main` after its release.
 * @param {string} changelog
 * @returns {string[]}
 */
export function changelogUnreleased(changelog) {
  return changelog
    .split(/^(?=## )/m)
    .filter((s) => /^## Unreleased\b/.test(s))
    .map((s) => s.trim())
}

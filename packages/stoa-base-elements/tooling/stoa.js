#!/usr/bin/env bun
// @ts-check
// The vendoring tools, run from a consuming site's root:
//
//   bun packages/stoa-base-elements/tooling/stoa.js verify
//   bun packages/stoa-base-elements/tooling/stoa.js drift
//   bun packages/stoa-base-elements/tooling/stoa.js sync [--to <version>] [--packages stoa-base-elements,stoa-site,...] [--no-commit]
//   bun packages/stoa-base-elements/tooling/stoa.js defer <version> --reason "<why>" [--by <name>]
//
// A deferral of the release on the checkout's `main` records that commit, so a
// later snapshot under the same release label shows again.
//   bun packages/stoa-base-elements/tooling/stoa.js diff
//
// A site takes the packages its lock lists: the base package `stoa-base-elements`, which holds these
// tools, and any of the others, at one release. `sync --packages` adds or drops packages
// at a release; without it `sync` keeps the lock's. `sync` also turns a version 1 lock,
// which held `packages/stoa/` alone and with its tests, into a version 2 lock, and a lock that lists the
// base package by its name before 0.71.0, `stoa`, into one that lists `stoa-base-elements`, whose folder
// replaces `packages/stoa/`. A site
// whose own copy of these tools is still the old one runs the new tools from the checkout,
// from the site's root:
//
//   bun ../packages-stoa/packages/stoa-base-elements/tooling/stoa.js sync --packages stoa-base-elements,stoa-site
//
// Stoa builds no Storybook. A lock an older release wrote with a `storybook`
// entry loses it at the next `sync`, which removes the folder it names in the same commit.
//
// `sync` stages the new copies beside the old (`.stoa-sync/` at the site's root), swaps each
// package folder in by rename and writes the lock last, so an interrupted sync leaves the old
// copies and lock; the next `sync` settles what it left, and `verify` reports a leftover.
//
// `verify` is offline and reads only the copies and the lock. The others read a
// local checkout of Stoa, the first that exists of `../packages-stoa`,
// `../../ki/packages-stoa` and `../../knowledge-islands/packages-stoa`, or
// STOA_CHECKOUT, through Git, and never fetch: the session fetches
// the checkout first when it means to compare against the remote.

import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import {
  BASE_PACKAGE,
  changelogSince,
  changelogUnreleased,
  compare,
  compareVersions,
  currentName,
  digestPackages,
  isPackageName,
  LOCK_FILE,
  PACKAGES_DIR,
  packageDir,
  RENAMED_BASE_PACKAGE,
  readLock,
  SOURCE,
  STAGING_DIR,
  TEST_DIR,
  writeLock
} from './lock.js'
import { removeTempDir, tempDir } from './temp-dir.js'

/** @typedef {import('./lock.js').StoaLock} StoaLock */

/**
 * @param {string} cwd
 * @param {string[]} args
 * @param {Buffer} [input]
 */
const git = (cwd, args, input) => execFileSync('git', ['-C', cwd, ...args], { input, maxBuffer: 1 << 28 })
/** @param {string} cwd @param {string[]} args */
const gitText = (cwd, args) => git(cwd, args).toString().trim()
const today = () => new Date().toISOString().slice(0, 10)

/** Where a site looks for the checkout, first existing wins: a sibling, today's estate layout (`~/kis/<territory>/<repo>`), the old one. */
const CHECKOUT_CANDIDATES = [SOURCE, '../../ki/packages-stoa', '../../knowledge-islands/packages-stoa']

/** @param {string} root */
export function defaultCheckout(root) {
  if (process.env.STOA_CHECKOUT) return process.env.STOA_CHECKOUT
  const found = CHECKOUT_CANDIDATES.map((path) => resolve(root, path)).find((path) => existsSync(path))
  return found ?? resolve(root, SOURCE)
}

/**
 * The packages at a revision of the checkout, in a fresh temporary folder, as
 * `<folder>/packages/<name>/`. A vendored tree leaves out each package's `test/`
 * folder, unless a version 1 lock, which listed it, is being compared.
 * @param {string} checkout
 * @param {string} revision
 * @param {string[]} packages
 * @param {{ tests?: boolean }} [options]
 */
function extract(checkout, revision, packages, { tests = false } = {}) {
  const dir = tempDir('stoa-')
  try {
    const tar = git(checkout, ['archive', '--format=tar', revision, ...packages.map(packageDir)])
    execFileSync('tar', ['-x', '-f', '-', '-C', dir], { input: tar })
    if (!tests)
      for (const name of packages) rmSync(join(dir, packageDir(name), TEST_DIR), { recursive: true, force: true })
  } catch (error) {
    removeTempDir(dir)
    throw error
  }
  return dir
}

/**
 * Whether the checkout holds a vendorable package at the revision: a folder under
 * `packages/` with a `package.json` and a `units.json5`, which the boundary checks'
 * own workspace has not.
 * @param {string} checkout
 * @param {string} revision
 * @param {string} name
 */
function hasPackage(checkout, revision, name) {
  for (const file of ['package.json', 'units.json5'])
    try {
      execFileSync('git', ['-C', checkout, 'cat-file', '-e', `${revision}:${packageDir(name)}/${file}`], {
        stdio: 'ignore'
      })
    } catch {
      return false
    }
  return true
}

/** The version a package carries at a revision. */
const packageVersion = (/** @type {string} */ checkout, /** @type {string} */ revision, /** @type {string} */ name) =>
  JSON.parse(gitText(checkout, ['show', `${revision}:${packageDir(name)}/package.json`])).version

/**
 * Whether the Storybook folder an older release's lock names is safe for `sync` to remove: inside the site, below
 * its root, and clear of the packages, Git and the sync staging folder.
 * @param {string} path
 */
function isRetirablePath(path) {
  if (!path || path.includes('\\') || path.startsWith('/') || path.endsWith('/')) return false
  const parts = path.split('/')
  if (parts.some((p) => !p || p === '.' || p === '..' || p === '.git' || p === 'node_modules')) return false
  return parts[0] !== PACKAGES_DIR && parts[0] !== STAGING_DIR
}

/**
 * The package names a `--packages` value gives, the base package first and once.
 * @param {string} value  `stoa-base-elements,stoa-site`. The base package's old name, `stoa`, is read as the new one.
 * @returns {string[]}
 */
export function parsePackages(value) {
  const names = value
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean)
  const bad = names.find((n) => !isPackageName(n))
  if (bad) throw new Error(`${JSON.stringify(bad)} is not a Stoa package name`)
  const renamed = names.map(currentName)
  return [BASE_PACKAGE, ...new Set(renamed.filter((n) => n !== BASE_PACKAGE))]
}

/**
 * @typedef {object} Result
 * @property {number} code  The exit code.
 * @property {string[]} lines  What to print.
 */

/**
 * Fails on any modified, missing or extra file in the copies, and on a Stoa package
 * folder the lock does not list.
 * @param {string} root
 * @returns {Result}
 */
export function verify(root) {
  const lock = readLock(root)
  const actual = digestPackages(root, lock)
  const folders = lock.packages.map(packageDir).join(', ')
  const several = lock.packages.length > 1
  /** @type {string[]} */
  const problems = []
  for (const name of lock.packages) {
    const c = compare(lock.files[name] ?? {}, actual[name])
    problems.push(
      ...c.modified.map((f) => `  modified ${name}/${f}`),
      ...c.missing.map((f) => `  missing  ${name}/${f}`),
      ...c.extra.map((f) => `  extra    ${name}/${f}`)
    )
  }
  const home = join(root, PACKAGES_DIR)
  for (const entry of existsSync(home) ? readdirSync(home, { withFileTypes: true }) : [])
    if (
      entry.isDirectory() &&
      isPackageName(entry.name) &&
      !lock.packages.includes(entry.name) &&
      existsSync(join(home, entry.name, 'units.json5'))
    )
      problems.push(`  extra    ${packageDir(entry.name)}/ is a Stoa package the lock does not list`)
  // A staging folder is an interrupted sync's, never part of the copies: it is reported, not counted.
  const interrupted = existsSync(stagingPath(root))
    ? [`stoa: ${STAGING_DIR}/ is left by an interrupted sync; run sync to finish or roll it back`]
    : []
  if (!problems.length)
    return {
      code: 0,
      lines: [`stoa: ${folders} ${several ? 'match' : 'matches'} ${SOURCE} v${lock.release}`, ...interrupted]
    }
  return {
    code: 1,
    lines: [
      `stoa: ${folders} ${several ? 'differ' : 'differs'} from ${SOURCE} v${lock.release}; change it upstream, then sync.`,
      ...problems,
      '  `self:stoa:diff` writes the change as a patch for a change request.',
      ...interrupted
    ]
  }
}

/**
 * What upstream changed since the lock's revision. Exits 1 when the copy is
 * behind and that release is not deferred.
 * @param {string} root
 * @param {string} checkout
 * @param {string} [branch]
 * @returns {Result}
 */
export function drift(root, checkout, branch = 'main') {
  const lock = readLock(root)
  const head = gitText(checkout, ['rev-parse', branch])
  const date = gitText(checkout, ['log', '-1', '--format=%cs', branch])
  const release = packageVersion(checkout, branch, BASE_PACKAGE)
  const lines = [`stoa: checkout ${checkout} at ${head.slice(0, 7)} (${date}), release v${release}`]
  if (head === lock.revision) return { code: 0, lines: [...lines, `stoa: current at v${lock.release}`] }
  // The tests are not vendored, so a change to them is no drift.
  const changed = gitText(checkout, [
    'diff',
    '--name-only',
    lock.revision,
    branch,
    '--',
    ...lock.packages.map(packageDir)
  ])
    .split('\n')
    .filter((f) => f && f.split('/')[2] !== TEST_DIR)
  if (!changed.length)
    return {
      code: 0,
      lines: [
        ...lines,
        `stoa: current at v${lock.release}; no change in ${lock.packages.length === 1 ? 'the package' : 'the packages'}`
      ]
    }
  const changelog = gitText(checkout, ['show', `${branch}:CHANGELOG.md`])
  const tagged = gitText(checkout, ['tag', '--list', `v${release}`]) !== ''
  const atTag = tagged && gitText(checkout, ['rev-parse', `v${release}^{commit}`]) === head
  lines.push(
    `stoa: v${lock.release} (${lock.revision.slice(0, 7)}) is behind; ${changed.length} file(s) changed upstream`,
    ...(atTag ? [] : [`stoa: ${branch} is a snapshot after v${release}, not a tagged release`]),
    ...[...(atTag ? [] : changelogUnreleased(changelog)), ...changelogSince(changelog, lock.release, release)].map(
      (s) => s.replace(/^/gm, '  ')
    ),
    ...changed.map((f) => `  changed ${f.slice(PACKAGES_DIR.length + 1)}`)
  )
  const deferral = lock.deferred.find((d) => d.version === release && (!d.revision || d.revision === head))
  if (deferral) return { code: 0, lines: [...lines, `stoa: behind, deferred: ${deferral.reason}`] }
  const earlier = lock.deferred.find((d) => d.version === release)
  if (earlier?.revision)
    lines.push(`stoa: v${release} was deferred at ${earlier.revision.slice(0, 7)}; ${branch} has changed since`)
  return { code: 1, lines: [...lines, 'stoa: accept with `self:stoa:sync`, or reject with `self:stoa:defer`'] }
}

/**
 * @typedef {object} SyncPlan  What an interrupted `sync` was doing, written before its first swap.
 * @property {string} revision  The release's commit.
 * @property {string[]} packages  The packages the sync takes.
 * @property {string[]} folders  Every folder it replaces.
 * @property {string[]} absent  The folders that did not exist before it.
 * @property {string[]} [paths]  Every site-relative folder outside `packages/` it removes: the built Storybook an
 *   older release's lock named.
 * @property {string[]} [absentPaths]  The `paths` that did not exist before it.
 */

/** Where a sync stages its copies: beside the packages, so each swap is a rename on one filesystem. @param {string} root */
const stagingPath = (root) => join(root, STAGING_DIR)

/**
 * Settles the staging folder an interrupted `sync` left. The lock is written last, so
 * a lock at the plan's revision and packages means the sync finished and only the
 * clean-up was missed; otherwise the old copies are put back, whatever the swap had
 * reached, and the old lock stands.
 * @param {string} root
 * @returns {string[]}  What to print.
 */
export function recoverStaging(root) {
  const staging = stagingPath(root)
  rmSync(join(root, `${LOCK_FILE}.tmp`), { force: true })
  if (!existsSync(staging)) return []
  /** @type {SyncPlan | undefined} */
  let plan
  try {
    plan = JSON.parse(readFileSync(join(staging, 'plan.json'), 'utf8'))
  } catch {
    plan = undefined
  }
  const lock = existsSync(join(root, LOCK_FILE)) ? readLock(root) : undefined
  const finished =
    plan !== undefined &&
    lock !== undefined &&
    !lock.legacy &&
    lock.revision === plan.revision &&
    lock.packages.join() === plan.packages.join() &&
    lock.retiredStorybook === undefined
  if (plan && !finished) {
    for (const name of plan.folders) {
      const old = join(staging, 'old', name)
      if (existsSync(old)) {
        rmSync(join(root, packageDir(name)), { recursive: true, force: true })
        renameSync(old, join(root, packageDir(name)))
      } else if (plan.absent.includes(name)) rmSync(join(root, packageDir(name)), { recursive: true, force: true })
    }
    for (const [i, path] of (plan.paths ?? []).entries()) {
      const old = join(staging, 'old', `path-${i}`)
      if (existsSync(old)) {
        rmSync(join(root, path), { recursive: true, force: true })
        mkdirSync(dirname(join(root, path)), { recursive: true })
        renameSync(old, join(root, path))
      } else if (plan.absentPaths?.includes(path)) rmSync(join(root, path), { recursive: true, force: true })
    }
  }
  rmSync(staging, { recursive: true, force: true })
  return [
    finished
      ? `stoa: an interrupted sync had finished; cleared its staging folder`
      : `stoa: an interrupted sync was rolled back to the lock's copy; cleared its staging folder`
  ]
}

/**
 * Accepts a release: copies each package from the checkout, rewrites the lock,
 * and commits both by path. The packages are the ones named, or else the lock's, or
 * else the base package alone; a package the lock held and the new set drops is
 * removed. A version 1 lock, and the files that left the base package since, go the
 * same way: the base package folder is replaced whole, and the lock is written as
 * version 2. The built Storybook an older release's lock named is removed with its entry.
 * @param {string} root
 * @param {string} checkout
 * @param {{ to?: string, commit?: boolean, branch?: string, coAuthor?: string, packages?: string[] }} [options]
 * @returns {Result}
 */
export function sync(root, checkout, options = {}) {
  if (options.coAuthor && !/^[^<>\r\n]+ <[^<>\s]+@[^<>\s]+>$/.test(options.coAuthor))
    return { code: 2, lines: ['stoa: --co-author must be Name <email>'] }
  const previous = existsSync(join(root, LOCK_FILE)) ? readLock(root) : undefined
  const packages = options.packages ?? previous?.packages.map(currentName) ?? [BASE_PACKAGE]
  const retired = previous?.retiredStorybook
  if (retired !== undefined && !isRetirablePath(retired))
    return {
      code: 2,
      lines: [`stoa: ${LOCK_FILE} names ${JSON.stringify(retired)} as its Storybook folder; remove it by hand`]
    }
  const revision = gitText(checkout, ['rev-parse', options.to ? `v${options.to}^{commit}` : (options.branch ?? 'main')])
  const absent = packages.filter((name) => !hasPackage(checkout, revision, name))
  if (absent.length)
    return {
      code: 2,
      lines: [`stoa: ${absent.join(', ')} not in ${SOURCE} at ${revision.slice(0, 7)}; the release has no such package`]
    }
  const versions = new Set(packages.map((name) => packageVersion(checkout, revision, name)))
  if (versions.size !== 1)
    return { code: 2, lines: [`stoa: the packages carry more than one release (${[...versions].join(', ')})`] }
  const release = /** @type {string} */ ([...versions][0])
  const recovered = recoverStaging(root)
  const tmp = extract(checkout, revision, packages)
  // Every folder the lock held or the set takes is replaced, so a file that left a package goes with it.
  const folders = [...new Set([...(previous?.packages ?? []), ...packages])]
  /** @type {StoaLock} */
  const lock = {
    version: 2,
    source: SOURCE,
    release,
    revision,
    vendored: today(),
    packages,
    files: {},
    // A deferral of this release or an older one is settled by taking it.
    deferred: (previous?.deferred ?? []).filter((d) => compareVersions(d.version, release) > 0)
  }
  // The new copies are written beside the old, then swapped in by rename, and the lock
  // goes last: an interruption leaves the old copies and lock, or a state the next run settles.
  const staging = stagingPath(root)
  const fresh = join(staging, 'new')
  const displaced = join(staging, 'old')
  try {
    mkdirSync(join(fresh, PACKAGES_DIR), { recursive: true })
    mkdirSync(displaced, { recursive: true })
    for (const name of packages) cpSync(join(tmp, packageDir(name)), join(fresh, packageDir(name)), { recursive: true })
    lock.files = digestPackages(fresh, lock)
  } catch (error) {
    rmSync(staging, { recursive: true, force: true })
    throw error
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
  const paths = retired === undefined ? [] : [retired]
  /** @type {SyncPlan} */
  const plan = {
    revision,
    packages,
    folders,
    absent: folders.filter((name) => !existsSync(join(root, packageDir(name)))),
    paths,
    absentPaths: paths.filter((path) => !existsSync(join(root, path)))
  }
  writeFileSync(join(staging, 'plan.json'), JSON.stringify(plan))
  mkdirSync(join(root, PACKAGES_DIR), { recursive: true })
  for (const name of folders) {
    const target = join(root, packageDir(name))
    if (existsSync(target)) renameSync(target, join(displaced, name))
    if (packages.includes(name)) renameSync(join(fresh, packageDir(name)), target)
  }
  for (const [i, path] of paths.entries()) {
    const target = join(root, path)
    if (existsSync(target)) renameSync(target, join(displaced, `path-${i}`))
  }
  writeLock(root, lock)
  rmSync(staging, { recursive: true, force: true })
  const lines = [
    ...recovered,
    `stoa: vendored ${SOURCE} v${release} (${revision.slice(0, 7)}): ${packages.join(', ')}`,
    ...(retired === undefined
      ? []
      : [`stoa: removed the built Storybook in ${retired} and its lock entry; Stoa builds no Storybook`])
  ]
  if (previous?.legacy) lines.push('stoa: the version 1 lock is now version 2')
  if (previous?.packages.includes(RENAMED_BASE_PACKAGE))
    lines.push(
      `stoa: the base package is now ${packageDir(BASE_PACKAGE)}/, replacing ${packageDir(RENAMED_BASE_PACKAGE)}/; point the scripts and import paths at it`
    )
  if (options.commit === false) return { code: 0, lines }
  // A dropped package's folder is gone from disk, so it is added only when Git still tracks it.
  const tracked = [
    ...[...folders.map(packageDir), ...paths].filter(
      (p) => existsSync(join(root, p)) || gitText(root, ['ls-files', '--', p])
    ),
    LOCK_FILE
  ]
  git(root, ['add', '-A', '--', ...tracked])
  // A sync that changes nothing has nothing to commit, and `git commit` would fail on it.
  if (!gitText(root, ['diff', '--cached', '--name-only', '--', ...tracked]))
    return { code: 0, lines: [...lines, 'stoa: nothing to commit'] }
  git(root, [
    'commit',
    '-q',
    '-m',
    `chore(stoa): vendor ${basename(SOURCE)} v${release}${options.coAuthor ? `\n\nCo-authored-by: ${options.coAuthor}` : ''}`,
    '--',
    ...tracked
  ])
  return { code: 0, lines: [...lines, 'stoa: committed'] }
}

/**
 * Rejects a release on record: the copy stays, and `drift` stops failing on it.
 * With a revision, the deferral covers only that commit of the release.
 * @param {string} root
 * @param {string} version
 * @param {string} reason
 * @param {string} decidedBy
 * @param {string} [revision]
 * @returns {Result}
 */
export function defer(root, version, reason, decidedBy, revision) {
  if (!reason) return { code: 2, lines: ['stoa: a deferral needs --reason'] }
  const lock = readLock(root)
  /** @type {import('./lock.js').Deferral} */
  const deferral = { version, ...(revision ? { revision } : {}), reason, decidedBy, date: today() }
  lock.deferred = [...lock.deferred.filter((d) => d.version !== version), deferral]
  writeLock(root, lock)
  const at = revision ? ` at ${revision.slice(0, 7)}` : ''
  return { code: 0, lines: [`stoa: v${version}${at} deferred: ${reason}`] }
}

/**
 * The checkout's commit to tie a deferral to: `main` when it carries the
 * release, else none, and the deferral covers the whole release.
 * @param {string} checkout
 * @param {string} version
 * @returns {string | undefined}
 */
export function deferredRevision(checkout, version, branch = 'main') {
  try {
    const release = packageVersion(checkout, branch, BASE_PACKAGE)
    return release === version ? gitText(checkout, ['rev-parse', branch]) : undefined
  } catch {
    return undefined
  }
}

/**
 * The copies' local edits as a patch against the release they were vendored
 * from, with paths as they are in Stoa, for a change request.
 * @param {string} root
 * @param {string} checkout
 * @returns {Result}
 */
export function diff(root, checkout) {
  const lock = readLock(root)
  const tmp = extract(checkout, lock.revision, lock.packages, { tests: lock.legacy === true })
  try {
    for (const name of lock.packages) {
      const local = join(root, packageDir(name))
      if (!existsSync(local)) continue
      cpSync(local, join(tmp, 'local', name), {
        recursive: true,
        filter: (path) => lock.legacy === true || path !== join(local, TEST_DIR)
      })
    }
    let patch = ''
    try {
      execFileSync('git', ['diff', '--no-index', '--no-color', '--', PACKAGES_DIR, 'local'], { cwd: tmp })
    } catch (error) {
      // git diff --no-index exits 1 when the trees differ; the patch is its output.
      patch = String(/** @type {{ stdout?: Buffer }} */ (error).stdout ?? '')
    }
    patch = patch.replace(/^((?:diff --git|\+\+\+|---) .*)$/gm, (line) =>
      line.replaceAll(' b/local/', ` b/${PACKAGES_DIR}/`)
    )
    return { code: 0, lines: patch ? [patch.trimEnd()] : [] }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

/** @param {string[]} argv */
export function main(argv, root = process.cwd()) {
  const [command, ...rest] = argv
  /** @param {string} name */
  const flag = (name) => {
    const at = rest.indexOf(name)
    return at >= 0 ? rest[at + 1] : undefined
  }
  const checkout = defaultCheckout(root)
  switch (command) {
    case 'verify':
      return verify(root)
    case 'drift':
      return drift(root, checkout)
    case 'sync': {
      const packages = flag('--packages')
      try {
        return sync(root, checkout, {
          to: flag('--to'),
          commit: !rest.includes('--no-commit'),
          coAuthor: flag('--co-author'),
          packages: packages === undefined ? undefined : parsePackages(packages)
        })
      } catch (error) {
        if (packages !== undefined && /is not a Stoa package name/.test(String(error)))
          return { code: 2, lines: [`stoa: ${/** @type {Error} */ (error).message}`] }
        throw error
      }
    }
    case 'defer': {
      const by = flag('--by') ?? gitText(root, ['config', 'user.name'])
      return defer(root, rest[0], flag('--reason') ?? '', by, deferredRevision(checkout, rest[0]))
    }
    case 'diff':
      return diff(root, checkout)
    default:
      return {
        code: 2,
        lines: [
          'usage: stoa.js verify | drift | sync [--to <version>] [--packages <a,b>] | defer <version> --reason <why> | diff'
        ]
      }
  }
}

if (import.meta.main) {
  const result = main(process.argv.slice(2))
  for (const line of result.lines) console.log(line)
  process.exit(result.code)
}

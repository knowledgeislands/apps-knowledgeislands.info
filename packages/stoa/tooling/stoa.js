#!/usr/bin/env bun
// @ts-check
// The vendoring tools, run from a consuming site's root:
//
//   bun packages/stoa/tooling/stoa.js verify
//   bun packages/stoa/tooling/stoa.js drift
//   bun packages/stoa/tooling/stoa.js sync [--to <version>] [--packages stoa,stoa-site,...] [--no-commit]
//                                          [--storybook <folder> | --no-storybook]
//   bun packages/stoa/tooling/stoa.js defer <version> --reason "<why>" [--by <name>]
//
// A deferral of the release on the checkout's `main` records that commit, so a
// later snapshot under the same release label shows again.
//   bun packages/stoa/tooling/stoa.js diff
//
// A site takes the packages its lock lists: the base package `stoa`, which holds these
// tools, and any of the others, at one release. `sync --packages` adds or drops packages
// at a release; without it `sync` keeps the lock's. `sync` also turns a version 1 lock,
// which held `packages/stoa/` alone and with its tests, into a version 2 lock. A site
// whose own copy of these tools is still the old one runs the new tools from the checkout,
// from the site's root:
//
//   bun ../packages-stoa/packages/stoa/tooling/stoa.js sync --packages stoa,stoa-site
//
// `sync --storybook <folder>` also vendors Stoa's built Storybook (ADR-STOA-070): it builds
// the tagged tree's `apps/storybook` from the checkout's installed dependencies, offline,
// writes the static files into `<folder>` at the site's root, and adds a `storybook` entry
// (folder, release, commit, a digest of every file and one content hash) to the lock, which
// `verify` and `drift` then check as they do the packages. A later `sync` keeps and rebuilds
// the folder the lock names; `--no-storybook` drops it. Stoa commits no built output.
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
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import {
  BASE_PACKAGE,
  changelogSince,
  changelogUnreleased,
  compare,
  compareVersions,
  digestPackages,
  digestTree,
  isPackageName,
  isStorybookPath,
  LOCK_FILE,
  PACKAGES_DIR,
  packageDir,
  readLock,
  SOURCE,
  STAGING_DIR,
  TEST_DIR,
  treeHash,
  writeLock
} from './lock.js'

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
  const dir = mkdtempSync(join(tmpdir(), 'stoa-'))
  try {
    const tar = git(checkout, ['archive', '--format=tar', revision, ...packages.map(packageDir)])
    execFileSync('tar', ['-x', '-f', '-', '-C', dir], { input: tar })
    if (!tests)
      for (const name of packages) rmSync(join(dir, packageDir(name), TEST_DIR), { recursive: true, force: true })
  } catch (error) {
    rmSync(dir, { recursive: true, force: true })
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

/** The Storybook project inside a Stoa checkout. */
const STORYBOOK_APP = 'apps/storybook'

/**
 * Whether the checkout holds the Storybook project at the revision.
 * @param {string} checkout
 * @param {string} revision
 */
function hasStorybook(checkout, revision) {
  try {
    execFileSync('git', ['-C', checkout, 'cat-file', '-e', `${revision}:${STORYBOOK_APP}/package.json`], {
      stdio: 'ignore'
    })
    return true
  } catch {
    return false
  }
}

/**
 * Builds the Storybook of a revision into `out`, offline. The revision is extracted to a temporary
 * folder, so the build never reads the working tree, and the checkout's installed dependencies are
 * linked in rather than fetched: the root `node_modules` whole, and the Storybook's own with the Stoa
 * packages pointing at the extracted ones. The checkout's `bun.lock` must be the revision's, which is
 * what its install matches; a different one stops the build with a message to install that revision's.
 * @param {string} checkout
 * @param {string} revision
 * @param {string} out  A folder that does not exist yet.
 */
export function buildStorybook(checkout, revision, out) {
  const installed = join(checkout, 'node_modules')
  const own = join(checkout, STORYBOOK_APP, 'node_modules')
  if (!existsSync(installed) || !existsSync(own))
    throw new Error(`${checkout} has no installed dependencies; run bun install there before building its Storybook`)
  const tree = mkdtempSync(join(tmpdir(), 'stoa-storybook-'))
  try {
    execFileSync('tar', ['-x', '-f', '-', '-C', tree], { input: git(checkout, ['archive', '--format=tar', revision]) })
    const lockfile = join(checkout, 'bun.lock')
    if (!existsSync(lockfile) || readFileSync(lockfile, 'utf8') !== readFileSync(join(tree, 'bun.lock'), 'utf8'))
      throw new Error(
        `${checkout}'s bun.lock is not the one at ${revision.slice(0, 7)}, so its installed dependencies may not build that Storybook; check out that revision's dependencies with bun install, then sync`
      )
    symlinkSync(installed, join(tree, 'node_modules'), 'dir')
    const app = join(tree, STORYBOOK_APP)
    mkdirSync(join(app, 'node_modules'))
    for (const entry of readdirSync(own)) {
      if (entry.startsWith('.')) continue
      symlinkSync(
        isPackageName(entry) ? join(tree, packageDir(entry)) : realpathSync(join(own, entry)),
        join(app, 'node_modules', entry),
        'dir'
      )
    }
    execFileSync(
      'node',
      [join(app, 'node_modules/storybook/dist/bin/dispatcher.js'), 'build', '--output-dir', out, '--quiet'],
      {
        cwd: app,
        env: { ...process.env, CI: '1', STORYBOOK_DISABLE_TELEMETRY: '1' },
        stdio: 'pipe',
        maxBuffer: 1 << 28
      }
    )
  } finally {
    rmSync(tree, { recursive: true, force: true })
  }
}

/**
 * The package names a `--packages` value gives, the base package first and once.
 * @param {string} value  `stoa,stoa-site`.
 * @returns {string[]}
 */
export function parsePackages(value) {
  const names = value
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean)
  const bad = names.find((n) => !isPackageName(n))
  if (bad) throw new Error(`${JSON.stringify(bad)} is not a Stoa package name`)
  return [BASE_PACKAGE, ...new Set(names.filter((n) => n !== BASE_PACKAGE))]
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
  const folders = [...lock.packages.map(packageDir), ...(lock.storybook ? [lock.storybook.path] : [])].join(', ')
  const several = lock.packages.length + (lock.storybook ? 1 : 0) > 1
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
  const sb = lock.storybook
  if (sb) {
    const dir = join(root, sb.path)
    const c = compare(sb.files, existsSync(dir) ? digestTree(dir, { all: true }) : {})
    problems.push(
      ...c.modified.map((f) => `  modified ${sb.path}/${f}`),
      ...c.missing.map((f) => `  missing  ${sb.path}/${f}`),
      ...c.extra.map((f) => `  extra    ${sb.path}/${f}`)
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
 * behind and that release is not deferred. A locked Storybook is checked
 * against its own revision, by the files that build it.
 * @param {string} root
 * @param {string} checkout
 * @param {string} [branch]
 * @returns {Result}
 */
export function drift(root, checkout, branch = 'main') {
  const packages = driftPackages(root, checkout, branch)
  const lock = readLock(root)
  if (!lock.storybook) return packages
  const storybook = driftStorybook(lock, lock.storybook, checkout, branch)
  return { code: Math.max(packages.code, storybook.code), lines: [...packages.lines, ...storybook.lines] }
}

/**
 * What changed since the Storybook was built, in what builds it: its project, the packages it bundles and the
 * lockfile, tests and the boundary checks apart.
 * @param {StoaLock} lock
 * @param {import('./lock.js').StorybookLock} sb
 * @param {string} checkout
 * @param {string} branch
 * @returns {Result}
 */
function driftStorybook(lock, sb, checkout, branch) {
  const head = gitText(checkout, ['rev-parse', branch])
  if (head === sb.revision) return { code: 0, lines: [`stoa: storybook ${sb.path} current at v${sb.release}`] }
  const changed = gitText(checkout, [
    'diff',
    '--name-only',
    sb.revision,
    branch,
    '--',
    STORYBOOK_APP,
    'packages',
    'bun.lock'
  ])
    .split('\n')
    .filter((f) => {
      if (!f) return false
      const parts = f.split('/')
      return !(f.startsWith('packages/boundaries/') || parts.includes(TEST_DIR))
    })
  if (!changed.length)
    return { code: 0, lines: [`stoa: storybook ${sb.path} current at v${sb.release}; nothing that builds it changed`] }
  const release = packageVersion(checkout, branch, BASE_PACKAGE)
  const lines = [
    `stoa: storybook ${sb.path} (v${sb.release}, ${sb.revision.slice(0, 7)}) is behind; ${changed.length} file(s) that build it changed upstream`,
    ...changed.map((f) => `  changed ${f}`)
  ]
  const deferral = lock.deferred.find((d) => d.version === release && (!d.revision || d.revision === head))
  if (deferral) return { code: 0, lines: [...lines, `stoa: storybook behind, deferred: ${deferral.reason}`] }
  return { code: 1, lines: [...lines, 'stoa: accept with `self:stoa:sync`, or reject with `self:stoa:defer`'] }
}

/**
 * @param {string} root
 * @param {string} checkout
 * @param {string} branch
 * @returns {Result}
 */
function driftPackages(root, checkout, branch) {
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
 * @property {string} [storybook]  The folder the built Storybook goes to, when the sync vendors it.
 * @property {string[]} [paths]  Every site-relative folder outside `packages/` it replaces, the Storybook's old and new.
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
    (lock.storybook?.path ?? '') === (plan.storybook ?? '')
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
 * version 2.
 * @param {string} root
 * @param {string} checkout
 * @param {{ to?: string, commit?: boolean, branch?: string, coAuthor?: string, packages?: string[],
 *   storybook?: string | false, build?: (checkout: string, revision: string, out: string) => void }} [options]
 *   `storybook` is the folder to build the Storybook into, `false` to drop the one the lock names, and left out
 *   to keep it; `build` replaces `buildStorybook`, which a test supplies.
 * @returns {Result}
 */
export function sync(root, checkout, options = {}) {
  if (options.coAuthor && !/^[^<>\r\n]+ <[^<>\s]+@[^<>\s]+>$/.test(options.coAuthor))
    return { code: 2, lines: ['stoa: --co-author must be Name <email>'] }
  const previous = existsSync(join(root, LOCK_FILE)) ? readLock(root) : undefined
  const packages = options.packages ?? previous?.packages ?? [BASE_PACKAGE]
  const storybookPath = options.storybook === false ? undefined : (options.storybook ?? previous?.storybook?.path)
  if (storybookPath !== undefined && !isStorybookPath(storybookPath))
    return {
      code: 2,
      lines: [
        `stoa: ${JSON.stringify(storybookPath)} is not a folder for the Storybook: give one inside the site, outside packages/`
      ]
    }
  const priorPath = previous?.storybook?.path
  if (
    storybookPath !== undefined &&
    priorPath !== undefined &&
    storybookPath !== priorPath &&
    (storybookPath.startsWith(`${priorPath}/`) || priorPath.startsWith(`${storybookPath}/`))
  )
    return {
      code: 2,
      lines: [`stoa: the Storybook folder ${storybookPath} may not nest with its old one ${priorPath}`]
    }
  const revision = gitText(checkout, ['rev-parse', options.to ? `v${options.to}^{commit}` : (options.branch ?? 'main')])
  const absent = packages.filter((name) => !hasPackage(checkout, revision, name))
  if (absent.length)
    return {
      code: 2,
      lines: [`stoa: ${absent.join(', ')} not in ${SOURCE} at ${revision.slice(0, 7)}; the release has no such package`]
    }
  if (storybookPath !== undefined && !hasStorybook(checkout, revision))
    return { code: 2, lines: [`stoa: ${SOURCE} at ${revision.slice(0, 7)} has no Storybook to build`] }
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
  const built = join(staging, 'storybook')
  try {
    mkdirSync(join(fresh, PACKAGES_DIR), { recursive: true })
    mkdirSync(displaced, { recursive: true })
    for (const name of packages) cpSync(join(tmp, packageDir(name)), join(fresh, packageDir(name)), { recursive: true })
    lock.files = digestPackages(fresh, lock)
    if (storybookPath !== undefined) {
      ;(options.build ?? buildStorybook)(checkout, revision, built)
      const files = digestTree(built, { all: true })
      if (!('index.html' in files))
        throw new Error(`the Storybook build at ${revision.slice(0, 7)} wrote no index.html`)
      lock.storybook = { path: storybookPath, release, revision, vendored: today(), hash: treeHash(files), files }
    }
  } catch (error) {
    rmSync(staging, { recursive: true, force: true })
    throw error
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
  const paths = [...new Set([priorPath, storybookPath].filter((p) => p !== undefined))]
  /** @type {SyncPlan} */
  const plan = {
    revision,
    packages,
    folders,
    absent: folders.filter((name) => !existsSync(join(root, packageDir(name)))),
    ...(lock.storybook ? { storybook: lock.storybook.path } : {}),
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
    if (path === storybookPath) {
      mkdirSync(dirname(target), { recursive: true })
      renameSync(built, target)
    }
  }
  writeLock(root, lock)
  rmSync(staging, { recursive: true, force: true })
  const lines = [
    ...recovered,
    `stoa: vendored ${SOURCE} v${release} (${revision.slice(0, 7)}): ${packages.join(', ')}`,
    ...(lock.storybook
      ? [`stoa: built the Storybook into ${lock.storybook.path} (${lock.storybook.hash.slice(0, 12)})`]
      : [])
  ]
  if (previous?.legacy) lines.push('stoa: the version 1 lock is now version 2')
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
          storybook: rest.includes('--no-storybook') ? false : flag('--storybook'),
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
          'usage: stoa.js verify | drift | sync [--to <version>] [--packages <a,b>] [--storybook <folder> | --no-storybook] | defer <version> --reason <why> | diff'
        ]
      }
  }
}

if (import.meta.main) {
  const result = main(process.argv.slice(2))
  for (const line of result.lines) console.log(line)
  process.exit(result.code)
}

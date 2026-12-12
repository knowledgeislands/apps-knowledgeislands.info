# AGENTS.md — Knowledge Islands Website

Always-loaded orientation for an agent working in this repo, whichever runtime you are. The full picture is in [README.md](README.md); this file is the short anchor.

## What this repo is

The public-facing **Knowledge Islands** website — a static site built with the house web stack: **Eleventy 3 + Nunjucks + Markdown, TypeScript run natively on Bun, Tailwind 4 (config-less, semantic design tokens)** — compiled to a portable `dist/` that can be served from any root.

## Working here

- **The neutral website seam** follows `ki-repo-website`: the root exposes the `ki:site:build`, `ki:site:dev`, and `ki:site:clean` lifecycle and the site emits a reproducible `apps/site/dist/`.
- **The content implementation** follows `ki-repo-website-content` — the Eleventy/Nunjucks/Tailwind layout, the `src/_includes/{layouts,partials}/` structure, `tokens.css` design tokens, the portable-`dist/` URL transform, and SEO. Run `ki repo audit --skill ki-repo-website-content --repo .` before shipping a structural change.
- **The toolchain** (package.json scripts, `tsconfig`, `biome`) follows `ki-engineering`; `ki repo audit --skill ki-engineering --repo .` is the gate. The per-tool `ki:lint:*` script family was retired by `ADR-KI-HARNESS-TOOLCHAIN-001`; those checks now resolve through the native rubric, and `ki:deps:update` is the one script-seam exception.
- **Published guidance** restates material other repositories own, so every page declares its upstream `sources` in frontmatter and publishes them through `partials/sources.njk`. `verify:provenance` gates the declaration during `ki:site:build`; see [docs/guides/developer/page-provenance.md](docs/guides/developer/page-provenance.md).
- **Everything that teaches lives in a Docs section**, at `apps/site/src/docs/<section>/<page>.md`, bound by the directory data file beside it rather than by its own frontmatter and declared in `apps/site/src/_data/docsSections.json5`. `/projects/` is the catalogue of what exists, not where its guides live. `verify:docs` gates the shape — a unique reading position, an opening claim, and no link text that hands the reader off to a repository; see [docs/guides/developer/docs-sections.md](docs/guides/developer/docs-sections.md).
- **Markdown / TOML style** follows `ki-authoring`; `ki repo audit --skill ki-authoring --repo .` is the mechanical Markdown gate.
- **The repo shape** is a **monorepo** (`ki-engineering` §0): the root `package.json` declares `"workspaces": ["packages/*", "apps/*"]` and the site lives in the canonical `apps/site` workspace (`apps/site/eleventy.config.ts`, `apps/site/src/`, `apps/site/tsconfig.json`). The site's dependency boundaries are stated in `.dependency-cruiser.ts`, cruised through the isolated checker install at `tooling/depcruise/`, and proved able to fail by the Vitest workspace `packages/boundaries/`; the site's own suites stay on `bun test`. The generated output is `apps/site/dist/`; root site scripts carry the `ki:site:` prefix and delegate through Turborepo, which owns the task graph (`turbo.json`).
- **Hosting** follows `ki-repo-website-cloudflare` (Workers Static Assets serving `apps/site/dist/`); `wrangler.jsonc` lives in `apps/site/` (`assets.directory: "dist"`), and the `ki:site:deploy` / `ki:site:preview` / `ki:site:clean` scripts are the entry points.
- **A verified push to `main` is the deploy.** Cloudflare Workers Builds builds and deploys the Worker on every push to `main`, so the site goes live within about a minute of the push. Verify first (`bun run test`, and `bun run --cwd apps/site build` for its checks), then push; do not run `ki:site:deploy` or `wrangler deploy` by hand, since the build has already deployed the same commit and a manual deploy only races it. To roll back, redeploy an earlier Worker version or push a revert; a rollback id may be a Workers Builds version.
- **A bulk rewrite never touches `docs/roadmap/`.** A `sed` run across tracked files — a URL map, a filename rename, any of them — also rewrites what `docs/decisions/` and `docs/roadmap/` quote, and those are historical statements of what an address or a filename was at the time. Rewriting them falsifies the record rather than updating it: a rename sweep once left `KI-WEBSITE-SITE-031` arguing in its own Context that `what-to-publish.md` should be renamed to `what-to-publish.md`. Decision records are living present-state documents and do want repointing; roadmap records do not. Scope the file list deliberately, and read `git diff --stat -- docs/` before staging.

## Vendored Tessera layers

The site vendors the Tessera layers it uses, `tessera-tokens`, `tessera-icons`, `tessera-symbols`, `tessera-tiles`, `tessera-hexmap` and `tessera-assets`, whole under their locks, and `sync:design` renders from those copies (`ki-repo-packages` 4.8). They are checked in `packages-tessera` and left out of this repository's lint, format, typecheck, unused-code and dependency checks and its workspaces; here they are only verified against their locks. They carry every symbol; proposed symbols are withheld where the Field Guide's data is made, `src/_data/kiSymbols.ts`. Run `bun run self:<layer>:sync` for each layer, then `bun run --cwd apps/site sync:design`. The paragraph below is the one `packages-tessera` publishes, carried word for word:

> Each `packages/tessera*/` folder is a vendored copy of one package of `packages-tessera`, at the release in its `<package>-lock.json`. Never edit one here. Change it upstream first, in `packages-tessera` where your brief allows or by asking its owner, then re-vendor with `bun run self:<package>:sync`. `self:<package>:verify` fails the build on any local edit; `self:<package>:drift` shows what upstream has changed since, to accept with `sync` or reject with `defer`.

## Vendored Stoa

The site vendors the base `stoa` package of `packages-stoa` whole under `stoa-lock.json`, and Stoa's built Storybook beside it in `apps/site/vendor/stoa-storybook/`, served at `/stoa/workbench/`. Both are checked in `packages-stoa`, left out of this repository's lint, format, typecheck, unused-code and dependency checks and its workspaces, and only verified against the lock. The sync builds the Storybook from a Stoa checkout at the release tag, so run it on a machine whose `../packages-stoa` has its dependencies installed at that tag's `bun.lock`, not on a laptop that should stay light. The site's Stoa pages read the story index in the Storybook folder and `units.json5` in the vendored package.

> `packages/stoa*/` are vendored copies of `packages-stoa` at the one release in `stoa-lock.json`, which lists the packages the site uses. Never edit it here. Change it upstream first, as a request to the Stoa keeper or in that repository where your brief allows, then re-vendor with `bun run self:stoa:sync`. `self:stoa:verify` fails the build on any local edit or unlisted Stoa folder; `self:stoa:drift` shows what upstream has changed since, to accept with `sync` or reject with `defer`.
>
> The folder `apps/site/vendor/stoa-storybook` is Stoa's built Storybook at the same release, built by `self:stoa:sync` and locked in `stoa-lock.json`; never edit it here, and change a story upstream, then re-sync.

## Toolchain

[Bun](https://bun.sh) for install/dev.

```bash
bun install         # install deps and point Git at the .githooks pre-commit hook
bun run ki:site:dev    # Tailwind watch + Eleventy serve on http://localhost:3000
bun run ki:site:build  # compile the site to dist/
bun run ki:site:clean  # run before the build after removing or renaming a route; Eleventy keeps obsolete output in dist/
ki repo audit --skill ki-engineering --repo .  # toolchain gate: Biome, TypeScript, scripts
ki repo audit --skill ki-authoring --repo .  # rumdl check for authored Markdown
bun run --cwd apps/site verify:provenance -- --network  # report published pages whose upstream has moved
```

## Which rubric an audit resolved

`ki repo audit` checks this repository against the rubric of whichever backpack `ki` resolves, and a contributor's terminal and CI can resolve different ones. CI links `tools-ki` `main` from source and audits against its canonical backpack pin, `canonicalHarnessRelease` in `src/core/storage/registry.ts`; the job log prints the `KI source commit`, and its `ki bootstrap` step prints the canonical backpack archive digest. Locally, `ki diag --full` shows each backpack under `locals` with `mode: on` when it resolves a moving checkout and `off` when it resolves the verified archive. When CI fails a rule that passes locally, compare the two before changing the repository: a backpack rule newer than the `tools-ki` pin is checker drift, owed to `tools-ki` as a pin bump, not a defect to work around here (`KI-WEBSITE-SITE-041`).

## Commits

Commits follow `ki-git`. If a unit cannot yet be verified, report the checkpoint and leave it uncommitted until its verification is complete.

## Cross-repository choreography

- Knowledge Islands Principal, the KI Agent Backpack, `tools-ki`, KI Specifications, the KI Website, the Techne Harness, and `tools-techne` hand work and rollouts to one another as a line in the receiving work's `messages.md`, or State of play's where no work owns it, never as a record in one another's Stream, roadmap, or triage, as Kris set under HANDOFF-AS-MESSAGE on 2026-10-20: "Handoffs are not roadmap items ... A rollout that needs people to make those changes sooner rather than later must go as a message". The receiving repository owns its priority, plan, and execution, and only it captures a record, for work genuinely deferred that it owns.
- State the need, and link only what may be linked, as `ki-work-roadmap` sets for work another repository must deliver.
- Prefer independently executable, non-blocking work. Mark an item as blocking only when it is a genuine prerequisite; otherwise let the receiving repository schedule it in its own horizon.

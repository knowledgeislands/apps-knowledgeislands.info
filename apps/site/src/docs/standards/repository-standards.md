---
title: Repository Standards
description: What a Knowledge Islands repository declares in .ki.toml, the shapes it can take, why installing and declaring are kept apart, and how to onboard a repository and close its gaps through educate, audit and conform.
permalink: /docs/standards/repository-standards/
order: 1
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-repo/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The universal contract, repository kind, declared shapes and the educate, audit and conform modes'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-repo/references/standard-configuration.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The [repo] backpack list, the skills namespace, bare-name resolution, repo_type and primary_shape'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-repo/references/standard-repository.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Root files, repository settings, Project shapes and the shared working folders'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: docs/decisions/ADR-KI-HARNESS-005-installation-activation-and-lifecycle-scopes.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Why installing a backpack and declaring a skill are kept apart, and the two activation scopes'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-keystone/references/standard-bootstrap.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'First-time setup and the verified installed capability boundary'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-principal
    path: +/_WORK/ki.ways-of-working/design/repository-metadata.md
    ref: 3509b552d68156aa1d4ee7d8c569a57ad8ccc130
    governs: 'Metadata practice, source direction and the managed GitHub topics, kept here until ki-repo states them'
    reviewed: '2026-10-25'
---

# Repository Standards

After this page you can tell what a repository is and which standards govern it from its declarations, onboard an existing repository, and bring it into line by educating, auditing and conforming each layer against its own contract.

## What it is

A Knowledge Islands repository is a Git repository with `.ki.toml` at its root. The file records identity, purpose and ownership, names the backpacks that provide its skills once in `[repo]`, and declares each governing skill by its bare name under the `[skills]` namespace, one table per skill. A declaration makes a rule applicable; it does not install a tool, activate a runtime or prove compliance.

```toml
[repo]
backpacks = ["knowledgeislands/ki-agent-backpack"]

[skills.ki-repo]
repo_type = "project"
primary_shape = "ki-repo-website"

[skills.ki-authoring]
[skills.ki-work-roadmap]
```

This excerpt shows coverage, not a complete identity declaration. Every repository states `repo_type`, either `project` or `kb`, and `primary_shape` under `[skills.ki-repo]`, even when only one shape is possible. A Knowledge Base declares `ki-repo-kb`; a Project declares a core shape, or the general Project shape when no specialised one fits. Neither value is inferred from a folder name.

## How it works

The universal contract, owned by `ki-repo`, covers the root README, licence, ignore rules and configuration, repository identity and GitHub settings, and the `+/`, `-/` and `docs/` folders every repository shares. `+/` holds inputs for local work, `-/` holds produced outputs, and the ignored `tmp/` area is disposable; none is a second home for settled knowledge or an ungoverned roadmap. Visibility and licence are separate declarations.

The primary shape then governs what the repository holds:

- A **Knowledge Base** keeps the zones described in [Knowledge bases](/docs/knowledge/knowledge-bases/), under `ki-repo-kb`.
- A **backpack** holds skills, subagents, evals and hooks, and distinguishes source from the verified installed payload, under `ki-repo-backpack`.
- A **tools** repository holds one command-line tool and its delivery surface, and a Homebrew tap holds formulae for released tools; `ki-repo-tools` governs both.
- A **packages** repository holds source trees its consumers vendor whole, under `ki-repo-packages`.
- An **MCP** repository governs server source, configuration and access boundaries, under `ki-repo-mcp`.
- A **chezmoi** repository governs configuration source and rendering discipline, under `ki-repo-dotfiles-chezmoi`.
- A **website** declares the neutral build seam and exactly one implementation, content or app, under `ki-repo-website`; Cloudflare hosting is an independent overlay, `ki-repo-website-cloudflare`, consuming the built `dist/`.

Supporting declarations compose with the primary shape. A content website can declare the website core, hosting, engineering and writing standards without acquiring four identities: each standard owns its own table and concern, and a formal dependency makes a required neighbour explicit.

### Installing is not declaring

Two things happen when a capability starts working for you, and `ki` keeps them apart on purpose. **Installing a backpack** puts a set of capabilities on your machine, verified and inventoried; nothing about your repositories changes. **Declaring a skill** says that one of those capabilities applies, either to you in every repository, with `ki skill`, or to one repository for everyone who works in it, with `ki repo skill add`. A capability that is installed but not declared is available and inert, which is the normal resting state for most of what a backpack ships.

The alternative, install implies activate, fails both ways. It over-applies: installing a backpack to get one skill would silently subject every repository on the machine to the rest, and an audit that fails on rules nobody adopted teaches people to ignore audits. And it under-records: a repository could not state what governs it. It states that in its own `.ki.toml`, which travels with the repository, so a colleague who clones it gets the same governance without making any choices on their machine. The backpack is the supply; the declaration is the decision.

A bare skill name binds to exactly one provider among the declared backpacks, not whichever happen to be installed, so the file means the same thing on every machine. The host resolves the skill from a verified installed backpack, validates its dependencies and refuses an unavailable, incompatible, ambiguous or untrusted capability rather than guessing. The canonical backpack, `knowledgeislands/ki-agent-backpack`, is what `ki bootstrap` installs and is never uninstalled.

### Managed GitHub topics

Metadata review begins with `.ki.toml` under `[skills.ki-repo]`. Description, homepage and discovery keywords are declared there and mirrored to GitHub and to a root `package.json` where one exists; a mirror is never promoted into authority because it already holds a value, and omitting a declaration does not authorise clearing a live one. Managed GitHub topics take four forms:

```text
knowledge-islands
ki-territory-<prefix>
ki-shape-<shape>
ki-role-capital
```

Every repository carries the bare `knowledge-islands` topic, one `ki-territory-<prefix>` from its declared Capital's prefix, and one `ki-shape-<shape>` from `primary_shape` with its leading `ki-repo-` removed; supporting overlays add no shape topic. The Capital role topic goes only on the designated Capital. A territory can declare further single-word types under a declared code, giving `<territory-code>-<type>-<value>`. Managed and territory topics stay out of package keywords, and only non-secret values belong in metadata, private repositories included. These conventions are applied by review; they are not yet part of the `ki-repo` configuration standard.

{% figure "audit-conform", "Educate establishes the foundations, audit names the gaps, conform applies approved repairs and re-audit checks the result." %}

## How you use it

Mara starts the fictional Tern Holm survey repository by describing its purpose and choosing its shape. After [first-time setup](/docs/get-started/) on her machine, she onboards it:

1. Initialise the existing Git worktree with `ki repo init`, supplying its repository and Capital URLs, title, description, stable repository code, supported runtimes and visibility. It records identity and registers the checkout in the local registry; it does not create a Git repository or declare any skill.
2. [Choose the skills by outcome](/docs/skills/by-outcome/) and add each with `ki repo skill add <skill>`, which writes its declaration and the managed runtime links. Start a new agent session after the links change.
3. Educate, audit and conform:

```bash
ki repo diag
ki repo educate
ki repo audit
ki repo conform --dry-run
```

`educate` explains the declared expectations. `audit` inspects the universal contract and every applicable layer without repairing. The conform preview shows the registered safe repairs; `ki repo conform` applies them once every selected initial audit passes, and audits again. Add `--skill <skill>` to narrow an operation to one declared skill without changing coverage. Live GitHub settings need their own explicit approval, and judgement criteria the mechanical pass leaves unassessed, such as whether the description fits the repository, need a reader.

In CI, install a compatible `ki` and the verified backpack, run `ki repo audit --repo .`, then the repository's own tests. When a link is missing or stale, `ki repo repair --dry-run` previews the reconciliation, and `ki repo upgrade` refreshes the capabilities the repository declares. The registry records where a checkout lives on one machine; it is inventory, not a compliance verdict.

## What it provides

A portable statement of what the repository is and which rules apply, with separate owners for universal setup, artefact shape and supporting capabilities. Contributors and CI resolve the same intended standards from the same file, audits expose drift, and the review loop makes correction deliberate and repeatable.

## Boundaries

Initialisation is not conformance, and conformance is not human acceptance. Installing a backpack declares no coverage, and a missing declaration means missing coverage rather than a pass. Passing an audit does not grant authority to publish, change provider settings or appoint a Capital, and source shape does not prove runtime health. Unfamiliar files and links are preserved and diagnosed rather than deleted to make setup pass, and the host never substitutes a copied checker or an unselected checkout for a declared operation that cannot resolve. [Engineering and Git](/docs/standards/engineering-and-git/) govern implementation and commits; [writing](/docs/standards/writing/) governs how the resulting knowledge is expressed.

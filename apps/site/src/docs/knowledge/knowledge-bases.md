---
title: Knowledge Bases
description: Find the right home for records, settled knowledge, references and governance inside an island, and where its work and operational views live.
permalink: /docs/knowledge/knowledge-bases/
order: 1
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The four zones, the working areas, the routing test, the memory cascade and the Enactment gate'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/standard-knowledge-base.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Folder pages, zone aliases, lowercase names and the layout of a Capital'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/standard-principal.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The Charter, Known Lands and Harbour area of a Capital, and the boundary of the principal overlay'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/standard-live-artifacts.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Live Artifact source and render pairs, their index and freshness'
    reviewed: '2026-12-27'
---

# Knowledge Bases

You can keep records, settled knowledge, references and governance in one island without losing their different purposes, and find each again through folder pages that explain how its contents fit together.

## What it is

A Knowledge Islands knowledge base is a Markdown store with four zones, each a lowercase folder at the top level: `journal/`, `pillars/`, `resources/` and `admin/`. The whole base is an island. A Pillar is a major strand within its subject matter, such as harbour ecology or navigation, rather than a separate island.

Beside the zones sit the three folders every repository shares: `+/` holds inputs waiting for further local work, `-/` holds produced outputs waiting to be used or delivered, and `docs/` holds the base's own management, its roadmap among them. They are not zones. A base may keep a zone under a different local folder name, declared as an alias, without changing its purpose.

## The four zones

- **`journal/`** holds time-stamped records: daily, weekly, monthly, meeting and session notes. It is the island's Calendar, kept beside its Library rather than inside it.
- **`pillars/`** holds canonical internal knowledge, one folder per Pillar: what the island has established about its own subjects.
- **`resources/`** holds external reference material that would exist without the island.
- **`admin/`** holds governance and operations: `admin/governance/` for the charter, decisions and structural agreements, `admin/operations/` for activities, runbooks and operational views, and `admin/templates/` for note templates.

Together `pillars/` and `resources/` are the island's Library. Every folder in a zone opens on an `_index.md` folder page that gives an overview and then explains each child: what it covers, why it exists and what the reader will find. A folder page points to knowledge rather than copying it.

## Where a note goes

The routing test sends each note to the most specific home that fits:

1. A time-bound record goes to `journal/`.
2. Canonical internal knowledge goes to `pillars/<pillar>/`.
3. An external reference goes to `resources/`.
4. Anything uncertain waits in `+/` until its home is clear.

A produced output, such as a session digest, skips the test and goes to `-/`. Work is not a note: forward work is a roadmap record under `docs/roadmap/items/`, a recurring obligation is an Activity note in `admin/operations/activities/`, and work in hand lives in its [work package](/docs/working-with-agents/the-work-package/) in the Cairn store.

## Memory

`admin/MEMORY.md` is the root memory anchor and lists the active Pillars. In a base organised by Pillars, a session chooses one, reads its `MEMORY.md` and relevant profiles before substantive work, and leaves the other Pillars alone until you switch.

## A territory's Capital

One principal knowledge base holds the Capital role for each territory. Its charter names the territory, its Capital and its authority boundary; its Known Lands note separates the territory's governed members from outside lands it only signposts; and its Enactment Process makes local governance visible. A Capital also keeps a Harbour area, `+/_harbour/`, where deliveries to the territory land in dated folders, and its session digests in `-/_digests/`.

The principal overlay checks those declarations. Adopting it or passing its audit does not appoint a Capital or grant jurisdiction, and any island can keep a narrower Known Lands chart of its own. How an island is founded and joins a territory is part of [the model](/model/#founding).

## Operational views

A Live Artifact is a mutable dashboard, queue, tracker or status board, kept as a pair in `admin/operations/live-artifacts/`: a Markdown source, which is authoritative, and an HTML render of the same name beside it. The source says whether it is active and which renders accompany it, an index lists the pairs, and by default the render may lag its source by at most a day.

## How you use it

Mara keeps the fictional Tern Holm island. She files a dated field meeting in `journal/`, an established account of nesting sites in `pillars/ecology/` and an external survey in `resources/`. A proposed change to the survey method becomes a roadmap record; the island's approved operating procedure belongs in `admin/`. An uncertain incoming document waits in `+/` until its home is clear.

She uses [querying, saving and updating](/docs/knowledge/query-save-update/) to keep those notes current. When a session produces a digest, it goes to `-/_digests/`. Her harbour board stays as a Markdown source and its HTML render in `admin/operations/live-artifacts/`.

## What it provides

You get a stable distinction between evidence, accepted knowledge and work still being decided. Folder pages give context for navigation, the memory cascade bounds a session's attention, and live views make current operations readable without becoming a second source of truth.

## Boundaries

Substantive changes to `admin/`, `pillars/` or `resources/` follow approved forward work: the Enactment gate. Journal entries, triage in `+/` and trivial fixes are exempt. Durable outputs belong in their zone; the briefs and reports of background runs stay in their run packets and never enter the base.

Territory membership, a shared checkout or a Known Lands link grants no access to restricted material or permission to redistribute it. Each island decides what knowledge it adopts. [Acquisition](/docs/knowledge/acquiring-knowledge/) preserves selected sources; it does not settle those decisions.

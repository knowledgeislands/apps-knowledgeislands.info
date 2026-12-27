---
title: The Work Package
description: One folder per piece of work in the Cairn store, with an entry file that says what the work is and where it stands, change documents that carry the work in hand, and sub-packages for separate strands.
order: 2
permalink: /docs/working-with-agents/the-work-package/
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-work-package/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The package modes and the shared model: three homes, sub-packages, the tree, the closed list and removal'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-work-package/references/standard-work-package.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Where a package lives, the entry file, change documents and their clauses, sub-packages, messages, writers, the tidy and resuming'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-work-roadmap/references/standard-repository-roadmaps.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Records pulled into packages and the package named as their assignee'
    reviewed: '2026-12-27'
---

# The Work Package

After reading this page you can open any piece of work, read its entry file and its change documents, and carry on where the last session stopped, on any machine and with any AI tool.

## Where a package lives

A work package is a folder that holds one piece of work. Every package lives in the Cairn store, the estate's shared store, at `work/<territory>/<id>/`, where the id is the work's dotted name and its first segment is the territory. However many repositories the work touches, its package sits in this one place, so its decisions and open questions are never split across repositories. The package lists the repositories it mainly works in, and each repository's own `AGENTS.md` still holds everything a session needs to work there on its own.

Packages form a tree. Each names its parent, so a territory's packages hang beneath its top-level package, its apex, and the tree beneath any package is its register of the work below it.

## What a package holds

A package holds only three kinds of thing:

| File | What it answers |
| --- | --- |
| `_index.md` | What is this work, what are its goals and scope, which repositories does it touch, and where does it stand now? It carries the work's state, at most three lines of what is happening now, the seats working on it, and links to every change document and sub-package. It is enough on its own to recover from. |
| `NN-<slug>.change.md` | One change in hand: its outline, its steps with whatever each waits on, and its open questions. Numbered in tens from 10 in the order they are to be taken. |
| `<sub-package>/` | A separate strand of the work, the same shape again, with an id of `<parent id>+<slug>`. A package with one strand needs none. |

A change document may also have one draft file beside it holding the exact text its result will land as, and, while a decision is pending, a folder of review images. Nothing else belongs: no state file, decisions log or message queue, no reports, briefs or findings, and no archive folder. A run's brief and report live in its own temporary run packet, outside every repository.

## Three homes

Work lives in three homes and nowhere else:

- **A change document** holds work in hand: what is being done, its steps, its open questions and what each step waits on.
- **A repository's roadmap** holds everything else: work that may be needed, can sit for a long time, or waits on a date.
- **Git** holds the past: landed work, finished and cancelled change documents, and every move of the package, each commit's subject saying what it did.

Everything in hand has a package, however small. A roadmap record is never worked straight from the queue: when it is taken up it is pulled into a package, marked in progress, and names that package as its assignee, while the package names the records it pulled. The record keeps its acceptance; the change documents carry its plan.

## How a change document works

A change is planned whole before anything is built. Its author writes the outline, every step and every question it can foresee, and brings it to the owner once. When the owner decides, the answer is applied to the outline or the steps, in plain words, and the question leaves the Open section. No document keeps a list of decisions or the owner's words; Git is the only trace.

Each open item says who owes it by a short clause at its end. An item with no clause is "do": an open question is the owner's to answer, an unticked step is the worker's to carry out. A **Defer** clause names who holds it and what releases it. A **Blocked** clause names what holds it up and since when. A **Do** clause marks a step that only the owner can do, such as uploading an image. A decision for the owner is always written as a question, never as a to-do.

A finished or cancelled change document is deleted outright, and Git keeps it. A package therefore says only what is true now and what is next: no progress log, no superseded text, nothing parked.

## Who writes what

- The package's **keyholder**, the seat named in its entry file, writes the entry file, its change documents and its sub-packages, and makes the tidy deletions.
- A **background run** writes only the change document its brief names, and that change document's draft file. It never writes its report into the package.
- **Other work** never writes into the package. Work for another package travels along the tree as a message between sessions, and the receiving keyholder records it in its own change documents.

## Picking work up

To resume, read `_index.md` and the change documents it links, take anything urgent first, and continue from the steps. If the package is missing or more than one could match, stop and ask rather than guess. Resuming starts a fresh session; it does not try to revive the last conversation. `ki work status` lists the packages in the Cairn store by repository and view, read from each entry file.

## When work finishes

Finished work's package is deleted at the mark that closes it, in one commit, and Git keeps it. There is no retired copy and no archive. Anything that must outlast the package goes first into its owning standard, record or note.

## What this gives you

- Work that any session can pick up from Git alone.
- One place per piece of work for its decisions and open questions, however many repositories it spans.
- A folder whose contents tell you what is still open, because everything settled has already left it.

The [next page](/docs/working-with-agents/coordinating-background-agents/) shows how a coordinator uses the package to keep many background agents moving while staying available to the owner.

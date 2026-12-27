---
title: Query, Save and Update
description: Use the knowledge loop to answer questions, preserve evidence and enrich existing notes, and close a session with a digest or a recap.
permalink: /docs/knowledge/query-save-update/
order: 2
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Context loading, zone routing and the operating modes'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/mode-query.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Bounded retrieval, literal search fallback and evidence-based answers'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/mode-save.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Destination selection, cited drafts, confirmation and canonical-change routing'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/mode-update.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Merged updates that preserve note structure and cite each change'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-kb/references/mode-digest.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Session digest location, fields, sections and retention'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-work/references/mode-recap.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The three legs of a session recap and what it never writes'
    reviewed: '2026-12-27'
---

# Query, Save and Update

You can answer a question from the island's existing evidence, save what is missing and enrich what is already there, while keeping sources, links and the island's approval boundary intact, then close the session without losing what it established.

{% figure "query-save-update", "Load the island's context, retrieve evidence, draft a new note or a merged update, then follow confirmation and canonical-change approval. A session digest is an outbound product." %}

## What it is

The knowledge loop is the ordinary work of using a base: QUERY answers from notes, SAVE creates a note and UPDATE enriches one. DIGEST records a session's useful outcome as a temporary output. These are modes of `ki-repo-kb`; they share the [zone model](/docs/knowledge/knowledge-bases/) and its context-loading rules.

## How it works

First load the root memory index, select the active Pillar where the base is organised by Pillars, and read its memory and relevant profiles. Follow any declared pre-flight reads before drafting.

**Query from evidence.** Use the provisioned search service when it is available, scoped to the selected base, its allowed zones and current access rules. Search exact identifiers literally. Inspect snippets and read the targeted lines before answering with repository paths and line ranges. If search is unavailable, fails or returns too little, use literal text search and targeted reads. An index helps find notes; the notes establish the answer. If they cannot answer, research may lead to SAVE.

**Save to a deliberate home.** Run the routing test: time-bound records go to `journal/`, canonical internal knowledge to `pillars/` and independent external references to `resources/`. Uncertain inputs wait in `+/` at the most specific level that applies. Produced outputs skip the test and go to `-/`. Work is not a note, so forward work becomes a roadmap record instead. Propose a filename, draft to the island's conventions and cite each fact. Confirm before writing.

**Update by merging.** Read the existing note before proposing an enrichment. Keep its structure and useful content, cite the source of each update and confirm before writing. Unambiguous factual updates to profile or person notes may be appended from authoritative sources; tactical or evaluative content needs a proposed diff first.

For SAVE or UPDATE in a canonical zone, where the base runs the Enactment gate, route the substantive change through approved forward work. That includes the base's own operating model in `admin/`. Trivial fixes and the allowed profile appends keep their narrower exceptions.

### Link notes together

Use descriptive, note-relative Markdown links, including in folder pages. A destination with spaces can sit inside angle brackets. Existing wikilinks remain supported; use enough of the path to avoid ambiguity. Internal targets resolve in exact case. Missing or wrong-case targets normally warn, and a base that opts into strict link resolution makes them fail.

### End with a session digest when useful

DIGEST writes `-/_digests/<UTC timestamp>-<short-topic>.md`, with the timestamp in `YYYYMMDDTHHMMSSZ` form and the topic in lowercase kebab-case. Its front matter types it as a session digest and sets a retain-until date, normally 30 days ahead. Its sections are Context, Decisions, Facts Learned, Related Work and Keywords.

The digest is a produced artefact, not a journal record or a roadmap item. Extract its useful knowledge or route it to its owner before discarding it: if deleting it today would lose knowledge, extract first. Keep the folder's `README.md` scaffold. A digest is not a hand-off format; work for another session travels as a message between sessions, along the work tree.

## Closing a session with a recap

`ki-work recap` gives a grounded account of the live session it runs in, across every repository the session touched, in three legs and always in this order:

1. **Summarise** the changes, decisions and files touched, rechecking each claim against current evidence before saying a commit landed or a check passed.
2. **Surface what is outstanding**: only work still open in this session. A follow-up you agreed counts as handled once it has a home on a roadmap.
3. **Harvest the learnings**: the dead-ends, workarounds and conventions the session found, each with the narrowest durable home proposed. Nothing is written anywhere durable without your confirmation.

A recap selects no future work, writes no work package and never prunes a record. A digest and a recap serve different purposes: the digest is a note for the island, the recap is an account for you.

## How you use it

On fictional Tern Holm, Mara asks, "What did we establish about the northern nesting site?" The agent loads the ecology Pillar's memory, searches the notes and cites the dated observations behind its answer. A new survey supplies a missing fact, so Mara asks for a sourced enrichment of the existing nesting-site note rather than a competing summary.

The agent reads that note, drafts a merged update and follows the island's route for canonical change. Links connect the accepted account to its survey reference. At the end, Mara asks for a digest of the decisions and newly established facts, which goes to `-/_digests/`, and a recap, which reminds her that one agreed diagram correction still needs a roadmap record.

## What it provides

You get answers you can trace, notes that grow without losing earlier context and links that make related knowledge discoverable. Digests and recaps keep enough of a session to extract its value without making transcripts the island's memory.

## Boundaries

Search never provisions itself or widens access. A result label cannot establish the fidelity of an external source. Saving a note follows its destination's approval rules; choosing a folder grants no authority to change canonical knowledge. An [acquired source](/docs/knowledge/acquiring-knowledge/) keeps its own format and is not a digest.

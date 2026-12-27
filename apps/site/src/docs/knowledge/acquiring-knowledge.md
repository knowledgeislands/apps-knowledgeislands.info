---
title: Acquiring Knowledge
description: Preserve selected meetings, conversations, agent sessions and public signals with honest coverage, then let the receiving island decide what to keep.
permalink: /docs/knowledge/acquiring-knowledge/
order: 3
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The common capture contract, the provider references and Pulse as modes of one skill'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/references/standard-acquisition.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Scope, preservation, verification, routing, staging, dispatch and triage by the receiving island'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/references/standard-agent-session-acquisition.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Exception-based selection of Claude and Codex sessions and faithful coverage'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/references/standard-provider-granola.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Read-only Granola import, complete date windows, meeting identity, transcripts and screenshots, and separately confirmed marking'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/references/standard-provider-chatgpt.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Readable ChatGPT captures, their end point and linked segments'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/references/standard-pulse.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Bounded public signals, evidence, the four dispositions and destination-owned handoffs'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-acquire/references/mode-pulse.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Pulse capture, scan and triage'
    reviewed: '2026-12-27'
---

# Acquiring Knowledge

You can preserve a selected meeting, conversation, agent session or public signal with its source and its limits visible, then let the receiving island decide what to retain, harvest or turn into work.

{% figure "acquisition-flow", "Selected sessions and conversations become verified capture packages through their source routes. Pulse signals use a separate authorised handoff; each island owns adoption." %}

## What it is

Acquisition faithfully preserves an authorised scope of a source as a capture package: a quick landing point, not lasting provenance. Curating, evaluating, dispatching and retiring the source are separate steps. One skill, `ki-acquire`, governs the common capture contract and leads the Acquire guild, which brings knowledge in from outside. For each source it loads a provider reference, which adds that source's own completeness and capability rules, and only for that source: one for Granola meetings and one for ChatGPT conversations, with separate guidance for Claude and Codex sessions. The receiving repository supplies its own capture entry point, paths and publication authority. The executable importers live outside the backpack, in the private Harbour repository.

Ordinary learning moves forward through durable notes and repository guidance. Importing a full agent session is an exception, for a named evidence need chosen by the owner or by the receiving work. A **Pulse** is another route in: one bounded look at a submitted source or at current public developments, whose results stay transient unless a handoff is authorised.

## How it works

Before capture, establish the source, the selected scope, the receiver, the coverage required and the originals. Look for an existing capture by the source's identity before writing anything. Preserve what the source says, its uncertainty and its corrections apart from any interpretation, then read the destination back and compare text or byte hashes. A digest, a partial source and a complete export make different coverage claims. Unknown dates and identifiers stay unknown. An unknown or conflicting route stays visible for the owner to settle; nobody invents a territory to close a capture.

- **Agent sessions.** Select exact Claude or Codex sessions from one physical repository, with any descendants and material assets they need. Use a proven read-only route and keep missing coverage explicit. A preview cannot establish full-session capture.
- **ChatGPT.** A capture is a digest of an accessible conversation, or a full-thread snapshot when one is asked for. The digest records its last substantive message as its end point; later substantive knowledge becomes a dated, linked segment. The capture is the only record: no checkpoint, index or mark file sits beside it.
- **Granola.** Import the principal's own meeting notes through Granola's official read-only MCP. Reconciled date windows and folder sets establish coverage; the meeting's UUID establishes identity. Preserve the notes, the complete returned transcript and screenshots with their checksums, and state what the source left out. Adding a meeting to an Acquired folder, or moving it from Triaged to Captured, is a separate, explicitly confirmed step; import never marks.
- **Pulse.** Capture one submitted source, or scan public sources for a stated interest. A scan looks at no more than ten leads and returns no more than five cited observations. Triage gives each signal exactly one disposition: Read / learn, Watch, Act or Discard. A technical or governance claim that would lead to action needs primary-source evidence. Pulse keeps no standing inbox, subscription or log.

### Arrival and adoption

Dispatch moves a whole capture package into the receiving Capital's Harbour area, `+/_harbour/<YYYY-MM-DD>-<slug>/`, as one folder; delivery is acceptance. The receiver files it, keeps it or turns it into work locally, preserving the original material.

For an acquired agent session, the receiver records its triage in the package's own README or capture document, with one of four dispositions: **Harvested**, with the resulting knowledge linked; **Retained as source evidence**, saying what it supports; **Routed onward**, naming the receiving owner; or **No residual knowledge**, stating the scope reviewed. Filing alone does not prove harvesting, and a partial session cannot be declared fully triaged.

Pulse signals follow their destination owner's route instead: a reading candidate may go to a chosen knowledge base, an action to the owning standard or roadmap, and a watch condition to an existing record. If the destination is unavailable or unconfirmed, the signal stays transient.

## How you use it

On fictional Tern Holm, Mara needs the evidence behind a disputed survey method. She selects one meeting and names the island that should receive it. The capture preserves the returned notes, the transcript, the screenshot bytes and the omissions; an unresolved folder route stays visible for her to choose. Once the package arrives in the Capital's Harbour area, the receiving island harvests the method knowledge into its notes and links back to the package.

Later, she asks for a Pulse scan of recent work on seabird survey methods. The scan returns four cited observations; she marks one Read / learn, which goes to the island's reading list, and discards the rest.

## What it provides

You get preserved evidence whose coverage can be checked, retries that respect the source's identity, and a clear line between receiving material and adopting knowledge. Honest gaps stay visible instead of being mistaken for an empty source or a complete capture.

## Boundaries

Capture authorises no change at the provider, no canonical adoption, no source deletion and no history compaction. ChatGPT acquisition is read-only; Granola marking keeps existing folder memberships and grants no retirement. Retiring a source needs its own current approval. A Pulse disposition grants no implementation and no right to write at the destination. [Saving and updating](/docs/knowledge/query-save-update/) follows the island's rules for canonical change.

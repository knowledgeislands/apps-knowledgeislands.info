# Website diagrams

This directory holds the website-owned Archify sources, SVG figures, interactive HTML viewers and their receipts. The manifest records what each diagram answers and when to review it. Backpack diagrams are vendored separately into the site assets.

Regenerate a site diagram with `bun run --cwd apps/site diagrams:build -- --svg <slug>`. See [the diagram pipeline](../guides/developer/diagrams.md) for vendoring, embedding and verification.

## Work model

Who holds a piece of work, where does it live, and what are the two moves that pass it between supervisor and worker? The figure follows the Work Process note in `ki-principal` at `81b8902c`; each node cites the note's lines.

[![Supervisor, worker, the work, its package and the two moves](work-model.svg)](work-model.html)

## Record lifecycle

Which statuses does a work record pass through from capture to pruning, and which skill owns each move? The figure follows the repository roadmaps standard at backpack `8897008f`.

[![A work record from triage to pruned](record-lifecycle.svg)](record-lifecycle.html)

## Tending: the structural track and the PMO track

What do the four structural levels and the five PMO levels of a tending pass each look at, and how do captures move between them? The architecture shows the two tracks side by side, the upward movement of captures from level to level, and the owner at the end, who decides every query.

[![Tending: the structural track and the PMO track](tending-tracks.svg)](tending-tracks.html)

## One tending pass: focus, pass, dispositions, report

How does one tending pass run, from the owner asking for it to the light report it ends with? The workflow shows the coordinator launching one run per repository for the lower levels, each item given exactly one disposition, the territory levels run from that round's results, and the report that is as light as its outcome allows.

[![One tending pass: focus, pass, dispositions, report](tending-pass.svg)](tending-pass.html)

## Query, save and update

How does a session query evidence, save or update a note, and produce a digest? The figure follows the pinned backpack at `8897008f`.

[![The knowledge loop in a session](query-save-update.svg)](query-save-update.html)

## Acquisition flow

How do selected source captures and bounded public signals reach an island without granting adoption authority? The figure follows the pinned backpack at `8897008f`.

[![Selected sources and authorised signals into an island](acquisition-flow.svg)](acquisition-flow.html)

## Educate, audit, conform and re-audit

How does a repository move from declared foundations through approved repairs to a checked result? This figure follows the governing skills at backpack `8897008f`.

[![Educate, audit, conform and re-audit](audit-conform.svg)](audit-conform.html)

## From a logged decision to durable rationale

When does a logged decision warrant a typed record, and how is its rationale kept durable? This figure follows the governing skills at backpack `8897008f`.

[![From a logged decision to durable rationale](decision-to-record.svg)](decision-to-record.html)

## Three layers of repository standards

Which rules come from the universal contract, applicable shapes and capabilities, and repository choices? This figure follows the governing skills at backpack `8897008f`.

[![Three layers of repository standards](standards-layers.svg)](standards-layers.html)

## Source, build, export, receipt and freshness

How is a traced diagram rebuilt and checked as a complete maintained set? This figure follows the governing skills at backpack `8897008f`.

[![Source, build, export, receipt and freshness](diagram-regeneration.svg)](diagram-regeneration.html)

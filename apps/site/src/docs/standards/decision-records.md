---
title: Decision Records
description: Keep each significant choice as a typed, self-contained record of current rationale and consequences, and look up what each of the nine record types covers.
permalink: /docs/standards/decision-records/
order: 3
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/authoring/ki-decision-records/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Record ownership, typed prefixes, living records and placement'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/authoring/ki-decision-records/references/standard-decision-records.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The nine types and their URLs, record format, naming, the collection index, the dependency graph and present-state writing'
    reviewed: '2026-12-27'
---

# Decision Records

After this page you can preserve a significant choice so that another reader understands the current decision, the forces behind it and its consequences without reconstructing a conversation or following a chain of historical records, and you can tell which of the nine record types a choice belongs to.

{% figure "decision-to-record", "A logged decision becomes a durable record only when independent rationale warrants one; an existing record is amended when it already owns the concern." %}

## What it is

A Decision Record keeps the rationale for one significant, independently reconsiderable choice. It is a concise, self-contained account of where the decision stands now. A conversation or a work package can log many decisions; only those with standalone, durable value need a record of their own. `ki-decision-records` governs them.

The type says what kind of choice it is, and each type has a fixed prefix. The nine types are one instrument rather than separate record systems; [the record types](#the-record-types) below say what each covers.

## How it works

Before creating a record, find whether one already owns the concern, and refine it in place when it does. Create a new one only when the decision is genuinely independent: an architecture choice about where a service runs and a governance choice about who approves publication may deserve separate records.

The filename is `<ID>-<title-slug>.md`. The ID combines the type prefix, the repository's declared scope and a serial of at least three digits, as in `GDR-KI-PRINCIPAL-001`. Serials begin at `001` and run unbroken within each prefix and scope, so different types each have their own `001`.

Frontmatter carries the ID, title and date, a maintenance status such as `current` or `outdated` that never tracks a decision lifecycle, the decision type, and the type's URL, which points to this page's entry for the type:

```yaml
---
ki-id: GDR-KI-PRINCIPAL-001
title: Adopting decision records
date: 2026-11-24
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
ki-decision-depends-on: []
---
```

The H1 repeats the ID and title. Three sections carry the argument:

- **Context** states the current forces neutrally.
- **Decision** states the adopted response in the active voice.
- **Consequences** states the resulting benefits, trade-offs and constraints.

Optional References give followable links to sibling records or canonical outside sources, but the body reads completely without following them. The optional depends-on list makes logical dependencies explicit, by full record ID; the graph they form must be acyclic, and dependencies come before dependants in the index.

Records live in `docs/decisions/` in a Project and `admin/governance/decisions/` in a Knowledge Base. The folder's `_index.md` lists every record in reading order, beginning with the governance decision that adopts the instrument, and holds nothing else.

### The record types

Each type below is the target of the type URL a record of that type carries.

#### SDR

Strategy (`SDR-`): direction, goals, positioning and scope.

#### PDR

Product (`PDR-`): the purpose, outputs and scope of a repository or an island.

#### ADR

Architecture (`ADR-`): structure, topology and how components relate. It follows the established architecture decision record practice.

#### DDR

Data (`DDR-`): schemas, data governance and storage choices.

#### XDR

Security (`XDR-`): security posture, trust boundaries and access.

#### ODR

Operations (`ODR-`): operational procedures, deployment and maintenance.

#### GDR

Governance (`GDR-`): processes, authority and the mechanisms by which things change.

#### RDR

Research (`RDR-`): methodology choices and investigation frameworks.

#### KDR

Knowledge (`KDR-`): taxonomy, naming, classification and vocabularies.

Whether a prefix fits a decision is a judgement for its owner; the checker can only confirm that the prefix, type and URL agree.

## How you use it

Mara and Ivo, maintaining the fictional Tern Holm island, settle that published surveys use only a reviewed observation set. They log the decision during the work, then ask whether its rationale must outlive the work package. Because it controls later publication choices, it warrants a governance record.

They first check for an existing record about publication authority, and update it if it owns the concern. Otherwise they choose the governance type, allocate the next serial in the repository's scope, write the Context, Decision and Consequences, and have the decision's owner review the result. They add the index entry where a reader first needs the concept and run the decision-record audit.

When the policy changes, they rewrite the live record to state the consolidated current choice. Git keeps the earlier wording; the record gains no changelog, rejected-options narrative or supersession chain.

## What it provides

Durable rationale of a recognisable type, stable ownership and an intelligible reading order. A record explains why a choice governs current work, and its consequences expose the constraints the next decision must respect.

## Boundaries

A record does not turn an undecided option into authority; the owner's review settles the choice. [Specifications and guides](/docs/standards/writing/) hold accepted behaviour and operating instructions, and the [roadmap lifecycle](/docs/working-with-agents/roadmap-lifecycle/) holds delivery still to do. Cite a decision owned elsewhere at its canonical source rather than copying it into this repository's scope.

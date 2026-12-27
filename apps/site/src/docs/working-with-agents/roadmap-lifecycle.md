---
title: Roadmap Lifecycle
description: How a roadmap record moves from triage through draft, ready, in progress and awaiting review to done, which ki-work subcommand owns each move, how records are pulled into work packages, and how recurring work, Project design and session recaps fit around it.
permalink: /docs/working-with-agents/roadmap-lifecycle/
order: 4
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-work/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The six subcommands, the one configured adapter, and the local roadmap or Linear as its source'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-work-roadmap/references/standard-repository-roadmaps.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Statuses, horizons, triage, the lifecycle moves and their owners, the pull into a package, and pruning'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-work/references/standard-change-management-adapters.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'One adapter per repository: the local roadmap or Linear'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-work/references/standard-recurring-work.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Recurring work: templates and Activities, cadence, reserving one run and successful-run evidence'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-work/references/standard-work-design.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The design loop: brief, independent reviews, merged report, owner decisions and a piloted rollout, written as a change document'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-work/references/mode-recap.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The three legs of a session recap'
    reviewed: '2026-12-27'
---

# Roadmap Lifecycle

Every roadmap record moves through the same statuses under the subcommands of one skill, `ki-work`, so you can read any record's status and horizon and know what has happened to it, what may happen next and who is allowed to make that move.

{% figure "record-lifecycle", "A record passes from triage through draft, ready, in progress and awaiting review to done; hold and cancelled sit beside the path, and a terminal record is pruned by its own commit." %}

## What a record is

A roadmap record is one piece of forward work, kept in the repository whose code it changes. A repository declares one source of forward work: its local roadmap, flat records under `docs/roadmap/items/`, or Linear, with its team, lifecycle mapping and hierarchy. Whichever it uses, `ki-work` speaks the same lifecycle over it and never keeps a second tracker beside it. Every open record names the Project or theme it serves.

The roadmap holds work worth keeping but not yet in hand. It never holds a plan: when a record is taken up it is pulled into a [work package](/docs/working-with-agents/the-work-package/), and its plan lives in that package's change documents.

## Status and horizon

Two independent fields describe a record. `status` says how far the work has got: `triage`, `draft`, `ready`, `in-progress`, `awaiting-review`, `done` or `cancelled`. `horizon` says when it is intended: `now`, `next` or `hold`, with `soon` and `future` left only on older records until they next come up for review. A record carries a horizon only while it is adopted and open.

| Status | Allowed horizon | Meaning |
| --- | --- | --- |
| `triage` | none, or `hold` as a dated checkpoint | captured but not adopted |
| `draft` | `now`, `next` | adopted, being shaped |
| `ready` | `now`, `next`, `hold` | plan and verification approved, ready to pull |
| `in-progress`, `awaiting-review` | `now`, `hold` | being delivered in a package, or delivered and awaiting review |
| `done`, `cancelled` | none | finished, kept as history until pruned |

New work joins the roadmap only at `now` or `next`. An idea that is not ready yet waits outside the roadmap, in the territory's ideas, until it passes the test for becoming a record. Work that can only move from a given date is held as a **dated checkpoint**, which brings it back into play on that day.

## The moves and their owners

Each move has one owner, and nothing else closes or deletes a record:

| Move | What it does | Owner |
| --- | --- | --- |
| Adopt | `triage` to `draft` at `now` or `next`, with a person's explicit approval | `ki-work next` |
| Defer, hold, release | move between horizons, keeping the status; a hold names its reason and release condition | `ki-work next` |
| Plan, replan | shape a draft until it is `ready`, or take a ready record back to `draft` | `ki-work plan` |
| Pull | take a `draft` or `ready` record into a work package, `in-progress` at `now`, naming the package as its assignee: the only way work starts | the package's keyholder |
| Deliver | carry out the approved plan and leave the record at `awaiting-review` with its review evidence | `ki-work implement` |
| Accept, fail, cancel | `awaiting-review` to `done`, back to `in-progress` on a failed review, or any open record to `cancelled` with a stated resolution | `ki-work accept` |
| Prune | delete records already committed as done or cancelled, in a commit of their own | `ki-work accept` |

When nothing is immediately eligible, `ki-work next` reads `now` before `next`. Within one horizon, priority orders records, then the nearer target date, then size, smallest first. Held records are left out until released, and triage is never selected without adoption.

## How you use it

Suppose the fictional Tern Holm archive repository keeps its roadmap locally. During a run, Mara notices that the ferry timetable import fails on a leap day; it is a defect seen failing, so the coordinator captures it as a triage record. The owner adopts it to `draft` at `next`. When it comes up, `ki-work plan` states the approach, the acceptance and the verification, and once the owner approves, marks it `ready`.

Taking it up, the package's keyholder pulls it into the Tern Holm package: the record moves to `in-progress` at `now` and names the package, and the package's first change document is seeded from the record's plan. A background run under `ki-work implement` delivers the fix, runs the checks and leaves the record at `awaiting-review`. The owner's acceptance lets `ki-work accept` record `done`. A later prune commit removes the file, and Git keeps it.

A set of ready records that are independent of one another may be delivered together as a frozen wave, but only within an unattended window's recorded grant. Each record keeps its own delivery and review, and nothing outside the wave is admitted on the way.

## Recurring work

Work that repeats does not need a second backlog. One definition says what the work is and when it falls due: a Project repository keeps it as a template under `docs/housekeeping/`, and a Knowledge Base keeps it as an Activity note under `admin/operations/activities/`. The definition is not itself a record.

1. **Adopt the definition**, agreeing its purpose, procedure, authority and where its evidence goes. A scheduler entry alone adopts nothing.
2. **Evaluate the schedule.** An active definition falls due at its last successful run plus its cadence, and overdue after a grace period; a commit threshold can also make it due. Due and overdue are worked out, never stored.
3. **Reserve one run.** `ki-work next` creates one ordinary record for the occurrence and marks it as the definition's active run. A second caller finds the reservation and reports it rather than creating another.
4. **Run it** through the ordinary lifecycle above.
5. **Close it.** Only approved closure through `ki-work accept` records the successful run and clears the reservation. A failed or cancelled run never moves the next due date.

## Designing a new Project

When a new Project or a shared model still has an open shape, and a wrong choice would be costly to unwind, `ki-work design` runs a five-stage loop before any record exists:

1. **Brief.** The problem, the owner's proposal and the established facts with their sources, then numbered claims a reviewer can agree with, differ from or extend.
2. **Independent reviews.** At least two reviewers, on different models or runtimes, form their views before reading each other's, and mark every claim.
3. **Merged report.** Disputes are settled against the evidence; what is left goes to the owner as tagged questions with a recommendation each.
4. **Owner decisions.** Each answer is applied to the design's change document; where an answer differs from the report, the answer wins.
5. **Piloted rollout.** `ki-work next` captures the records the decisions call for, one pilot is delivered first, and its lessons go into every later wave's brief.

The design is a change document in the work's package, and its brief and reviews stay in the run packet until the report takes them in. Once its work has landed, the change document is deleted and Git keeps it. Agreement between reviewers is evidence, not a vote: the owner decides.

## Ending a session with a recap

`ki-work recap` closes a working session with a grounded account in three legs: **summarise** the changes and decisions across every repository the session touched, checked against current evidence; **surface what is outstanding**, counting a follow-up only once it has a home on a roadmap; and **harvest the learnings**, proposing the narrowest durable home for each and asking before writing anywhere. Recap writes no work package and selects no future work; a hand-off to another session goes through the package itself.

## What this gives you

One lifecycle that reads the same in every repository, whichever tracker holds the records. Because every move has one owner, and adoption, closure and cancellation each need a person's approval, nothing is adopted, accepted or deleted by an agent on its own. Done records stay as history until a recognisable prune commit removes them.

Durable reasoning that outlives a record belongs in a decision record, and continuous practice belongs in a standard, not among finite work items.

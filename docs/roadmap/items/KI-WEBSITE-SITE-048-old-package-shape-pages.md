---
ki-id: KI-WEBSITE-SITE-048
ki-area: SITE
title: Old package shape pages
ki-theme: website
ki-priority: low
ki-size: s
ki-status: cancelled
ki-resolution: obsolete
ki-assignee: work/ki.apex
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-11-29T22:12:00Z
ki-updated-at: 2026-12-27T20:00:07Z
---

# Old package shape pages

## Goal

The site's pages describe the current work model and tools: the six pages and one diagram that still describe the old package shape (`+/_WORK/`, `state.md` and `messages.md`) describe the current work package in the Cairn store, or are retired; the command-groups diagram matches the current tools-ki manual; and the spent batch authorisation is gone.

## Context

ki.summit held this until the site is next worked on. The package reset of 29 November 2026 set it aside here; the Held line is at store revision [0752399b](https://github.com/krisb/ki-cairn-store/blob/0752399b/work/ki/ki.summit/_index.md).

The delivery regroup of 3 December 2026 folded in two site steps from ki.summit's Estate stocktake (24), steps 4 and 5, as they serve the same outcome:

- **The command-groups diagram,** `apps/site/src/docs/ki/command-groups.md`, is regenerated from the tools-ki manual once that manual says "Backpack management"; until then it stays tied to the v0.13.0 manual it cites. This part waits on the manual's wording, with ki.tools.
- **The spent batch record** `+/_AUTHORISATIONS/KI-WEBSITE-BATCH-001.md` is removed: its time box ended on 30 August 2026 and `ki repo batch` is being retired (tools-ki's KI-TOOL-KI-CLI-197).

## Boundary

- In: the six pages and the diagram; the command-groups diagram; the spent batch record.
- Out: publishing; a push that publishes the site needs Kris's word.

## Cancelled

Cancelled on 27 December 2026 with Kris's agreement, in the Knowledge Islands roadmap cut: it was held, with no date, until the site was next worked on, and the site has just been republished. It leaves no outstanding change.

## Discussion

Check first whether any page should simply point at the `ki-work-package` standard rather than restate it.

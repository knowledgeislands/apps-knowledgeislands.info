---
ki-id: KI-WEBSITE-SITE-049
ki-area: SITE
title: Adopt ki-calendars
ki-project: website
ki-priority: low
ki-size: s
ki-assignee: work/ki.apex
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-06T03:00:00Z
ki-updated-at: 2026-12-27T12:10:00Z
---

# KI-WEBSITE-SITE-049: Adopt ki-calendars

## Goal

The Knowledge Islands site declares its calendar sources under the `ki-calendars` skill, and its Stoa Calendar shows them.

## Context

The `ki-calendars` skill, KI-HARNESS-GOV-243, was accepted. Step 2 of [Timelines' rollout (17)](https://github.com/krisb/ki-cairn-store/blob/52f8b527a/work/ki/ki.tools/17-timelines.change.md#5-steps) then released one draft adoption record per repository, written by Ferris and routed through the territory's governor. This is that draft: it adopts nothing until Kris adopts it. The skill owns where dated items live, the `[skills.ki-calendars]` declaration, the readers, the privacy rules and the hand-off file; Stoa owns the entry shape and checks, the feeds and every view. Private calendar sets stay unpublished in version 1.

## Boundary

- **In:** finding where this repository's dated items live now, choosing a registry file or dated frontmatter, declaring the sets, sources and targets in `.ki.toml`, and checking the committed hand-off with the repository's own vendored Stoa.
- **Out:** the skill itself; Stoa's calendar output; Google sync; publishing any private set.

## Cancelled

Cancelled on Kris's word: the site does not adopt `ki-calendars`. Nothing was started.

## Discussion

Captured as triage for Kris to adopt or cancel. Planning first checks that the repository has dated items worth a calendar; if it has none, cancel this record.

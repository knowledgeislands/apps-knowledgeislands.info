---
title: The Workbench
order: 7
description: Try every Stoa unit in its Storybook, with its inputs open to edit and the events it sends shown, in phone, tablet and full widths.
permalink: /docs/stoa/workbench/
sources:
  - repository: knowledgeislands/packages-stoa
    path: docs/decisions/ADR-STOA-070-a-site-vendors-and-locks-stoa-s-built-storybook-and-the-sync-builds-it.md
    ref: v0.62.0
    governs: 'The Storybook this page links to, vendored and locked at this release'
    reviewed: '2026-12-12'
  - repository: knowledgeislands/packages-stoa
    path: docs/decisions/ADR-STOA-058-storybook-replaces-the-workbench-and-the-manifest-is-generated.md
    ref: v0.62.0
    governs: 'The Storybook as the replacement for the workbench, and how a story is framed'
    reviewed: '2026-12-12'
---

# The Workbench

The workbench is Stoa's Storybook, where each unit is checked before a release: its stories are drawn from sample inputs that its Controls panel lets you edit, with the events the unit sends listed in the Actions panel. It runs entirely in your browser from static files, so the copy published here is the same one a developer builds locally.

<a href="/stoa/workbench/index.html" data-stoa-workbench>Open the Stoa workbench</a>. This copy is Stoa {{ stoaWorkbench.version }}, built at commit `{{ stoaWorkbench.commit | truncate(12, true, "") }}`.

## What it shows

The workbench has {{ stoaWorkbench.stories | length }} stories, grouped as Tokens, Atoms, Molecules, Organisms, Templates and Pages:

{% for item in stoaWorkbench.components %}- **{{ item.component }}** ({{ item.group }}): {{ item.stories | join(", ") }}
{% endfor %}

## How it is kept

The Storybook is built output, so Stoa commits none of it. This site takes it whole at a release, under a lock that records a hash of every file, and `self:stoa:verify` fails the build on any edit here. A change to a story goes to Stoa first, and a re-sync brings it back.

The toolbar has a Theme and a Mode menu, so a story can be seen in each sample theme in light, dark or solar, and a Phone and a Tablet viewport narrow it so each unit's breakpoints and container queries apply as they would on a phone.

The live frames on these pages are single stories, each framed by its Storybook id, with a link back here to open it with its controls.

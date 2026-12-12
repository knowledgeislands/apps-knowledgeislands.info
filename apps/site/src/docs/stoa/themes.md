---
title: Palettes and Appearance
order: 2
description: How the Theme Engine resolves a reader's palette and light or dark appearance, what a site supplies, and the sample themes side by side.
permalink: /docs/stoa/themes/
sources:
  - repository: knowledgeislands/packages-stoa
    path: docs/guides/theme-engine.md
    ref: v0.27.2
    governs: 'Mode selection, themes and Solar, and what the site and the engine each own'
    reviewed: '2026-10-28'
  - repository: knowledgeislands/packages-stoa
    path: packages/stoa/README.md
    ref: v0.27.2
    governs: 'Keys from a prefix, previous keys, the pre-paint script, Reset to default and the CSS bridge'
    reviewed: '2026-10-28'
  - repository: knowledgeislands/packages-stoa
    path: docs/decisions/ADR-STOA-070-a-site-vendors-and-locks-stoa-s-built-storybook-and-the-sync-builds-it.md
    ref: v0.64.2
    governs: 'The Storybook frames on this page, vendored and locked at this release'
    reviewed: '2026-12-12'
  - repository: knowledgeislands/packages-stoa
    path: apps/storybook/src/sample.js
    ref: v0.64.2
    governs: 'The three sample themes, their names and looks'
    reviewed: '2026-12-12'
---

# Palettes and Appearance

The Theme Engine decides how a Stoa page looks for its reader and tells the rest of the page. A site offers one or more palettes and a choice of System, Light, Dark or Solar; the engine resolves what the reader picked into exactly two things on the page, a palette and a light or dark appearance, and every unit follows them.

## What the reader picks, and what the page gets

| Part | The reader picks | The page gets |
| --- | --- | --- |
| Appearance | System, Light, Dark or Solar, as the site offers | `data-appearance="light"` or `"dark"` on `<html>`: the only two appearances |
| Palette | One of the site's palettes, when it offers more than one | `data-theme="<id>"`; every palette has a light and a dark set of colours |
| Solar | Follow the sun, or hold a phase of the day | `data-solar-phase`, `--sun-elevation` and events for a page that paints by time of day |

Solar works out the sun's phase from the reader's time zone, or a place they share, and turns the page light at sunrise and dark at sunset. Most themes only change between light and dark; a home page may also paint its sky by phase.

## What a site supplies

The site owns its identities, its CSS, its icons and what it offers; the engine owns resolution and the controls. One configuration feeds three build-time renderers: a small pre-paint script that goes first in `<head>`, so the right theme is on the page before it is drawn, the Theme Menu and the appearance switch.

Every key the engine stores is the site's `keyPrefix` plus a name, such as `example-theme` and `example-appearance`, so two sites on one origin, or a site and its test pages, never read each other's choices. `previousKeys` moves a reader's choice from an older key once. The menu ends with Reset to default, which forgets the reader's choices and applies the site's defaults.

A theme is mostly a few hue anchors. `styles/tokens.css` derives every `--stoa-*` colour from them, in both appearances, and a site that already has tokens maps them in its own bridge layer instead.

## The sample themes, side by side

The Storybook carries three neutral themes so a unit can be seen in more than one. Each frame below fixes its theme for this page and follows this page's light or dark.

{% stoaThemes "organisms-page-foot--with-site-footer" %}

{% for theme in stoaWorkbench.themes %}- **{{ theme.name }}**: {{ theme.detail }}
{% endfor %}

## The engine and its controls

The Theme Engine story in the Storybook shows the appearance switch in its compact and labelled forms, the Theme Menu with its swatches, a second axis (density) and the Solar dial on its own.

{% stoaStory "molecules-theme-engine--config", "The Theme Engine's controls over the Storybook's sample configuration." %}

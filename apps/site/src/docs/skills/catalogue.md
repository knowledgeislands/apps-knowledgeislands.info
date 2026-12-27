---
title: Skill Catalogue
description: Every skill in the canonical Knowledge Islands backpack at one pinned commit, the eight guilds and their leads, what each skill governs, when to reach for it, and the functional area it serves.
permalink: /docs/skills/catalogue/
order: 2
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/_index.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The whole inventory below, vendored from the generated capability catalogue rather than restated'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-backpack/scripts/rubric/contexts/skill-functions.ts
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The functional area beside each skill, read from the table the backpack draws its skill diagrams from'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-keystone/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The eight guilds, their purposes and their lead skills'
    reviewed: '2026-12-27'
---

# Skill Catalogue

After this page you can find the guild a piece of work belongs to and the skill that leads it, look up any of the {{ skillCatalogue.counts.total }} skills by name, read what it governs and when to reach for it in the backpack's own words, and find the same skill in your runtime so that you can invoke it or declare it for a repository.

## The guilds

The skills are grouped into eight guilds, each a set of skills that work together for one purpose, led by one skill named after it. A lead says what its guild is for and discloses its other skills when they are needed, so a session that knows the lead can find the rest. Keystone is the guild of guilds: it holds every lead, and `ki-keystone`, always present, is where a session looks first.

| Guild | What it is for | Lead |
| --- | --- | --- |
| Keystone | What every other guild rests on, and each guild's lead | `ki-keystone` |
| Repository | The repository contract and each kind of repository's structure | `ki-repo` |
| Work | How work is chosen, planned, done, accepted and coordinated | `ki-work` |
| Agentic ecosystems | The words, and how agents work: subagents, delegation, and watching the field | `ki-agentic-ecosystems` |
| Acquire | Bringing knowledge in from outside | `ki-acquire` |
| Environment | Where agents run: tools and access, limits, and the state agent hosts leave | `ki-env` |
| Design | All design, technical as well as visual, before Authoring's skills write it down | `ki-design` |
| Authoring | Documents: formats, READMEs, decisions, specifications, guides and diagrams | `ki-authoring` |

A guild and a functional area answer different questions. A guild is who keeps a skill; a functional area, given beside each skill in the finder below, is what the skill is for, and a skill may serve two areas. `ki-acquire`, for example, is at home in Acquire and also serves Signals through its `pulse` subcommand.

## What it is

This inventory is **vendored, not rewritten**. The backpack generates it from each skill's own declaration and publishes it as a marked block on its `skills/` shelf page; this page takes that block verbatim at a pinned commit, so a skill renamed, added or removed upstream cannot leave the site describing one that is not there. The functional area beside each skill comes from the same commit, read from the table the backpack draws its skill map and area diagrams from.

The backpack publishes **{{ skillCatalogue.counts.total }} skills** at this snapshot: {{ skillCatalogue.counts.governance }} governance skills that hold a standard, {{ skillCatalogue.counts.process }} process skills that drive a procedure, and {{ skillCatalogue.counts.knowledge }} knowledge {{ 'skill that explains' if skillCatalogue.counts.knowledge == 1 else 'skills that explain' }} a body of terms. They serve {{ skillCatalogue.areas | length }} functional areas. The entries below are grouped by the backpack's guild folders, where every lead sits in Keystone, so the Acquire guild, whose lead is `ki-acquire`, has no folder of its own here; a skill still being retired is left out of the snapshot. [What a skill is](/docs/skills/what-a-skill-is/) explains the kinds and modes the entries assume.

## How you use it

Each entry carries the skill's description, the sentence a runtime reads when deciding whether to load it, and a short list of fields: its kind, the argument hint for its modes, any runtime it is bound to, and the skills it formally depends on. To find a skill in your own runtime, start from its name here.

- **In a session**, name it with a slash and its name, as in `/ki-work`, or describe the outcome and let the runtime match the description. A session sees only the user-scope skills and those projected into the repository it started in.
- **On disk**, Claude Code finds a projected skill under `.claude/skills/<name>/` and Codex under `.agents/skills/<name>/`; `ki backpack search <query>` searches every skill the installed backpack provides.
- **For a repository**, `ki repo skill add <name>` declares it and projects the link; `ki repo audit --skill <name> --repo .` then runs its Audit mode. A skill named in a dependency list comes with the skill that names it.

If you know the result you want but not the name, [choose a skill by outcome](/docs/skills/by-outcome/) first and return here for the entry.

## Finding a skill

Each skill name links to its entry below. Where an area is split into capability groups, the group follows the area; a skill that serves two areas lists both, its home first.

<!-- The finder is written as an HTML table rather than a Markdown one because its rows are emitted by a Nunjucks loop, and a loop tag is not a table row to the Markdown gate. Inline HTML is permitted on this site; the table takes the prose stylesheet's treatment like any other. -->

<table>
<thead>
<tr><th>Skill</th><th>Guild</th><th>Functional area</th></tr>
</thead>
<tbody>
{%- for domain in skillCatalogue.domains %}{%- for skill in domain.skills %}
<tr><td><a href="#{{ skill.name }}"><code>{{ skill.name }}</code></a></td><td>{{ domain.name }}</td><td>{% for area in skill.areas %}{{ area.title }}{% if area.group %} · {{ area.group }}{% endif %}{% if not loop.last %}; {% endif %}{% endfor %}</td></tr>
{%- endfor %}{%- endfor %}
</tbody>
</table>

<!-- The `safe` filters below are correct rather than lax. This template emits Markdown, which Eleventy then renders and escapes; letting Nunjucks escape first double-escapes every code span, so an argument hint of `audit <repo>` reached the reader as `audit &lt;repo&gt;`. The values come from a strict parse of a pinned commit in this organisation's own backpack. -->

{% for domain in skillCatalogue.domains %}

## {{ domain.name }}

{% for skill in domain.skills %}

### `{{ skill.name }}`

{{ skill.description | safe }}

{% for field in skill.fields %}- **{{ field.label | safe }}:** {{ field.value | safe }}
{% endfor %}

{% endfor %}

{% endfor %}

## Boundaries

The catalogue describes the skills as the backpack declares them at the pinned commit and nothing more. It does not say which skills a given repository has declared, which the repository's own `.ki.toml` records, and it does not include a repository's local `ki-self` skill, which is never part of the shared set. Areas are a reading aid, not a declaration: a repository declares skills by name, never by area. A dependency listed in an entry is the formal kind that brings its prerequisite with it; a skill that merely points to a neighbour declares nothing, and the entry does not list it.

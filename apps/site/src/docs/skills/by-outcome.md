---
title: Choose a Skill by Outcome
description: Which Knowledge Islands skill to reach for by what you want to achieve, and which Docs page explains the practice behind it.
permalink: /docs/skills/by-outcome/
order: 3
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/_index.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The skill names and responsibilities each outcome resolves to'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-keystone/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The guilds the outcomes are grouped by, and where a session starts'
    reviewed: '2026-12-27'
---

# Choose a Skill by Outcome

After this page you can start from the plain-language result you want, name the one skill that serves it, and know which page of this site explains the practice the skill carries, so that you reach the narrowest skill and read no more than you need.

## What it is

Nearly forty skills are more than anyone remembers by name. This page turns the question round: it lists the outcomes a reader actually wants and, beside each one, names the skill to reach for and the page where the practice is explained. Skill names link to their entries in the [catalogue](/docs/skills/catalogue/), which carries each description in the backpack's own words.

## How it works

Each outcome resolves to the smallest skill whose description claims it. A governance skill is named when the outcome is to check or shape an artefact against a standard; a process skill or a lead's subcommand is named when the outcome is to move a piece of work one step. Where two skills share ground, the row names the one that owns the outcome. Mara, keeping the fictional Tern Holm knowledge base, uses the first table when a note needs saving and the fourth when she wants to know what to do next; the skill she reaches differs, and so does the page she reads.

## How you use it

Find the group that matches the kind of result you want, read down to the outcome, and invoke the skill by name or describe the outcome to your agent. If no row fits, the fallback at the end says what to do.

### Record, keep and acquire knowledge

| Outcome | Skill | Explained in |
| --- | --- | --- |
| Create, query, update or distil a note in a knowledge base | [`ki-repo-kb`][kb] | [Query, save and update][qsu] |
| Shape a knowledge base's zones, Activity notes or Live Artifact pairs | [`ki-repo-kb`][kb] | [Knowledge bases][kbs] |
| Keep a repository's key dates and due dates in one place | [`ki-calendars`][calendars] | [Knowledge bases][kbs] |
| Capture a meeting or an agent session into a knowledge base | [`ki-acquire`][acquire] | [Acquiring knowledge][acq] |
| Capture a link or scan public developments, and route the signal | [`ki-acquire pulse`][acquire] | [Acquiring knowledge][acq] |
| Define, layer or tend a knowledge graph | [`ki-knowledge-graph`][graph] | [Acquiring knowledge][acq] |
| Analyse the dynamics of a conversation or meeting | [`ki-exchange-dynamics`][exchange] | [Acquiring knowledge][acq] |
| Recap a live session and hand its unfinished work over | [`ki-work recap`][work] | [Query, save and update][qsu] |

### Shape and check a repository

| Outcome | Skill | Explained in |
| --- | --- | --- |
| Start using Knowledge Islands on a machine | [`ki-keystone bootstrap`][keystone] | [Get Started][start] |
| Audit or conform the universal repository contract | [`ki-repo`][repo] | [Repository standards][rs] |
| Shape one kind of repository† | Skills† | [Repository standards][rs] |
| Record why a durable choice was made | [`ki-decision-records`][dr] | [Decision records][drs] |
| State what a system must do, testably | [`ki-specs`][specs] | [Writing][writing] |
| Explain how to use, operate or maintain a system | [`ki-guides`][guides] | [Writing][writing] |
| Write or format Markdown, TOML or a README | [`ki-authoring`][authoring] | [Writing][writing] |
| Keep a diagram that explains a system and stays true | [`ki-diagrams`][diagrams] | [Writing][diagram-section] |
| Shape code, scripts and the toolchain | [`ki-engineering`][engineering] | [Engineering and Git][eg] |
| Prepare a commit or work safely in a shared tree | [`ki-git`][git] | [Engineering and Git][eg] |
| Create, audit or review a skill itself | [`ki-skills`][skills] | [What a skill is][wasi] |

† The matching repository skill: [`ki-repo-website`][website] with [`ki-repo-website-cloudflare`][cloudflare] for hosting, [`ki-repo-kb`][kb], [`ki-repo-backpack`][backpack], [`ki-repo-mcp`][mcp], [`ki-repo-tools`][tools] for a CLI or Homebrew tap, [`ki-repo-packages`][packages] or [`ki-repo-dotfiles-chezmoi`][chezmoi].

### Coordinate work between people, agents and repositories

| Outcome | Skill | Explained in |
| --- | --- | --- |
| Coordinate a piece of work and reply in the right form | [`ki-coordination`][coordination] | [Coordinating background agents][cba] |
| Keep a piece of work resumable from its package rather than a transcript | [`ki-work-package`][package] | [The work package][twp] |
| Hand work to a background agent | [`ki-delegation`][delegation] | [Coordinating background agents][cba] |
| Run a bot on an agent host | [`ki-agentic-bots`][bots] | [Coordinating background agents][cba] |
| Call, hold and close a meeting | [`ki-meeting`][meeting] | [The work model][twm] |
| Define a reusable agent role | [`ki-subagents`][subagents] | [Coordinating background agents][cba] |
| Look up what a word of the model means | [`ki-agentic-ecosystems`][ecosystems] | [The work model][twm] |
| Shut down, start up or reboot the forge of actors | [`ki-work-forge`][forge] | [The work model][twm] |

### Select, plan, deliver and close work

| Outcome | Skill | Explained in |
| --- | --- | --- |
| Choose where a repository records its forward work, locally or in Linear | [`ki-work`][work] | [Roadmap lifecycle][rl] |
| Shape the roadmap records themselves | [`ki-work-roadmap`][roadmap] | [Roadmap lifecycle][rl] |
| Capture new work or decide what comes next | [`ki-work next`][work] | [Roadmap lifecycle][rl] |
| Make a selected record ready to implement | [`ki-work plan`][work] | [Roadmap lifecycle][rl] |
| Deliver one approved record through to review | [`ki-work implement`][work] | [Roadmap lifecycle][rl] |
| Close a reviewed record, or cancel one with approval | [`ki-work accept`][work] | [Roadmap lifecycle][rl] |
| Shape a new Project | [`ki-work design`][work] | [Roadmap lifecycle][rl] |
| Adopt and evidence recurring work | [`ki-work`][work] | [Roadmap lifecycle][rl] |

### Bind, budget and tidy the agent environment

| Outcome | Skill | Explained in |
| --- | --- | --- |
| Find the right environment skill | [`ki-env`][env] | [Agent environment][ae] |
| Keep one portable inventory of MCP servers and project it into each runtime | [`ki-env-binding`][binding] | [Agent environment][ae] |
| Read a credential without leaving it in a file or transcript | [`ki-env-binding`][binding] | [Agent environment][ae] |
| Set context budgets and model-purpose policy | [`ki-env-tokenomics`][tokenomics] | [Agent environment][ae] |
| Tidy accumulated Claude or Codex state | [`ki-env-housekeeping`][housekeeping] | [Agent environment][ae] |
| Assess a model or an agentic protocol before adopting one | [`ki-radar`][radar] | [Agent environment][ae] |

### Design a product

| Outcome | Skill | Explained in |
| --- | --- | --- |
| Start or review a design, or gather visual references | [`ki-design`][design] | [Catalogue entry][design] |
| Govern an interface design system | [`ki-design-system`][design-system] | [Catalogue entry][design-system] |

## What it provides

Every row names a skill that exists in the vendored catalogue at its pinned commit, so the name can be typed after a slash and resolve. The explaining page carries the practice: its vocabulary, its states, the files it writes and its boundaries with neighbouring skills. The skill's entry tells you what it does; the page tells you why the practice is shaped the way it is and how it is used day to day.

## Boundaries

When no row fits, describe the outcome to your agent and let the runtime match a description before reaching for `ki-skills` to author a new skill; a one-off action belongs in an existing skill or a work record rather than a new capability. A skill named here can be invoked only if the session can see it, which means it is a user skill or is projected into the repository the session started in. Naming a skill does not declare it: a repository is held to a governance skill only when its `.ki.toml` lists it.

[kb]: /docs/skills/catalogue/#ki-repo-kb
[calendars]: /docs/skills/catalogue/#ki-calendars
[acquire]: /docs/skills/catalogue/#ki-acquire
[graph]: /docs/skills/catalogue/#ki-knowledge-graph
[exchange]: /docs/skills/catalogue/#ki-exchange-dynamics
[work]: /docs/skills/catalogue/#ki-work
[keystone]: /docs/skills/catalogue/#ki-keystone
[repo]: /docs/skills/catalogue/#ki-repo
[dr]: /docs/skills/catalogue/#ki-decision-records
[specs]: /docs/skills/catalogue/#ki-specs
[guides]: /docs/skills/catalogue/#ki-guides
[authoring]: /docs/skills/catalogue/#ki-authoring
[diagrams]: /docs/skills/catalogue/#ki-diagrams
[engineering]: /docs/skills/catalogue/#ki-engineering
[git]: /docs/skills/catalogue/#ki-git
[skills]: /docs/skills/catalogue/#ki-skills
[website]: /docs/skills/catalogue/#ki-repo-website
[cloudflare]: /docs/skills/catalogue/#ki-repo-website-cloudflare
[backpack]: /docs/skills/catalogue/#ki-repo-backpack
[mcp]: /docs/skills/catalogue/#ki-repo-mcp
[tools]: /docs/skills/catalogue/#ki-repo-tools
[packages]: /docs/skills/catalogue/#ki-repo-packages
[chezmoi]: /docs/skills/catalogue/#ki-repo-dotfiles-chezmoi
[coordination]: /docs/skills/catalogue/#ki-coordination
[package]: /docs/skills/catalogue/#ki-work-package
[delegation]: /docs/skills/catalogue/#ki-delegation
[bots]: /docs/skills/catalogue/#ki-agentic-bots
[meeting]: /docs/skills/catalogue/#ki-meeting
[subagents]: /docs/skills/catalogue/#ki-subagents
[ecosystems]: /docs/skills/catalogue/#ki-agentic-ecosystems
[forge]: /docs/skills/catalogue/#ki-work-forge
[roadmap]: /docs/skills/catalogue/#ki-work-roadmap
[env]: /docs/skills/catalogue/#ki-env
[binding]: /docs/skills/catalogue/#ki-env-binding
[tokenomics]: /docs/skills/catalogue/#ki-env-tokenomics
[housekeeping]: /docs/skills/catalogue/#ki-env-housekeeping
[radar]: /docs/skills/catalogue/#ki-radar
[design]: /docs/skills/catalogue/#ki-design
[design-system]: /docs/skills/catalogue/#ki-design-system
[qsu]: /docs/knowledge/query-save-update/
[kbs]: /docs/knowledge/knowledge-bases/
[acq]: /docs/knowledge/acquiring-knowledge/
[start]: /docs/get-started/
[rs]: /docs/standards/repository-standards/
[drs]: /docs/standards/decision-records/
[writing]: /docs/standards/writing/
[diagram-section]: /docs/standards/writing/#diagrams
[eg]: /docs/standards/engineering-and-git/
[wasi]: /docs/skills/what-a-skill-is/
[cba]: /docs/working-with-agents/coordinating-background-agents/
[twp]: /docs/working-with-agents/the-work-package/
[twm]: /docs/working-with-agents/the-work-model/
[rl]: /docs/working-with-agents/roadmap-lifecycle/
[ae]: /docs/skills/agent-environment/

---
title: What a Skill Is
description: What a Knowledge Islands skill is, its three kinds, the modes governance skills share, which skills apply to a repository, how the backpack bundles and installs them, and how to invoke one.
permalink: /docs/skills/what-a-skill-is/
order: 1
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-skills/references/standard-knowledge-islands.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The three kinds, the universal modes and HELP, applicability, dependency composition and runtime restriction'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-skills/references/standard-agent-skills.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The Agent Skills shape of SKILL.md, descriptions, progressive disclosure and runtime-specific invocation hints'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-skills/references/standard-guilds.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Guilds, lead skills, and the folder as storage rather than structure'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/repository/ki-repo-backpack/references/standard-compatible-backpack.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The four source shelves and the installed payload a skill lives in'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-keystone/references/standard-bootstrap.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'How bootstrap installs the canonical backpack and activates the core user skills'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: docs/decisions/ADR-KI-HARNESS-002-mechanical-first-agent-judgment-progressively-enhances.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The mechanical baseline and the judgement that enhances it'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: docs/decisions/ADR-KI-HARNESS-005-installation-activation-and-lifecycle-scopes.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Installation, activation and loading as separate facts'
    reviewed: '2026-12-27'
---

# What a Skill Is

After this page you can tell a governance skill from a process or knowledge skill, say which skills a repository is held to without asking, install the backpack and add a skill to a repository, and invoke a skill either in a session or from the command line.

## What it is

A skill is a folder named for the skill, holding one `SKILL.md` and whatever that file needs beside it. The file follows the open Agent Skills standard: a short frontmatter block with the skill's name and a description, then a body of instructions the agent follows once it has decided the skill applies. Longer material sits in `references/`, executable helpers in `scripts/`, and templates in `assets/`, so occasional procedures load only when a task needs them. The description is what the runtime reads when deciding whether to load the skill at all, so it says when to reach for the skill and names the neighbouring skill that owns the adjacent concern. Every skill in this collection carries the `ki-` prefix, and its directory name is its name.

The collection has three kinds of skill, and each declares its kind in its frontmatter rather than leaving it to be guessed.

- **A governance skill holds a standard.** It says what a good repository, document, commit or configuration looks like, and it ships a machine-readable rubric so that the standard can be checked and, where safe, applied. Most of the skills in the [catalogue](/docs/skills/catalogue/) are governance skills: `ki-authoring` for Markdown and TOML, `ki-git` for commits, `ki-repo-kb` for a knowledge base, and so on.
- **A process skill drives a procedure.** It carries no standard of its own and moves one piece of work forward, then stops. `ki-meeting`, which calls, holds and closes a meeting, is one; `ki-agentic-bots` and `ki-work-forge` are the others.
- **A knowledge skill explains a body of terms.** It holds no standard and moves no work; it answers what a word means and links to the card that defines it. `ki-agentic-ecosystems`, which defines the words of agentic ecosystems, is the one knowledge skill.

Skills are grouped into eight guilds, each led by one skill named after it: `ki-work` leads Work, `ki-repo` leads Repository, `ki-authoring` leads Authoring, and `ki-keystone` leads Keystone, the guild of guilds every session starts from. A lead says what its guild is for and discloses its other skills as they are needed. Some processes are not skills of their own but subcommands of a lead, as `ki-work plan` is.

Take Mara, who keeps the knowledge base for a fictional island, Tern Holm. When she asks her agent to tidy a note, `ki-repo-kb` loads because the request matches its description, and it governs the result. When she asks what to work on next, `ki-work` loads instead, and its `next` subcommand selects a record and stops, leaving the planning to `ki-work plan`.

## How it works

Every governance skill exposes the same four acting modes, so a reader who knows one knows the shape of all of them.

| Mode | What it does |
| --- | --- |
| Educate | Renders the standard's guidance for the repository in front of it |
| Audit | Checks an artefact against the standard and reports findings without changing anything |
| Conform | Applies the safe changes the standard defines, then audits again |
| Refresh | Re-anchors the standard to the sources it restates; this mode runs only inside the backpack repository |

Beside those four, every skill answers Help: a non-acting entry point that explains the skill and its modes, then stops. A few skills carry extra modes fixed in meaning wherever they appear, such as New, which authors one instance into a collection the skill governs. A knowledge skill has only Educate and Refresh. The rubric behind Audit and Conform lives in the skill's own `scripts/rubric/` directory and is executed by the `ki` command, which first verifies the installed backpack it came from. A skill never ships its own runner.

That split is deliberate. Work a deterministic operation can decide belongs in a mechanical check, which runs without a model; questions that need interpretation stay with a person or an agent. `ki` reports which judgement criteria remain unassessed, so a clean mechanical result does not claim that those questions were reviewed.

Which skills a repository is held to is a separate question from which skills are installed, and the standard answers it with one declaration per skill, called applicability. Four values exist.

- **Baseline** skills hold every repository. Exactly three are baseline: `ki-repo`, `ki-authoring` and `ki-keystone`.
- **Detected** skills apply when `ki-repo` finds repository evidence for them, such as a `package.json` bringing `ki-engineering` into scope.
- **Declaration-only** skills apply only when the repository names them in its `.ki.toml`, because nothing in its shape could infer them.
- **Invocation-only** skills apply when someone invokes them. Every process skill and the knowledge skill are invocation-only, and no governance skill is.

Skills also declare how they rely on one another. A formal dependency means that selecting one skill necessarily brings another: `ki-agentic-bots` depends on `ki-coordination`, `ki-delegation` and `ki-work-package`, because a bot's work runs through all three. An optional dependency is used only when the named skill is active in the same scope and never makes it mandatory. A skill useful from one runtime only declares the runtimes that support it, and activation links it into those runtimes alone.

## How the backpack bundles them

Skills are published in the KI Agent Backpack, one versioned repository with four source shelves: `skills/`, `subagents/` for specialist agent roles, `evals/` and `hooks/`. The installed payload carries skills, agent roles and hooks; evaluations stay with the source. MCP servers live in their own repositories. Within the skills shelf, each skill sits in a folder named for its guild, with every lead in `keystone/`; the folder is storage, and a skill's guild comes from its frontmatter.

The backpack publishes capability definitions and their safe repairs. The `ki` command owns installation, activation, execution and reporting, and installs the backpack as a verified archive. [Get Started](/docs/get-started/) walks through the first install; in short, three steps move a skill from machine to repository.

1. `ki bootstrap` configures the agent runtimes it detects, installs the verified canonical backpack, and activates the core user skills, `ki-keystone` and `ki-work`, in each runtime. `ki skill` activates or deactivates other user skills.
2. `ki repo skill add <skill>` declares a skill in a repository's `.ki.toml` and projects a link into the repository for each compatible runtime. Claude Code discovers skills under `.claude/skills/`; Codex discovers them under `.agents/skills/` and reads the repository's `AGENTS.md` for its instructions.
3. A new session picks the change up. A session sees only the user skills and the skills projected into the repository it started in, so a link added mid-session takes effect at the next start.

When Mara's colleague Tomas joins the Tern Holm repository, he runs `ki bootstrap` once on his machine and opens the repository. The skills it declares are already projected, so his first session has them without any further step.

## How you use it

Describe the result you want: "check Tern Holm against the Markdown standard" is a clearer trigger than "use the writing thing", and the runtime matches the request against the skill's description. To choose a skill directly, name it in your request; Claude Code also accepts a slash and its name, as in `/ki-authoring audit .` or `/ki-work next`. Other runtimes have their own way of selecting a skill, and an argument hint written for one runtime is not a promise that every runtime parses it the same way.

Outside a session, `ki repo audit --skill <name> --repo .` runs one declared governance skill's Audit mode, `ki repo conform --skill <name>` its Conform mode, and `ki repo educate --skill <name>` its Educate mode; with no `--skill`, each runs every skill the repository declares. No model is needed for that mechanical half.

Three routes help you find a capability:

- [Choose a skill by outcome](/docs/skills/by-outcome/) maps a goal to the skills that serve it.
- [The catalogue](/docs/skills/catalogue/) lists every published skill by guild.
- `ki backpack search <query>` searches the verified capabilities installed on this machine, and `ki inventory` lists them beside the skills a repository declares.

If the agent does not pick the skill you expected, name it, clarify the outcome, and check its projection with `ki repo diag`. Restart the agent after managed skill links change, so discovery can run again.

## What it provides

A skill, loaded, behaves predictably in the ways a reader can rely on.

- **Help explains and stops.** Asking a skill what it does changes nothing.
- **Audit reports and stops.** Findings name the artefact and the rubric item, and the repository is unchanged.
- **Conform changes only what the rubric marks safe.** Every selected audit must pass before the staged writes are published, and the result is audited again.
- **A delivery step stops at its boundary.** `ki-work plan` stops when a record is ready, `ki-work implement` stops when its change awaits review, and `ki-work accept` closes a record only with human approval.
- **A standard hard-codes no single repository.** What a repository needs differently is declared in its own `.ki.toml` and instructions, so the same skill serves Tern Holm and every other island.

The same declared standards serve an interactive session, a person running commands, and automated checks in CI. `AGENTS.md` carries a repository's portable orientation; a runtime file such as `CLAUDE.md` holds only what belongs to that runtime. [Agent environment](/docs/skills/agent-environment/) covers the machine and runtime layers around the skills.

## Boundaries

Installation, activation and loading are separate facts. A catalogue entry does not prove a skill is installed on your machine, installing does not activate it everywhere, and activation does not prove that a running session has loaded it. Installing a skill at user scope does not put it in a repository's audit scope, which the repository's `.ki.toml` alone decides.

A skill does not run a sibling's standard unless it declares the dependency; a sentence that merely points to another skill declares nothing. A passing audit covers the checks it ran and grants no permission to publish, change credentials or act outside the task's authority. A repository may carry a local `ki-self` skill for concerns real in that repository alone; it is committed with the repository, never installed user-wide, and absent from the shared catalogue.

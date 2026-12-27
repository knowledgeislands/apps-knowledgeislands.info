---
title: The ki CLI
description: What each ki command group is for in ki v0.38.0, where ki keeps its files, how update and upgrade differ, and how commands select repositories and territories.
order: 1
permalink: /docs/ki/command-groups/
sources:
  - repository: knowledgeislands/tools-ki
    path: man/ki.1
    ref: v0.38.0
    governs: 'The command groups and what each operates on, the four locations and their resolution order, and the refusals'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/tools-ki
    path: docs/guides/user/local-installation.md
    ref: v0.38.0
    governs: 'How ki update decides whether to replace the executable, and the local diagnose and repair commands'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/tools-ki
    path: docs/guides/user/repository-operations.md
    ref: v0.38.0
    governs: 'Repository selection, repair and ki repo upgrade'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/tools-ki
    path: docs/guides/user/territory-selection.md
    ref: v0.38.0
    governs: 'Territory handles, selectors and island condition'
    reviewed: '2026-12-27'
---

# The ki CLI

You can choose a `ki` command by the thing you want to inspect or change: your machine, one repository, a territory, the work model or a knowledge base. This page says what each command group is for at `v0.38.0`, where `ki` keeps its files, and which of the two refresh commands you want; [every ki command](/docs/ki/commands/) is the full inventory, taken from the tool's own manual.

`ki` is a host, not a rule book. `ki repo audit` and `ki repo conform` implement no checks of their own: they resolve the skills a repository declares, verify the installed backpack that supplies them, and run the operations those skills register. "The audit passed" therefore means exactly that the declared skills' checks passed, and says nothing about rules nobody declared.

## The command groups

| Group | What it is for |
| --- | --- |
| `ki bootstrap`, `ki update` | Set up your user environment, and later refresh the executable and installed backpacks. |
| `ki backpack` | Install, inspect, search and remove backpacks, and report what is missing or outdated. |
| `ki skill` | Add or remove a skill in your user scope, for every repository you work in. |
| `ki diag`, `ki doctor`, `ki repair`, `ki cleanup`, `ki inventory` | Inspect and mend the local installation: share-safe facts, health checks, user skill links, stale state and what is installed. |
| `ki docs`, `ki completion`, `ki help` | Print documentation locations, shell completion and help. |
| `ki repo` | Everything for one or more repositories: `init`, `educate`, `audit`, `conform`, `diag`, `repair`, `upgrade`, repository-scope `skill`, `roadmap`, `store`, `open` and `path`, and two file migrations, `rename-files` and `convert-links`, that only plan until you pass `--apply`. |
| `ki registry` | Record which KI repositories are checked out on this machine, and where. |
| `ki territory` | Discover territories from their Capitals, show and audit their members, and open or list their roots. |
| `ki work` | Read the work model in the Cairn store: `status` shows work packages by view from each `_index.md`, `resolve` reads work ids and paths as Summit to Apex sets, and `base` flags change documents whose inputs have moved on. All three are read-only. |
| `ki link` | Print a Markdown link for each roadmap work record you name. |
| `ki kb` | Index and search one registered knowledge base. |
| `ki tokens` | Collect, merge and report the estate's weekly token use as token snapshots. |
| `ki estate` | Preview, apply or roll back moving this machine's checkouts to a tracked estate manifest. |
| `ki mcp` | Install, update, list, roll back and remove versioned MCP server source releases. It does not bind a server into an agent client. |
| `ki git`, `ki markdown` | Check a commit message against the Git message rules, and convert Markdown links between flavours in named files. |
| `ki dev` | For backpack contributors: point an installed backpack at a local checkout and back to its verified archive. |

Your installed binary is the authority on exact grammar: `ki --help`, `ki <command> --help` and `man ki` answer for the version you have.

## Where ki keeps its files

Each location takes the first value that is set in its row:

| Contents | Resolution order |
| --- | --- |
| Data: installed backpacks and MCP source releases | `$KI_DATA_HOME`, then `$XDG_DATA_HOME/ki`, then `~/.local/share/ki` |
| Configuration: your user-scope declarations | `$KI_CONFIG_HOME`, then `$XDG_CONFIG_HOME/ki`, then `~/.config/ki` |
| Cache: recoverable working material | `$KI_CACHE_HOME`, then `$XDG_CACHE_HOME/ki`, then `~/.cache/ki` |
| State: the repository registry, among other things | `$KI_STATE_HOME`, then `$XDG_STATE_HOME/ki`, then `~/.local/state/ki` |

`ki diag --full` prints the values in force. One file lives in none of these: each repository's `.ki.toml`, at its root, travels with the repository, so someone who clones it inherits the same governance without configuring their own machine.

## Update and upgrade

The two refresh commands are not interchangeable.

| Command | Scope | Refreshes |
| --- | --- | --- |
| `ki update` | Your machine | Every installed backpack, and the `ki` executable where `ki` owns it. |
| `ki repo upgrade` | One or more repositories | The backpacks that supply the skills those repositories declare. |

`ki update` advances each backpack to an exact published release, never to whatever a branch holds, so two machines running it land on the same payload, and it refuses any replacement that would drop a capability in use. It replaces the executable only when the installer it ships wrote that installation. A Homebrew installation is Homebrew's to upgrade, with `brew upgrade knowledgeislands/tap/ki`, and a linked development build is yours. `ki update --cli` makes the executable update a requirement, failing rather than quietly refreshing only the backpacks, which is what a script wants.

`ki repo upgrade` stops rather than choosing when a declared skill resolves to two providers, or to none, and refuses a replacement that would remove a capability the repository still declares; all of these refusals come before anything changes. Neither command activates or deactivates a skill. To see whether anything is behind before changing it, `ki backpack outdated` reports and changes nothing, and `ki backpack missing` reports a wanted skill that no installed backpack supplies, which refreshing will never fix.

## Repositories and territories

Repository commands act on the repository you are standing in unless you select others. `--repo <path-or-pattern>` names repositories, `-t <handle>` selects a registered territory, `--estate` every registered repository, `--principals` every territory Capital, and `-f <prefix>` narrows any of these by directory-name prefix, as in `ki repo -t ki -f tools- audit`. The registry that makes this possible is an inventory, not a judgement: `ki registry add` records a checkout's identity and path and applies no repairs.

A territory is found through its Capital. `ki territory list` shows the registered Capitals' handles, `ki territory show -t <handle>` lists the members with each one's declared maturity and its health from the latest audit on this machine, and `ki territory audit` reports every member it cannot resolve, with the repair for each. Repositories can also declare stores beside their Git checkout, such as a source store for material unsuitable for Git; `ki repo store` lists, creates and binds them.

## When a command refuses

`ki` refuses unknown options, ambiguous skills, unsafe paths and managed state it does not recognise, and each refusal names its way out. Most of what `ki` manages is a link between two records, a declaration and its payload or a registry entry and its checkout, so deleting a file that looks stale usually breaks the other half of the pair. Use the commands built to reconcile them: `ki doctor` and `ki repo diag` say what is broken, and `ki repair` and `ki repo repair`, each with a dry run first, mend user and repository links respectively.

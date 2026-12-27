---
title: Agent Environment
description: How the portable MCP inventory, runtime bindings, credential access, context budgets, model purposes, local housekeeping and the radar fit around an agent session.
order: 4
permalink: /docs/skills/agent-environment/
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/keystone/ki-env/references/standard-environment.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The three concerns of the Environment guild and which family owns each'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/environment/ki-env-binding/references/standard-cross-surface-binding.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The portable inventory, client targeting, mcporter and how a host-bound runtime reaches KI servers'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/environment/ki-env-binding/references/standard-runtime-claude-connectors.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'claude.ai connectors as a cloud surface with no local render target'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/environment/ki-env-binding/references/standard-credential-access.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The cached 1Password reader, its stop condition and the rule that a secret never reaches output'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/environment/ki-env-tokenomics/references/standard-tokenomics.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Standing surface, default budgets, attribution and the four model purposes'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/environment/ki-env-housekeeping/references/standard-housekeeping.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Native-memory policy, read-only session sources and separately authorised deletion'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/agentic-ecosystems/ki-radar/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The evidence-backed radar of protocols, organisations, research and models'
    reviewed: '2026-12-27'
---

# Agent Environment

After this page you can keep the setup around an agent session understandable: declare which MCP servers each runtime should reach, let an agent read a secret without prompting you, review what a session carries before it starts work, tidy what agent hosts leave on the machine, and judge a new tool or model before adopting it.

## What it is

The environment is the set of declarations and local controls around a Claude or Codex session, as opposed to the skills a session loads. The Environment guild, led by `ki-env`, splits it into three concerns, each owned by one family lead that keeps every runtime's detail as a reference inside itself.

| Concern | Owner | What it settles |
| --- | --- | --- |
| Tools and access | `ki-env-binding` | Which MCP servers each client reaches, how that reaches the client's own configuration, and how an agent reads a credential |
| Limits | `ki-env-tokenomics` | What a session carries before it starts work, the budgets that hold it, and the model purpose a task calls for |
| State | `ki-env-housekeeping` | What agent hosts leave on the machine: memory, sessions, caches, and how durable learning leaves them |

A fourth thing sits beside the guild rather than in it: `ki-radar`, in the Agentic ecosystems guild, keeps one reviewed radar of protocols, organisations, architectures, research and models, so that choices about the environment are made on evidence.

## How it works

### Tools and access

The portable MCP inventory is one YAML file, `$XDG_CONFIG_HOME/ki/mcp-servers.yaml`, normally `~/.config/ki/mcp-servers.yaml`, unless `KI_MCP_SOURCE` points elsewhere. Each server names the clients it targets and defines either a local command or a URL; secret references can point to 1Password without making a secret part of the declaration. `ki-env-binding` owns that schema and compares each client's native configuration with it: Claude Code and Claude Desktop, Codex, whose renderer merges into the application's own TOML and preserves everything else, and mcporter, the bridge through which a host-bound session reaches KI servers. The claude.ai connectors are a cloud surface with nothing to render locally, so they are recorded as a convention rather than projected. Where a machine renders its configuration through chezmoi, review `chezmoi diff` before an authorised apply.

Credentials follow the same family. When a task separately authorises a 1Password read, the agent reads only through a managed cached reader, never the 1Password command directly: the reader serves each item from a cache kept for a day and uses only the account meant for automation, and if it cannot serve a read the run stops and reports. It is shaped that way because the 1Password tool is built for a person at a keyboard, so an agent calling it directly either interrupts the owner with prompts nobody expected or stalls waiting for one, and fetches the same secret many times; the cache caps the cost at one real read per item per day, and stopping rather than falling back means an agent that cannot get a secret says so instead of finding a less safe way in. A secret's value never appears in output, a report or a tracked file.

### Limits

`ki-env-tokenomics` separates the **standing surface**, the context a session carries throughout (instructions, skill descriptions, tool definitions, relevant settings), from **runtime context**, which grows through conversation and tool results. Selecting only the capabilities a task needs shrinks the first; smaller tool results help the second. The default budgets are 2,500 estimated instruction tokens, 1,000 for the memory index, 4,000 for skill descriptions, five MCP servers and 30,000 overall, and a repository can declare its own under `[skills.ki-env-tokenomics.budgets]`. An overage warns; it is a reason to review, not an instruction to delete. The runtime references read repository files, not the live session, so they cannot establish the effective model, the active tools or what a session actually loaded.

Model choice is stated as a purpose rather than a product name, and `ki-env-tokenomics` owns the four: `fast` for mechanical or bulk work, `standard` for well-scoped default work, `reasoning` for hard judgement and `frontier` for long-horizon autonomous work.

### State

Agent hosts accumulate memory, session transcripts, caches and backups. `ki-env-housekeeping` requires each repository to state an explicit native-memory policy, treats session stores as read-only sources, and routes durable learning into reviewed repository guidance or knowledge-base notes rather than leaving it in a host's memory. Deletion is always a separate, explicitly authorised step.

## How you use it

For the fictional Harbour Atlas island, decide which client needs a server, declare that targeting in the inventory, and audit the source and the matching binding. Preview the supported render, review the change, then restart or reconnect the runtime and confirm its connection separately.

To review what a session carries, run the portable audit, read the runtime evidence and its stated limits, and ask whether each standing instruction and capability earns its place:

```bash
ki repo audit --skill ki-env-tokenomics --repo .
ki tokens --help
```

`ki tokens` measures a week's observed token use as token snapshots. Keep portable guidance short in `AGENTS.md`, put runtime detail in the runtime's own file, and move substantial occasional procedures into skills that load on demand.

### Before adopting a tool

Optional tools on a person's own machine, such as a context-compression proxy or a skill-discovery helper, are a choice rather than part of the model. The same five questions decide every candidate, in this order, because each one can end the evaluation:

1. **Supply-chain provenance.** Who publishes it, from where, and is a release pinned to something immutable? A tool that installs from a moving branch into your agent's path is a standing risk however good it is.
2. **Permission model.** What can it read, and what can it send? Anything sitting between an agent and a model sees every prompt, including whatever was in context at the time.
3. **Runtime fit.** Does it work with the runtimes you actually use, or only with the one its author uses? Multi-runtime claims are common and often thin.
4. **Maintenance.** Is there evidence of sustained upkeep rather than a strong first release? Agent tooling moves fast enough that a six-month gap is usually terminal.
5. **Claimed effects, measured.** Token and cost claims are the reason most of these tools exist and the least often verified. Measure in a contained evaluation against your own traffic; an installed tool, a running proxy and a healthy endpoint together establish nothing about whether your traffic actually goes through it.

For models and protocols, `ki-radar` holds the reviewed evidence: maturity, interoperability, KI stance, benchmark relevance and dated tier candidates. A provider's claim alone does not move anything inward.

## What it provides

One portable declaration of intended MCP access, a clear owner for each runtime projection, secrets that background agents can use without interrupting anyone, a context policy that can be discussed apart from any vendor's current model names, and housekeeping that keeps local state from becoming an unreviewed source of durable knowledge.

## Boundaries

Source, rendered configuration, applied state, activation and runtime health are separate claims, and each needs its own evidence. A runtime on one host does not assume access to another host's loopback bridge. Tokenomics reports change no configuration and select no model. The radar installs nothing and sets no runtime default. Housekeeping findings do not authorise capture or deletion, and the credential rule grants access to nothing a task has not separately authorised.

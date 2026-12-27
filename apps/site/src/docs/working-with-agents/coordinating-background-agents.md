---
title: Coordinating Background Agents
description: Why the agent you talk to hands every real task to background agents, how those agents run and report, how findings and recommendations reach you, and how an uncertain recommendation is checked by a blind review first.
order: 3
permalink: /docs/working-with-agents/coordinating-background-agents/
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-coordination.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The responsive coordinator, its three hard rules and its turn budget'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-reporting.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The reply forms, the owner report, findings and how they are carried'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-queries.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The query cap, confidence, the masked blind review, lifting, disagreement, challenge and the split rule'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-unattended.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Unattended windows: the grant, entry and what never lifts'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/agentic-ecosystems/ki-delegation/references/standard-background-runs.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Background runs on the subagents of the agent host: the run packet, the brief, progress lines, authority tiers, concurrency, waking and monitoring'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/agentic-ecosystems/ki-agentic-bots/SKILL.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Bots on an agent host keeping background work with their own subagents'
    reviewed: '2026-12-27'
---

# Coordinating Background Agents

After reading this page you can run a conversation with an AI coordinator that keeps several pieces of work moving in the background, still answers you within one short turn whenever you speak, and tells you how much weight to give each recommendation it puts in front of you.

## The principle

The agent you talk to does not do the work itself. It hands every real task to a background agent, then goes back to listening. Three rules follow, and they are hard rules:

1. **The coordinator never does the substantive work.** It dispatches, decides things with the owner and reports. Nothing else.
2. **Every task goes to a background agent.** That agent is a subagent of the session's own agent host, such as Orca, Claude Code or Codex, working within the repositories the work package names. It is never another session, and it keeps going whatever happens to the conversation that launched it where the host allows.
3. **Your message never interrupts work in flight.** It steers: the coordinator folds it into the running and queued work and answers you straight away. A background agent stops only when you name it and say stop.

The reason is simple. If the coordinator is busy reading files and running builds, you wait. If it only dispatches and reports, it is always free to answer you, and nothing you say can accidentally cancel half-finished work.

To stay responsive the coordinator keeps each turn small: at most five tool calls before it comes back to you. A one-line mechanical fix in its own package is bookkeeping it may do itself; anything that needs judgement goes to an agent.

A session becomes a coordinator only when you open it as one on a named package. A repository that declares `ki-coordination` makes the method available; it does not turn every session in it into a coordinator. A bot, a standing actor on an agent host that wakes, works and mails other bots by name, keeps its own background work with its own subagents in the same way, under `ki-agentic-bots`.

## How a background agent runs

The coordinator writes each background agent a short **brief**: the task, the repository, numbered steps, how to verify, where to report, and one authority footer saying what it may do. The brief and the agent's report live in the run's own temporary folder, its **run packet**, outside every repository, never in the work package. When the report comes back, the coordinator places each outcome in the change document it belongs to and copies each question across whole, so the packet can go.

- **Progress.** While it works, an agent shows its progress through its host, with `milestone:` for something worth a line to you, `blocked:` when it stops for something it cannot settle, and `failed:` when it cannot finish.
- **Authority.** The footer sets one of four tiers: none, for local commits only; push, for pushing finished work under the standing push rule; prune, for deleting closed records a cited decision approves; and release, for the named release calls only. Where a brief's body and its footer disagree, the footer wins. No footer allows force-pushing, skipping hooks, approving its own work, or posting anything in your name outside your own repositories.
- **Length.** An agent works for about a hundred tool calls or one compaction. At that point it writes a state file and reports, and the coordinator starts a fresh run from it. An agent that ends without a report has failed and is never counted as finished.
- **Concurrency.** Independent units, touching no file another unit in flight touches, run side by side. Units that touch the same files run one after another, and a repository has one build running at a time.
- **Waking.** The host's notice that an agent has finished, failed or is blocked is what wakes the coordinator. It never waits or polls in the foreground. After an interruption it checks with the host which agents are really still running before it says anything is.

## The report you read

When a unit of work ends, the coordinator sends one **owner report**, with its sections in a fixed order:

- **Done**: what finished, with any failure named beside it rather than hidden.
- **In Progress**: what is still running or waiting, and on whom.
- **Findings**, only while you have asked for one: what you asked to have looked into.
- **Queries**: each decision it needs from you, at most three at a time, most critical first. Each has a short tag, enough context to decide without reading anything else, the question in one sentence, and lettered options with the recommended one first, its confidence and its reason.

The report closes with a reply block you can copy and edit: one line per query, its tag, the recommended letter and its confidence. You answer by speaking, by tag, in order or with a bare letter. The coordinator reads your answer back and applies it to the change document before it launches the work the answer allows.

Every other reply, an answer, an acknowledgement, a progress line, is plain conversation with no headings. Nothing shortens an owner report: no output style or communication level may drop a section or a query.

## Findings

When you ask the coordinator to find something out, the answer is a **finding**: a survey, a comparison, a table or a short answer that informs a judgement you have still to make. Only your request makes a finding; an agent's own observations stay in Done or become queries.

Each finding has a stable tag in capitals, so you can settle it in speech, and opens with three lines before any table:

| Line | What it says |
| --- | --- |
| **Goal** | the question asked, in your words where they exist |
| **Scope** | what was looked at and what was not, in one line |
| **As of** | when the facts were last checked |

The first report to give a finding gives it in full. Every later report carries it in one line, its tag, its answer in brief and the reply that first gave it, until you acknowledge it. A mark or the passing of time does not settle it. Between reports it lives in the run packet of the run that made it, never in the package. A finding raises queries; it does not replace them, and answering its queries does not settle it.

## Confidence on every recommendation

Every recommendation carries a confidence level and a one-line reason:

| Level | Read it as |
| --- | --- |
| High | The evidence was checked directly and the course is safe to take on the agent's word |
| Medium | The course looks right, but something it rests on is inferred or untested |
| Low | A judgement call, offered to start the conversation rather than to end it |

One rule keeps the scale honest: a course that deletes, publishes or otherwise cannot be undone is never raised to high on claims the agent has not verified itself.

## The blind review

Before a query reaches you, every medium- or low-confidence query, and any high-confidence one whose recommended course destroys, deletes or publishes, goes to one **blind review**.

- The reviewer is a separate background agent on the strongest model available, at high effort. Where independence matters it runs on a different AI product from the one that wrote the question, so the two do not share the same blind spots.
- The review is **masked**. The reviewer gets the context and the question, with the options in no particular order. It is not told which option was recommended, how confident the first agent was or why, and it never reads the change documents or reports where the recommendation is written.
- The reviewer is free to **challenge** earlier decisions. A review exists to catch the case where the work has gone down the wrong avenue, so it must not simply defer to what was decided before. A challenge is shown to you, and nothing acts on it until you answer.

What happens next depends on the answer:

- **The reviewer agrees.** The confidence goes up one level and its reason begins "reviewed", so you can see the check happened. Agreement that rests only on an earlier decision earns no lift.
- **The reviewer disagrees.** The confidence stays where it was, its reason begins "review disagrees", and both views are shown to you side by side.
- **Still below high after review.** The question is split into smaller parts, each answerable with one instruction, so the parts the agents are sure of are not held up by the part they are not.

No question ever marks more than one option as recommended.

## When you step away

You can give the coordinator an **unattended window**: an end time, the work it may do, what it may not do and the words that stop it. Before you leave it writes the plan into the change document, records where every repository stands and shows you the plan; then it starts without asking again. During the window it never treats silence as consent: a question it cannot answer waits for your return. Force-pushing and skipping hooks are never allowed, whatever the window grants. When the window ends it stops launching, lets running agents finish and gives you a report of everything since you left.

## What this gives you

- A conversation that answers you in seconds, even while hours of work run underneath it.
- Work that keeps going if the conversation that launched it closes.
- A single, predictable report shape, with every decision you owe in one place and a confidence you can read at a glance.
- Recommendations that have survived someone trying to disagree with them, rather than an agent agreeing with itself.

The [next page](/docs/working-with-agents/roadmap-lifecycle/) follows a single roadmap record from capture to closure.

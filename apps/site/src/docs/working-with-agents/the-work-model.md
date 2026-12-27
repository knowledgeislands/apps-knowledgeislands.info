---
title: The Work Model
description: Work is the unit, not the conversation. Who holds a piece of work, how it passes between people and agents with send and receive, and the six states it can be in.
order: 1
permalink: /docs/working-with-agents/the-work-model/
sources:
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-coordination.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Work as the unit, worker and supervisor, the six states and the two moves, the receive words, the heartbeat and stuck, and sends as commits'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-holds.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'Draining as an activity rather than a state, and a session resting while its work stays where it lies'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-coordination/references/standard-mark.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The mark as the start of the next Summary, and what the work does at it'
    reviewed: '2026-12-27'
  - repository: knowledgeislands/ki-agent-backpack
    path: skills/work/ki-work-package/references/standard-work-package.md
    ref: 3963c00e08d4e8db9a908c0b99897f0d90780afc
    governs: 'The work tree, levels of work and the cascade down it'
    reviewed: '2026-12-27'
---

# The Work Model

After reading this page you can look at any piece of work and say who holds it, whose move it is next and what state it is in, without opening a chat transcript or remembering a conversation.

{% figure "work-model", "The work lives in its package and its Git history; the supervisor and worker pass it between them with send and receive." %}

## The idea in one sentence

The unit is the piece of work, not the conversation about it. A session is only the channel through which someone works on a piece of work for a while; the work itself is written down in Git, so it outlives every session, every machine and every model.

That one choice changes how everything else feels. You can close a session, switch from one AI tool to another, or move to a different computer, and the work is still exactly where you left it.

## Who is involved

Every piece of work passes between a **worker** and a **supervisor**:

- the **supervisor** directs the work, answers its questions and decides when it is good enough;
- the **worker** does the work and reports back.

The roles describe a relationship, not a kind of being. A person or an AI can fill either one, and the roles are relative. For the work you own, you are the supervisor and the session coordinating it is the worker. For a background run, that same coordinating session is the supervisor and the run is the worker. A coordinator is therefore a worker to you and a supervisor to its runs at the same time. The **holder** is whoever the work lies with right now; it follows from the state and the two roles, and nobody sets it by hand.

## Levels of work

Work comes in levels. A territory's top-level work, its State of play, coordinates everything else in that territory. Beneath it, a tree of work packages holds Projects, regular work that recurs, and smaller strands, each package naming its parent. A single roadmap record is the smallest unit: when it is taken up it is pulled into a package and worked there. Work cascades down the tree and stays down: delegate down, do it yourself if there is nobody below, and send only a decision beyond your remit back up.

## The six states

At any moment a piece of work is in exactly one of six states:

| State | When |
| --- | --- |
| With worker | the worker, or one of its runs, is working on it |
| Handoff to supervisor | the worker has sent it to the supervisor, who has not yet received it |
| With supervisor | the supervisor has received it and owes the next move |
| Handoff to worker | the supervisor has replied, and no session has picked the reply up yet |
| Handoff to `<target>` | it waits on other work, a run or a named person |
| Finished | it is closed |

Only the supervisor's receive is set by hand. Every other state follows from where the work's items lie, so that anyone reading the package can tell whose move it is.

There is no "on hold" state. A piece of work that can move now is in one of the first five states; work that can only move from some later date leaves the package and goes back to the roadmap as a dated checkpoint, to be pulled in again when its day comes. That keeps every open package honest about what it is waiting for.

## The two moves

Only two moves exist, and only the holder may make either. To **send** puts the work into a handoff to its target. To **receive** takes it out of the handoff and makes it yours. The supervisor receives with a short word: `with me`, `ack`, `got it` or `seen`. A message sent while the worker is busy is a steer: it changes the direction and moves nothing. `finish` moves the work to Finished.

Every send is a commit of the package whose subject carries the move, so Git is the logbook. Reading the history of a piece of work is reading the history of its moves, and a recap reads that history rather than a transcript.

## Draining and resting

When you say `pause` or `done for now`, the worker **drains**: it lets anything about to finish finish, stops everything else at a safe point, launches nothing new, and commits and pushes everything it touched. Drain is an activity, never a state. The work itself stays in the state it was in, every open change stays open, and every open question stays where it is until it is answered or withdrawn. Nothing is set aside to make the package look tidy.

A session may then simply **rest**, waiting for your next message. Resting belongs to the session, not to the work: the package keeps its state, and a new message or `resume` wakes the session to carry on.

## Heartbeats and stuck work

While work lies with a worker, the worker gives a short timed update whenever it launches something and whenever a run finishes. A worker's item that has neither moved nor sent an update for ten minutes is shown as stuck. Nobody sets that flag; it follows from the silence. Work waiting on you is never stuck, only older, so your view lists the oldest first.

## The mark

The **mark** is a timestamp you move, by saying `mark`, that starts the window of the next Summary. At the mark the coordinator checks every repository is level with its remote, applies your decisions, prunes the package and commits it. Open questions, open records and running agents carry forward past the mark; it never drops or hides them.

## What this gives you

- One answer to "whose move is it?" at every level, from a single record to a whole territory.
- Work that survives sessions, tools and machines, because it lives in Git rather than in a chat.
- An owner who can step away and come back to a clear list of what is waiting on them, oldest first.

The next page, [the work package](/docs/working-with-agents/the-work-package/), shows where all of this is written down.

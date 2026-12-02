# 00 · Read me first

For the Builder of <FILL: project name, exactly as Brandon says it>, who has no memory of the planning. `AGENTS.md` holds the rules of work; this folder holds the project. Where the kit is silent, make the better call and log it.

## Reading order

1. `AGENTS.md`
2. This file
3. `kit/shared/`: `HOUSE-RULES.md`, `quality-bar.md`, `status.md`, `openers.md`, `closing-blocks.md`, copied at Phase 0
4. `kit/01-BRIEF.md`: what is built, what Brandon receives at the end, and for a film how it plays, cuts and sounds
5. `kit/02-SUBJECT.md`: <FILL: what it settles, e.g. the world, the characters, the scenes or screens>
6. `kit/03-METHOD.md` to `kit/09-QA-GAUNTLET.md`, in number order
7. `kit/PROGRESS.md`: your memory
8. `kit/addenda/`: every change made after the kit was written
9. <FILL: any other record to read before Phase 0, e.g. a spike or reference notes; otherwise delete>

`kit/10-KICKOFF.md` is for Brandon. You do not act on it.

## Which file wins

The first that covers the topic wins (`studio-workflow` README):

1. What Brandon says in the chat today.
2. `kit/shared/HOUSE-RULES.md`, then the rest of `kit/shared/`.
3. The kit: the newest addendum in `kit/addenda/` first, then the table below.
4. Anything an assistant came up with.

| Topic | The file that wins |
| --- | --- |
| Any number, id, name or file path | <FILL: config file path> |
| Rules of work: memory, waits, stops, statuses, git | `AGENTS.md` |
| What the film or experience shows, and in what order | `kit/01-BRIEF.md` |
| What a thing is, what it looks like, what moves | `kit/02-SUBJECT.md` |
| How a picture should look | The approved picture, then `kit/04-LOOK.md` |
| A point listed as settled in the config | The kit. On that point it beats the approved picture |
| How a part is made | `kit/03-METHOD.md` |
| Whether something passes; the quality clock | `kit/shared/quality-bar.md`, then `kit/07-QUALITY-BAR.md` |
| What happens in which phase | `kit/08-BUILD-ORDER.md` |
| A measurement of this workspace | Your own Phase 0 record |

- Words and an approved picture disagree: the picture wins. <FILL: any tie-break between approved pictures; otherwise delete>

## Working protocol

1. Check stop condition 1 in `AGENTS.md`.
2. Fetch and merge. Read `kit/PROGRESS.md`, every addendum and `kit/shared/`. Post the opening status.
3. Work the current phase of `kit/08-BUILD-ORDER.md`: re-read its "Read first" files, do its steps, verify its gate with evidence.
4. At a gate: log, commit, push, publish, post the status, and go on without waiting unless `AGENTS.md` says stop.

## Vocabulary

| Word | Meaning |
| --- | --- |
| Scene | One part of a film. In a game or app, one screen, level or character (`kit/shared/quality-bar.md`) |
| Unit | A piece that gets its own quality rounds. The list is `units` in the config: <FILL: the units> |
| Part | One thing that can be built on its own, listed in <FILL: parts register path> with the units that use it |
| Stand-in | A placeholder part. Never shipped |
| Fallback | A simpler finished technique for a part. `kit/03-METHOD.md` |
| Key | One approved picture, listed in `keys` in the config |
| Round | One pass of build, checks, scoring and fixes on one unit |
| Open item | Something still wrong when its loop ended. Logged and reported, never called a pass |
| <FILL: each project term, one row each> | <FILL: its meaning> |

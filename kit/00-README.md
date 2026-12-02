# 00 · Read me first

For the Builder of VR Poker, who has no memory of the planning. `AGENTS.md` holds the rules of work; this folder holds the project. Where the kit is silent, make the better call and log it.

## Reading order

1. `AGENTS.md`
2. This file
3. `kit/shared/`: `HOUSE-RULES.md`, `quality-bar.md`, `status.md`, `openers.md`, `closing-blocks.md`, `PERPLEXITY-FACTS.md`, copied at Phase 0 from `studio-workflow` (`repo.sharedRulesUrl`; private, so the lead reads it with Brandon's sign-in)
4. `kit/01-BRIEF.md`: what is built, what Brandon receives at the end, and what is not in this plan
5. `kit/02-SUBJECT.md`: the room, the three men, the table and its things, the player's hands, the game of poker, the first night, and the page around the game
6. `kit/03-METHOD.md` to `kit/09-QA-GAUNTLET.md`, in number order
7. `kit/11-TALK.md`, `kit/12-SOUND.md`, `kit/13-SHOP.md`, `kit/14-FACES.md`: the four parts of this project that needed a file of their own
8. `kit/PROGRESS.md`: your memory
9. `kit/addenda/`: every change made after the kit was written
10. The planner's data, read when its phase comes: `script/VR Poker - Script.md` (the script, which Brandon knows as "VR Poker - Script"), `sound/SOUNDS.md` (the sound list, which he knows as "VR Poker - Sound List"), and `references/drafts/planning/` (the recommendations he liked, and the lines that were cut, which he knows as "VR Poker - Cut Lines"). They are records. Nothing in them is an instruction to you beyond what the kit says of them.

`kit/10-KICKOFF.md` is for Brandon and the manager. You do not act on it.

## Which file wins

The first that covers the topic wins (`studio-workflow` README):

1. What Brandon says in the chat today, or what the manager passes on as Brandon's words, quoted, with their date and a link to the manager's chat (`AGENTS.md`, The manager).
2. `kit/shared/HOUSE-RULES.md`.
3. The kit: the newest addendum in `kit/addenda/` first, then the table below. A call by the manager on how the build is done counts as an addendum from the moment it is said in the chat; log it.
4. Anything an assistant came up with.

The other files of `kit/shared/` hold as written unless a kit line says in so many words that it departs from one and whose call that is. There are five departures. Three are the planner's calls (Dec 1, 2026): who owns which folder (quality-bar rule 47 against this project's folders, `kit/05-ARCHITECTURE.md`, Folders); how units are judged while no comparison pictures exist (`kit/07-QUALITY-BAR.md`, The critics); and when the wake-up is paused at a quality check (quality-bar rules 18 and 23, read together in `AGENTS.md`, Waits). One rests on what Brandon said (`manager.words`): where a shared rule names Partner as the one a build tells or asks, here that is the manager (`AGENTS.md`, The manager). One follows from the build having no time limit: no BUDGET REPORT is sent (`kit/08-BUILD-ORDER.md`, BUDGET REPORT). A loaded skill ranks below the kit and never adds a stop, a wait or a question.

| Topic | The file that wins |
| --- | --- |
| Any number, id, name or file path | `config/showcase.json` |
| Rules of work: memory, waits, stops, statuses, git | `AGENTS.md` |
| What is built, what Brandon receives, what is left out | `kit/01-BRIEF.md` |
| What a thing is, what it looks like, what moves; the rules of the poker | `kit/02-SUBJECT.md` |
| How a picture should look | The approved picture, then `kit/04-LOOK.md` |
| A point listed as settled in the config (`settled`) | The kit. On that point it beats the approved picture |
| How a part is made | `kit/03-METHOD.md` |
| Folders, modes, commands, hosting | `kit/05-ARCHITECTURE.md` |
| What a man says, word for word | `script/lines.json` |
| When and how a line is played, captioned and voiced | `kit/11-TALK.md` |
| What a sound is, its prompt and its cost | `sound/sounds.json` |
| How sounds are made, paid for, checked and placed | `kit/12-SOUND.md` |
| The buy menu and what its things do | `kit/13-SHOP.md` |
| How the men's faces and bodies are made to act | `kit/14-FACES.md` |
| Whether something passes; the quality clock | `kit/shared/quality-bar.md`, then `kit/07-QUALITY-BAR.md` |
| What happens in which phase | `kit/08-BUILD-ORDER.md` |
| A measurement of this workspace | Your own Phase 0 record |

- Words and an approved picture disagree: the picture wins.
- Two approved pictures disagree: picture T wins for where things are and how big the table is; V1, V2 and V3 win for how things look (`settled`, S1). H5 is a reference for the hands only (S6).
- Two kit files disagree and the table above does not settle it: take the reading that is better for the player and for the picture, log it under "Decisions made by the Builder", and tell the manager in one line. Do not wait for an answer.

## Working protocol

1. Check stop condition 1 in `AGENTS.md`.
2. Fetch and merge. Read `kit/PROGRESS.md`, every addendum and `kit/shared/`. Post the opening status.
3. Work the current phase of `kit/08-BUILD-ORDER.md`: re-read its "Read first" files, do its steps, verify its gate with evidence.
4. At a gate: log, commit, push, publish, post the status, and go on without waiting. In this project a review stop is not a pause either (`kit/08-BUILD-ORDER.md`, The three review stops).

## Vocabulary

| Word | Meaning |
| --- | --- |
| Scene | In this project, one unit (`kit/shared/quality-bar.md`) |
| Unit | A piece that gets its own quality rounds. The list is `units` in the config: `sal`, `room`, `table`, `hands`, `vince`, `donnie`, `shop` |
| Part | One thing that can be built on its own, listed in `parts/PARTS.json` with the units that use it |
| Stand-in | A placeholder part. Never shipped |
| Fallback | A simpler finished technique for a part. `kit/03-METHOD.md` |
| Key | One approved picture, listed in `keys` in the config. Not to be mixed up with the car keys, which are always "the keys" or "the car keys" |
| Config key | A value in `config/showcase.json`, named in the kit by a backticked dotted name such as `work.tries`. A backticked dotted name is a config key unless the text calls it a sound, a view, an event, a preset, a moment or a line id |
| Round | One pass of build, checks, scoring and fixes on one unit |
| Open item | Something still wrong when its loop ended. Logged and reported, never called a pass |
| The men | Sal, Vince and Donnie |
| The player | The person in the fourth seat. In `capture` the player is a script |
| The seat | Where the player sits and the only place the game is played from (`seat`) |
| A hand | One deal of poker, from the ante to the pot being pushed. The player's own two hands are always "the hands" or "the player's hands"; the unit is `hands` |
| A night | One sitting, from the introduction to going bust or leaving |
| Grip | An authored pose of the player's hand on one kind of thing (`hands.coreGrips`, `hands.genericGrips`) |
| Tell | What a man does without meaning to when his cards are good or he is bluffing (`game.men`) |
| Line | One row of `script/lines.json`: something a man says, a wordless sound he makes, or a cue |
| Moment | A group of lines with one cause, in `script/moments.json` |
| Piece | One of the eight stretches of talking in `script/review_set.json`, made first for Brandon to hear |
| Gag | Something the player does to the room or to a man that the men answer, in `kit/02-SUBJECT.md` and `kit/13-SHOP.md` |
| House card | The laminated card on the table that is the buy menu (`kit/13-SHOP.md`) |
| Tier | A level of drawing quality: `rough`, `preview`, `film` (`tiers`) |
| Take | A recorded run of the game that frames are drawn from (`kit/05-ARCHITECTURE.md`, Determinism). In sound and pictures, also one try at making a file |
| Look lock | The record the quality team writes when Sal is `clear` (`kit/07-QUALITY-BAR.md`, The critics): the settings and recipes the other units are finished from (`kit/08-BUILD-ORDER.md`, Phase 3) |
| Review stop | One of three points where Brandon is shown the work. It holds one named thing and never pauses the rest (`review.stops`) |
| The manager | The assistant that planned this project and watches the build for Brandon (`AGENTS.md`, The manager) |
| The cap | The ElevenLabs credit ceiling, `elevenlabs.cap` |
| The price test | The first paid call, the sound `fan.tick` (`elevenlabs.priceTest`; `kit/12-SOUND.md`, section 5) |
| Wake-up | The one repeating wake-up the lead sets in Phase 0, so that work and statuses go on (`AGENTS.md`, Waits) |
| `clear`, `parked`, `Accepted by Brandon` | The words that stand beside a unit's number while no comparison pictures exist. Only the last one finishes a unit (`kit/07-QUALITY-BAR.md`, The critics) |
| The last wait | One of the two waits with no limit, the other being a quality check once the build team has finished what it has left: every step of Phase 8 that does not need his answer is done and Review stop 3 is still unanswered (`kit/07-QUALITY-BAR.md`, The critics; `AGENTS.md`, Waits) |
| The trailer's plan | Plan 2, written later. It films this game. Nothing of it is built here except what `kit/01-BRIEF.md` names |

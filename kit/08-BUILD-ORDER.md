# 08 · Build order

Project: <FILL: project name, exactly as Brandon says it>. Kind: <FILL: film | game | interactive 3D piece (also gets a film) | app or site>.

Work the phases in order, marking each in the Phases table of `kit/PROGRESS.md` (format: kit/shared/status.md). A phase ends when every gate line is met with evidence: run `npm run gate -- --phase N`, mark it `done`, commit, push, deploy, deliver the status, start the next phase. A status or a question is never a pause [HOUSE-RULES 7].

Build work has no hour cap; the only clock is the quality clock [HOUSE-RULES 3; kit/shared/quality-bar.md, rules 6 to 10]. A phase has a limit only where Brandon stated one.

How a gate line is met:

- Publish or push: done, or the failure logged; after Phase 0 neither holds the build.
- Machine check: green, or logged as a severe open item after <FILL: number of fix attempts> attempts. The parts check is met only when green; a stand-in is ended with its fallback, never logged.
- Quality: by kit/shared/quality-bar.md only, never by "rounds ran out" [HOUSE-RULES 3, 3c].
- Sound: exists, or the log says why not; it never holds a gate.
- Record: written; a failed lookup records `not found` and what was tried.

Statuses: kit/shared/status.md; HOUSE-RULES 2 to 7, 5a. Waiting on Brandon: HOUSE-RULES 22, 23.

## Before Phase 0, in every task

1. Fetch and merge the build branch. Read `AGENTS.md`, `kit/00-README.md`, `kit/PROGRESS.md`, `kit/addenda/` and `kit/shared/`. Run `npm run clock -- --start` if it exists.
2. Carry on from the state in `kit/PROGRESS.md`: `complete` follows the stop rule in `AGENTS.md`; an extension, review round or quality check resumes after its last logged step; a review waiting for Brandon builds nothing and re-delivers its block.
3. Deliver the opening status. Never redo a `done` phase. Pick up running jobs, agents and open review items.

## Phase 0 · Ground truth

1. Check the opener and switch to its mode (kit/shared/openers.md).
2. Copy `HOUSE-RULES.md` and the whole `shared/` folder from studio-workflow into `kit/shared/`. Record its commit in `kit/PROGRESS.md`. If the fetch fails, use the repo's existing copy and say so.
3. Write `in progress` under Build and push. If the push fails twice, stop as `AGENTS.md` says.
4. Build `npm run clock` and `npm run look`.
5. Prove a delivered message carries attached screenshots and video; measure the largest file each hand-off way carries. Deliver the first status.
6. Record the workspace, versions and callable tools; run `npm run caps`; confirm `ffmpeg`; record whether the repo is private and the sound budget [HOUSE-RULES 17].
7. Test whether a sandbox agent can clone, return a video and push, and the largest image a reviewer sees unscaled.
8. Scaffold the config, seeded random, sampler, frame interface and `capture` mode, with a test scene as heavy as the project's heaviest scene. Build the remaining Phase 0 helper commands and run `npm run budget` and the cross-machine PSNR test.
9. Run the quality scale test in kit/shared/quality-bar.md, rule 37. It never blocks the build.
10. Deploy and record the address in `kit/PROGRESS.md` and `README.md`.

<FILL: project-specific Phase 0 steps>.

Brandon receives: <FILL: e.g. first status with the approved contact sheet and the test-scene still>.
Gate: a push succeeded; `kit/shared/` copied with its commit; records, delivery test and PSNR logged; deployed or reason logged; <FILL: machine checks>.
Review stop: <FILL: yes or no>.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## Phase 1 · The rough cut

Builds: <FILL: films: music map, shot plan, cut list, rough cut on the real music. Apps and games: screen flow or level plan, with item sheets>.

Brandon receives: <FILL: e.g. low-resolution rough cut and the review page link>.
Gate: <FILL: deliverable checks>; the rough cut is on the review page and a status was delivered.
Review stop: <FILL: yes or no>.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## Phase 2 · Engine and blockout

Builds: the whole product end to end on stand-ins; only <FILL: what is real at blockout, e.g. cameras, timing, layout> is real. Every part listed as `stand-in`; remaining helper commands built.

From here two teams work at once; the lead builds nothing (quality-bar.md, rules 46 to 49). Sound starts now.

Brandon receives: <FILL: e.g. blockout preview of the whole film, or the live address with stand-ins>.
Gate: <FILL: machine checks>; the blockout plays from the deployed address; every part registered; judged list written.
Review stop: <FILL: yes or no>.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## Phase 3 · The look sample (quality team)

The quality team takes <FILL: look sample unit, and why it holds most of what the project shares> toward the bar. The build team does not wait; Phase 4 runs alongside. The quality clock starts when the first scene has no placeholder [quality-bar.md, rule 8]. When the sample reaches 7, or a quarter of the quality hours are used, the quality team spreads to every unit [quality-bar.md, rule 50].

It writes "Look lock" in `kit/PROGRESS.md`: settings, what worked and its cost, recipes for <FILL: what later units need>.

Brandon receives: <FILL: e.g. the look sample beside its approved picture, and a short clip>.
Gate: comparison images committed; "Look lock" written; score and faults in `kit/FAULTS.md`.
Review stop: <FILL: yes or no>.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## Phase 4 · The remaining units (build team)

Builds: <FILL: remaining units in order, which run in parallel, and dependencies>. No unit is marked finished while quality hours remain [quality-bar.md, rule 54].

Brandon receives: <FILL: e.g. each unit's screenshots beside its approved picture as it lands>.
Gate: every unit built with no stand-in left; parts check green for those units; a comparison image for every key.
Review stop: <FILL: yes or no>.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## Phase 5 · The whole product

Builds: one whole <FILL: film | app | game | piece>, no stand-in path left, sound finished. Films: cuts on the beat, continuity, one grade. Apps and games: one visitor pass on wide, phone and tablet; shipped size fits the host. Then the build freezes [quality-bar.md, rule 52].

Brandon receives: <FILL: e.g. preview of the whole film, or the live address>.
Gate: <FILL: checks>; freeze logged; the product opens from the deployed address.
Review stop: <FILL: yes or no>.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## A review round

At a review stop, log Brandon's notes in his words as severe faults [quality-bar.md, rule 43]. Deliver a status listing them and the order of work; it is not a question. Work them, then re-deliver the review block with one line on what changed.

## After the review

Log his approval in his words with the date, and his choices (<FILL: e.g. soundtrack, probe results>), then carry on. A review item never causes a second stop; one not done is listed in the final block.

## Phase 6 · Quality finish and delivery

1. The quality team finishes on the frozen build; the last round, in motion, gives the final scores [quality-bar.md, rules 53, 18 to 27; HOUSE-RULES 3c].
2. Films: ask resolution and render host, check fine detail first [HOUSE-RULES 8 to 10], render With Prompt and Without Prompt, portfolio loop and screenshot [HOUSE-RULES 11 to 15].
3. Deploy, run the deploy check (HOUSE-RULES, Repos), open the live address signed out. Films: while the final film renders, make the public review page new from `review/`, final film on top, published and opened signed out (HOUSE-RULES, Portfolio Live link).
4. Run `kit/09-QA-GAUNTLET.md` and record the evidence. <FILL: number of gauntlet passes>.
5. Write `README.md`: addresses, MacBook Pro render steps, deploy, credits.
6. Send the portfolio package (HOUSE-RULES, Portfolio Live link). Write `complete` under Build.

<FILL: project-specific delivery steps>.

Brandon receives: <FILL: the delivered files, named per HOUSE-RULES 12 to 14, and the addresses>.
Gate: final scores from the frozen build; gauntlet evidence; files delivered with measured sizes; signed-out check done.
Review stop: no.
<FILL (Brandon's words, with date): a limit on this phase, only if he stated one; otherwise delete this line>

## REVIEW

kit/shared/closing-blocks.md, REVIEW. Pictures: <FILL: what to show at this project's review stop>.

## BUILD COMPLETE

kit/shared/closing-blocks.md, BUILD COMPLETE, with the frozen build's scores. Pictures: <FILL: what to show>.

## BUDGET REPORT

Only when a limit Brandon stated is reached (kit/shared/closing-blocks.md). Quality hours used up below 7 use the quality check instead.

## Extensions

kit/shared/closing-blocks.md, EXTENSION. Log each step number and push, so a later task resumes. Extension limit: <FILL (Brandon's words, with date): a limit he gave for the extension, or "none stated">.

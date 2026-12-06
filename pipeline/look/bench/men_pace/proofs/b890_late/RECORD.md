# B890 (3) rule (a): the touch comes later when the way in is too long for 60 mm a tick

Written Dec 5, 2026, 12:00 PM MT. Branch `agent/rough-bodies`.

- Code commit: `ca8173bcf038a694b952d627f8e9b96e23637908` (`src/scenes/men/reach.ts`, both `man.ts`, the tests).
- The count's tool: `late.ts` here, commit `0347b9f8a7127611a6e3b7a0f0e388094e4113c2`.
- The tree the four files `{rough,film}_night_first_2_1987_3.{tsv,txt}` were written from:
  `08c6e6e5d7c380601c11b50ab94a9610ef1165f5`, the only commit of `scratch/men-rule-a-on-table-6a54a970`
  (pushed): `0347b9f8` merged with the table's `6a54a9704f54e465e90ce662b4f48cdf2dc44da3`, `git status --short`
  empty when they were written. It is not a join and not for joining. Why a scratch tree: the rule reads the
  place of the highest stack of a move (`mvTx, mvTy, mvTz`), which the table's builder stamps at `6a54a970`;
  that line is not on this branch. One conflict in the merge, `src/scenes/men/holds.measured.json`: this
  branch's side kept.
- Rebuild (on that tree): `npx tsx pipeline/look/bench/men_pace/proofs/b890_late/late.ts pipeline/look/bench/men_pace/proofs/b890_late/rough_night_first_2_1987_3 rough 2 1987 3` (and `film`).
- The nights: `night.first`, seeds 2, 1987, 3, to the night's end (ticks 70,864 / 120,390 / 101,226, the same
  three lengths as before the rule), LIST READ (`readTheList()` before `startNight`), the list of `08c6e6e5`.
  292,477 ticks a wrist, 584,960 drawings.
- `stand_in_for_the_tables_line.patch` was used for measuring before the table's line came; no number below
  is from it.

## The rule as built (STATED; the code is the commit)

- The way counted: from the wrist of the man's home pose to the wrist at the first touch of the move's
  highest stack. `late = max(0, ceil((way + 35 mm) / 60 mm) - (first + 1))`, `first` the clip's own step of
  its first touch. 35 mm is the slack for a wrist that does not start exactly at home (see below).
- The action begins on the same tick. Up to the touch the clip's steps 0 to `first` are spread over
  `first + late` drawn steps; after the touch every step of the clip is drawn `late` steps later; the clip's
  last `late` steps are not drawn (the hand stands at home in them: Vince's push clips have 3 such steps,
  Donnie's 1).
- The giver answers the stack's touch and letting go `late` steps (4 ticks a step) later, by the same closed
  form, so the stack stands until the hand is at it.
- NOT moved by this commit (STATED from reading `src/sound/system.ts` lines 186 to 198): the money's sound
  `money.push` is keyed to the game's happening, not to the hand's touch. Whether it is to be re-keyed is the
  sound's owner's and the lead's.

## MEASURED: pushes whose first touch is late (three nights, the tool's count)

| | pushes | late | by 1 step | by 2 | by 3 | their stacks | late by more than the clip's standing end |
|---|---|---|---|---|---|---|---|
| Vince, rough | 128 | 10 | 7 | 3 | 0 | 15 | 0 |
| Vince, film | 128 | 10 | 7 | 1 | 2 | 15 | 0 |
| Donnie, rough | 174 | 21 | 21 | 0 | 0 | 26 | 0 |
| Donnie, film | 174 | 21 | 21 | 0 | 0 | 26 | 0 |

- Vince by clip (rough): push-a-bet.1 x4, push-a-bet.3 x2, push-a-bet.2, call.2, raise.1, raise.2 x1 each.
  The two longest ways, 324.3 mm rough / 325.2 mm film (seed 1987 tick 61600, seed 3 tick 23128), are
  stacks the table makes at his hand's place in the air (pulled out for the push).
- Donnie by clip (both tiers): push-a-bet.2 x16, call.2 x3, call.1 x1, raise.3 x1; 18 on seed 1987, 3 on
  seed 3, 0 on seed 2. Ways counted 268.7 to 329.1 mm.
- Seed 2: 0 late touches for either man.

## MEASURED: ticks with a wrist's step over 60 mm, against `../b867_goingover` (code `e179fc74`, this branch alone)

| | b867 | now, rough | now, film |
|---|---|---|---|
| Donnie right | 1,561 | 1,537 | 1,537 |
| Vince right | 435 | 423 | 423 |
| Vince left | 118 | 118 | 118 |
| Donnie left | 41 | 41 | 41 |
| all | 2,155 | 2,119 | 2,119 |
| rows with one | 161 of 3,130 | 158 of 3,130 | 159 of 3,130 |

- Push clips, steps 0 to 9 (the way in), rough: 62 ticks over 60 mm before, 26 now; longest 105.1 mm both
  times. Steps after 9 (the way home, the clip's own keys): 307 ticks, to 78.1 mm, both times.
- The 26 are all in 6 pushes that begin while "top up his money" is drawn (cut at its step 5 or 6), where
  the wrist does not start near home: Donnie seed 2 tick 46932 call.2 (to 105.1 mm), seed 1987 tick 38384
  call.1 (97.2), seed 3 tick 84556 raise.2 (100.0); Vince seed 1987 tick 92588 call.1 (77.9), seed 3 tick
  28280 push-a-bet.1 (79.9), seed 1987 tick 67132 push-a-bet.2 (79.2). These are B843 (3) / B926 (2), next.
- Every other push's way in: 0 ticks over 60 mm on these three nights, both tiers.
- Under the felt's top inside the ring: 8 drawings of Donnie's right wrist, deepest 8.7 mm (seed 1987 tick
  38396, call.1 step 3; and raise.2 step 3), both in pushes out of a top up. The same as b867.
- By kind now (rough; own steps | going-over): push 313, 83.3 | 20, 105.1; sip 750, 128.7 | 55, 88.8; idle
  550, 84.3 | 192, 85.0; fold 63, 97.3 | 34, 68.8; top up 3, 66.7 | 9, 88.0; others 91, 84.6 | 39, 78.4.
- UNKNOWN: which share of the 36 ticks fewer is the rule's and which the table's `6a54a970` (the two were
  not counted apart).

## The slack of 35 mm (MEASURED with the probe, on the stand-in tree, before the table's line; not a clean commit)

With slack 0: 6 late touches and 3 of Donnie's ways left with a step of 61.0 to 62.5 mm. With 35 mm: 25 late
and 0 left. On the table's real line (above): 31 late. The lead may rule another number; it is
`REACH.startM` in `src/scenes/men/reach.ts`.

## Tests (MEASURED)

- On `08c6e6e5`: `tests/men.reach.test.ts` and `tests/men.mix.test.ts` 10 of 10, 361 s (11:53 to 11:59 AM MT).
- On the tree of `ca8173bc` before its commit, the men's 30 files alone: 147 passed, 1 skipped, 3 failed, the
  three lookstand counts (20 / 29 / 37 where 19 / 30 / 36 are pinned), which the joiner writes (B837).
  573 s. The whole `npm test` was not run.

## Not built, not measured

- A push cut by another clip after a late touch goes over from the clip's undelayed step. Count UNKNOWN.
- The joiner's batch `8330f588` (other nights: the sound's list there ends seed 2 at tick 71,164) fails
  `tests/men.reach.test.ts` in both tiers: Donnie's wrist 6.4 mm under the felt at ticks 38428 to 38431 of
  seed 1987, call.1 step 3 (the joiner's mail, 11:59 AM MT). Not reproduced on this branch's nights, where
  the same push out of a top up is under the felt inside the going-over. Same cause, same next commit.
- No picture: the rule's look from the seat was not rendered.

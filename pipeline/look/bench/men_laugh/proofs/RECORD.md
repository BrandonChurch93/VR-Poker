# The body's laugh by the row's beats (B1549 (2), B1556 (1), B1560 (3), (4), B1566 (3))

Written 8:13 AM MST, Dec 6, 2026 (Mountain Time, as the clock read). Code commit: 220c83737a37385ab6a1eb0365f485f642e586de on `agent/rough-bodies`.
Every line below is labelled MEASURED, STATED or UNKNOWN. No picture is in this record: nothing was drawn.

## What was counted, and on what

- MEASURED. The sound's owner's tool `looks.mjs` (sha256 begins a9bbad3e), ten nights, seeds 1 to 10,
  night.first, capture, autoplay. LIST READ: the tool reads the sound's list first, the list of the tree it
  stands in, which is that of the heads' merge 22, bf79c0dd (`script/lines.json`, the audio manifest, the
  face files).
- MEASURED. The tree is a local scratch merge, never pushed (the lead's B989 (3)): merge-tree of bf79c0dd with
  7ae00a50 (its src, script, config, public/faces, public/audio/manifest.json; this branch's bodies and
  holds.measured.json), once with `src/scenes/sal/puppet/system.ts` as that merge gives it ("before"), once with
  the three hunks of the code commit laid on it by `patch` ("after"; hunk 3 lands 34 lines lower, no fuzz).
  `src/scenes/men/laughs.ts`, `laughbeats.json`, `laughbeats.tool.ts` are the commit's own bytes.
- STATED. This branch alone holds stand-in face files for 14 of the 22 rows (no sound yet), so the nights are
  not counted on it; the test's third part says which rows a tree has the sound of.

## The counts (the two whole files are beside this record)

| check | before | after |
|---|---|---|
| (a) the 19 rows' sayings off their bar | 65 of 79, in 11 of 12 rows | 0 of 79 |
| (a) sayings in which the body's laugh never runs | 22 | 0 |
| rows of kind line (D2.10, D2.38, D2.78) | 4 of 12 | 3 of 12 |
| out of the list (D2.r04) | 1 of 36 | 1 of 36 |
| (b) | 68 of 762 | 70 of 773 |
| (c) | 269 of 320 | 274 of 327 |
| (d) | 83 of 89 | 79 of 89 |

- MEASURED. The three sayings of kind line still off: D2.10 on seed 7 (Sal shuffles on its first 68 ticks; the
  laugh then runs ticks 72 to 111, its beats are 18 to 105, so it begins 54 ticks after the first beat); D2.38
  on seeds 3 (he shuffles 68 ticks) and 4 (he deals 68 ticks): its beats end on tick 59, the laugh never runs.
  STATED: an action of the game is never cut for a laugh; these three stay off until that is ruled otherwise.
- MEASURED. (b), (c), (d) are the looks' checks; nothing of the looks is mended in this commit. Their counts
  moved because the body's action under a row changed (a row is in (b) or (c) only "with the body idle").
- MEASURED. The game's and the talk's chains of seeds 2, 3, 1987 with the commit: on this branch 3908ea50de4f0f16,
  7d9f3c93f6967826, 55e2397091923303 (the same as at 7ae00a50); on the scratch merge e2a102439332e890,
  661d1469c24b88b1, 17f7f3c7b2c59215, the three pins of bf79c0dd's tests/men.rowswhole.test.ts.
- MEASURED. tests/faces.laugh*.test.ts of bf79c0dd on the scratch merge: 18 passed, 9 failed, 1 expected
  failure, the same nine rows before and after (they read the heads; this branch's bodies carry older heads,
  so by B1297 no number of theirs is said here).

## The test, failing once

`test.failing_once.merge22.txt`, `test.failing_once.branch.txt`: tests/men.laughbeats.test.ts before the three
hunks of system.ts, on the scratch merge (16 of 18 rows off their bar; 15 with no laugh at all) and on this
branch (3 of 4). After: 0 of 18 and 0 of 4.

## What differs from the lead's wording, worst first

1. STATED. D2.106 is not put into the pool a reaction picks from: that would change what is said on a night.
   It gets the body's laugh by its sound (7 of 7 sayings: begins tick 3 to 6, ends tick 32 to 35).
2. STATED. A laugh ends on the first puppet step 5 ticks or more after the last beat (4 to 7 ticks after it),
   not at the sound's end: the tool's check (a) wants the end within 12 ticks of the last beat. F1.03 sounds
   20 ticks after its last beat, F1.04 35 ticks; the body is at rest under that tail.
3. STATED. A row whose face file has no beat is not in the table and keeps the one run it had (B1566 (2)).
4. STATED. F1.17 and D2.r04 are not in the table (B1556).
5. UNKNOWN. How the runs that follow one another read on the built bodies: no frame was drawn in this pass.

## This branch's own rows with the commit

- MEASURED. `npx tsc --noEmit` exits 0 on this branch and on the scratch merge.
- MEASURED. The men's files on this branch (tests/men.*, the two scenes' rows, join.fans, scene.men.heads,
  scene.men.holds, table.carryfan, ui.portraits): 192 passed, 5 failed, 1 skipped. Four are the rows that
  failed at 7ae00a50 (ui.portraits; rowswhole seed 2; lookstand seeds 3 and 1987). The fifth is new with this
  commit: tests/men.headturn.test.ts, seed 1987 Donnie's largest head turn in one drawn step reads 0.2382 rad
  at tick 6156 where 0.2557 rad is pinned (the bar is 0.30 rad). The pin is not touched.
- MEASURED. tests/men.lookstand.test.ts on this branch with the commit: seeds 2 / 3 / 1987 read 19 / 28 / 34
  (pins 19 / 30 / 36; at 7ae00a50 19 / 28 / 38).

## Rebuild

    cd <a tree with the sounds> && node looks.mjs --seeds 1,2,3,4,5,6,7,8,9,10 --out <a folder outside the repo>
    npx vitest run tests/men.laughbeats.test.ts

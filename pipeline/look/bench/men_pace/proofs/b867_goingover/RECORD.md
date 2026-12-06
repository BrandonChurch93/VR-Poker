# B867 (1), B890 (1)–(3): the going-over and the hand's way in, the wrist's count again

Written Dec 5, 2026, 10:52 AM MT. Branch `agent/rough-bodies`.

- Code commit: `e179fc74eaeae8d56a08442db504eb3107ab30b3` ((b) the way in, (c) the going-over, the tests, the pin).
- The count's tool: `wrist.ts` here, commit `814c2570d5280c2d4e2eedff9d668368ec7e2e41`. The four files
  `{rough,film}_night_first_2_1987_3.{tsv,txt}` were written from that commit with `git status --short` empty.
- Rebuild: `npx tsx pipeline/look/bench/men_pace/proofs/b867_goingover/wrist.ts pipeline/look/bench/men_pace/proofs/b867_goingover/rough_night_first_2_1987_3 rough 2 1987 3` (and `film`).
- The nights: `night.first`, seeds 2, 1987, 3, to the night's end (ticks 70,864 / 120,390 / 101,226), LIST READ
  (`readTheList()` before `startNight`), the list of commit `814c2570`. 292,477 ticks a wrist, 584,960 drawings.

## What was built (STATED; the code is the commit)

- (b) `src/scenes/men/reach.ts`: up to the first touch the wrist goes on the straight line from where it was
  on the drawing before the action to where it is at the first touch, the same share on every drawn step of
  the clip, and is kept 15 mm over the felt inside the felt's ring.
- (c) `src/scenes/men/mix.ts`: at a change of clip the gap between the pose before and the new clip's pose on
  the step of the change is laid on the new clip's steps and fades over the same 4 steps. The new clip's own
  steps go through whole. `BLEND_STEPS` is 4 as before.

## MEASURED: ticks with a wrist's step over 60 mm (the bar's own number), three nights, both wrists of both men

Before = code of `ead00a96` (the same numbers as `proofs/b843_wrist/`), counted again today with this folder's
tool on a tree that had the seven source files of `ead00a96` checked out over `814c2570` (not a clean commit:
its files are not kept here; its 60 mm numbers are the same as `b843_wrist`'s to the tick).

| | before | now, rough | now, film |
|---|---|---|---|
| Donnie right | 2,021 | 1,561 | 1,561 |
| Vince right | 507 | 435 | 435 |
| Vince left | 125 | 118 | 118 |
| Donnie left | 122 | 41 | 41 |
| all | 2,775 | 2,155 | 2,155 |
| rows (man, hand, clip, step, going over or not) with one | 197 of 3,130 | 161 of 3,130 | 161 of 3,130 |

By kind of clip, rough: ticks over 60 mm and the longest step in mm, the clip's own steps | in a going-over.

| kind | before | now |
|---|---|---|
| push (call, raise, push a bet) | 546, 139.2 \| 341, 175.5 | 319, 83.3 \| 50, 105.1 |
| sip | 770, 128.7 \| 38, 96.2 | 750, 128.7 \| 55, 88.8 |
| idle | 550, 116.1 \| 97, 89.3 | 550, 84.3 \| 192, 85.0 |
| fold | 70, 97.3 \| 16, 74.8 | 63, 97.3 \| 34, 68.8 |
| top up | 6, 110.5 \| 6, 102.4 | 3, 66.7 \| 9, 88.0 |
| all others | 265, 86.8 \| 70, 79.0 | 91, 84.6 \| 39, 78.4 |
| in a going-over, all kinds | 568 | 379 |

What differs, worst first:

1. THE BAR IS NOT HELD: 2,155 ticks are over 60 mm. 1,776 of them are the clips' own steps, which (b) and (c)
   do not touch (B867 (2), B890 (3)).
2. The going-over's count went UP for the idles (97 to 192), the sips (38 to 55), the folds (16 to 34) and the
   top up (6 to 9): with (c) a clip's own long step goes through whole on the 4 steps after a change, where the
   old blend made it shorter. Donnie's idle.2 steps 2 to 5 (85.0 mm) are 739 ticks of his right wrist alone.
3. The pushes: 887 to 369. Of the 369, 62 are on the way in (steps to the touch) and 307 on the way home
   (longest 78.1 mm), the clips' own.
4. The way in, by way (`tests/men.reach.test.ts`, 129 ways of Vince, 176 of Donnie, both tiers the same counts):
   - no way with a stack of his own action has a step more than 2 mm over its even step unless every step is
     under 60 mm (the test's bar; it passes);
   - ways too long for the clip's steps to its touch at 60 mm a tick: Vince 3 (push-a-bet.1 twice, push-a-bet.3
     once; even step up to 82.1 mm rough, 82.3 film; their stacks stand 183 to 200 mm over the felt; 12 ticks
     over), Donnie 6 (push-a-bet.2 five times, raise.3 once; even step up to 61.9 mm; stacks 159 to 183 mm over
     the felt; 24 ticks over). These are B890 (3)'s rule (a), not built in this commit;
   - ways whose stacks carry "top up" and not his action (no reach: B843 (3)): Vince 1 (1 tick over), Donnie 2
     (3 ticks over, the longest 105.1 mm, seed 2 tick 46,932, call.2).

## MEASURED: drawings with a wrist or an elbow under the felt's top inside the felt's ring (the bar: 0)

| | before | now, rough | now, film |
|---|---|---|---|
| Donnie's right wrist | 12 (deepest 14.4 mm) | 8 (deepest 8.7 mm) | 8 (deepest 8.7 mm) |
| every other joint counted | 0 | 0 | 0 |

NOT AT 0. The 8: seed 1987, Donnie's call.1 step 3 (tick 38,396 and the 3 after) and raise.2 step 3, each the
last step of a going-over from his top up cut at step 5. Seed 2's call.2 (B853 (2)'s two ticks) is no longer
under. In all three his stacks carry "top up", so his hand has no reach, and the hand goes from under the
table's edge (wrist 108 mm under the felt's level, 0.730 m from the middle, outside the table) straight to the
call's pose: MEASURED at tick 38,392 the wrist's joint is 0.561 m from the middle and 44.0 mm under the felt's
level, which is inside the rail (the table's outer edge is at 0.600 m) and is NOT counted by the ring of
0.529 m that the bar is counted in. A floor alone cannot mend it: lifting that wrist over the rail is a step of
more than 100 mm. It needs the way of B843 (3) (the giver answers for a stack that carries "top up", so the
reach paces the hand) with the way going up outside the edge before it goes in.

`tests/men.reach.test.ts` counts 0 of 9,729 (rough) and 0 of 9,736 (film) under the felt, but only on drawings of
a push clip with a stack of his still on its way; the 8 are not among them, because a stack that carries
"top up" goes alone and has landed before the hand's step 3 (READ in `tests/men.reach.helpers.ts`, `live`). The
whole-night count above is the one to read; the test's count is to be made on every drawing of a push action
with B843 (3)'s commit, where it fails once.

## The pin (said to the lead at 10:13 AM MT before it was written; ruled B890 (1))

`tests/men.headturn.test.ts`, `TODAY`, Vince's largest turn of the head in a drawn step, radians. The bar 0.30 is
not changed.

| seed | old | new | at |
|---|---|---|---|
| 2 | 0.2658 | 0.2548 | tick 65,728 |
| 1987 | 0.2658 | 0.2516 | tick 37,608 |
| 3 | 0.2518 | 0.2518 | not moved |

Donnie's three (0.2461, 0.2581, 0.2629): not moved.

## The men's tests on the code commit's tree

30 files, 151 tests, run alone: 145 passed, 1 skipped, 5 failed in the full run of 10:18 to 10:29 AM MT; 2 of
the 5 (`tests/men.reach.test.ts`, both tiers) were my new way-in assertion dividing a way by one tick too many,
mended and run again alone with `tests/men.mix.test.ts`: 10 of 10 passed. The other 3 are
`tests/men.lookstand.test.ts`'s pinned counts (20 / 29 / 37 read against 19 / 30 / 36), the joiner's to write
(B837 (2)); not touched. The full run was not made again after the mend of the test file. `npx tsc --noEmit`
prints nothing.

## Not approved

Nothing here is a picture. Nothing under `references/approved/` was read into a tool or written.

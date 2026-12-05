# B795 (1): Vince's and Donnie's hands at the stacks they put in the pot

Written 9:24 AM MT, Dec 5, 2026. Made on code commit `920940b7bae74651b0d26ff3ac72b59cdd5d9cac` (branch `agent/rough-bodies`); `git status --short` printed nothing before the four runs (after them it lists only the eight files written here). These are numbers, not pictures; nothing here is approved.

LIST READ: every night here is a night of the page, `readTheList()` (src/sound/testing/listread.ts) before `startNight`; the list it read is the tree's at `920940b7`.

Rebuild (one run; two at once at the most):

    npx tsx pipeline/look/bench/men_pace/proofs/b795_giver/giver.ts <out stem> <rough|film> <preset> <whole|ticks> <seed...>

- `rough_night_first_2_1987_3`, `film_night_first_2_1987_3`: `night.first whole 2 1987 3`
- `rough_hand_whole_2_5_9`, `film_hand_whole_2_5_9`: `hand.whole 6840 2 5 9` (Sal's B720 set)
- `.tsv`: a row a stack on a push (kinds ante, bet, call, raise). `steps`: `hand` the giver's steps were used; `alone` the table sent it with no hand; `none` the giver gave none. `.txt`: the sums and each clip's grab.
- The test holding the same bars: `npx vitest run --project unit tests/men.reach.test.ts` (MEASURED 241 s, 6 of 6).

## MEASURED (rough / film)

Three whole nights, seeds 2 / 1987 / 3, over at ticks 70,768 / 120,103 / 101,626.

| | Vince | Donnie |
|---|---|---|
| stacks on a push | 205 | 268 |
| with the hand's steps | 201 | 258 |
| sent alone by the table | 4 | 4 |
| no steps given | 0 | 6 |
| nearest pad to the stack at the touch, most (bar 30 mm) | 27.4 / 26.9 mm | 18.9 / 19.0 mm |
| nearest pad from touch to let go, most | 27.4 / 26.9 mm | 20.1 / 19.9 mm |
| stack to the giver's hold, touch to let go, most (bar 30 mm) | 20.0 / 19.6 mm | 19.1 / 19.1 mm |
| stack's longest step in a tick (bar 60 mm) | 59.0 / 58.5 mm | 54.5 / 54.6 mm |
| first step alone, most | 48.4 / 48.5 mm | 48.5 / 48.5 mm |
| first step alone longer than the last step in the hand | 0 of 201 | 0 of 258 |
| way alone after the let go | 188 to 461 mm, median 326 / 329, 19 ticks at most | 242 to 436 mm, median 345, 18 ticks at most |

- Pierces (the elbow's or the wrist's joint under the felt's top inside the rail) while a stack is in the hand: 0 of 9,397 drawings on both tiers. Drawings with a pad's point under the felt while a stack is in the hand: 0.
- Sal's B720 set: Vince 5 stacks, pad at most 16.3 / 15.5 mm, longest step 57.7 / 57.1 mm; Donnie 8 stacks, 7.8 / 7.9 mm at the touch, 9.1 / 9.3 to the let go, longest step 54.5 / 54.6 mm; jumps 0; pierces 0 of 331.

## WHAT DIFFERS, worst first

1. 14 of 473 stacks are not in a hand. All 14 come from the place a top up comes up from (x -0.499 or 0.497, y 0.940, z 0) with his action `top up` at the move: 8 the table sends alone (their move begins 1 to 3 ticks before the action), 6 of Donnie's get no steps (seed 2 tick 46,720: 2; seed 3 tick 84,548: 4). Rows with `steps` not `hand` in the `.tsv`.
2. The wrist's own longest step in a tick through push clips: Vince 175.8 / 176.3 mm (seed 3 tick 23,172, push-a-bet.1 step 3, a stack in the hand), Donnie 120.1 mm (seed 2 tick 41,052, call.1 step 5). The hand is drawn on whole puppet steps; this is one step's way.
3. With no stack in the hand, 3 of 9,753 (film 9,760) drawings of a push clip have Donnie's wrist joint 9.3 to 10.1 mm under the felt (call.3 and raise.3, step 3: the clip's own pose).
4. Push stacks stamped at the top-up place stand drawn there, 200 mm over the felt, until the touch.
5. STATED: the hold the giver answers is the foot of the pad (the point under the pad's middle at the height of the pads' lowest point). With the pad's middle as the hold the same nights read 32.1 mm at the most (Vince, film); the drawn stack is the same with either, the table keeps its offset from the hold at the touch.

## UNKNOWN

- What the joiner's probe counts after this (1,055 and 1,317 moves over 60 mm before): his probe is not on this tree.
- Sal's pushes by this measure.

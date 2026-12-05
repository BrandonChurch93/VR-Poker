# The knock that is a move, and the fist carried past the glass (ruling B360, points 3 and 2 ii)

Two runs of `pipeline/look/bench/hands_tools/knock_grid.ts` on the whole-game join (`origin/agent/whole-game`
`02ef2cab`), each from a clean scratch merge named in its `.record.json`. Every number here was MEASURED by that tool.
The hand is the script's: a player's own hand has not been measured (UNKNOWN).

The grid: his two resting boxes, a spot every 2 cm, 128 a box, 256 in all (166 on the felt, 68 on the rail, 22 past it).

| What the hand does | Runs | Sends a knock MOVE, before | after |
| --- | --- | --- | --- |
| Takes the nearest thing on purpose: comes down eased, stops, closes | 256 | 171 | 0 |
| Takes it: comes down open at the knock's speed (0.84 m/s), stops 2 ticks, closes | 256 | 189 | 0 |
| Takes it: closes while arriving | 256 | 0 | 0 |
| Takes it: closes in one tick as it lands | 256 | 0 | 0 |
| Touches one of his five cards where it lies (2 hands, fast and slow) | 20 | 20 | 0 |
| Slides one of his five cards past the line (2 hands, fast and slow) | 20 | 20 | 0 |
| Picks up the top stack of a pile to bet (6 runs a way, 4 ways) | 24 | 0 | 0 |
| Fist rap, fist made long before the carry | 256 | 226 send one | 226 |
| Fist rap, fist made as the hand sets off | 256 | 223 | 226 |
| Fist rap, fist made over the spot | 256 | 223 | 223 |
| Fist rap, fist made on the way down | 256 | 234 | 234 |
| Open hand tapped on the spot and lifted | 256 | 234 send one | 82 |

In every row the strikes on the felt are the same before and after (171, 189, 0, 0, 20, 20, 0 and so on): the strike,
the table's event and the sound are untouched. No fist that struck sent no move, and none sent two.
The stacks: at picture T his stacks stand in piles about 4 cm high, and a hand that takes the top one does not reach the felt.

## The cost, for a ruling

An open hand's tap is his knock only on bare felt. In his two resting boxes little of the felt is bare: of the 166 felt
spots, 26 send the move; of the 68 rail spots struck, 56 do. The 152 that struck and sent none were beside his cards
(83), his glass (22), the house card (16), a stack (16) and his roll (15). A fist rap sends the move at every spot it
strikes. With the margin at 0.011 m in place of 0.02 m: 95 of 234 (37 on the felt); with no margin: 113 of 234.

## The two numbers

- The margin (`tapClearM`, 0.02 m, over the grab's 0.042 m): at an open hand's strike on its way to a thing (382
  strikes), the nearest takeable thing was at most 0.0527 m from the palm, the grip point or a fingertip. The largest
  were the touches on the outer cards of his fan, which lie outside the fan's own 0.06 m round. 0.0527 - 0.042 = 0.0107 m
  is the least margin that holds; 0.02 m is set.
- The wait (`tapWaitSeconds`, 0.25 s, 15 ticks): the script's hands were shut 6 or 7 ticks after the strike (342
  strikes); 40 never shut (the card touches). 15 ticks is set, the same as the grab's own close window.
- The carry (`carryMetresPerSecond`, 0.4 m/s): the three fists that took the glass in the carry were going 0.79, 0.86
  and 1.03 m/s sideways on the tick they took it; all 936 takes on purpose that took their thing were made at 0 m/s
  sideways (the script comes straight down on a thing).

## Knock or take (the grid of B357, again)

| Fist made | Took a thing instead of knocking, before | after |
| --- | --- | --- |
| long before | 0 | 0 |
| as the hand sets off | 3 (the glass, in the carry) | 0 |
| over the spot | 3 (the glass, closing on it from above; accepted as takes) | 3 |
| on the way down | 0 | 0 |

Takes on purpose that took the thing meant: 234, 234, 234, 234 of 256 in the four ways, before and after (19 take a
neighbouring stack and 3 take nothing, as recorded in B357).

## Files

- `knock_moves_before.json`, `knock_moves_after.json`: every run, spot by spot, with `moveSummary` at the end.
- Tests: `tests/hands.knock-or-take.test.ts` (16 tests; 9 of the 10 new ones fail on the rule before).

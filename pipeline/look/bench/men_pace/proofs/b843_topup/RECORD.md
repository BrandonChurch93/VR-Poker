# B1001 (1): a push after a top up, the body's side of B843 (3)

Code commit: `63e70a55` on `agent/rough-bodies` (the tree had no uncommitted change when the two counts
below were made; `git status --short` printed nothing). Clock read with `TZ=America/Boise date`:
the counts ended 1:32 PM MT, Dec 5, 2026. Derived text only; nothing here is an approved picture.

Rebuild (one tier a command, about 5 minutes for the two beside each other):

    npx tsx pipeline/look/bench/men_pace/proofs/b965_edge/edge.ts <out-prefix> rough 2 1987 3

Files: `rough_night_first_2_1987_3.txt`, `film_night_first_2_1987_3.txt` (the tool's own lines; list read,
the list of commit `63e70a55`; night.first, seeds 2, 1987, 3; the nights end at ticks 70,864 / 120,390 /
101,226 as before).

## MEASURED (the six runs "push clip after a top up, none of his stacks on its move"), both tiers the same counts

| | at d3ce3345 | at 63e70a55 |
|---|---|---|
| Donnie: drawings with a pad's point under the whole top | 156 (deepest 56.9 mm rough, 57.1 film) | 0 |
| Donnie: ticks with a wrist step over 60 mm | 20 (longest 104.5 mm) | 3 (longest 78.5 mm) |
| Vince: drawings with a pad's point under the whole top | 144 (deepest 49.1 mm) | 0 |
| Vince: ticks with a wrist step over 60 mm | 18 (longest 79.9 mm) | 3 (longest 68.2 mm) |
| either man: drawings with the wrist's joint under the top | 0 | 0 |

The bar "0 ticks over 60 mm" is NOT met: 6 ticks stand. Each is a step of the clip's own way home, drawn
as the clip has it and lifted (MEASURED on the clips' files, rough, `out/work/probe/ownstep.ts`, not in
the repo): Vince's nine push clips each have one own step of 67.9 mm on the way home; Donnie's call.1
has 64.7 and 78.1 mm (steps 17->18, 18->19), raise.2 73.1 mm (19->20), call.2 none after its touch.
They are B926 (3)'s (the clips re-timed on their own path) and are not re-timed in this commit.
On the way in (from the top up to the touch) the longest step is 59.9 mm (Vince) and 58.0 mm (Donnie).

## The way's cost, in ticks a clip (MEASURED from the runs' lines: the step the wrist stops on against the clip's first touch)

| run | clip | touch of the clip | touch drawn | later by |
|---|---|---|---|---|
| seed 2 tick 46932 | donnie.action.call.2 | step 4 | step 9 | 5 steps, 20 ticks |
| seed 1987 tick 38384 | donnie.action.call.1 | step 5 | step 9 | 4 steps, 16 ticks |
| seed 3 tick 84556 | donnie.action.raise.2 | step 5 | step 9 | 4 steps, 16 ticks |
| seed 1987 tick 67132 | vince.action.push-a-bet.2 | step 3 | step 5 | 2 steps, 8 ticks |
| seed 1987 tick 92588 | vince.action.call.1 | step 3 | step 5 | 2 steps, 8 ticks |
| seed 3 tick 28280 | vince.action.push-a-bet.1 | step 3 | step 5 | 2 steps, 8 ticks |

The performance is as long as it was (the game's): the steps taken out are the clip's first ones after
its touch on which the wrist stands (under 4 mm a step), so the way home is drawn whole. No stack is keyed
to this touch (the stacks went with the top up, by the world's path), so nothing else moves with it.

## What differs, worst first

1. The 6 ticks over 60 mm above.
2. When the clip ends and the idle begins the lift ends on one tick: MEASURED on rough, Vince seed 3
   tick 28367 -> 28368 the wrist drops 34.3 mm (85.4 -> 51.1 mm over the felt's level); Donnie seed 1987
   tick 38467 -> 38468 was read before the last change only (UNKNOWN on this commit). The rest pose itself
   has the pads under the top (B698 (2), next).
3. The stacks still go without the hand (the giver's side waits for the table's two lines).
4. No test holds the two bars yet; they are counted by the tool above.

Tests on this tree (MEASURED): `npx tsc --noEmit` no line; `tests/men.reach.test.ts` 6 of 6 and
`tests/men.mix.test.ts` 4 of 4 (363 s; pierces 0 of 19,692 and 0 of 9,473 on each tier). The men's other
28 files were not run on this commit.

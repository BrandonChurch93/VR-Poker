# B792 (2): at a fold the fan leaves the hand and lies in his row

Written 8:27 AM MT, Dec 5, 2026. Code commits: test `f730fedd`, mend `f5202a40` (branch `agent/rough-bodies`).
Every file here was made with `git status --short` printing nothing, on the commit its line names.

| File | Made on | What |
|---|---|---|
| `failing_once.txt` | `f730fedd` (test, no mend) | `npx vitest run --project unit tests/men.fold.test.ts`: 2 failed (Vince rough, film), 2 passed (Donnie) |
| `passing_after.txt` | `f5202a40` | the same with `tests/scene.men.holds.test.ts tests/table.carryfan.test.ts tests/scene.vince.actions.test.ts`: 16 passed of 16 |
| `foldfan_before_84c65237.txt` | `84c65237` | `npx tsx foldfan.ts 2 1987 3` (night.first, rough): 30 folds |
| `foldfan_after_f5202a40.txt` | `f5202a40` | the same |
| `foldsteps.txt` | `f5202a40` | `npx tsx foldsteps.ts`: by step of every fold clip, mm from the fan's hold to his row's middle card |

## MEASURED

- Before (`84c65237`): Vince's variants 0 and 2 draw `vince.action.fold.1` (17 steps); the fan was said down on 0 of 14 folds. Variant 1 draws `fold.2` (29 steps): 9 of 9, from step 18, where the hold is 276 mm from the row's middle card. Donnie: 7 of 7 from step 6 (variants 0 and 2; variant 1 was not played in these nights).
- After (`f5202a40`): Vince 23 of 23 (variant 0: 9 of 9 from step 9; variant 1: 9 of 9 from step 15; variant 2: 5 of 5 from step 9). Donnie unchanged, 7 of 7 from step 6.
- Which gave way: the RULE (`src/scenes/vince/puppet/props.ts`, one step for every fold clip became one step a clip). No clip and no body file changed.
- What still differs, worst first:
  1. Donnie's fan's hold is never nearer than 140.9 mm to his row's middle card (fold.1 step 6, fold.2 step 5, fold.3 step 7); his rule says the fan down from step 6 on all three, where the hold is 140.9 / 146.8 / 146.2 mm from it. So his cards are drawn 141 to 147 mm from the hand on the step they leave it.
  2. Vince's is 82.4 mm from it on the step the fan is said down (its nearest on both clips).
  3. `tests/men.fold.test.ts` holds each to "no more than 10 mm farther than the clip's nearest", not to a distance from the row. A bar in mm from the row would need the fold poses moved (`pipeline/blender/{vince,donnie}/actions.json`); not done here.
- Donnie's variant 1 (`fold.2`): tested from the clip (step 6, 146.8 mm), not seen in a night.

## UNKNOWN

- Whether 82 mm and 141 mm read as a throw or as a jump from the seat: no picture was made.

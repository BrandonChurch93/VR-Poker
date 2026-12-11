# B6380 (3), the second read, its second pass (by B6173 (6)): what carries the hold on the last tick of "pull in the pot" and not on the first of "take the keys". Words and forecast before the run

Stamped 12:07 PM MT, Dec 11 (the clock read in the command that wrote this line). A read on scratch: no src line changed, no row turned, nothing named.

## Why a second pass

The first pass (12:05 PM, MEASURED, night 14, rough, today): on tick 29,471 the drawing posed from sal.action.pull-in-the-pot.3 step 9, mix none,
the hold at (-54.3, 876.6, -123.4); on tick 29,472 the mix is that same pose with the home pose over it at weight 0.022, yet the hold stands at
(-418.6, 909.2, -243.8), 385.1 mm away. Two lines of my forecast fell (the row on tick 29,472 is the HOME row, not a row of the keys; the mix
is not "none"). By the mix the pose is 97.8 % the same, so the step is not the row's change. The first pass did not print what was laid on the
arm after the pose.

## How

The probe of the first read (the hold at every outermost matrix update of ONE drawing, summed from the bones' own turns, with the stacks), on
ticks 29,471 and 29,472 alone: every move of the hold over 1 mm with the stacks on either side, the drawing's order, and how many events name
built/serve.ts and built/keys.ts. Run: RUNS="today.14" bash b6380.j.sh. Its check: DRAWN on the two ticks is as the first pass printed.

## Forecast (a candidate; all three least sure)

A. Tick 29,471: the order names "serve"; a move of over 250 mm lies between stacks that name serve.ts (the arm's rig, with the pull's plan),
   carrying the hold from within 60 mm of (-418.6, 909.2, -243.8) to (-54.3, 876.6, -123.4).
B. Tick 29,472: no move over 5 mm lies between stacks that name serve.ts or keys.ts: the hold as drawn is where the pose left it.
C. So the 385.1 mm is the pull's plan on the arm ending with the action at whole weight, with the keys' plan at weight 0 behind it.
D. Run 15 to 40 s; disk low 1,555 MB or more.

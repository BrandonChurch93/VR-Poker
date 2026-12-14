PAPER.B7826.18 (men_builder, 12:15 PM MT, Dec 14): B7826 4 (xii), the first I take: THE TOP UP BEFORE A PUSH IS GIVEN FEWER STEPS THAN ITS CLIP NEEDS (my FORECAST.B7350.1 line 27, a FOUND, NOT MENDED that was in neither of my lists), with the two names it answers: the length of "top up" in counts (PAPER.B7826.9) and the raise's length (PAPER.B7818.29, W2). On paper, BY FILE on de06a74e, with SUMS on my own print (rough, a test process). No start. NOT TYPED. src/game read, not touched. A read by file calls nothing MET.

## Misses first
- FOUR forecasts for one paper (FORECAST.B7826.13, .14, .15, .16, .17: one and four widenings), and I wrote in .16 that it was the last when it was not. I forecast where a number is made three times wrong (the config; system.ts) before I found it.
- F2 of FORECAST.B7826.12 FELL: I forecast (b) as the next; my own PAPER.B7804.8 33 says (b) and every item of the list had its paper by file. The one I take was in neither list: a miss of my lists of 10:33 AM and 10:42 AM.
- M1 FELL (P is not the config's: it is paceSeconds of src/game/gaps.ts). N1 FELL. M2 STOOD in effect with Q2: the engine's action is SQUEEZED and the drawn clip is CUT. M3, M4, N2, Q1, R1, R2 STOOD.
- NOT READ by name: ticksOf's rounding (I reckon 27 ticks floored to whole steps = 24; system.ts 508 has such a floor for another use); the steps of Donnie's top-up clip's beats; whether his action is "idle" on the first step after actionUntil; the raise clips' last beats; src/scenes/vince/built/played.ts 90-99 and 151-170 (forecast in .13, cut in .14).
- C106 (a correction of PAPER.B7818.29; the pushed file is not rewritten): "the business begins on the first puppet step he is idle after the raise: no pause between" stands, but "after the raise" is after the raise's whole CLIP, not after its let go: see below.
- Reads: my own papers 109 lines; the repo about 290 lines over the five forecasts' caps of 710.

## How long an action of the game lasts, by file
- src/game/gaps.ts 26-27: manMove [1, 3.5] s, "a man thinking before his move". src/scenes/sal/puppet/actions.ts 6: P is that table; 4-5: "The lengths are shares of the game's own pace, so each action ends inside the time the game gives it."
- So by the engine: "top up", "call", "push a bet", "take stacks back" 0.9 s = 54 ticks; a raise 0.95 s = 57 ticks (actions.ts 380-386, 397); an ante 0.9 s (379: beforeShuffle 1).
- A RUN: when the game asks one man for several on one tick ("he tops up and calls"), the run takes "the seconds of the last of them, because the game's pace runs on from the last thing it asked and gives no more time for the ones before. The run is squeezed to fit, each action by its share" (actions.ts 76-82; system.ts 734-739).
- SUM: top up + call: 0.9 of 1.8: each 0.45 s = 27 ticks. Top up + raise: 0.95 of 1.85: top up 27.7 ticks, raise 29.3. That is 6 whole steps of 4 for the top up: 24 ticks, as my row MEASURED on Dec 13 (68,312 to 68,335), and near the "28 ticks" of actions.ts 88.
- The built men (clipSteps): system.ts 548-551 (B520 (2)): "the action lasts as long as the performance drawn for it": actionUntil = start + the clip's steps x k. But the GAME's orders go by the engine's end (busyUntil; 342-347), and the next of a run starts when that end has passed (754-757).

## So, a top up before a push (the find, worded whole)
- The clip: vince.action.top-up-his-money.1 is 26 steps, Donnie's 21 (their seconds.json; stepHz 15). Vince's beats (my FORECAST.B7350.1 25, from pipeline/blender/vince/actions.json, read on Dec 13): to the pocket 7 steps and 3 held; the way 3; the grab at his money 4 and 3 held; home 6.
- In a run the push begins 24 ticks on: the top-up clip is drawn for 6 of its 26 steps and left. His hand is on its way to his pocket, has not reached it, and turns to the push. No step of "out of the pocket" or "set down on his piles" is ever drawn.
- A top up ALONE (not before a push of the same tick): the clip is drawn whole, 104 ticks for Vince, 84 for Donnie. Whether the game ever tops a man up alone: NOT READ (in my print each of the 3 top ups of seed 1987 is on a payment's count: PAPER.B7818.10).
- This bears on (x): rows of steps for the top-up clips ("out of the pocket = the touch; over his piles = the let go") name steps that are past step 6: in a run they are never reached, so a giver by those rows would give no touch before the clip is cut, and the stacks go alone as today. A giver for top_up is worth a line only with the top up's FORM ruled (its time in a run): the lead's and Brandon's. I add this to PAPER.B7826.9 by this line.

## The raise's length, and the lean back after it (W2 of PAPER.B7818.29, now read)
- A raise alone is drawn to its clip's end: vince.action.raise.1 35 steps = 140 ticks; .2 and .3 28 steps = 112.
- SUM, my print, Vince's 5 raises: the clip ends 112 to 143 counts after the push's first tick; the last stack lands 81 to 111; on each of the five the clip ends 29 to 34 counts AFTER the last landing.
- So by file and sum a lean back by business cannot begin while a raised stack is on its way: he is "idle" only when the clip has ended, about half a second after the last landing. "Straight after a raise" is that.

FOUND, NOT MENDED, worded: "A top up before a push of the same tick is given 24 ticks (6 steps) by the run's squeeze; his top-up clip (Vince 26 steps, Donnie 21) is cut there, before the hand reaches the pocket (7 steps for Vince). Whether that is meant: UNKNOWN; whose mend: NOT RULED." Nothing typed.

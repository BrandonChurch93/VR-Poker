# WORDS.B6614: words, forecast and bars, pushed before any sum or run

Written 5:36 PM Mountain Time, Dec 11, 2026, by the men's builder. Disk 1858 MB free (MEASURED). Work tree on c080ba3b, git status 0 lines (MEASURED). Nothing below is run yet.

## (3)(a) the four cuts, by file, no run

Method (b6614/lead10.py, numpy over the four files audio/sfx/cuts/money.push.piece1..4.wav): per piece the peak is the largest absolute sample of either channel; the mark "within 20 dB" is the first sample at or over peak x 10^(-20/20), "within 10 dB" the first at or over peak x 10^(-10/20); its tick is floor(ms / 16.667), the piece's first tick being tick 0. On the 655 (run P's print, b6584/p.pushes.txt, Vince 284 and Donnie 371 touched pushes): a mark falls before the touch when (touch tick - happening tick) is greater than the mark's tick; it is given per piece as if that piece played on all 655, for which piece played is NOT READ.

Whose pushes the print holds (MEASURED by the print of 4:49 PM): 1,268 pushes: Donnie 376, You 313, Sal 290, Vince 289. The 655 are Vince's 284 and Donnie's 371 only. Sal's 290 and the player's 313 are in the print with no touch (Sal was not seated in that read, the player's stacks carry no stamp under autoplay): neither is in the 655.

Forecast: 20 dB marks at ticks 26, 1, 13, 22 (from the 4:51 PM read: 433.7, 32.9, 229.5, 367.6 ms). 10 dB marks: no forecast, later than the 20 dB mark on each piece and before the loudest sample (ticks 43, 42, 44, 40). Counts: piece 2's 20 dB mark before the touch on 655 of 655 (least lead 13); the others on fewer; no number forecast.

## (4) paper: the top-ups

### What the table asks of the giver at a top-up (MEASURED by file)

- src/scenes/table/handsteps.ts 1-20, 68, 93-103: a giver registered for a seat is asked once per move with the move alone and answers touch, let go and a hold, or null; the same answer whenever asked; at the touch the hold within 30 mm of where the thing stands (touchMostM); no step over 60 mm a tick (stepMostM); "top_up" is one of the kinds of move (line 27).
- The stacks of a man's top-up are made by the table (money.ts 116-130, index.ts 121-122, on the game's man_tops_up) at the table's own hold point over the felt before his seat (cards.ts 546-549), not at the clip's hand, one each 4 ticks from the tick after, on a path to his pile, by {seat, kind top_up}.
- The stamp takes the action he is doing (handsteps.ts 406-440): the top-up's stacks are written with "top up" while he plays it, and with what he does after (his push) when stamped later.
- With steps the stack stands until the touch, rides the hold from the touch to the let go as it sat to the hold at the touch (it does not jump to the hold), then goes to its landing; an action cut before the let go sends it alone from where it was, in 12 ticks or more (handsteps.ts 283-307).
- Today Vince's and Donnie's givers answer null for top_up (reach.ts 1054): the stack goes as the world has it, or alone when the action was written late; counted in noSteps.

### What the squeeze does to each clip (MEASURED by file; counts of ticks STATED by the code's own comments, one MEASURED earlier)

- A man tops up only inside pay() (src/game/game.ts 1202-1209): always with a payment on the same tick. The run of actions is squeezed to the seconds of the last, each by its share (src/scenes/sal/puppet/system.ts 735-739, actions.ts 77-88, 384): "a top up of 24 ticks in a run of two", "squeezed with a top up to 28 ticks" (STATED). MEASURED Dec 11 (D3, seed 1987): Donnie's top-up 38868 to 38892, 24 ticks.
- The built men draw a clip at 4 ticks a step and no faster (src/scenes/men/drawn.ts 167-170; tests/scene.vince.body.test.ts 145-146). So 24 ticks draw steps 0 to 5 and 28 ticks draw steps 0 to 6.
- Vince's clip (26 steps): pocket pose reached on step 6 and held to step 9, grab pose on step 16 held 3 steps. Drawn in a squeezed top-up: steps 0-5 (24) or 0-6 (28). The pocket pose is drawn on 1 step of a 28-tick top-up and never in a 24; the grab pose never.
- Donnie's clip (21 steps): pocket reach on step 6, money reach on step 14, not held. Same: step 6 only in a 28; step 14 never.
- Then his push clip comes in from the top-up's step (reach.ts afterTopUp 870-880).
- A top-up with an ante in the run: the share NOT WORKED OUT (UNKNOWN).

### Which standing checks read those ticks (MEASURED by file, none run for this)

tests/men.reach.test.ts 218 (the giver answers null to a move of kind top_up whose action is "push a bet") and 117 (rows with no steps are "top up" or ""); tests/men.reach-aftertopup.test.ts (the push after a top-up); tests/scene.vince.body.test.ts 127-146; tests/men.squeeze.test.ts 77; tests/scene.men.holds.test.ts 236; tests/men.wriststeps.test.ts 133; tests/men.moneyhand.test.ts 438; tests/scene.sal.ended-pace (Sal's 24-tick top-up); tests/table.handsteps.test.ts (a made-up giver: farAtTouch, over 60, noSteps); tests/table.dynamics and tests/table.perf-and-culling (Sal's top-up). The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.

### The one scratch trial (decided by me, said here)

Branch scratch/men_builder-b6614-topup off c080ba3b, one file changed: src/scenes/men/reach.ts. A small table of the top-up clips' own keys, vince.action.top-up-his-money [6, 16] and donnie.action.top-up-his-money [6, 14] (pocket pose, grab pose), and in the giver an answer for a move of kind top_up whose written action plays that clip: touch = max(first, since + 6 x 4), let go = max(touch, since + 16 x 4 or 14 x 4), hold = the wrist as the file poses the drawn step. A move of kind top_up written with any other action is answered null as today. No file of src/table, src/game, src/talk, src/faces, of a head, of Sal's drawer or of the B6419 list is changed; no test is changed or added; no pin, bar or title changed.

The read: throwaway tests/zz_b6614_t.test.ts (source b6614/zz_t.ts; the read of B6584 with its PUSH lines unchanged, and for every stack of a top-up at Vince's or Donnie's seat: first tick, action written and its span, touch, let go, cut, landing, ticks standing / riding / going, mm from hold to stack at the touch, longest drawn step), three nights of P's seven: seeds 1987, 2, 1. One process, runner b6614/runt.sh, raw under /dev/shm; the copy removed at once.

Why three nights: on P's print these hold the four pushes with no action written in time (seed 2 push 85, seed 1987 pushes 72 and 138, seed 1 push 56), which I take to follow top-ups (an inference; the trial's print says the game's man_tops_up ticks).

### Bars, named before the run

- T1 tsc prints nothing with the change and the copy.
- T2 3 of 3 nights pass, exit 0.
- T3 the PUSH lines of seeds 1987, 2 and 1 byte for byte P's (the trial moves no push).
- T4 every top-up stack written with "top up" gets the giver's steps on every tick it is read (no answer 0, alone 0).
- T5 at the touch the hold within 30 mm of the stack on every one (the table's touchMostM).
- T6 no drawn step of a top-up stack over 60 mm in a tick (the table's stepMostM).
- T7 every top-up stack rides the hold from its touch to its let go (cut none before the let go).
- T8 the pin at tests/men.reach.test.ts 218: by file only, not run.

### Forecast

- T1, T2, T3: MET.
- T4: MET for the stacks written "top up"; some stacks of a top-up are written with the push after it and get null as today (how many: no forecast).
- T5: NOT MET on every one. The stack is made at the table's point over the felt, the hold is the wrist at the pocket pose; by how much: no forecast, over 100 mm.
- T6: MET (the hand stands on a whole step for 4 ticks; a cut stack goes alone at 50 mm or less).
- T7: NOT MET on every one. The top-up is cut 24 or 28 ticks in; the touch is on tick 24; a 24-tick top-up rides 0 ticks, a 28-tick one 4 ticks, and none reaches step 16 or 14.
- T8: the pin stays as it is by file (its move's action is "push a bet", not his top-up); NOT READ by run.
- How many top-ups the three nights hold: 4 or more; no number forecast.

If a bar is NOT MET I stop, say which and by how much, and make no second build. Nothing offered, nothing laid, nothing to the joiner; the tip named to the lead only. A way that draws the top-up clip whole or squeezed (as Sal's kEff) needs the drawing changed and stays paper.

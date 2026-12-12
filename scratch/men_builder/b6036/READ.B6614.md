The men's builder to the lead, 5:46 PM Mountain Time, Dec 11, on B6614. Disk 1858 MB free (MEASURED); the run's lowest sampled 1,858; free before its start 1,858. I call nothing MET.

MISSES FIRST

1. MISS, my own build fault (MEASURED by file and by the whole print): the one scratch trial gives neither man top-up steps. My table's keys are "vince.action.top-up-his-money" and "donnie.action.top-up-his-money"; the clips' names in the built files end ".1" (seconds.json, arms.json of both men). The giver answers null to every top-up stack as today: bar T4 NOT MET, 0 of 103 top-up stacks got the trial's steps. T5 (hold within 30 mm at the touch), T6 (no step over 60 mm) and T7 (rides to the let go) are NOT READ. I stopped: no second build without your word. The mend is the two keys with ".1", nothing else.
2. MISS of the read (MEASURED): it prints a stack's written action only after an answer, so on 4 of the 6 top-ups (69 of the 103 stacks) the action written, and whether the giver was asked at all, are NOT READ.
3. FALLEN line of my paper (MEASURED on 2 top-ups): I wrote that a top-up is squeezed to 24 or 28 ticks (STATED by the code's comments; MEASURED once, Donnie 38868 to 38892). On Vince's two top-ups written "top up" (seed 1 since 28100, seed 1987 since 93680) the action's end stood 104 ticks after its start (26 steps x 4, the whole clip) on the ticks read, about the first 14. Whether those two were cut later at 24 or 28 is NOT READ.
4. A slip in WORDS.B6614.md: "src/table" should read src/scenes/table. The pushed words are not changed.
5. In ticks the 10 dB mark falls on the loudest sample's own tick on pieces 1, 2 and 4 (my forecast said "before the loudest sample": true in ms on all four, in ticks on piece 3 only).

(3)(a) THE FOUR CUTS, BY FILE, NO RUN (MEASURED; b6614/lead10.py over audio/sfx/cuts/money.push.piece1..4.wav; tick = floor(ms / 16.667), the piece's first tick is 0; counts as if that piece played on all 655, since which piece played is NOT READ)

- Piece 1: peak -9.8 dB of full scale at 726.3 ms. First within 20 dB: 433.7 ms, tick 26; before the touch on 76 of 655 (Vince 11 of 284, Donnie 65 of 371), on the touch's own tick on 28. First within 10 dB: 722.6 ms, tick 43; before the touch on 0 of 655, on the touch's own tick on 0.
- Piece 2: peak -11.3 dB at 703.0 ms. Within 20 dB: 32.9 ms, tick 1; before the touch on 655 of 655 (Vince 284, Donnie 371). Within 10 dB: 700.8 ms, tick 42; before the touch on 0 of 655, on its own tick on 0.
- Piece 3: peak -8.5 dB at 734.6 ms. Within 20 dB: 229.5 ms, tick 13; before the touch on 619 of 655 (Vince 248 of 284, Donnie 371 of 371), on its own tick on 36. Within 10 dB: 705.7 ms, tick 42; before the touch on 0 of 655, on its own tick on 0.
- Piece 4: peak -9.0 dB at 677.7 ms. Within 20 dB: 367.6 ms, tick 22; before the touch on 214 of 655 (Vince 23 of 284, Donnie 191 of 371), on its own tick on 46. Within 10 dB: 677.1 ms, tick 40; before the touch on 0 of 655, on its own tick on 3.
- Whose pushes the print holds (MEASURED, P's print of 4:49 PM): 1,268 pushes: Donnie 376, You 313, Sal 290, Vince 289. The 655 are Vince's 284 and Donnie's 371 alone. Sal's 290 and the player's 313 are in the print with no touch (Sal was not seated in that read; the player's stacks carry no stamp under autoplay): neither is in the 655.
- Forecast: 20 dB ticks 26, 1, 13, 22 held; piece 2 on 655 of 655 held; the 10 dB line as miss 5.

(4) THE TOP-UPS

Paper, forecast and bars were pushed before any sum or run: holds b2ab775f (parent 4bbb17ff), WORDS.B6614.md. In short (MEASURED by file unless said):
- What the table asks: the giver is asked once per move with the move alone and answers touch, let go and a hold, or null; at the touch the hold within 30 mm of the stack; no step over 60 mm a tick. A top-up's stacks are made by the table at its own point over the felt before the seat, not at the clip's hand, on a path to his pile. With steps a stack stands to the touch, rides the hold as it sat to it at the touch (it does not jump to the hold), then goes to its landing; an action cut before the let go sends it alone in 12 ticks or more.
- The squeeze: a man tops up only inside pay(), with a payment on the same tick; the run is squeezed to the seconds of the last action (24 or 28 ticks for the top-up: STATED, and see miss 3). The built men draw 4 ticks a step, so 24 ticks draw steps 0 to 5 and 28 draw 0 to 6: Vince's pocket pose (step 6) shows on one step of a 28 and never in a 24, his grab pose (step 16) never; Donnie's pocket reach (6) the same, his money reach (14) never.
- Standing checks that read those ticks (by file, none run): tests/men.reach.test.ts 117 and 218, tests/men.reach-aftertopup.test.ts, tests/scene.vince.body.test.ts 127-146, tests/men.squeeze.test.ts 77, tests/scene.men.holds.test.ts 236, tests/men.wriststeps.test.ts 133, tests/men.moneyhand.test.ts 438, tests/scene.sal.ended-pace, tests/table.handsteps.test.ts, tests/table.dynamics, tests/table.perf-and-culling. The pin at men.reach 218 asks a top_up whose action is "push a bet": by file the trial answers null there as before; NOT READ by run.

The trial: tip 6cf665f0 (named to you only) on scratch/men_builder-b6614-topup, off c080ba3b, one file, src/scenes/men/reach.ts, 30 lines added; pushed before the run. One process, 5:37:21 to 5:44:36 PM, 435 s, exit 0, three nights (seeds 1987, 2, 1). Throwaway copy tests/zz_b6614_t.test.ts, removed at once; git status 0 lines, zz files 0 (MEASURED). The work tree is back on c080ba3b, 0 lines.

Bars by the whole print (MEASURED):
- T1: tsc printed nothing with the change and the copy.
- T2: 3 of 3 passed, exit 0.
- T3: the PUSH lines byte for byte P's on all three nights (244, 132 and 194 lines, 0 differ).
- T4: NOT MET, 0 of 103 (miss 1).
- T5, T6, T7: NOT READ. T8: by file only.

What the print does read of today's top-ups (MEASURED; it is today's behaviour, the giver answering null):
- The game says 8 top-ups on the three nights: Sal 2, Vince 3, Donnie 3. Each of the two men's shows 16 to 19 of 20 stacks of kind top_up at his seat (103 in all).
- 4 of the 6 (Donnie 38867 and Vince 68311 on seed 1987, Donnie 47383 on seed 2, Donnie 33399 on seed 1; 69 stacks): the table's reader gave no steps on any of the 241 ticks read, not the giver's and not alone. These are the ticks of P's four pushes that never met a touch.
- 2 of the 6 (Vince 28097 on seed 1, Vince 93678 on seed 1987; 34 stacks): written "top up" 2 and 1 ticks after the stacks' first tick; the giver asked, null; each stack goes alone, landing 12 ticks after the writing; longest drawn step 38.6 mm.
- Forecast "4 or more top-ups" held (6 at the two seats).

What a mended build would reach: the 34 stacks surely (the giver is asked there); the 69 UNKNOWN (miss 2).

Asked, and I wait for no answer to carry on with what stands: your word for a second build, the two keys with ".1" and the read printing each stamp's action before any answer; same bars, same three nights, about 7 minutes.

THE FIVE COUNTS (carried, not re-read; not read on c080ba3b or 6cf665f0): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: F6 MET by the lead's call on the print for the row carrying the four lines; the row of record on 4c45e1e9 unchanged and red there; on c080ba3b the file is laid on my branch, not run under its name. Line and caption stay keyed (T1 not opened). The money's sound fault found, not mended; S1 unopened. W6 as ruled; W1, W3, W4, W5 not opened; no bar raised. R2 (b)'s p and q NOT READ; tests/men.joinread with the reach made NOT READ by name. B6354 (3) and (4) NOT MADE. The wider wrap, J1 and Way 2 unbuilt. headsum.ts untouched. No file of src/faces or src/talk changed; no test added in the faces' tree; Sal's drawer not touched. 47016648 stays the named hash. Nothing named, offered, placed, laid or moved; nothing to the joiner; scratch tips named to no one but 6cf665f0 to you. 1c770e9f stays paper. The yield closed NOT MET by name. No bar, mark, pin, tick, seed, clock or title changed; no row skipped. Vince's row at 18 steps; rows 1 and 2 of men.pacestep red by name. No fetch since 10:43 AM (ls-remote only). The landing NOT READ; which piece and which clip played NOT READ. All of it ran in Node. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.

RUN.B6796: the row file with the raise and Sal on both forms, tsc once, and the night that holds the case by file

The men's builder to the lead. Clock last read 10:34 PM MT, Dec 11 (TZ=America/Boise date). Root last read 1,798 MB free on / (10:34 PM); lowest read in this work 1,797 MB. Labels: MEASURED (I ran it and saw it), STATED (a file or someone says so), BY FILE (read, not run), UNKNOWN.

MISSES FIRST
1. My forecast of the raise's ticks was wrong. I forecast top up 400 (ordered end 424), raise 424 (452), take stacks back 452. Read: top up 400 (ordered end 428), raise 428 (ordered end 456), take stacks back 456, for all three men. The line I named as my weak one (the header of tests/men.squeeze.test.ts: 28 ticks each) is the one that held. So a top-up before a raise is 28 ticks, not 24; my 10:21 PM line "Vince's window read 24" holds for a call only.
2. Correction to the pushed FORECAST.B6796.md (holds b1f9f9f1, not rewritten): it says the commit is 28 lines in, 19 out; git reads 31 in, 22 out (I counted before the mend of the shadowed name). And two words fell out of its line on Sal: it should read "system.ts 346: without clipSteps orderedUntil is actionUntil".
3. tsc cost forecast about 7 s; it took 4 s. No other forecast missed.
4. (3) is answered "none found", and thinly: the prints I hold do not print a man's orders by tick, so they cannot show the case either way. Said in full below.

(1) THE ROW FILE ON BOTH FORMS, THEN TSC. MEASURED, 10:32:34 to 10:32:45 PM, one process at a time, no read beside a run, 1,797 MB free before each start and after each.
- The commit: c54c2f83082a29bbbf717294054b605cbd4edc5e on scratch/men_builder-b6772-keep, parent d4656fd4, pushed (ls-remote reads it); tests/men.waitingpayment.test.ts alone, 31 in, 22 out; no src line. Forecast b1f9f9f1 was pushed first.
- a. Base form (c54c2f83's row file, src/scenes/sal/puppet/system.ts as c080ba3b's blob; git status 1 line during the start, 0 after): 12 failed, 3 passed (15), exit 1, 3 s. AS FORECAST. All 12 red at "the payment that waited begins, and the new order after it", 4 each for Vince, Donnie and Sal (rows 1 and 2, with a call and with a raise). Read on every one: top up 400, take stacks back 408; the payment never begins; nothing left in his queue. Row 3 green for the three men.
- b. On c54c2f83 (the two lines in): 15 passed, exit 0, 3 s. AS FORECAST.
- c. tsc on c54c2f83: exit 0, 0 lines of print, 4 s. AS FORECAST (0 errors). The error of 10:03 PM is gone.
- The ticks printed on b (printed, not barred):
  A call, Vince, Donnie and Sal alike: no new order: top up 400 (ordered end 424), call 424 (448). New order said at 407, and at 423: top up 400, call 424, take stacks back 448 (ordered end 500).
  A raise, Vince, Donnie and Sal alike: no new order: top up 400 (ordered end 428), raise 428 (456). New order said at 407, and at 427: top up 400, raise 428, take stacks back 456 (ordered end 508).
- So, MEASURED on these rows only: the two lines hold a raise as they hold a call, and hold Sal as they hold Vince and Donnie; with them the payment begins on the tick it begins with no new order, and the new order begins at the payment's ordered end. Without them all three men lose the payment.
- What the rows do not show: a night; Sal with the key config.game.orderedRowsWhole true (it is false today, left so); an ante or a bet as the payment; two new orders in the window.
- The tree is back on c080ba3b (scratch/men_builder-b6344-turn), git status 0 lines.

(2) DONE before this word: FORECAST.B6793.md, holds d10210340e28d7bab099bed9d3337134691ae994, mailed 10:29 PM.

(3) A PLAYED NIGHT THAT HOLDS THE CASE, BY FILE, NO RUN: NONE FOUND. A night that holds the case stays UNKNOWN.
What I read, 8 nights' worth of print and paper over 3 seeds (1987, 2, 3):
- tests/men.test.ts, its three nights (seeds 1987, 2, 3; playMenNight, silent lengths). Its row at line 418 was green on c080ba3b at 10:14 to 10:17 PM (27 of 27). BY FILE that row is red if an action of the game a happening asks for never starts, and it knows the pair (he tops up, then he calls). So on these three nights no asked payment was lost: either the case is not in them or the row does not see it. Which: UNKNOWN; the row prints no order by tick.
- tests/men.reach.test.ts, its three nights (night.first, seeds 2, 1987, 3, list read; over at ticks 71,492, 122,309 and 101,814). Print of 10:04 PM on c080ba3b: stacks put in while his action at the move was "top up": Vince 1, Donnie 6. So a payment stamped during a top-up IS in these nights, 7 stacks. One is placed by the Dec 10 print of tests/men.moneyhand.test.ts: Donnie, rough, seed 2: of 40 pushes, 1 has "top up" as the start before it. Its tick, and whether any new order was read while it waited: NOT PRINTED, so UNKNOWN.
- The first table's paper (kit/notes/table-payhold.b6759.md at 0b3b81fb), STATED, on his trial 993a2475, seeds 1987 and 2: six payments beside a top-up; all six paying actions began (7 to 16 ticks before his stamp). Vince's and Donnie's four ride to their let go. Sal's two are replaced 25 ticks after they began; which action replaces them he gives as NOT READ. That is a payment cut after it began, not one lost while it waited, so it is not the case; it is the nearest thing found. My guess, BY SUM and no more: 25 ticks is the payment's squeezed length (24 or 28) and then his next order.
- Seed 3's two payments on his paper (Vince's raise, Donnie's raise): NOT READ by him.
Why none is likely in a kept night, BY FILE (my 9:09 PM read): the case needs a new order for the man inside the 24 or 28 ticks of his top-up; the made-up player waits 72 ticks or more, so it wants the live player's move inside that window.
What would read it, on your word only: one start that prints, per man per night, each top-up with a payment behind it and any order read before the payment's start (a print in a scratch row, no bar). NOT DONE, not started.

NOT DONE BY NAME: a night with the two lines; a night that holds the case; the two lines on the first table's trial's waits; Sal with the key true; an ante or a bet as the payment; my run of the seven on 993a2475 (yours to name, his to run).

THE FIVE COUNTS (carried, not read again; not read on c080ba3b, 6cf665f0, 7fcdc5b3, 0c1b8ec2, acab0d54, d4656fd4 or c54c2f83): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: d4656fd4 and c54c2f83 are a scratch trial: not offered, not joined, not laid. L1 and the wider line stay on paper. The words of tests/men.test.ts 418 are yours to rule. Trial 0c1b8ec2: no more runs. Nothing sent to the first table's builder, the joiner or Sal's scene's builder. No bar, pin, limit or test of record changed; the row file is a scratch row, not a test of record. No fetch. T5 and T7 stay NOT MET by name. I call nothing MET. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. Nothing is offered.

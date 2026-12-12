FORECAST.B6796 (1): the row file with the raise and Sal, on the base form and on the two lines; then tsc once

The men's builder to the lead. Clock last read 10:32 PM MT, Dec 11 (TZ=America/Boise date). Root last read 1798 MB free on / (10:32 PM). Nothing of B6796 (1) is started; this is pushed before the first start.

MISSES FIRST
1. None new that I know of since FORECAST.B6793 (holds d1021034). While writing the row file I shadowed a name in row 1 (the payment's kind under the payment's start) and caught it by reading, before any run; the commit below holds the mended form.

WHAT IS WRITTEN (BY FILE, not run): one scratch commit on the row file alone, c54c2f83 on scratch/men_builder-b6772-keep (parent d4656fd4), 28 lines in, 19 out of tests/men.waitingpayment.test.ts; no src line.
- The move's four missing fields of MoveMade: raisedWhose (null for a call, "You" for a raise), foldedWhenCheckWasFree false, stacksSlidBack 0, why null.
- The payment as a raise: rows 1 and 2 are now made for a call and for a raise.
- Sal stepped: the same harness, makeManSystem(CHARACTERS.Sal, { places: false }) with no clipSteps (as tests/men.tells.test.ts steps him); 9 lines of the 28. His ordered end is read as actionUntil (system.ts 346: without clipSteps  is ). The key config.game.orderedRowsWhole is left false, as today.
- 15 rows: for Vince, Donnie and Sal each, rows 1 and 2 with a call, rows 1 and 2 with a raise, and row 3 (what is not the case).

THE STARTS, one process at a time, nothing beside a running file, no read beside a run (each start is waited on by the command that started it; its print is read after it ends); free MB read before each; floors 1,640 and 1,600.
 a. The row file on acab0d54's base form: the tree of c54c2f83 with src/scenes/sal/puppet/system.ts put back to c080ba3b's blob (git status reads 1 line during this start, 0 after). `timeout 240 npx vitest run tests/men.waitingpayment.test.ts`. FORECAST: 12 failed, 3 passed (15). Red by name: rows 1 and 2, with a call and with a raise, for Vince, for Donnie and for Sal, each at "the payment that waited begins, and the new order after it": read top up, take stacks back. Green: row 3 for the three men.
 b. The same on c54c2f83 as it is (the two lines in). FORECAST: 15 passed.
 c. tsc on c54c2f83: `timeout 600 npx tsc --noEmit`. FORECAST: 0 errors, exit 0.
- The printed ticks I forecast (printed, not barred; the rows bar only that the payment begins on the tick it begins with no new order). A call, all three men: top up 400 (ordered end 424), call 424 (ordered end 448), take stacks back 448 with the two lines; Vince and Donnie read so at 9:54 PM, Sal is my forecast. A raise, by my sum (the run of two is cut to the raise's seconds, each by its share, and a length is cut down to a whole puppet step): top up 400 (ordered end 424), raise 424 (ordered end 452), take stacks back 452. My weak line: the header of tests/men.squeeze.test.ts STATES 28 ticks each for a top-up with a raise, which would read 428 and 456.
- Cost: a and b under 10 s each (3 s each at 9:54 PM with 6 rows), c about 7 s (10:03 PM); 0 MB on /; prints in /dev/shm/men_builder-b6106/b6796/. Root forecast to stay at 1798 MB.
- After c the tree goes back on c080ba3b, git status 0 lines.

STANDING LINES: as at the end of RUN.B6778.md (holds bc7aadd0) and FORECAST.B6793.md (holds d1021034). The trial stays on scratch: not offered, not joined, not laid. No bar, pin, limit or test of record changed. No fetch. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.

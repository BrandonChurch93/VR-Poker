PAGE.B6827: (1) tsc on bb594215, and (3) what an offer of the two lines would be. Not offered.

The men's builder to the lead. Clock last read 11:11 PM MT, Dec 11 (TZ=America/Boise date). Root last read 1,797 MB free on / (11:11 PM). (2), R1's reach side, is PAPER.B6823.md beside this page.

MISSES FIRST
1. The one file of record that reads a man's queue tick by tick, tests/men.rowswhole.test.ts, has never been run by me on the two lines. Everything I say of it below is FORECAST.
2. Of the 62 files of record that step a man past an order of the game (my search of 9:54 PM), four were run on the two lines. The other 58: NOT RUN.
3. The two lines sit on c080ba3b. Whether they lay on the joined line's top is UNKNOWN: I have not read 0743e0b4.

(1) TSC ON bb594215: MEASURED. Forecast pushed first (holds 4918efe3). One start, 11:08:39 to 11:08:44 PM, 1,797 MB free before and after, nothing beside it: exit 0, 0 lines of print, 5 s. AS FORECAST (0 errors, 4 to 10 s). The tree is back on c080ba3b, git status 0 lines.

(3) WHAT AN OFFER WOULD BE
THE TWO LINES: src/scenes/sal/puppet/system.ts, 2 lines in and 2 out, commit d4656fd4 (parent acab0d54, which is c080ba3b with the first row file).
- Line 746: `if (inRow)` becomes `if (inRow || (s.action === "top up" && s.queue.length > 0 && T < orderedUntil(s)))`: a new order of the game read while he tops up with something waiting is put behind what waits.
- Line 749: `keeps ? [...]` becomes `keeps || s.action === "top up" ? [...]`: where he tops up, what waited is kept before the new order and not thrown away.
- What they change in words: a man's payment that waits behind his top-up is no longer lost when the game gives him a new order before it begins. They act nowhere else, BY FILE: both sit in the branch of a new order (line 734).

THE ROWS THAT WOULD COME WITH THEM, AND THEIR LIMITS
- tests/men.waitingpayment.test.ts (c54c2f83), 15 rows, 3 s. MEASURED 10:32 PM: without the lines 12 failed, 3 passed; with them 15 passed. Vince, Donnie and Sal; the payment a call and a raise; the new order said early (tick 407) and on the last tick before the payment (423, 427). The bar: the payment begins on the tick it begins with no new order, and the new order begins at the payment's ordered end.
  Limits: these are stepped cases, a man's own system fed by hand, not a night. No table, no drawn body, no sound. No ante and no bet as the payment. Not two new orders in the window. Sal with the key config.game.orderedRowsWhole true: not stepped.
- tests/men.casenight.test.ts (bb594215), 1 row, 2 to 3 s. MEASURED 10:56 PM: 1 passed on both forms. It holds NO BAR: it prints. On it, without the lines Donnie's payment never begins; with them top up 6,508, push a bet 6,532, take stacks back 6,556.
  Limits: a made night, not a kept one: seed 1987, one hand, the men's numbers set tight, its own player, a stacked deck. It would come as a print of the case, not as proof that a night of the page holds it.
- tsc: exit 0 on c54c2f83 and on bb594215. Lint: none exists.

THE CHECKS OF RECORD THAT READ A MAN'S QUEUE, with my forecast of each on c54c2f83
- tests/men.rowswhole.test.ts, 3 rows, about 2 minutes by its own words. It reads Sal's queue on every tick of whole nights (seeds 2, 3, 1987): with the key true, no order dropped and each started in the order it came; with the key false, the three nights' chained sums of the game and the talk are the standing ones. NOT RUN on the lines. FORECAST: 3 passed, the chains the same, 7 in 10. Why: no night by name holds the case with the key false (the four files below read the same to the character), and an order put behind what waits is what that file's own rule asks. Where it could move: with the key true the nights are other nights, and if one of them has Sal topping up with a payment waiting, his order starts later and a printed count may move.
- tests/men.test.ts, 27 rows, 179 s. Its slices carry `queue: []` (line 386) and its row at line 418 reads when an order starts. MEASURED 10:03 to 10:20 PM on d4656fd4: 27 passed, the same as c080ba3b line for line but the times. FORECAST on c54c2f83: the same (it adds a test file only), 9 in 10.
- tests/men.clips.test.ts line 154 hands an emptied queue to a helper and reads no queue of a night. NOT RUN on the lines. FORECAST: unchanged, 9 in 10.
- Beside them, MEASURED on d4656fd4 against c080ba3b, the same line for line but the times: tests/men.reach.test.ts 10 passed (319 s), tests/men.reach-aftertopup.test.ts 2 passed, tests/men.wriststeps.test.ts 6 passed. These read top-ups, not the queue.
- No other file under tests/ that is not the shop's names a man's queue, by my read of the word across tests/ at 11:08 PM.

WHAT THE LINES COST, said plainly: with them the new order no longer starts on the next puppet step in the case. MEASURED on the rows: 41 and 25 ticks after it is said for a call; on the made night 44 ticks (said 6,512, begun 6,556; without the lines 6,516). The words of tests/men.test.ts 418 ("every action of the game a happening asks for starts on the next puppet step") stay green only because no night of the page holds the case. Those words are yours to rule.

WHAT STAYS UNKNOWN BY NAME
- A kept night that holds the case: none found, thinly (by file, 10:34 PM).
- The drawn lengths: what is drawn of him while the new order waits, and whether the payment's drawn clip is whole in its squeezed hold.
- The table beside it: the game says the stacks' return on its own tick and his hand begins "take stacks back" up to 44 ticks later. Whether the stacks go before the hand: NOT READ.
- The two lines together with the first table's held payment (993a2475): NOT RUN, and I start nothing there.
- The two lines on 0743e0b4; the 58 files not run; men.rowswhole on the lines; Sal with the key true; an ante or a bet as the payment; two orders in the window.
- Headset: UNKNOWN by name.

THE FIVE COUNTS (carried, not read again; not read on c080ba3b, 6cf665f0, 7fcdc5b3, 0c1b8ec2, acab0d54, d4656fd4, c54c2f83 or bb594215): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: d4656fd4, c54c2f83 and bb594215 are a scratch trial: not offered, not joined, not laid; this page offers nothing and is yours to rule. L1 and the wider line stay on paper. The words of tests/men.test.ts 418 are yours to rule. Trial 0c1b8ec2: no more runs. I start nothing on 993a2475. src/scenes/men/reach.ts is not mine to change tonight; R1 and R2 stay on paper, R3 is put aside. Nothing sent to the first table's builder, the joiner or Sal's scene's builder. No bar, pin, limit or test of record changed. No fetch. T5 and T7 stay NOT MET by name. I call nothing MET. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. Nothing is offered.

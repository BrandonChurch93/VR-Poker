FORECAST.B6772: the new row and L2, words before any run

The men's builder to the lead. Clock last read 9:54 PM MT, Dec 11 (TZ=America/Boise date). Root last read 1798 MB free on / (9:54 PM). Nothing run yet; this is pushed before the first start.

MISSES FIRST
1. None new since PAPER.B6763 (holds d28a9ec3) that I know of. One thing to say plainly: the new row below is written and not run, not even once to try its harness, because your word is words first. So a red on c080ba3b can come from the row's own harness and not from the fault; I will say which it is from the print, and I will not mend the row and run again without saying so.

WHAT IS WRITTEN (BY FILE, not run)
- The row: a new file, tests/men.waitingpayment.test.ts, 110 lines, not a test of record. One man stepped by hand (Vince, then Donnie), each with his own table of drawn lengths (clipSteps), no night, no clock read, seed 2. The game says "man_tops_up" and a "call" of his on tick 399; he reads them on the puppet step of tick 400.
  Row 1, a man: "take stacks back" (stacks_returned) said 8 ticks into his top-up. Wanted: he does top up, call, take stacks back; the top-up begins where it begins with no new order; the call begins on the tick it begins with no new order; take stacks back begins on the first puppet step at or after the call's ordered end; nothing left in his queue.
  Row 2, a man: the same order said on the tick before the payment's first, so it is read on the very step the payment begins. Wanted: top up, call, take stacks back; the call on its own tick; nothing left.
  Row 3, a man: what is not that case is cut as today: a top-up with nothing behind it, and a call with nothing behind it, each given the new order 8 ticks in: the new order begins on the next puppet step (tick 400, then 408).
  Six rows in all (three a man).
- L2, two lines of src/scenes/sal/puppet/system.ts on c080ba3b, as in PAPER.B6763:
  746: `if (inRow || (s.action === "top up" && s.queue.length > 0 && T < orderedUntil(s))) {`
  749: `const all = keeps || s.action === "top up" ? [...s.queue, ...run] : run;`
  Line 749 is what row 2 needs (the order read on the step the payment begins, when 746's window has closed).

FORECAST (mine, by file)
- Start 1, on c080ba3b with the row alone added: 4 RED, 2 GREEN. Rows 1 and 2 red for both men at "the payment that waited begins, and the new order after it": the print reads top up, take stacks back; the call is not there. Row 3 green for both. With no new order I forecast top up at 400 and the call at 424 (Donnie) and 428 (Vince), from my 9:09 PM read of the window (24 and 28 ticks); those two numbers are printed, not barred, and a different window is a miss of my read, not of the row, so long as it is over 12 ticks.
- Start 2, on the scratch commit with L2: 6 GREEN. The call begins on the same tick as with no new order; take stacks back begins on the first step at or after the call's ordered end.
- Cost: each start 5 to 20 s by the wall (one file, 12 plays of 879 ticks, no pose written), under `timeout 240`; 0 MB on / (the print goes to /dev/shm/men_builder-b6106/b6772/). Memory not forecast. One process at a time, nothing beside it; free MB said before each start; floors as before (start at 1,640 or more, stop at 1,600).
- Where it is built: a scratch branch of my own from c080ba3b, scratch/men_builder-b6772-keep: one commit that holds the row alone, then L2's two lines as one commit. Not offered, not joined, not laid. No test of record, bar, pin or limit is changed; tests/men.test.ts is not touched.

ON (2), THE FETCH: I cannot forecast what one commit of his brings under 100 MB (UNKNOWN: his branch holds built files and I have not read their sizes). So I take the second way when he names his commit: his change through the API as a patch into /dev/shm, applied on his base in a detached tree, and the tree hash of what I run shown the same as his commit's tree by the API. No fetch.

AFTER THE TWO STARTS, by file and with no run: which rows of mine read lines 746 to 757.

STANDING LINES: as at the end of PAPER.B6763.md (holds d28a9ec3), with B6772: L2 is a trial on scratch, not offered, not joined, not laid; L1 and the wider line stay on paper; the words of tests/men.test.ts 418 are yours to rule when a night is counted. T5 and T7 stay NOT MET by name. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.

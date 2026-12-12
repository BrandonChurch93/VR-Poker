FORECAST.B6841.2: R2 laid on scratch; the four starts of (3), each forecast here before its start
The men's builder. Clock read 12:17 AM MT, Dec 12 (TZ=America/Boise date). Root read 1,797 MB free on /.

MISSES FIRST
1. A type check ran WITHOUT its forecast pushed: `npx tsc --noEmit -p .` on the tree with R2 laid and not yet committed, 12:16:32 AM, 7 s, exit 0, 0 lines, root 1,797 MB. I ran it as I laid the lines and it is a start by your rule. It is said here; the type check of (3) is forecast below and run again on the committed tree.
2. Lines: PAPER.B6833 said about 85 added and 12 changed. LAID: 235 added, 23 removed, src/scenes/men/reach.ts alone (git diff --shortstat). Near three times my estimate: the words over the new functions, the corner's two helpers, and the tail's rule of miss 4.
3. One correction line to PAPER.B6833 section 3 and PAPER.B6841.0: hs is `Math.floor((laid - since) / k) + 1`, the first whole step AFTER the stamp's tick, not at or after it. MEASURED by the row (below): the stamp laid on 47,420 is first read by the drawing of 47,421, inside step 3; with the paper's hs the form would have changed inside a step. On seed 2 hs is 4, the sum gives n 6 and late 3: the same touch, step 9.
4. One correction line to PAPER.B6833 section 5, on the miss I named in FORECAST.B6841.1: after the clip's LAST let go no stack is in the hand, so the rule of the form with no stacks is open there after all. As laid: to the last let go the clip's step is `step - late`; after it the steps the wrist goes least over are left out (the rule of reach.ts lines 892 to 895, from the last let go on), and only where none is left are the clip's last steps not drawn. MEASURED by the row on 993a2475: Donnie's call.3 has five steps of 2.2 to 2.9 mm after its let go (ticks 47,460 to 47,476) and goes home on steps 18 to 22 at 43.7 to 47.3 mm.
5. Section 6 of PAPER.B6833 as laid: the giver counts with no top up handed to it; the namer adds the difference from his slice (`cameOfSlice`: the start before the action's, its clip a top up's, its step `floor((since - k - before.since) / k)`), and keeps it under the action's start as it keeps a sip's steps. Where the slice has moved on and the list of starts no longer holds the top up, what was kept is said again.

MEASURED, the row alone on 993a2475 before R2 (forecast b3b780c6): `NO_COLOR=1 timeout 113 npx vitest run tests/men.heldpush.test.ts` on e9a41626, 12:12:57 to 12:14:08 AM, 71 s (forecast 90), exit 1, root 1,797 MB before and after. 1 failed (1), bar 1 held and bar 2 fell: AS FORECAST. HELD 2: stack.Donnie.20 and stack.Donnie.21, "call", since 47,408, stamped 47,420, first read on tick 47,421. OVER, one line: Donnie R 195.2 mm, tick 47,421, call.3 step 2 to step 3. No other OVER line. The way before it: the form with no stacks, share 0.100 a step, late 3, steps of 50.4, 50.5, 50.5, 42.7 mm (my sum said 51.1). The giver's touch 47,432, let go 47,456; the namer's none.

LAID AND PUSHED: scratch/men_builder-b6841-r2 at 058b0574 (e9a41626 the row, then R2). Two files against 993a2475: tests/men.heldpush.test.ts and src/scenes/men/reach.ts. Nothing else.

THE FOUR STARTS, one process at a time, each print to /dev/shm, no start under 1,640 MB, stop at 1,600 MB; bound 1.25 times the forecast
(a) `timeout 10 npx tsc --noEmit -p .`: exit 0, 0 lines, 8 s.
(b) `NO_COLOR=1 timeout 94 npx vitest run tests/men.heldpush.test.ts`: 75 s. 1 passed (1): 6 in 10. HELD 2, the same two stacks, since 47,408, stamped 47,420. Donnie R's longest step in the window 50 to 55 mm; the way's steps after the stamp 46 to 55 mm on ticks 47,424 to 47,444. The namer's touch 47,444 and let go 47,468 (the giver's 47,432 and 47,456, 3 steps more by the namer): 6 in 10. No OVER line at the call's end (ticks 47,468 to 47,504): 7 in 10.
(c) `NO_COLOR=1 timeout 413 npx vitest run tests/men.reach.test.ts`: 330 s (MEASURED 319 s on d4656fd4 tonight, another line). Its rows by name:
   - A and B (line 172, the whole nights, rough and film): green 5 in 10 each, both 4 in 10. Where red: the way-in bar (line 128) or line 114, on a held payment of seed 3 or 1987.
   - C and D (line 183): if A and B are green they are read by their own bar for the first time on the trial: RED 7 in 10 (a payment pushed on his action's first tick carries its action on that tick and is counted "no stamp on the first tick"); if A or B is red they fall on "the row above is read first".
   - E and F (line 191): if A and B are green, green 6 in 10; else they fall as C and D.
   - The file's other rows: as on the trial today, which I have not read; green 8 in 10.
   - So the count of failed rows: 2 to 6 of the file's rows. All green: 1 in 10.
(d) `NO_COLOR=1 timeout 150 npx vitest run tests/men.wrists60.test.ts -t "the night of seed 2 read"`: 120 s. The seed 2 row: no OVER line, green: 5 in 10. Donnie R's 195.2 mm at 47,421 gone: 8 in 10. The night's last tick the same as the trial's 71,492: 5 in 10 (the stack leaves his pile 12 ticks later, and what the table does with that is not mine to sum). The other rows of the file skipped by the name's filter.
If a bound ends a start, or root reads under 1,640 MB before one, I stop there and mail. After (d) I stop and mail what read, misses first. No second build without your word.

GUARD: B6841 against my papers: nothing differs. Nothing is offered. Headset: UNKNOWN by name.

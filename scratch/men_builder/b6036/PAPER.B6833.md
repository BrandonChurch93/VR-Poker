PAPER.B6833: R2 in its best form, written out to the line (paper, no run)
The men's builder to the lead. Clock read 11:38 PM MT, Dec 11 (TZ=America/Boise date). Root read 1,797 MB free on / (the lowest read tonight 1,797 MB). No run, no src line, no fetch. Lines are src/scenes/men/reach.ts as it stands on c080ba3b, read BY FILE; I did not read the file on 993a2475 (his patch as I took it at B6793 does not touch it: STATED by his patch's list of files).

MISSES FIRST
1. R2 alone does not turn the seven green, by my own forecast: 1 in 10. It is built for the wrist (rows A, B and tests/men.wrists60). Rows C, D, E and F read the action's FIRST tick, and a held payment has no stack on its move on that tick whatever the reach does. They stay as the trial prints them today unless the table stamps on the first tick, or R1's mark is read at line 724, or the rows' words are ruled by you. I did not say this plainly in PAPER.B6831.
2. One correction line to PAPER.B6823 (holds e46d3679, not rewritten): "the wrist's longest step is held by no bar" is true of tests/men.reach.test.ts alone; tests/men.wrists60.test.ts line 149 bars every wrist step of a whole night at 60 mm.
3. One correction line to PAPER.B6831 (holds 0dbdb546, not rewritten): I wrote that the giver's count "comes through the namer" as if for every held push. Narrower, BY FILE: the stamp's tick is in the move itself (move.first, src/scenes/table/handsteps.ts line 470, from mvFirst line 351), so the giver counts a held push with no top-up before it by itself. The namer is needed only where he came from a top-up.
4. Which one of the seven is green on his trial I did not carry by name: UNKNOWN in my papers. Lengths below are stand-ins from head.json, not drawn lengths.
5. The body's step where the stamp falls after the clip's own touch step (5, below) is the weak point of R2 and is not solved on paper to my liking: I name two forms and pick one.

1. WHAT R2 IS, IN ONE LINE
From the first whole step at or after the stamp, the way runs from where the wrist was drawn on the step before to the wrist at the stacks, the same length on every step, over as many steps as that length needs; the touch, the let go, the hold and the body's step are later by the same count; before the stamp nothing is changed.

2. WHERE R2 ACTS AND WHERE IT DOES NOT
- (α) HELD: the stamps taken at line 724 carry mvFirst more than one tick after s.actionSince. Never so on c080ba3b or 0743e0b4 BY FILE (the table stamps on the action's tick or the tick after); so on the standing line R2 (α) changes no number by construction.
- (β) AFTER A TOP-UP WITH STACKS ON: `on` is not null and entered() names a top-up clip (the test of line 873). Today lines 1004 to 1031 count from home (line 699) and go straight from the top-up's pose: the second cause.
- Not touched: a push with no stamp at all (lines 986 to 1002 as they are), the first tick's hold (line 995), a stamp whose action is top up, take stacks back or idle (no track, line 980: the giver null, the stack alone), every clip that is not a push.

3. THE ONE COUNT (new, about 24 lines, set after stepOn, line 706)
`heldOf(track, since, firstAt, top, came)` answers `{ hs, n, late }` or null (null: neither (α) nor (β); the standing lines run).
- hs: (α) `Math.ceil((firstAt - since) / k)`, the first whole step at or after the stamp; (β) `came.step`.
- Where the wrist was, BY THE FILE ALONE (as line 878 counts today): with a top-up before and hs - 1 inside its way (afterTopUp's steps, lines 871 to 880), the point `(hs - came.step) / steps` along the way of lines 958 to 963 from `wristOfFile(came.before.name, came.before.step)`; past that way, `liftedAt(track, stepAfterTopUp(...))` as line 965; with no top-up, `wristOfFile(clip, hs - 1)`.
- The end: the wrist of lines 692 to 698 (`wristAtFirst` with the move's top, pair 0), the same vector lateOn measures to today.
- n: `Math.max(1, Math.ceil((wayM + REACH.startM) / REACH.stepMostM - 1e-9))` for (α), wayM by `wayLength` with the corner. For (β) the count is raised only where the standing count would step over the limit: `Math.max(first + lateOn.late - came.step + 1, Math.ceil(wayM / REACH.stepMostM - 1e-9))`, so a push after a top-up that steps under 60 mm today keeps its count.
- late: `Math.max(lateOn(track, top).late, hs + n - 1 - track.pairs[0][0])`. The first touch is on step `track.pairs[0][0] + late` of the action's clock.
- It reads nothing but its arguments and the clips' files: no state, no clock, no slice.

4. EACH CHANGE, BY LINE
- 708 and 733 (onMove): one field more in what it returns, `first`: the least `Number(d.mvFirst)` of the stamps it takes (one line in the loop after 725). Line 724 itself is NOT changed (R1 stays on paper).
- 985 to 988 (the fork): 985 as it is. 986 to 1002 as they are: with no stamp the form with no stacks goes on (its count 871 to 880, its corner 958 to 963, the first tick's hold 995). New, after 1003: `const held = heldOf(track, s.actionSince, on.first, on.top, entered ? entered() : null);` and one guard: `if (held && now.step < held.hs)` the answer is what the `!on` branch gives (lines 987 to 1002 moved into one function of 6 lines and called from both places), so the ticks between the stamp and the next whole step draw no new form.
- 1006: `const late = held ? held.late : lateOn(track, on.top).late;`
- 1007 and 1008: 1007 as it is (`first = track.pairs[0]![0] + late`). 1008: `const step = held ? stepHeld(track, now.step, held) : stepOn(track, now.step, late);` (5, below).
- 1011: as it is. 1015: `const came = held && came0 ? { ...came0, step: held.hs } : came0 && joinedLate(s) ? { ...came0, step: 0 } : came0;` 1016 and 1017 as they are.
- 1022: for held, in place of `cameAt(came, poseBefore!)` alone: `wristBefore(track, now, held, entered, poseBefore)` (new, about 16 lines): it draws the form with no stacks at step hs - 1 with this drawing's own pose (cameAt and lines 956 to 963, or line 965, or the clip's pose of step hs - 1 through poseBefore) and leaves the result in cameWrist and cameTurn. Nothing is kept from an earlier drawing.
- 1025: as it is (the wrist at the stacks, the reach whole).
- 1026: as it is in its letters; with came.step = hs it reads `(now.step - hs + 1) / n`.
- 1027: for held the way keeps the corner: lines 958 to 963 with `wrist` of 1025 in place of `wF` (moved into one function `alongWay(from, to, along)` of 8 lines, called at 958 and here). Not held: line 1027 as it is.
- 1028, 1030, 1031: as they are. The lift of 1030 is then met from the corner, not from under the felt's height.
- 761 and 762 (drawnOf, the body): 761 as it is. 762: `const held = on ? heldOf(track, s.actionSince, on.first, on.top, entered ? entered() : null) : null; const late = held ? held.late : on ? lateOn(track, on.top).late : (afterTopUp(track, entered)?.late ?? 0);` and at 764 `stepOf` gives `stepHeld(track, step, held)` where held. Before step hs it answers what the line gives today with `on` null.
- 1065 to 1067 (the giver): 1065: `const held = heldOf(track, move.actionSince, move.first, topOfMove(move), null); const late = held ? held.late : lateOn(track, topOfMove(move)).late;` 1066 and 1067 as they are in their letters. `touch >= move.first` (handsteps.ts line 225) holds: the touch is on step hs or later and hs times k is at or after move.first.
- The namer (1100 to 1120): 1101: `!lateOfStart ||` goes from the guard. After 1103: `const came = s ? cameOfSlice(s, move.actionSince) : null;` (new, about 8 lines: where the slice still stands in the push, or in the rest pushOf reads at lines 747 to 750, and `s.before` is a top-up, it answers the top-up's clip and its step `Math.floor((start - b.since) / k)`, and came.step 0). Then `more = heldOf(track, since, move.first, top, came).late - (the giver's own late)`, in steps. 1105: `steps` is the sip's steps home as today plus `more`. 1104 and 1109 to 1114 (`past`) keep the sum under move.actionSince as they keep the sip's today, so a tick once named is named again after the slice has moved on. 1118 and 1119 as they are.

5. THE BODY'S STEP (`stepHeld`, about 8 lines, after stepOn)
- Before hs: the step the line gives today with no stamp (the clip's own, or stepAfterTopUp's).
- From hs to the touch (n steps): evenly from the step drawn at hs - 1 to the clip's first touch step `track.pairs[0][0]`, rounded as line 705 rounds. After the touch: `step - late`, as line 705.
- Where the stamp fell before the clip's own touch step (his seed 2 case: stamp on step 3, Donnie's call.3 touches on step 6) the body goes forward only. Where it fell AFTER it, the body has played past the touch and walks back to it over n steps. The other form holds the body on the step it has and lets the arm alone travel: no walk back, but the body's step at the touch is then not the clip's touch step, which tests/men.reach.test.ts line 114 bars. I pick the walk back for the scratch build, because it keeps line 114, and name it as the look to read first on the takes. How it reads: UNKNOWN.

6. HOW THE GIVER'S COUNT IS THE SAME AS THE ARM'S AND THE BODY'S
- One function, heldOf, called at all three; it reads the clip, the action's start, the stamp's tick, the stacks' top, and the top-up he came from, and counts by the files alone (the drawn pose moves the wrist's start, never the count).
- The stamp's tick is one number in two places: `d.mvFirst` on the stack (the arm and the body, through onMove) and `move.first` (the giver), handsteps.ts line 470.
- The top is one vector in two places, as today at lines 1006 and 1065.
- The top-up he came from is the one input the giver is not handed. The arm and the body have it from entered(); the namer has it from his slice (line 1102). So: no top-up before, the giver alone is right; a top-up before, the namer adds the difference and `past` keeps it. That the namer's step of the top-up equals entered()'s `came.before.step` on every case: FORECAST 7 in 10, not read against src/scenes/men/drawn.ts tonight; where they differ by a step the hand is a step early or late at the stack, and tests/men.moneyhand line 251 reads that.

7. FORECAST WITH R2 ON 993a2475, ROW BY ROW (carried: 6 red, 1 green today; I ran nothing there)
- A and B (tests/men.reach.test.ts line 172, the two tiers' whole nights): red today on the way in (70.8 mm even step, 73.5 against 72.8). With R2: green 5 in 10 each. The way's even step is at most (60 n - 35) / n mm for (α) and 60 mm for (β). Named risks: the seam where no top-up went before (the count is by the file, the drawn start has the shoulders' turn and the breath on it: a few mm, UNKNOWN); line 114 where the body walks back; the bars of lines 104 to 117 other than 114, not read again tonight.
- C and D (line 183, the first tick's counts "Vince 0, 0, 0; Donnie 0, 0, 0"): R2 moves nothing. A push stamped one tick after his start is counted with no stamp on the first tick and a later share (helpers lines 267 to 277); a push stamped two ticks or more after is not counted at all. As the trial prints them today: 9 in 10.
- E and F (line 191, the first share on the action's first tick): the same. As today: 9 in 10.
- G (tests/men.moneyhand.test.ts line 251): if it is the green one today (6 and 1 over three pairs and a single suggests it; UNKNOWN), green still 6 in 10: the later touch can run a push's drawn end into his next sip, and 6 above. If red today because a stack goes with no giver (a stamp of top up, take stacks back or idle): R2 does not touch that.
- The seven whole and green with R2 alone: 1 in 10.
- tests/men.wrists60 (line 149, 60 mm, every wrist of Vince and Donnie, every tick): seed 2 (today one OVER, Donnie R 195.2 mm at 47,421): none OVER 6 in 10. Seed 3 (Vince's 116.4 mm at 28,656 is an ante's): 5 in 10. Seed 1987: 5 in 10. All three rows: 3 in 10. The file reads every tick, also outside push clips, where R2 changes nothing: what stands there on his trial is UNKNOWN to me (seeds 3 and 1987 pending by him).
- On the standing line (c080ba3b, 0743e0b4, no held payment): (α) the same to the number by construction; (β) the same 7 in 10, by the guard in 3. Today's prints there (57.1 and 54.5 mm) would be read again before anything else.

8. COST
- Lines, by estimate: src/scenes/men/reach.ts about 85 added and 12 changed (heldOf 24, stepHeld 8, wristBefore 16, alongWay 8, the `!on` branch as a function 6, cameOfSlice 8, onMove 3, apply 6, drawnOf 3, the giver 2, the namer 8, words). No other src file. No line of the table, of src/talk, src/faces or a head's file. One row file of its own under tests/men.* for the held case, about 120 lines, a made night with no bar of record.
- Seconds, one process at a time: tsc 5 s (MEASURED tonight on bb594215); tests/men.reach about 320 s (MEASURED 319 s tonight on d4656fd4); tests/men.moneyhand about 477 s (STATED by the third reader); tests/men.wrists60 three rows, each allowed 600 s, his run ended at a 220 s bound inside its second row (STATED): 600 to 780 s by my estimate; men.reach-aftertopup and men.wriststeps: seconds not kept in my papers, UNKNOWN. One whole pass: about 1,450 to 1,650 s, 24 to 28 minutes.
- Writing it: 40 to 60 minutes before the first run, by estimate.

9. WHAT A FETCH OF 993a2475 WOULD COST MY ROOT
- MEASURED through the API (its whole tree, 22,490 entries, not truncated, into /dev/shm): of its 21,435 blobs 6 are not in my store, 153,285 bytes unpacked: src/core/world.ts 59,438; src/scenes/table/index.ts 29,550; src/scenes/table/handsteps.ts 28,086; src/scenes/table/money.ts 19,659; tests/table.payhold.test.ts 9,703; kit/notes/table-payhold.b6759.forecast.md 6,849.
- MEASURED here: 0743e0b4 is in my store and stands under 25 of my local refs, so the server is told I have it; 993a2475 is not in my store. .git is 8,889 MB; root 1,797 MB free.
- ESTIMATE: `git fetch origin 993a2475a6cac9b76fc90ac0adf4c8357927b463`, the one commit by its hash and not the branch (its tip was f0179ed0 by ls-remote at 11:13 PM): the 6 blobs, the trees of four folders and two or three commits, packed: under 1 MB, and I hold it under 5 MB at 9 in 10. Under your 100 MB line of B6772. That his commits lie straight on 0743e0b4: STATED by his branch's name, not read.
- Without a fetch: the patch through the API into /dev/shm as at B6793, 0 MB on root.

GUARD: B6833 against my papers: nothing differs.

NOT DONE BY NAME: R2 beyond paper; the body's walk back read on a take; the namer's step of the top-up against entered()'s by src/scenes/men/drawn.ts; the bars of lines 104 to 117 but 114; which of the seven is green on his trial; reach.ts on 993a2475 by file; his sections after 21; seeds 3 and 1987 of tests/men.wrists60; a base read of men.rowswhole on c080ba3b tonight.

THE FIVE COUNTS (carried, not read again; not read on c080ba3b, 6cf665f0, 7fcdc5b3, 0c1b8ec2, acab0d54, d4656fd4, c54c2f83 or bb594215): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: d4656fd4, c54c2f83 and bb594215 are a scratch trial: not offered, not joined, not laid. L1 and the wider line stay on paper. The words of tests/men.test.ts 418 stay as they are and are yours to rule. Trial 0c1b8ec2: no more runs. I start nothing on 993a2475. No code line in src/scenes/men/reach.ts before your word; R2 alone first by your ruling, on paper; R1 on paper with his section 21; R3 put aside. Nothing sent to the first table's builder, the joiner or Sal's scene's builder. No bar, pin, limit or test of record changed. No fetch. T5 and T7 stay NOT MET by name. I call nothing MET. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. Nothing is offered.

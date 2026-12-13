# PAPER.B7608.3: the late count's first end, and Donnie's hands in room z (men's builder, 3:49 AM MT, Dec 13)

On paper and by file; no start, no build, no browser, no fetch. Tree read: de06a74e as it is (scratch, CLOSED). The first table's d8ea58d1 is his scratch, NOT READ and called nothing by me. Labels: MEASURED (my own print or read), STATED (a file's comment, the lead's mail), SUM (arithmetic on numbers from my prints or the lead's mail), UNKNOWN.

## 0. Misses, first

1. One `wc -l src/scenes/men/reach.ts` ran at 3:43:57 AM MT before a line was pushed (said in FORECAST.B7608.1).
2. The rg of FORECAST.B7608.1 used the words `stepM` and `startM`; they match many tests of the table and the shop and the print was long. Nothing written; said in FORECAST.B7608.2.
3. What lateOn calls and who calls it lay outside the lines of line 1; a second line (FORECAST.B7608.2, 9721e192) named them before they were read.
4. FORECAST FALLEN, worse side, (7)(ii): I forecast 1 to 3 lines in reach.ts and 0 or 1 at a caller. By file the count has four askers and a copy for the head's readers (section 2). No check is red, no limit is nearer; by B7282 it is said first and the list went on.
5. FORECAST not settled, (7)(iii): "2 to 8 tests of record": by file one row must move if the table's shape changes and five files more may; which pins move is NOT READ without a start.
6. FORECAST inside: (7)(i) right; the second road (afterTopUp) not taken where a stack is on the move; (5) the print holds the left hand's range and not the right hand's whole range; cost 0 s of any start. One part better than forecast: my stills runner holds the eye's numbers, so a sum gives a band for each colour box (section 4) and the one read needs no browser.
7. Guard: the lead's mail says my mail of 3:15 AM; my paper says 3:14 AM. My paper stands.

C57 is in FORECAST.B7608.1 (560a86ae). The next correction is C58.

## 1. (7)(i) Is his reading right: YES for the count, by file

- reach.ts l.689 to 701, `lateOn` (MEASURED by file): `wayM = wF.distanceTo(homeAt)` (l.699), where wF is the wrist at the clip's first touch for the highest stack of the move (`wristAtFirst`, l.677 to 682) and `homeAt` is the wrist of his home pose's step 0, read once when the reach is made (l.469 to 471). l.700: late = max(0, ceil((wayM + REACH.startM) / REACH.stepMostM) less (first + 1)); startM 0.035 (l.98), stepMostM the table's 60 mm (l.91).
- SUM on his numbers: (182.1 + 35) / 60 = 3.62, 4 steps, less 3 + 1: late 0. With 292.6: 5.46, 6 steps: late 2. With 258.3 (his way from home, not the way to the touch): 4.89, 5 steps: late 1. His sum is right. That the clip's first is 3 is STATED by him; I did not read it.
- The file says the limit itself (STATED, l.684 to 686): "The way is taken from the wrist of his home pose (the giver knows no more of where the hand is than that; where the body's hand starts elsewhere the body's way is another ...)".
- Why the top up's road does not catch it (MEASURED by file): l.762 and l.1015 take `afterTopUp` (l.873 to 883, which does count from `wristOfFile(came.before.name, came.before.step)`, l.880) only where NO stack is on the move. Where a stack is on the move, l.762 and l.1034 take `lateOn`, from home.
- What is drawn on such a start (MEASURED by file, l.1039 to 1060, the "paced" road): the wrist goes in equal steps on the straight way from where it was (`cameWrist`, the pose of the step before the action's first, l.777 to 789) to the wrist at the first touch, over first less came.step + 1 steps. SUM, if came.step is 0 and first is 3: 292.6 / 4 = 73.2 mm a step, over the 60 mm bar; with late 2 it would be 292.6 / 6 = 48.8 mm. Whether tick 28,647 took this road: NOT READ (no start).
- GUARD on his lines: on de06a74e l.1065, l.1066 are not the count. They are the road that is not paced: the grip goes from where the hand's grip is now (`gNow`, off hand.matrixWorld) toward the wanted grip by the step's share. His tree's lines are NOT READ; if his l.1065, 1066 are these, they say the drawing starts where the hand is while the count starts at home, which agrees with his reading.

## 2. (7)(ii) The one change, in words alone. Nothing typed.

In `lateOn` (l.699), where he came into the push from his top up's clip, the way's first end is the file's wrist of the step he came from (`wristOfFile(came.before.name, came.before.step)`, as l.880 takes it for the push with no stack), in place of `homeAt`; from his rest it stays `homeAt`.

It is one change of meaning and NOT one line. By file:
- The count is asked in four places and they must say the same, or the drawn hand and the table's stack part: l.762 (which step of the clip is drawn), l.1034 (the arm), l.1093 (the giver: the tick the table lets the stack go, l.1094, 1095, and the hold), l.1150 (`lateOf`, for tests and the table of numbers).
- l.762 and l.1034 hold `entered` and can know where he came from. The giver (l.1081 to 1121) holds the move alone, and `lateOf` holds a clip and a top alone: neither can know.
- So the giver's touch would stay the home count, and the steps more would have to reach the table by the namer (l.1128 to 1148), which holds his slice and already says a later touch where a sip's steps home are drawn first. The namer is not handed `entered` today: that is one more thing passed into makeReach from src/scenes/vince/built/man.ts l.743 and src/scenes/donnie/built/man.ts l.740 (files under B6419).
- The head's readers count the same thing from head.json's table: src/scenes/men/latestep.ts `lateOnTop` l.75 to 84 (from `t.home`) and `lateDrawn` l.136 to 154. If the body's count changes and theirs does not, the head is drawn on another step of the clip than the body on such starts. The table holds one home and, per top up clip, ways to a fixed wrist (l.91 to 96); a way to a touch that moves with the top needs the top up's wrists themselves: a new field in head.json, a head's file.
- By B6323 this stays paper and comes to you. I see no form of it that stays inside reach.ts.

## 3. (7)(iii) What else it would move, by file. Not run.

- Vince's two red rows of tests/men.pacestep.test.ts (read whole, l.1 to 301): NOT MOVED, by file. The test writes its own starts, from his rest or as a sip's cutter (l.141 to 153); none comes from a top up, and it stamps no stack, so `drawnOf` takes neither `lateOn` with a top nor `afterTopUp`. The rows count the shoulders' turn (l.201 to 213). They stay red by name.
- Other plays: every push with a stack on its move that begins on a cut top up, any clip of a bet, call or raise. Starts from his rest, a sip's cutter (the namer's road) and the push with no stack after a top up are not moved.
- Donnie: the same line serves him. MEASURED on my print (line 2532): at 38,936 his call (since 38,892, 24 ticks after his top up's 38,868) is drawn on step 7 while the clock's step is 11: four steps late by the home count. Vince's 68,404 is an ante since 68,336 after a top up of 68,312. Both of my ticks are such pushes, so (b), (c), (d), the four stills and the finding of B7537 (4) were all read on them and would all have to be read again. Which way their numbers go: UNKNOWN. None is withdrawn.
- Tests of record, by the lines I read: tests/men.headdrawn.test.ts l.455 to 479 holds head.json's late table equal to reach.lateTable() and the two counts equal on a grid of tops: it moves if the table gains a field. tests/men.reach.test.ts l.233 to 236 pins late to the form of l.700 on `lateOf(clip, top)`: it holds if `lateOf` keeps home. tests/men.reach.helpers.ts l.304 and l.321 to 325 measure each drawn way in against the closed one; the rows that pin them: NOT READ.
- Named by the rg and not opened: tests/men.wrists60.test.ts, tests/men.sipcuts.test.ts, tests/men.reach-aftertopup.test.ts, tests/table.touchtick.test.ts, tests/table.touchlate.test.ts. Whether a pin in them moves: NOT READ.
- The night: the touch on such a push comes later by the steps more, and with it the stack's leave and the sound's cue (STATED, l.32 to 41); the clip's last steps are not drawn and the performance is as long as it was, so the game's own ticks do not move. Not run.

## 4. (5) Donnie's hands in room z at 38,936, by sum on the print I hold

- Left hand (MEASURED, print line 2581): 590 skin points, room z 0.061 to 0.221, middle (0.503, 0.817, 0.128).
- Right hand: the print holds NOT the whole skin. It holds the wrist's joint at z -0.039 (line 2532) and the lowest pad point of each finger (lines 2575 to 2579): pinky -0.010, ring 0.022, middle 0.050, thumb 0.054, index 0.067; the pads' middle 0.040. So the points held span z -0.039 to 0.067. The knuckles and the hand's back are not held; the whole range is at least that. By how much wider: UNKNOWN.
- SUM: smoothstep(0.24, 0.04, z) is 1.00 at z 0.04 or less, 0.95 at 0.067, 0.97 at 0.061, 0.59 at 0.128, 0.03 at 0.221. On the right hand's held points it is 0.95 to 1.00; on the left hand 0.03 to 0.97.
- Where the colour boxes lie (SUM, with a limit): my stills runner types the over eye as place (0.17, 0.93, 0.12), aim (0.385, 0.785, 0.01), fov 50, 2720 by 1530. I reckoned a plain eye from those (up is y, the 50 taken as the upright angle; what setCamera does with them is NOT READ). Check of the reckoning: the right wrist's joint falls at pixel (1247, 394), inside the right box (1080, 300) to (1380, 560), whose middle is (1230, 430); the left box lies between the left skin's middle (2203, 479) and the left wrist's bone (2662, 338).
- Right box: it lies on the wrist's joint (z -0.039); lines of sight through its corners cut the heights 0.810 to 0.830 at z -0.149 to 0.020. All of it at z 0.04 or less: the smoothstep is 1.00 there.
- Left box: lines of sight through its corners cut the left skin's heights 0.782 to 0.865 at z 0.140 to 0.233 (at its middle's height 0.817: 0.155 to 0.207). The smoothstep there is 0.00 to 0.50.
- These are bands, not values: the height of the skin inside each box is not in the print.
- What it adds to the two colours, and no more: by my sum of PAPER.B7595.2 the lift's share is 0.03, 0.41, 0.97 at z 0.061, 0.128, 0.221, the knee's the other part (0.59 at 0.128, as the light's builder reckons). So by file the right box takes none of the lift, none of the bounce and the whole knee, and the left box half to all of the lift and bounce and none to half of the knee. That runs the way the still runs (right dark, left bright). The lift alone is at most (2.08, 1.26, 1.58) and the still's ratio is (2.88, 4.00, 5.88) linear, so the lift alone does not make it. The cause is NOT settled; it is the light's builder's; I change nothing.
- The one read that would give both exactly, NOT asked for and not started: one start of the throwaway words file with two lines added (the right hand's skin points and their z range; for each box, the skin points that fall in it by the over eye and are nearest the eye, their z range). No browser. 42 to 67 s by the last start's 53.727 s.

## 5. Processes run for this paper

date, df, free, pgrep, git rev-parse, git status, git ls-remote (4), ls of my own /dev/shm folder, wc -l (the miss), cat and git plumbing for three pushes, awk and sed prints of the named lines, rg (2), grep and cut on my own print, grep on my own runner, python3 (2, sums on typed numbers; no repo file read). No vitest, no esbuild, no node, no browser.

## 6. Root and memory

MEASURED 3:43:57 AM MT: root 1,718 MB free, memory available 6,895 MB. MEASURED 3:48:43 AM MT: root 1,718 MB, memory 6,871 MB, pgrep 0, git status 0 lines.

## 7. NOT DONE by name

Any start; any line under src, config or tests; a build; film; a browser; any fetch; any word to another builder, a reader or the clerk; anything inside references/approved; the change of section 2 typed; d8ea58d1 read; whether tick 28,647 took the paced road; came.step and first of vince.action.push-a-bet.2; the rows of tests named in section 3 as not opened; the right hand's whole z range; the skin's height inside each colour box; setCamera read; lights.ts read again; the lamps' fall on each hand; a still with the split off; a body file opened; seeds 2 and 3; a headset.

## 8. Standing

Nothing named, offered, laid or joined; nothing called MET; a read on scratch calls nothing MET. de06a74e is closed and scratch, with 186b70d5 and every other scratch hash. c1b279ea, 9bb19190, c3d3f898 and d8ea58d1 are the first table's scratch and are called nothing by me. 47016648 stays the named hash. Vince's two rows of tests/men.pacestep.test.ts stay red by name until a lay. No title re-worded, no count pinned again. T5, T7 and the rail on the held payments stay NOT MET by name; the words of tests/men.test.ts 418 stay. No bar, pin, limit, tick, seed or test of record changed. FOUND, NOT MENDED: (a) as B7551 (5) words it; (b); (c) with nine cells; (d) as B7595 (3) and B7608 (3) word it, with its limits; Donnie's two hands in two colours as B7602 (4) words it, the cause not settled; the finding of B7537 (4) as B7547 (4) words it, with its limits and B7556 (2). None of M1, M2, T1, T2, T3 chosen or typed. The one line at onmove.ts 161, 162 NOT TYPED. Headset: UNKNOWN by name; the emulator is not a headset. An eye that leans and film stay NOT READ. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.

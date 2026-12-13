# PAPER.B7707.3 (men_builder, 9:36 AM MT, Dec 13) — answer to B7707 (6): reading only, no start

Tree read: de06a74e (scratch, CLOSED). Seed 1987, rough tier, the emulator's player's eyes. Headset: UNKNOWN by name; the emulator is not a headset. Nothing typed under src, config or tests. No start.

## 0. Misses, mine, first
1. Four reads by file made before their line was pushed (said in FORECAST.B7707.2, 0b4f5496): src/scenes/men/pushsteps.ts whole; src/scenes/sal/built/handsteps.ts l.274–300; src/scenes/sal/puppet/actions.ts l.384–392; an rg of waitsWith under src/scenes/table.
2. An rg of hash words in my own RUN.B7551.2.md (to find the tree of Donnie's kept still) was not named in a pushed line first.
3. The sheet was made three times by python3 with PIL: the first cut a label of Donnie's row at the sheet's edge; the second stopped on its own check and wrote nothing; the third is the sheet. The first sheet's sha256 (6dd60b2c…) names nothing now.
4. FORECAST.B7707.2 named tests/men.reach.helpers.ts l.340–350, src/scenes/table/index.ts l.276–290, src/scenes/table/handsteps.ts l.373–440, reach.ts l.870–905 and an rg of lateOfStart, makeReach, touchOf: NOT READ, not needed (a forecast wider than the read).
5. Forecast lines: sheet of 5 rows, 2 to 9 MB: STOOD (8.06 MB). Donnie's kept still is of de06a74e: STOOD. "No row of record names a top up's steps for Vince or Donnie; the giver answers null for top_up": STOOD BY FILE, and FELL in one word: a row of record DOES pin the null (tests/men.reach.test.ts l.218, part 2).

## 1. (i) The sheet for Brandon (MADE from kept stills; nothing drawn anew)
- Path: /dev/shm/men_builder-b6106/b7707/sheet.b7707.stack-in-the-air.png
- sha256: 8c31fee73a04938fdd19943b67e7aa9f5cc7df40bd5b61e3c1b746c80842c7df; 8,060,286 bytes; 2376 x 3894; not committed (out/work rule; it lies on /dev/shm).
- Five rows, each the whole view (the kept still at 1280 x 720) beside a cut of the same still's own pixels at three times (360 x 240 to 1080 x 720). A plain strip of words over each picture names man, count, tick and tree; no mark is drawn on a picture.
  - Vince, count 4, tick 68,316, tree 0743e0b4 (b7350/seat.0743e0b4.rough.t68316.png)
  - Vince, count 8, tick 68,320, tree 0743e0b4 (b7350/…t68320.png)
  - Vince, count 12, tick 68,324, tree 0743e0b4 (b7350/…t68324.png)
  - Vince, count 23, tick 68,335, tree 0743e0b4 (b7205/still.0743e0b4.rough.t68335.png)
  - Donnie, count 68, tick 38,936, tree de06a74e, scratch (b7551/still.rough.t38936.seat-donnie.png)
- SEEN by me in the made sheet (rows 0, 1, 2, 3, 4 and the title looked at as small copies): Vince's stacks hang in the air at his left hand before his chest, no finger closed on them; count 4 one with a second beginning to leave, count 8 two, counts 12 and 23 three (one at the point, the lower ones on their way). Donnie's hang before his chest, behind the bottle from the player's eyes.
- Said plainly: Donnie's kept still was made with words ON, so the sheet shows his line "Vince, can I borrow... no? Okay, I got it, I got it." in the whole view. It is the kept still; a still with words off needs a start. Vince's four rows are of 0743e0b4 (the joined base), Donnie's of scratch: two trees on one sheet, each named in its strip.

## 2. (ii) BY FILE on de06a74e: what a top up with steps would need (a forecast; nothing typed)
What is so now (BY FILE):
- The table stamps a top up already: src/scenes/table/index.ts l.122 calls bringStacks with { seat, kind: "top_up" }; money.ts l.116–130: every stack is made at holdPointOf(from) (l.118, l.124), where "man", and starts its way with delayTicks 1 + n * 4 (l.125); stampTop l.128. handsteps.ts l.27 has "top_up" in HandMoveKind; l.360 writes mvFromHand.
- The men's giver says no: reach.ts l.58 PUSH_KINDS = ante, bet, call, raise; l.1082 the giver returns null for any other kind; l.1129 the namer the same; l.718 onMove reads PUSH_KINDS only. Sal's giver answers it: sal/built/handsteps.ts l.277–283 (touch at wallet_out, let go at chips_grab).
- onmove.ts l.157 notOutYet; l.162 and l.184: a top-up stack is hidden only while it "stands" with steps or waits for his action; with no steps (l.164 null) it is drawn at its place in the world. This is the finding of B7698 (3), now with its lines.
- The men's top-up clips are named (vince/built/played.ts l.21, donnie/built/played.ts l.20) and the reach knows them only as where a push comes from (reach.ts l.812–816 topUps; afterTopUp l.873, stepAfterTopUp l.900, risenInTopUp l.958, pushAfterTopUp l.975; latestep.ts l.27, l.89–103).

A SUM that rules the forecast (from money.ts l.125 and my kept finding of B7667 (4): the night draws 24 counts of the top up, steps 0 to 5, 4 counts a step):
- Stack n begins its way on count 1 + 4n. Vince's 19 begin on counts 1 to 73; Donnie's 16 on counts 1 to 61.
- Inside the 24 drawn counts only n = 0 to 5 begin (counts 1 to 21): 6 of 19 for Vince, 6 of 16 for Donnie. 13 of Vince's and 10 of Donnie's begin after his action is cut, when his hand is on his ante.
- The clips' own let-go steps (16 Vince, 14 Donnie, my kept finding) fall on counts 64 and 56: after the cut at 24. onmove.ts l.179: a thing leaves the hand at the cut when the cut is before the let go.
- So: a giver for top_up in the reach ALONE falls as a cure. By sum it would put a hand at no more than 6 stacks, let them go in the air at count 24, and leave 13 and 10 as they are now.

What it needs, by owner (forecast, BY FILE; whose it is to type is not mine to rule):
- A. The table (money.ts l.125, the first table's): the stacks of one top up must all be in the hand by the touch: either no 4-count spacing for a top up, or a spacing that ends before the let go. Without this no clip can carry each stack.
- B. The length of the action (24 counts): the hand must still be in his top up at the let go. Where the 24 is set is NOT READ by file. If it lies in src/game or src/talk it is paper and the lead's (B6323).
- C. The reach (src/scenes/men: no one types there, B7684 (5)): a branch of its own for top_up, not a row of PUSH_STEPS (B7667 (5)): a small table of its own (clip name to [touch, letGo]); the giver's l.1082 and the namer's l.1129 gates; onMove l.718; the solve turned round: a push solves the hand to the stack's place at the touch and plays the clip's pose at the let go, a top up plays the clip's pose at the touch and must solve the hand to the pile's place (move.to) at the let go. handsteps.ts l.68 holds the giver to a touch within STEPS.touchMostM of move.from, and move.from is the hold point 200 mm over the felt: either the hand is drawn there at the touch, or the table makes the stack at the hand. The late table (latestep.ts l.27, l.89–103) reads the top up's wrists as the file poses them; with a solved hand they would be the solved ones.
- D. The clip (a body file; NOT MADE, B7042): inside the counts the night draws it must hold (1) a step with the hand out of the pocket and the money in it (the touch), fingers named for the grip as the push rows have them; (2) a set-down pose over his pile with the pads at the pile's top (the let go); (3) a way off the pile upward after the let go, not through the stacks (my finding of B7694 (2)); (4) if each stack is to be carried by itself, one grab and one let go for each: 19 and 16 pairs, which no clip of 26 and 21 steps holds. One carry of the whole top up, or a few, is what the clips' lengths allow.

Rows I say turn (BY FILE, NOT RUN; a forecast, not a count):
- tests/men.reach.test.ts l.218: expect(giver({ ...move, kind: "top_up" })).toBeNull(), inside the row at l.199 ("${tier}: Sal's B720 set (hand.whole, seeds 2, 5, 9), and the giver asked twice answers the same"), both tiers: RED if the giver answers a top_up carried by a push's action; it stays green only if the new branch answers for the action "top up" alone.
- tests/men.reach.test.ts l.117: the allowance of "top up" in the list of moves with no steps: stays green, goes unused if A or B change.
- tests/men.reach.test.ts l.30 (l.29–46): unturned if the top up has its own table; l.45 would take a row put into PUSH_STEPS, and reach.ts l.373 would then make the top up a push clip: the wrong tool, as ruled.
- tests/men.topuprise.test.ts l.239, l.243, l.247, l.252, l.265 (five rows; ticks 28,624 to 28,647, 68,312 to 68,335, 93,680 to 93,703; pads against rail and felt; no wrist over 60 mm a tick): AT RISK, all five, by form: they read the hand on the very counts a solved hand would change, and they name 24 counts.
- tests/men.reach-aftertopup.test.ts l.38, per man: AT RISK: the push after the top up would begin from a solved hand, not the file's pose.
- Not reckoned: tests/men.pacestep (Vince's two rows red by name already), tests/men.test.ts 418, any row that pins a night's counts if B changes; tests/table.dynamics.test.ts l.460–476 if A changes (the first table's to say); which row holds touchMostM.
Differs from the first table's naming: he names reach.ts and tests/men.reach.test.ts; mine adds money.ts l.125 (his own), the action's 24 counts, tests/men.topuprise.test.ts, tests/men.reach-aftertopup.test.ts, latestep.ts and a clip.

## 3. (iii) From the kept print wide.b7694.txt (sums; no start)
- Vince, the one point inside on counts 21, 29, 37: stack.Vince.22, stack.Vince.24, stack.Vince.26. RECKONED from the print's places, not printed as an id beside the point: each is the only stack on its way at the hand's height near it, at (−0.446, 0.790, 0.013), (−0.446, 0.790, 0.012), (−0.445, 0.791, 0.012), 47 mm over a resting stack's middle, two counts before it lands. The same three ids give the least flat ways two counts later (8.5 mm count 23, 8.3 mm count 31, 8.7 mm count 39: MEASURED, paper 8b45e2ae).
- Donnie's 11 points: the kept print does NOT name the thing. It is none of his stacks: on count 0 his 12 stacks off a pile are listed, 8 in the pot 422 to 586 mm from the nearest pad point and stack.Donnie.20 to 23 at the hold point 155.8 mm away. It is one of his 3 other things not on a pile (15 less 12). Name: NOT IN THE PRINT, NOT DONE; line N1 of part 4.

## 4. (iv) Forecast of the ONE start I would ask next (NOT GRANTED until read back)
- What: my words file out/work/men/b6036/zz_men.b7694.test.ts.txt with one block more, copied to a throwaway under tests/ (named in the mail, removed at once), run once through /dev/shm/men_builder-b6106/b7272/run.sh. Prints only, to /dev/shm. Tree de06a74e as it is, seed 1987, rough. No line under src, config or tests kept; no still.
- Lines it prints, every one:
  - N1, 3 lines: Donnie, counts 0, 68, 124: id, kind, where and place of each thing that holds any of the 11 points, and its points.
  - N2, 3 lines: Vince, counts 21, 29, 37: the id of the stack that holds the point (to make part 3's RECKONED a MEASURED).
  - N3, 35 lines: each top-up stack (Vince 19, Donnie 16): id, the count its way begins and lands, its pile, the flat and whole length from the hold point to its place.
  - N4, 47 lines: each step of the top-up clip as the file poses it (Vince 26, Donnie 21): nearest pad point and pads' middle, their distance to the hold point and to his nearest pile's top.
  - N5, 2 lines: each man's top up: first and last count of the action and counts a step.
  - 1 line: the check's green. 91 lines in all.
- Forecast: exit 0, 1 green, 0 red; N2 = 22, 24, 26; N1 one id, the same on all three counts, not a stack; N3 first counts 1 + 4n; N5 24 counts, 4 a step; N4 the hand nearest the hold point on no step of 0 to 5 within 60 mm (a lean, said as one).
- Cost: 58 to 75 s (the last was 56.967 s); bound 90 s; lowest memory 6,200 to 6,420 MB; lowest root 1,690 to 1,715 MB; under 1 MB written, on /dev/shm.
- Gates: pgrep 0, root at or over 1,640 MB and memory at or over 6,300 MB before; stop under 1,600 MB. No second run but by B7405.
- It answers: whose thing Donnie's points are in; whether the clips as built hold a touch and a set-down a top-up branch could use; how far each stack must be carried. It calls nothing MET.

## 5. NOT DONE by name
N1 to N5; the name of the thing of Donnie's 11 points; where the 24 counts are set; stepsOnMove; which row holds touchMostM; pileAt and how many stacks a pile takes; the surroundings of tests/men.reach.test.ts l.117; the reads named in miss 4; Donnie's still with words off; a still of counts 0 and 92; anything on 796aa9b7 or 07307998 (neither in my store); any way typed; any start.

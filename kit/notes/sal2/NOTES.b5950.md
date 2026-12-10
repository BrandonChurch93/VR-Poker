# B5950 (lead, 12:09 PM MT, Dec 10): (1), (2), (4a), (4b) as read; (4c) made, its read going (sal2)

No build of src, no test line, nothing named, nothing to the joiner. Nothing is said here of a look.

## (1) The push (MEASURED: each push since prints "meant <hash> remote <hash> SAME")
- `pushc` in my commit helper stops unless the hash is 40 hex letters, then reads the branch by ls-remote and prints its hash beside the one meant.

## (4a) Film once more on each commit (MEASURED: `sha256sum` of the stills; chain: scratch/b5950.chain.sh)
- 45814ad0: draw 1 (11:36 AM) and draw 2 (12:13 PM) are one file byte for byte, e8efdc28882dc98b6a7c2d214eac08d9d3186a3d7fe98ea08032d671af2afe4f.
- 675acb13: draw 1 (11:41 AM) and draw 2 (12:15 PM) are one file byte for byte, 639e99723072f82cc64ab7119764e6843fb82257a40cc619b8efa82af49c23f1.
- Each: night.first seed 7, keys_lost at tick 72515, the still at tick 72545, from the seat, 1280 by 960.

## (2) The left dev server on port 4810, 10:25:23 AM to about 11:33 AM (MEASURED: prints/b5950/cmp.print.txt, chain.rows.txt, chain.state.txt)
- Browser files read by me between 10:26 AM and 11:33 AM and mailed as MEASURED: 17 readings (14 on 675acb13, 3 on 45814ad0).
- No log of the 17 prints a port (grep over the logs). By the ruling all 17 were read once more, each alone, 12:15 to 1:01 PM.
- 17 of 17: the count line the same, every row's state the same, every printed number line the same (`bash cmp.sh`: THE SAME 17, DIFFERS 0).
  Red then and red again, with the same numbers: on 675acb13 lid-rim.browser 1 of 1 (189.5 against 174.2 + 15), lower-lip-step.browser 1 of 1
  (12 px against 7.9); on 45814ad0 b2701-iris-lower-arc.browser 2 of 2, lid-rim.browser 1 of 1, lower-lip-step.browser 1 of 1.
- Ports of the readings again, watched from outside the file (`ss -ltnH` and the `--port` of any vite process, twice a second; no test line added):
  none is 4810 (the list stands in cmp.print.txt). Before each file 0 vite or chromium processes were up.
- After 16 of the 17 files one vite process was still up at the moment the file ended; the chain killed it and wrote its pid (chain.state.txt).
  Whether it was the file's own server on its way down: UNKNOWN (no args kept). The 17th (collar, served through tools/lib/page.mjs) left none.
- The port each file drew at 10:26 to 11:33 AM stays UNKNOWN. What is MEASURED is that the numbers come again with no left server up.

## (4b) The sleeve point by parts (MEASURED: scratch/b5950.zz.bwparts.test.ts.txt by scratch/b5950.run.sh, chain scratch/b5950.pchain.sh;
##      prints/b5950/p.build.a.txt, p.base.a.txt, pile.print.txt)
- Control: the print twice on 675acb13, 130 lines, byte for byte the same. Its BWPART lines are byte for byte B5942 (3)'s print on both commits.
- The point: vertex 2325 of mesh "sal_jacket" (right sleeve), forearm_R 0.961 + upper_arm_R 0.039, 80.4 mm along the forearm's line from the elbow.

### By measure (the same form on both commits)
| | 675acb13, tick 101194 (age 30) | 45814ad0, tick 101191 (age 27) |
|---|---|---|
| elbow joint y | 862.5 | 872.6 |
| wrist joint y | 792.2 | 810.9 |
| the forearm's line at the point (elbow less the drop along the line) | 862.5 - 22.6 = 839.9 | 872.6 - 19.8 = 852.8 |
| the point off the line | 57.4 mm, of it 42.6 mm straight down | 57.4 mm, of it 43.8 mm straight down |
| the point y | 797.2 | 809.0 |
| forearm_R alone would put it at | 797.1 | 808.8 |
| upper_arm_R alone would put it at | 800.7 | 813.3 |
- The piece that holds the point in the money is the sleeve's underside: the cloth stands 42.6 / 43.8 mm under the forearm's line. The line itself
  passes 27.9 mm (675acb13) and 40.8 mm (45814ad0) OVER the pile's top.

### The pile (found by this print; not said before)
- Under the point stand 12 stacks one on another, y 740.0 to 812.0 mm, the point inside the sides of all 12 (ages 25 to 32 on both commits).
- 675acb13, tick 101194: the point at y 797.2 stands 14.8 mm under the pile's top, in the third box down (stack.You.12, y 794.0 to 800.0).
  The row's 2.76 mm is its depth under that one box's top.
- 45814ad0, tick 101191: the point at y 809.0 stands 3.0 mm under the pile's top, in the top box (stack.Sal.3, y 806.0 to 812.0). The row's 2.99 mm.
- The row reads the depth in one box of 6.0 mm, so it cannot read over 3.0 mm. By the pile's top the two commits stand 11.8 mm apart, not 0.23 mm:
  | age | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 |
  |---|---|---|---|---|---|---|---|---|---|
  | 675acb13, mm under the pile's top | 14.7 | 14.6 | 13.6 | 14.7 | 14.1 | 14.8 | 16.3 | 20.4 | 22.0 |
  | 45814ad0, mm under the pile's top | 6.8 | 5.2 | 3.0 | 2.6 | 1.8 | 2.5 | 4.0 | 6.9 | (outside the top stacks' sides) |
- Why lower on 675acb13 (MEASURED above): its elbow joint stands 10.1 mm lower and its wrist joint 18.7 mm lower at the touch (the hold at y 760.5
  against 781.3, B5942 (3)).
- UNKNOWN: whether this is seen from the seat (the sheet's readers were asked of the sleeve and the money: both NOT IN SIGHT at age 29, night.first
  seed 7; the row's night is seed 3).

### By joint (each joint from the forearm up put back ALONE to its turn of tick 101163, "idle", in the probe's man only)
| joint | 675acb13 tick 101194: turned, holds the point lower by | 45814ad0 tick 101191: turned, holds the point lower by |
|---|---|---|
| forearm_R | 109.6 deg, 137.4 mm | 109.6 deg, 136.2 mm |
| upper_arm_R | 74.1 deg, -215.1 mm (higher) | 76.1 deg, -226.8 mm (higher) |
| shoulder_R | 27.5 deg, 0.0 mm | 27.5 deg, 0.0 mm |
| chest | 9.8 deg and 2.9 mm, 3.9 mm | 10.5 deg and 3.0 mm, 3.2 mm |
| spine_1 (the lean) | 25.0 deg, 220.4 mm | 25.0 deg, 219.1 mm |
| spine_2, hips, root | 0.0 deg, 0.0 mm | 0.0 deg, 0.0 mm |
- Control in the print: all joints as drawn again, the point at the same y (797.2; 809.0).
- The two commits differ in the upper arm's turn (74.1 against 76.1 deg): it lifts the point 11.7 mm less on 675acb13.
- UNKNOWN: why shoulder_R reads a turn of 27.5 deg and yet moves the point by 0.0 mm when put back. That line is not to be leaned on before it is read.
- These are leave-one-out reads; they do not add up to the point's height (the joints are not independent).

## (4c) The lay anew (MEASURED: git)
- d04e2bfeccde00e4c5923d2528443e63a293e91e (the lay 8c675a58 over 3d532969) and 8dc9c5cd3faf04790f1fc0d399006b0c0e5e9a81 (45814ad0 over it),
  made by `git merge-tree --write-tree`, no conflict, branch agent/sal2-keys-place-on-3d53-lay, named to no one, NOT MET by name.
- `git diff 3d532969 8dc9c5cd` is line for line `git diff bfa3d3fa 45814ad0` (9 files, +1109 -3); against 45814ad0 it differs in the 8 files the
  joined tip moved since bfa3d3fa.
- tsc on it: exit 0, 0 lines (1:07 PM). Own rows (105 files) and the table's group (90 files): being read, one file at a time (scratch/b5950.lrun.sh).

## Disk (MEASURED, df -m)
- 1712 MB before the first film draw; 1690 after it (22 MB fell while I made the lay's commits by plumbing during that draw; cause UNKNOWN);
  1688 before each of the 17 files and after; 1688, 1688, 1687 before the three probe runs; 1687 before tsc.

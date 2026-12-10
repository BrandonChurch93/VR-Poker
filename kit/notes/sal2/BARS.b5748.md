# B5748 (2): the bars, worded before any edit (sal2, clock read 1:51 AM MT, Dec 10, 2026)

One scratch build, on 3216b9caff04cf223a4c9e265459910c71291333, in src/scenes/sal/built/wrist.ts and
src/scenes/sal/built/man.ts. Unnamed, not carried, not offered. No second build without the lead's word.

## What the build does

Where the wrist guard reaches the 76 mm clearance on no try, it keeps the side (+ or -) it took on the step
before, at that side's own best share, unless the other side's best is better by more than 3 mm.

- "The step before" is not kept by a draw (a draw keeps nothing). It is the side the guard takes in the read
  of the mix as it stood one step back, which the draw already makes (the first of the three reads back in
  man.ts); the draw hands that side to the guard's calls in its last block (the two calls beside the standing
  glass's guard). Every other call of the guard is as it is.
- Where the draw makes no read back, or the guard in the read back took no side (no wrist clamped, the hands
  beyond 76 mm, or forearms put back), the guard is as it is.
- Where the kept side's best is no better than the hands as they came (its best share 0), the guard is as it is.
- Where a try reaches 76 mm, the guard is as it is (the + side tried first, then the - side).

## The margin, from the count of B5748 (1) (MEASURED, prints at 97523152 on agent/sal2-collar-wing-bars)

3 mm. On 3216b9ca, of 129 steps where no try reached 76 mm, 101 have a side on the step before; the other
side's best is the better on 10, by 0.00, 0.59, 0.64, 0.80, 0.88, 0.93, 1.24, 1.29, 1.52 and 2.42 mm, and by
more than 2.42 mm on none. The two cuts over the bar are the 0.80 and the 0.88. On e5bc003e the side changes
after the cut are at 0.00, 0.45 and 2.78 mm, and three on the cut's own step at 17.05, 17.06 and 17.15 mm.
3 mm stands above every one of the first group and below the three at 17 mm.

## Bars

1. tests/scene.sal.idle-sipcut row 1, the file unedited: 0 of 4,620 cuts over (now 2: hand_L in 1, hold L in 2).
2. As before: no row of tests/scene.sal.idle-start, tests/scene.sal.walkhome-cutters,
   tests/scene.sal.plainchange, tests/scene.sal.handsteps turns red (now 7 of 7, 34 of 34, 4 of 4, 10 of 10);
   idle-sipcut's other rows no worse (now 6 rows, 4 passed, 2 failed).
3. Null row (new): on the cuts where the hands stand outside 76 mm, the guard's result is the same as on
   3216b9ca to 0.001 mm. Read as: the 4,509 of 4,620 cuts on which, on 3216b9ca, no drawn step (cut-1 to
   cut+9) has a wrist clamped and the hands inside 76 mm at a call of the last block; on every drawn step of
   those cuts the world places of hand_R, hand_L, the right hold and the left hold are within 0.001 mm of
   3216b9ca's. Bar: 0 of 4,509 cuts apart by more than 0.001 mm.
4. npx tsc --noEmit exit 0.
5. If 1 to 4 are met: the whole unit group of Sal's files, no row red that is not red on 3216b9ca.

If a bar is NOT MET: stop, say which and by how much; no second build.

## Forecast (written before the edit; from the read lines on 3216b9ca, MEASURED)

- Of 183 calls in the last block that reach 76 mm on no try, the hold changes the guard's pick on 8, in 8
  cuts, all after "shuffle" variant 1, all from the - side back to the + side: the two cuts over the bar
  (0.80, 0.88) and six under it (0.59, 0.64, 0.93, 1.24, 1.29, 1.52).
- Not changed: the 2.42 (the + side's best share is 0 there) and the 0.00 (forearms put back).
- Bar 3 is forecast met by construction (no call of the last block reaches the changed lines on those cuts).
- Bar 1: UNKNOWN. The hold takes the side change out of both cuts' cut+1; what his left wrist then moves on
  that step and on the next is not read.

## What weakens it

- The read back is not the step before: it lays the mix one step back on the world as it is now. Over the
  steps inside 76 mm on 3216b9ca the read back's side and the real step before's side are the same on 92,
  differ on 3, and 53 have a real side before and no read back (5 more: the read back beyond 76 mm).
- Within the kept side the share may still change from one step to the next.
- The hold does not reach the first build's 1 cut over or its 2 starts over: on those steps no wrist is
  clamped and the guard does nothing.

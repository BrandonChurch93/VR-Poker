# B6021 (5), standing under B6026 (6): THE PAPER ON serve.ts. Written 9:17 PM MT, Dec 10, 2026. No line of serve.ts is changed.
Sal's scene's second builder. The file read: src/scenes/sal/built/serve.ts as it stands on the trial 494f1fb5 (the same blob, 7a1ba9f6, on
a484f8f5 and on the lay 65ae1d7d; I have never changed it). origin/main as my clone holds it has another blob (f7d8f7b0); the diff between
the two touches none of the lines named in section 1 (git diff 65ae1d7d origin/main -- that file, grep for railClear, _pole.set, baseY: 0).
MEASURED = the pole probe on 494f1fb5 (scratch/b6021.zz.pole.test.ts.txt, command in scratch/b6021.pole.sh; prints/b6021/pole.seed3.txt,
pole.seed7.txt: the drawn right arm at each whole step, rough) and the trial's prints (prints/b6020/wholestep.seed3.txt, seed7.txt).
STATED = read in the file. RECKONED = my sum. Line numbers are that blob's.

## 0. The short of it
- The arm rig does not cross because it aims the hand from the elbow. MEASURED: with the plan's mark carrying off the elbow's largest step
  stands (89.8 mm seed 3, 84.2 mm seed 7; with it 87.9 and 93.2; prints/b6021/parting.txt).
- What the probe points at instead is the rig's RULE FOR THE RAIL, which is whole on or off at 620 mm from the table's middle.
- A longer reach does not mend a step of that kind. Section 3 names four changes; (c) and (d) leave the glass serve's sums as they are.

## 1. How the rig places the elbow (STATED)
- solveTwoBone (line 1302) is the one place. The elbow stands on the circle about the line shoulder to wrist, on the side of a fixed POLE:
  for the right arm (-0.45, 0.04, -0.85) (lines 1336 and 1338, with no side push), less its share along that line, made 1 long.
- THE RAIL RULE (lines 1348 to 1354), read only when the plan is not under the table: if the wanted elbow is within TABLE.radius + 0.02
  (620 mm) of the table's middle seen from above AND under feltY + railRise + 0.016 (772 mm), the pole's height is raised by up to 0.22,
  eased over 30 mm of HEIGHT, and the elbow placed again. In the DISTANCE there is no easing: at 620 mm the rule is on or off whole.
- With the mark carrying, the first stage also turns the hand so its hold lies along the line elbow to place (line 2277).
- solveTwoBone is called at four lines: 2315, 2336, 2406, 2443.

## 2. What the probe reads (MEASURED, 494f1fb5, seeds 3 and 7, ages by whole steps)
What the probe is: at each whole step it takes the drawn shoulder, elbow and wrist, and the elbow as the rig left it before keysHandOver
(mine) turned the arm. It sets them against the plain pole's side and the side of the pole raised by the whole 0.22. It does not read the
WANTED elbow the rule tests; that one is inside the rig. In the reach (ages 0 to 28) the drawn line is not the rig's own line (the place is
brought in by the weight), so the sides read there are less sure than in the carry.
- The pole lies 16.1 to 36.0 deg from the arm's line through the part (seed 7: 15.7 to 34.4). Only 0.27 to 0.59 of it is square to the
  line, and that share alone sets the side. RECKONED from the print's two readings of each side: the raised pole's side stands 2 to 49 deg
  from the plain pole's on the same line (seed 3: 45.0 deg at age 32, 17.4 at age 48, 12.2 at age 52; seed 7: 34.8, 18.6, 14.3).
- THE STEP AT AGE 52, BOTH NIGHTS, IS THE RULE'S EDGE AT 620 mm.
  seed 7 (93.24 mm, the night's largest; its neighbours 50.42 and 53.18): the rig's elbow goes from 608 mm from the middle, 3.70 deg from
  the raised pole's side, to 650 mm, 2.41 deg from the plain pole's side and 16.72 from the raised.
  seed 3 (87.64 mm; neighbours 52.69 and 52.70): the same, 611 mm and 3.75 deg from the raised, to 654 mm and 2.13 deg from the plain.
- THE STEP AT AGE 40, SEED 3 (75.19 mm) is the rule's height, a reading: the rig's elbow is inside the edge (475 mm at age 36, 522 at 40)
  and its side goes from 3.37 deg off the plain pole's (age 36, 762 mm high) to 10.43 deg off the raised (age 40, 780 mm high). The raise
  of 0.22 comes in over 30 mm of the wanted elbow's height. UNKNOWN: the wanted elbow's height on those two steps.
- THE STEP AT AGE 16, SEED 7 (73.65 mm, between 46.74 and 35.80), in the reach, a reading: the rig's elbow comes in from 621 mm (age 12,
  5.87 deg off the plain) to 603 mm (age 16, 7.22 deg off the raised), and stands 32 mm HIGHER (725 to 757 mm) while the hand goes down.
- These are jumps of a rule, not shares of a way: MORE WHOLE STEPS DO NOT SHRINK THEM. This is the UNKNOWN of my 9:02 PM mail, and it
  takes away that mail's count of 12 for the elbow in the carry, which was reckoned as if the steps were even inside.
- NOT THE RULE'S: seed 3, age 36 (87.93 mm, that night's largest). At the touch the arm is stretched (shoulder to wrist 545 mm at age 32,
  the hold 21.8 mm short of the plan's place); one step on it is 513 mm, and the drawn elbow drops from 861 to 800 mm high. On seed 7 the
  arm is not stretched at the touch (464 mm) and the same step reads 44.94 mm. That step belongs to the reach's length, the lean (25 deg
  at the touch) and where the keys lie on that night. The reach's steps over 60 mm on seed 3 (ages 24, 28, 32: 66.91, 70.41, 68.98) stand
  with the rig's side steady by the plain pole (4.18, 7.37, 8.29 deg): the arm stretching, not the rule.
- UNDER THE FELT (the row my file names (i)). The rig itself leaves the elbow under the felt's 744 mm on the carry's later half: seed 3,
  731 mm high at age 48, 695 at 52, 694 at 56; seed 7, 726, 686, 685; at 608 to 702 mm from the middle. The rule turns the pole; it does
  not hold a height. keysHandOver (mine) then brings the elbow 58 to 62 mm nearer the middle (seed 3: 611 to 553 mm at age 48, 654 to 594
  at 52; seed 7: 608 to 546, 650 to 588), inside the table's edge of 600 mm, where the row counts it. At ages 56 and 60 the drawn elbow
  is outside the edge (644 and 696 mm; seed 7: 638 and 690). So the ticks under the felt are the rig's low elbow AND my turn after it.

## 3. What would have to change in serve.ts, and what else each change touches (the glass serve first)
(a) THE RULE'S EDGE EASED IN THE DISTANCE (line 1351): the raise taken by a share that goes from 1 at 620 mm to 0 over some tens of mm
    beyond, in place of on or off. It touches every call of solveTwoBone with underTable false: every arm the rig steers over the table.
    THE GLASS SERVE: the plan is not under the table where it says underTable: false (lines 386, 635, 674, 707, 774, 787: the taking of
    the payment, the slide and the rest), on the first 0.28 of the reach under (line 407) and from 0.9 of it on (line 419). On any tick of
    those where the wanted elbow is in the new band
    and under 772 mm, its elbow's place would move. UNKNOWN whether there is such a tick, how many, and by how much: no run made.
    The take-offs (takeoff.ts plans) the same. Rows that read those arms, 17 files by name: tests/scene.sal.serve, serve-step, head-serve,
    takeoff, takeoff-slide, takeoff-fingers, takeoff-onehold, head-takeoff, head-takeoff-calledoff; tests/shop.serve, shop.takeoff,
    shop.takeoff-night, shop.takeoff-table; tests/table.serve.arcs, table.serve.places, table.serve.promises, table.takeoff. Which
    would move: UNKNOWN. If a serve's draw moves, the film Lab's record (pipeline/look/film-lab-record.json, not mine) may need a new reading: my guess, not checked.
    This eases the age-52 step. It does not ease the step at the rule's HEIGHT (seed 3, age 40); a wider ease there touches the same callers.
(b) THE POLE ITSELF (line 1338) set more square to a forward reach. It moves the elbow of EVERY serve and take-off on every tick. The
    widest touch. I do not propose it.
(c) A WORD ON THE PLAN, the least touch in serve.ts: one more field on ServePlan that no plan of today gives (the elbow's side asked by
    the plan, or "no rail rule"), handed from the four calls to solveTwoBone and read there only when given. The keys' plan (keys.ts, mine)
    would give it. With the field absent every sum is as today, so the glass serve and the take-offs should draw number for number as now.
    That is to be MEASURED by their 17 files, not promised. It does not hold the elbow over the felt by itself: the side asked must do that.
(d) NO LINE OF serve.ts: keysHandOver (keys.ts, mine) already turns the whole arm about the line shoulder to wrist after the rig; the
    trial does it on the reach by the weight. The same turn could set the elbow's side in the carry to a side of the part's own, so that
    neither the rule's edge nor the raised pole shows in the drawn elbow, and a side could be chosen that stays over the felt. This is a
    build of the keys' part and is barred by B6026 (4) until the lead rules. It is named here because it needs no ruling on serve.ts.
    UNKNOWN whether it brings the elbow's largest step under 60 mm: no build, no run.
None of (a) to (d) mends the step of the stretched arm at the touch on seed 3 (section 2). That one is the reach's.
What I would take if asked: (d) first, since it touches no file but mine and no serve; (c) if (d) cannot hold the side; (a) and (b) not.

## 4. Other callers and what I do not know
- The rig is used by src/scenes/sal/built/man.ts (serve, take-off, keys). src/scenes/men/reach.ts has a solveArm of its own (line 327),
  used by src/scenes/men/laughover.ts; neither reads serve.ts's solveTwoBone (STATED from a search of src on 494f1fb5 for applyArm,
  serveRig, solveArm).
- UNKNOWN: how far (a) moves the glass serve; whether (d) alone meets 60 mm; the left arm's share in any of this (not read); whether
  origin/main has moved since my clone last read it.

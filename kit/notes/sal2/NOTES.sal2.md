# Notes of Sal's scene's second builder (/root/sal_scene_second)

Written Dec 8, 2026, from 5:18 AM MT (clock read). Every number MEASURED on this machine unless marked.

## Where the sum of Sal's drawn head (src/scenes/sal/built/headdrawn.ts) does not follow the drawer (man.ts)

Read on agent/sal2-head-nod-on-upper 1c1636fb52a1 (the lead's B3587 (4): no mend and no row for any of the three).

1. The face's shift past tick 360,000. The drawer asks his face at the tick less a whole number of 360,000
   (man.ts MAX_FACE_TICK, faceShift, shiftManTicks); the sum asks at the tick itself, and its B2864 block reads
   "at >= gone" where the drawer reads "faceTick >= gone".
   MEASURED 5:03-5:06 AM MT, night.later seed 1987, the game's draw (stepped false), both tiers:
   ticks 360,001-363,000: the read's turn (world.men.Sal.headDrawn.q) 0.01 deg at the most from the drawn bone
   `head` (tick 360,372), 0 ticks over 1.50 deg, 0 unread; the bone itself turned 47.4 deg within the span.
   ticks 720,001-721,500: 0.01 deg at the most (tick 720,564), 0 over, 0 unread; the bone turned 51.3 deg.
   Not read: a late tick on which he says a line (0 ticks saying in both spans; he plays idle, sip, puff his
   cigar, square the deck). The engine takes about 30 s to step 360,000 ticks here.
   Scratch: /tmp/k/thirteen/late1.log, late2.log (tests/zz.late.test.ts, removed).

2. The played clip. The drawer's B2864 block is gated "!play && !man.stepped" (DrawOptions.play: a named clip at
   a step, used by places.tool.ts, headsteps.tool.ts and the bench page). The sum has no played clip to be given:
   HeadDrawnOptions holds stepped, plan, face, lookLaid, bodyWords, turn. No caller gives headDrawnAt a plan or a
   face (rg over src and tests: src/scenes/sal/index.ts and tests/scene.sal.head-slice, head-cost, head-nod; all
   with stepped alone). The sum's block is gated by "o.stepped === false" inside "if (!face)".

3. Tick 323 (night.later seed 1987; the head-nod row's most: 0.33 deg, 7.1 mm rough / 7.2 film).
   He plays sal.action.lean-back.1 step 4 laid over sal.action.push-a-bet.1 step 12 at the mix's weight 0.500
   (ticks 320-323; the mix runs ticks 304-339).
   The place (headDrawn.p from the drawn skin's middle), by the mix's weight, rough:
   no mix 0.9 mm; 0.022 0.9; 0.090 0.9; 0.200 1.9; 0.342 4.7; 0.500 7.0-7.1; 0.658 5.8-5.9; 0.800 4.3-4.4;
   0.910 2.4-2.5; 0.978 1.1; after 0.9.
   The sum given the drawer's own face (o.face = shown.face): 0.00 deg and 7.4 mm at tick 323.
   The sum's own face less the drawer's at tick 323: pitch -0.33 deg, yaw 0.01, roll 0.00, shoulders 0.00;
   the pitch by the same weights: -0.01 (0.200), -0.24 (0.342), -0.32/-0.33 (0.500), -0.24 (0.658), -0.15
   (0.800), -0.06 (0.910), -0.01 (0.978).
   So: one source, the sum lays the mixed head up to 7.4 mm from where the drawer's bone-by-bone mix puts it.
   UNKNOWN (my reading, not measured): the pitch is the look's own answer to that place (7.4 mm at about 1.3 m
   is 0.33 deg).
   Scratch: /tmp/k/thirteen/t323.log, t323b.log (tests/zz.t323.test.ts, removed).

## The glass guard and the arm's first ticks (scratch alone, on agent/sal2-cap-made-on-inhand 2279e46a4; nothing committed)

Row tests/scene.sal.head-takeoff-calledoff.test.ts as it stands: 4 of 6, both tiers; the hand's largest step
83.8 mm into age 76 (the run back) and 83.5 mm into age 4 (the reach out); bar 60 mm.
A soft edge on the guard's radius (serve.ts about 2112-2117; 0.148 m in XZ of his glass, the aim lifted to 0.915 m):
fade outside the radius 0.03 / 0.06 / 0.10 / 0.15 m: 83.8 mm, no change; fade inside 0.03: 83.8; inside 0.06: 72.6;
0.05 + 0.05: 83.5. The guard is on from age 1 (weight 0.0112): his resting hold is 98-102 mm from the glass.
The cause read: serve.ts 2533-2537, "if (w < 0.15) arm.X.quaternion.slerpQuaternions(_savedX, arm.X.quaternion, qBlend)".
three 0.185.0 Quaternion.js 781-785: slerpQuaternions(qa, qb, t) is "this.copy(qa).slerp(qb, t)"; with qb the same
object as this, the solved turn is lost and the arm stays at its saved pose for every weight under 0.15
(hold y 823.0 / 822.3 / 820.6 mm at ages 1-3, the solved 915.0); at age 4 (weight 0.1563) the whole solved pose
comes in one tick: hold y 824.8 to 907.4 mm.
Scratch mend (the solved turn cloned before the slerp, three lines): the row 6 of 6; the hand's largest step 40.5 mm
(into age 16 out; into age 64 from the call); the crown's 16.0 / 9.5 mm unchanged; tsc 0.
With it, 15 unit files that draw his serve: 80 passed, 6 expected (all in scene.sal.body-wholestep), 0 failed, 453.05 s.
The same form stands at serve.ts 1732 (the fingers, under gw < 1 - 1e-4). With both cloned: 14 files (the 15 less
body-wholestep) 62 passed, 0 failed, 79.71 s. No row reads the fingers' step; not printed yet.
The patch: /tmp/k/thirteen/alias.scratch.patch. serve.ts put back (git status --short empty).

## The fingers' line (serve.ts 1732), scratch print, 5:27-5:31 AM MT

Stage: night.later seed 1987, clippers bought on tick 30, named after 600 ticks and NOT called off (220 ticks:
the thing table at age 0, air at 62, away at 197); the game's draw; side L. Measure: bone <finger>_3_L in the
frame of hand_L (its scale 1.0; index_1 to index_3 at rest 71.5 mm), the largest step in one tick.
Four cells (as it stands | the fingers' line cloned | the arm's three lines cloned | both), each tier.
As it stands, rough: thumb 77.0 mm (age 60), index 111.5 (195), middle 115.0 (195), ring 95.9 (120), little 97.2 (195).
As it stands, film: thumb 84.6 (60), index 109.0 (195), middle 115.6 (195), ring 84.5 (120), little 87.0 (124).
The fingers' line cloned moves ages 59-60 alone: age 59 0 -> 2 mm each; age 60 rough [thumb index middle ring little]
77 68 67 48 64 -> 36 106 113 103 1; film 85 43 61 39 30 -> 24 83 102 95 79. The tick's largest grows: rough 77.0 -> 113.1,
film 84.6 -> 102.4. Every other age the same to the printed 0.1 mm.
The arm's three lines cloned: the fingers' numbers the same on every age as "as it stands".
Other ticks with a tip over 50 mm in one tick, every cell: age 0 (56-62 mm, four fingers), 60-61, 114-124 (one or
two fingers a tick: 119 middle 85, 120 ring 96, 121-123 little 82 each on rough), 195-196 (up to 115.6).
Scratch: /tmp/k/thirteen/zz.fing.test.ts, fing.sh, fing.log.

## What became of it (5:36 AM MT)

The arm's three lines: committed on the lead's B3600 (2) as b29d3963 on agent/sal2-arm-first-ticks (the row 6 of 6,
his hand's largest step 40.5 mm). The row that reads src for the same form: tests/scene.sal.slerp-alias.test.ts,
5bbea398 on agent/sal2-slerp-alias-row, red by serve.ts:1732 alone. The fingers' line is not mended (its tick grows).
"The shop's 2,251 against 2,235": dropped by the lead's B3600 (5); its words are held by neither of us.

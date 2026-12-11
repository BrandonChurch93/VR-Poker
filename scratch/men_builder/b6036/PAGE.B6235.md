# PAGE.B6235: the read of (2) and the paper of (3). men_builder, 7:10 AM MT, Dec 11, 2026

Tip f0ce806f (scratch, named to no one). Vince, rough, the look at yaw 0, sip.2 cut after its step 41 by call,
variant 2 (clip call.3), the row's own order. All numbers are the emulator's unit rows in Node. Headset: UNKNOWN.
No build, no drawing. Disk 1,877 MB on every read (floor 1,800).

## (2) The read. MEASURED 7:01:16 to 7:01:22 AM MT, 6 s, 1 passed, 33 skipped

Drawn step 4 after the cut: 72.37 mm of the right wrist. Its own step from his rest (call.3 step 2) is
71.57 mm, so its bar is 72.57 mm. NOT OVER: under by 0.20 mm.
Beside it: drawn step 3 is 61.19 mm, its own from his rest 59.92 mm, 0.08 mm short of 60, so its bar is the
flat 60.00 and it is OVER BY 1.19 mm. In this cut one drawn step is over, not two.

## Where the 1.2 mm comes from. MEASURED by three more Node reads (7:03, 7:04, 7:06 AM MT; 4, 4 and 5 s)

It is not the going-over's mix and not the reach. The men's drawn layer (src/scenes/men/drawn.ts) says the same
of the cut's step 1 and of the uncut sip's step 42 ({sip.2, step 42, PLAYS}), the right arm is whole in the
call's pose from the going-over's first step with the cut and from his rest alike (`ahead` R), and `reached`
is null on every step read. What differs is the look's turn of the shoulders, laid by the man's own drawer
after the pose (src/scenes/vince/built/man.ts, the pace ruled in B2183, B3137 (3), B3156 (2)):

| drawn step | uncut sip | with the cut | the cut's step of the shoulders | wrist longer than the call's own by |
|---|---|---|---|---|
| sip.2 step 41 | -0.872 deg | -0.872 deg | | |
| 1: sip.2 step 42 | 0.000 deg | -0.656 deg | 0.217 deg | (51.20 against 48.11 mm uncut) |
| 2: call.3 step 0 | (rest) 0.000 | -0.406 deg | 0.250 deg | 1.24 mm (27.41 against 26.17) |
| 3: call.3 step 1 | 0.000 | -0.156 deg | 0.250 deg | 1.27 mm (61.19 against 59.92) |
| 4: call.3 step 2 | 0.000 | 0.000 deg | 0.156 deg | 0.80 mm (72.37 against 71.57) |
| 5: call.3 step 3 | 0.000 | 0.000 deg | 0 | 0.01 mm (42.36 against 42.35) |

Uncut, the sip brings the shoulders from -0.872 degrees to 0 on its own last step. Cut on that step, the pace
after a change of action holds the turn to a quarter of a degree a drawn step, so the last 0.87 degrees are
spread over the sip's last step and the call's first three. The right wrist stands 298 mm from the upright the
shoulders turn about (3.41 mm for 0.656 degrees), so a quarter of a degree is 1.30 mm of the wrist. B2183's own
words size that quarter for "2.0 mm between the lay-out's aim and the bar". A call's clip is never held (its
touch is keyed to its own step), so on its steps the wrist goes the clip's own step whole: 59.92 mm leaves
0.08 mm of room under the flat 60, and 71.57 mm leaves the 1.0 mm of its own bar.
STATED, not measured by layer: the count of PAGE.B6214 (258 steps over in 138 of 468 cuts, all the right wrist,
none by more than 1.2 mm, 22 of them on the clip's own steps after the going-over) fits this cause. Only this
one cut was read by layer. The 7.0 mm in height between a pose and its from-rest twin is the breath
(breathM +3.26 mm at tick 4000, -3.89 mm at the sip's end), not the cut.

## (3) Three roads, no build

ROAD 1, THE SHOULDERS GIVE WAY TO THE WRIST. On a drawn step of the pace's first 8 where a wrist's step by the
arms alone (the clip's own, or the lay-out's) is over the aim of 58.0 mm, the band does not open: the shoulders
stand. What was withheld is given back on the band's 9th step, where the band is free at 1.5 degrees a step
anyway, so from step 9 the band is today's and the 34 steps the slice in src/core is kept for do not grow.
`shouldersBandAt` and its pins stay as they are; a second band that reads the wrists stands beside it.
- Changes no clip. Changes no row's bar in word or number. It does change what a ruled pace does on those steps.
- Files: src/scenes/men/drawn.ts (the band that reads the wrists), src/scenes/vince/built/man.ts (4 places the
  band is asked: lines 534, 554 to 567, 572, 626), src/scenes/donnie/built/man.ts (the same 4: 476, 496 to 518,
  523, 623), src/scenes/men/headsum.ts (his sum, the body's twin by B4834: 475, 483 to 490, 502).
- Rows it would touch, by file (numbers may move; a pin that moves is a red, not set anew): tests/men.moneyfar
  (the two NOT MET rows), tests/men.pacestep (rows 1 and 2, RED BY NAME: their counts may move either way),
  tests/men.pacebefore, tests/men.pacejoin, tests/men.secondturn, tests/men.sipcuts with
  src/scenes/men/sipcuts.rows.json, tests/men.joinread, tests/men.wrists60 (the nights), tests/men.facereads
  (the head takes what the shoulders leave: bars 2.00 and 4.00 already NOT MET), tests/scene.men.heads.
- Cost: 60 to 90 min of building (two drawers and the sum, in step). Reads: the strip 5 s; the ten files above
  one at a time, their whole time UNKNOWN to me (I hold no print of all ten), 0 MB to root but commits.
  Time a sum: UNKNOWN; one more read of the wrists on up to 8 steps after a change of action.
- Forecast, this cut: steps 1 and 2 as now (51.20, 27.41); step 3 between 59.9 and 60.1 mm; step 4 71.6 mm,
  under by 1.0; steps 5 and 6 longer by up to 1.3 mm (43.7, 12.2), far under. WHERE MOST LIKELY WRONG: step 3.
  With the shoulders still, it is the clip's own 59.92 and whatever the rest of him adds: under or over by a
  hair, and "not met by a hair" is what B1472 set the aim at 58.0 to avoid. Across the 468 cuts: 258 to under
  30; which side each flat-60 step with an own step within 0.1 mm of 60 falls is UNKNOWN before a read.

ROAD 2, THE CUT SIP ENDS ITS OWN TURN. While the sip's own steps home are drawn under the action that cut it,
the shoulders follow the sip's own taking-off as uncut, and the pace begins at the join from where they then
stand. This cut: steps 48.11, 26.17, 59.92, 71.57, all under (step 3 by 0.08 mm).
- Changes no clip and no row's bar in word or number.
- Files: src/scenes/vince/built/man.ts, src/scenes/donnie/built/man.ts (the walk's pace in `joinedPaceOf` and
  `paceBeforeOf`), src/scenes/men/headsum.ts. Rows: tests/men.secondturn, tests/men.sipcuts, tests/men.pacebefore,
  tests/men.pacejoin, tests/men.pacestep, tests/men.wrists60, tests/men.moneyfar.
- Cost: 45 to 60 min. Forecast: a RED in tests/men.wrists60's nights. B2183 put the pace on the steps home
  because of exactly this: seed 2, tick 71,388, a cut out of a sip, the sip's share given back 0.741 to 0.593
  on a look of 8.4 degrees, 65.3 mm. It also mends only a look near yaw 0: a look that turns while the call
  begins still lays 1.3 mm on the call's steps.

ROAD 3, A NUMBER. (a) SHOULDERS_PACE_RAD down from 0.25 degrees to what the least room takes: 0.08 mm at
298 mm is 0.015 degrees a step, so the shoulders stand 8 steps and then go 1.5 degrees a step, and
tests/men.wrists60 pins 0.25. (b) the flat 60 read as "the clip's own step and 1.0 mm" from 59 mm up:
61.19 is still over 60.92. (c) call.3's step 1 shortened in the clip: five moves' clips are in the 138 cuts.
Each changes a row's bar or a clip: outside (4). Files: drawn.ts and tests/men.wrists60 for (a),
tests/men.moneyfar for (b), the body's file for (c). Cost 10 to 20 min each. I would take none.

WHICH I WOULD TAKE: Road 1. It mends the cause where it is laid, at any look, keeps B2183's mend on the steps
home, and leaves `shouldersBandAt`, every clip and every bar as they are. Its weak place is named above: a
call's step 1 sits 0.08 mm under 60 with nothing on it, so the row may turn green by a hair or stay red by one.

## (4) The build

Road 1 is of the kind (4) names by its letter: no clip, no row's bar. It is NOT BEGUN at this page: two
drawers and the sum do not fit before 7:30 AM, and its bars in words go first.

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

THROWN AWAY (7:33 AM MT): this print was made on a man NOT seated (the scratch left seatSal out). Its numbers
are not to be used. The seated print is in "The fingers' print, seated" below.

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

## What became of it (5:35 AM MT; first written "5:36" without a clock read, B2171 (6))

The arm's three lines: committed on the lead's B3600 (2) as b29d3963 on agent/sal2-arm-first-ticks (the row 6 of 6,
his hand's largest step 40.5 mm). The row that reads src for the same form: tests/scene.sal.slerp-alias.test.ts,
5bbea398 on agent/sal2-slerp-alias-row, red by serve.ts:1732 alone. The fingers' line is not mended (its tick grows).
"The shop's 2,251 against 2,235": dropped by the lead's B3600 (5); its words are held by neither of us.

## The whole Sal set on b29d3963 and the naming (5:58-7:02 AM MT)

MEASURED on b29d3963 (FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run
tests/scene.sal. tests/world.sal.), alone, 3,182.13 s: 89 files: 86 passed, 3 failed; 425 rows: 407 passed,
15 expected, 3 failed: tests/scene.sal.collar.browser 7 of 8 ("rough tick 124 right: 419 px over the bar of 80",
"film tick 124 right: 487 px over the bar of 80"), tests/scene.sal.lid-rim.browser 0 of 1,
tests/scene.sal.whole-blink.browser 0 of 1. The same three files with serve.ts as in 2279e46a4 (415.33 s): the
same three rows red with the same words, so b29d3963 adds none. B446's three each alone: table.dealjoin 5 of 5
(65.51 s), shop.economy-stress 12 of 12 (77.54 s), hands.playthrough 6 of 6 (53.83 s). tsc 0. Named to the joiner
and the wrist's builder at 7:02 AM MT; the joiner laid it locally as a99dd041 (his 1330).
Why the three are red on the in-hand line and not on the upper line (git only, no run): 2279e46a4 and 4f4bf408
part at b932b68c; 2279e46a4 lacks 36b7d5dad and 3a90b6bdf (the lid rim's shade, src/world/lights.ts), 33c957b13
(Sal's eye turn 30/32, src/faces/live.ts: the whole blink's mend) and my collar mend 0732fc79 / 8667207.

## The collar's trace at tick 124 (B3657 (2)), 7:05-7:29 AM MT, no change made

Tree 8bca9306 (agent/whole-game-upper). Tools: scratch/trace6.mjs (as drawn, each mesh a flat colour, the paint
with no light, back faces, one light at a time with and without its shadow), trace7.mjs (normals to the eye, the
flat colours with one mesh left out, rays through 3 px a place), trace8.mjs (a ray through every second px of the
light piece beside the jaw, by the kinds of the B3387 (2) row), tally.py, tally7.py, trace_sheet.py. The readers'
cell px are the draw's px less (330, 60) (the sheet's close cells are a 560 x 420 crop at 330, 60 of 1024 x 768).
1. The dark hole (rough, 1,287 px): sal_jacket 1,070, head 186, sal_body 31; all front faces; room 0. The jacket
   there is 242 mm behind the light bar: its far side seen through the opening. Lit by man-fill-sal 43.9 Lum,
   lamp-bounce 20.2, man-top-sal 9.1.
2. The light bar (rough, 788 px): sal_body's cream; 354 of 396 rays on level faces at 1.066-1.072 m in the file =
   the collar's upper side. Film's side block: 2,232 of 2,281 rays on level faces of sal_shirt at 1.066-1.088 m.
   One thing on both tiers; the B3387 (2) row of tests/scene.sal.collar.browser counts it (rough 396, film 553).
3. The near-black sliver (film, 76 px): sal_jacket, front faces, normal to the eye -0.52, -0.83, -0.18 (it looks
   down and to the neck); every light 0 but lamp-bounce 4.7 Lum. In the film glb at rest 0 of 19,870 jacket
   triangles have a normal over 80 degrees from their face: the light, not the mesh. (I first wrote "the jacket's
   normals on a fold" to the lead and took it back.)
4. The red-brown strip (rough 311 px, film 915): the head's mesh, the side of his neck, its own paint (96, 59, 59
   and 106, 66, 69 with no light); film: man-top-sal's shadow takes 26 of 80 Lum.
Lights at that tick (both tiers): man-top-sal 6.2, man-fill-sal 1.88, the other men's four, lamp 4.107, neon 11.94,
fill (hemisphere, ground #120c08) 1.5, lamp-bounce (hemisphere, ground #000000) 1.176. Shadows: rough the lamp
alone; film the three man-top lights and the lamp.
The two blind readers (ka7, vq7) on sheet_b3497_3 (A as it stands, B the rim raised, C raised with shoulders): no
form carried over A (the lead's B3657 (1)); the two red rows of tests/scene.sal.collar-stand stay where they are.

## The fingers' print, seated (B3618 (2)), 7:31-7:33 AM MT

scratch/zz.arm2.test.ts.txt (run as tests/zz.arm2.test.ts by arm2.sh; seatSal called), arm2.py, arm2.print.txt.
On b29d3963, a whole take-off of 220 ticks, clippers, night.later seed 1987, side L; fingertip = <finger>_3_L in
hand_L's frame. As it stands (serve.ts 1732 aliased): ages 40-59 every fingertip 0.0 mm and every finger bone
0.0 deg while the share runs 0 to 0.990 (the aliased slerp gives back its start); age 60 rough 99.4 mm (thumb),
film 101.6 (ring). Cloned: ages 41-59 the blend runs (largest tick 7.9 mm at age 44; 76.7 mm and 59.6 deg in
all), age 60 rough 115.4 mm (middle), film 132.7 (ring). The start (chain.savedQ, the clip's turns, serve.ts
1718-1723) is held; the END (GRIP_BASE_CURLS, 1726-1727) is not the solved hold he takes at age 60 (carrying,
enforceClearance). After age 60 the solved hold itself steps: rough ages 61-66: 47.0, 55.9, 34.3, 35.7, 25.9,
75.4 mm; film 33.0, 12.1, 9.6, 21.1, 38.3, 69.4. A fingertip over 50 mm in a tick: rough ages 0, 60, 62, 66, 68,
82, 162, 195, 196; film 0, 60, 66, 67, 196. The hand in the room: one tick of 51.9 mm at age 16 (15.8, 17.5,
18.7, 51.9, 19.6 around it), where the arm's share reaches 1 and the glass guard lets the target go; the same on
2279e46a4. No row, no bar, no clone laid (the lead's B3618 (2)).

## The whole Sal set on be543c54 and the pair (9:39-11:06 AM MT)

Tree be543c54 = e568d02a (agent/whole-game-upper then) + 2b803ae4 (the take-off's lean to 27 degrees) + 989a77a9
(the head sum's mechanism, off). MEASURED, alone, 3,700.21 s: 95 files: 87 passed, 8 failed; 450 rows: 428 passed,
9 failed, 13 expected. Per file: scratch/salset.be543c54.perfile.txt. The 9 red rows: b707-sip-look 1 (seed 2,
Donnie tick 62796, 16 against under 16), lid-edge-and-glint 1 (film pale specks 1 against 0), lip-rim 2 (film
5.14 mm, rough 8.19 mm against 3.0), rough-lid-dots-and-crease 1 (rough L p10 129.66 against 98), lid-rim.browser 1,
b2611-brow-holes 1 ("Expect test to fail"), lower-lip-step.browser 1 (fall 10 against 7.9), b2617-laugh-eye-opening
1 (film R 28.8 %, L 33.8 % against 16.0 to 26.0). The same eight files alone on e568d02a (699.55 s): the same 9
red, so my two add none. The pair (scratch/pair.print.txt; six files): be55fc0b all green but the brow mark;
c7098923 (the lay of the first mouth's e07e3969) turns b2617, lid-edge, lip-rim and lid-dots red and adds
lower-lip-step. b2611's mark: three reads on c833bf2b each met the bars (seat70 rough d210 salR 5 of 98 px against
7; close13 salR 3.03 %, salL 0.87 % against 4.10); the mark is off in 40e1d2d0 (agent/sal2-brow-holes-mark).

## Against V1 in flat light (B3872 (4)), 11:07-11:12 AM MT

scratch/draw7.mjs: tick 600 of night.later seed 1987 from the seat, 1280 x 960, lit, then with the meshes named
sal_* on MeshBasicMaterial (their unlit colours; the head left lit). Boxes: forehead (610,263-661,284), hand
(532,480-568,496), jacket (496,434-522,485), vest (594,506-615,537). Lit: forehead Lum 159, hand 134, jacket 20,
vest 38; unlit: hand 101, jacket 69, vest 77. A /tmp copy of V1: forehead 173, hand 129, jacket 66, vest 46.
Jacket over forehead 0.13 lit against 0.38; jacket over hand 0.15 lit, 0.68 unlit, 0.51 the copy. Materials:
sal_jacket sal.built.wool #5d4856 (own shader), sal_body sal_clay_skin (vertex colours), sal_waistcoat #614d6d,
sal_shirt #ffdabc (vertex colours). The cell first sent as "e568d02a" was drawn on b29d3963 (corrected 11:31 AM).

## The collar's points (B3902, B3936 (1)), 11:25 AM-12:09 PM MT

scratch/collar.py (the outline's steps by row and column), tips.py (tips of the pale shape's lower edge), draw8.mjs
(the cream mesh drawn by its islands; env PAINT paints islands as the waistcoat in the draw alone; CAM=close for
the collar file's camera), idmap.py, isl.js (the file's vertices and paint). From the seat at tick 600 the outer
edge of each point steps at 5 of 60 rows at the most; the "ragged" lower edge is 4 tips where the copy has 2: the
points are two islands of the mesh, the second tips are the shirt's front (rough islands 26 and 54 of 64 used;
film island 0 of 9) seen in the waistcoat's opening. The row: agent/sal2-collar-tips-row 9bf1a269, red (4 and 4,
asked 2). The trial (paint, the mesh stays): 2 and 2; 605 px (rough) and 634 px (film) change from the seat.
V1's own outline could not be masked by colour or by Lum (the collar, the front and the skin run together).

## C, a trial of the take-off (B3795 (3)), 11:31 AM-12:09 PM MT

scratch/apply.py (the trial's edit as a script; SCAN=1 adds a knob), zz.scan.test.ts.txt (run as
tests/zz.scan.test.ts with ZZ_YAW). His chest turns about his upright with the take-off's lean (from 20 degrees
to the bound of 27), the reaching shoulder forward. Fingers in the thing on ages 60 to 67, rough / film: 0 degrees
4.0 / 6.2 mm; 3: 1.7 / 2.0; 4, 5, 6: 1.7 / 1.7; minus 6: 12.3 / 14.7. At 4: the 10 files 38 of 38, the slide row
2 of 2, shop.drawnhead-asks 9 of 9 on a merge (412.7 mm, the serve's tick 250). The chest's skin under the rail's
top: film 481 points at the most (435 without), deepest 57.7 mm (50.5); rough 175 (157), 55.4 (55.4).
A film still from the seat takes about 70 s on this machine (draw6.mjs, 1280 x 960).

## The strip of C and the collar's sheet (B3975), 12:09-12:50 PM MT

scratch/three.sh, three.py, draw6.mjs: 24 film stills from the seat (ages 56 to 70, every second; about 80 s a
still), rows b29d3963 | be543c54 | 4d18d320 (= be543c54 + C). C against D: 38,228 to 44,232 px of 1,228,800
differ by more than 24 of 255, all inside (460,230)-(1009,794).
scratch/draw9.mjs (draw8 with env CUT), sheet.sh, sheet.py: the collar's sheet by lot, sheet_sal_collar_b3975
(four rows: film close, rough close, film and rough from the seat at their own size; a /tmp copy of V1 at the
left). Kinds: A as it stands, B the front's islands painted as the waistcoat, C the waistcoat's opening edge moved
30 mm outward a side in the draw alone (CUT {"d":0.03,"y0":0.858,"k":0.6,"yLow":0.836}; 86 vertices on rough,
257 on film). The row's measure copied in Python, rough / film: A 4 / 4 tips; B 2 / 2; C 2 / 2, but C's two stand
on the band's lowest line (y 299): the pale front runs out of the band. The key is with the lead alone.
A first try at C (the waistcoat's triangles inside a V left out) gave a blocky edge on rough's 165 triangles
and was dropped. The waistcoat's opening edge in the rough file: |x| = 0.102 at y 1.033, 0.078 at 0.990, 0.053
at 0.948, 0.029 at 0.906 (about 0.6 (y - 0.858)); the shirt front's islands end at y 0.833.

# One hand's script that lifts the bought camera and presses: bars as words, no build (rulings B5234 (5), B5302 (4))

For a played night with a held camera. The first table's find (STATED, its mail of 11:25 AM, Dec 9, 2026): a snap is
heard only for a camera a hand holds; on the line, a held camera's print lands in the player's glass, on his stack or
on the floor.

## What stands today (read in the source at the chain's tip 93ed14fd; nothing run for this file)

- The camera is a thing of the table: a box 120 by 95 by 134 mm, 0.45 kg, lens toward its own +z, taken by the whole
  hand (grip "fist") (src/scenes/table/kinds.ts). It is served at (0.21, 0.13) on the felt, or at one of three other
  places (serve-places.json). tests/hands.take-standing.test.ts takes it with the scripted hands today.
- The shop hears a snap (src/shop/hears.ts) on the tick the index finger of the source's own input closes (pinch at or
  over 0.7) after it has been open (at or under 0.4) while the same hand held the camera settled in its grip
  (gripBlend 1). The closing that took the camera is no press.
- The scripted hands have no step that does it. The steps are wait, take, put, toss, drop, knock, look, show, pull,
  rest, watch and press, and press is for the watch's three items alone. A scripted hand that holds by the fist gives
  the input pinch 0 for as long as it holds. So on a scripted night a held camera is never pressed: 0 snaps.
- The hand as drawn does not show the index closing on a held thing: world.hands[side].pinch is the lower of the
  input's and the grip's (src/hands/system.ts), and the fist's is 0.
- A snap is "at a man" for the shop when the camera is within 0.4 m of the middle of his head as drawn (HEAD_REACH_M).
  From the layout's numbers the player's seat is 1.24 m from Vince's and Donnie's seats and 1.76 m from Sal's, and the
  reach written on picture T is 0.6 m. UNKNOWN until run: whether any lifted pose of the arm brings the camera within
  0.4 m of a head. If none does, every snap from the seat is heard with no man (the shop's note "no_man_in_frame":
  the shot's three sounds and a print, no row for a man).
- The print is the table's: made on the tick after, 5 mm off the end of the camera's longest side nearer the player,
  at the camera's height, let go with no speed (src/scenes/table/bought.ts). It then falls by the things' own rules.
- A second snap inside 3 seconds of the first is refused by the shop ("flash_recharging").

## The kind, as words

One new step of the scripted hands, used by one new script and by no line that stands: `work` = while the hand holds a
thing by the fist, the index's input closes for a set time and opens again; the hold is not let go. The script:
take the camera (from over it, as today) with the hand on its side of the table, lift it to a set place before the
chest with the lens toward the man asked for (or the table's middle), work it once, wait, set it down where it stood,
rest. The other hand stays at rest unless the lead rules form (b) of (C6).

## Bars (numbers marked "mine" are offered, the lead's to set; each is read by a test that is red first, B3584)

- (C1) Held: from the tick the grip is settled to the tick of the let-go the hand holds the camera on every tick. The
  take pushes it no farther than tests/hands.take-standing.test.ts allows today; that test green, untouched.
- (C2) One press, one snap: over the script the shop hears as many snaps as the script works the camera, each on the
  tick the index closes; none at the take, none at the let-go. Each snap gives camera.shot, camera.print and
  camera.charge once.
- (C3) No refused press: the script never works the camera inside the shop's recharge time of the last snap; a run of
  the script holds no "flash_recharging".
- (C4) The lens: at the press the camera's +z points at the middle of the asked man's head as drawn within 10 degrees
  (mine), and the camera's own up stands within 10 degrees of upright (mine). With no man asked: at the table's middle.
- (C5) The man named: MEASURED first, no bar until then: for each man, the least distance from the camera at the
  press to his head. If it is over 0.4 m for a man, the snap names no man by the shop's rule; that goes to the lead as
  a find for the shop's rule with the distance, and nothing of the shop's is changed by me.
- (C6) Where the print comes to rest. Bar: flat on the felt on the player's side of his line, touching no other
  thing, not in the glass, not on a stack, not on his cards, not on the rail, not on the floor: on seeds 1987, 2, 5
  and 9, 4 of 4. Two forms, one to be ruled:
  (a) the script alone chooses where the camera is at the press, so that the point where the print is made stands
      over felt that is clear by the print's half diagonal (69 mm) of every thing's outline;
  (b) the other hand takes the print as it comes and lays it on a named clear place.
  If neither holds the bar with the table's rules as they stand, the numbers go to the lead and nothing of the
  table's is changed by me (B1829).
- (C7) The finger seen: at the press the drawn index's tip moves at least 8 mm (mine) toward the camera's top and
  back, and no finger's solid enters the camera's box (the grip's own clearance, 0 mm or more). Today it would move
  0 mm: this row is red first.
- (C8) The way: on the lift and the setting down the hand and the camera clear every solid by the script's own
  rule; the table records no hit of the camera on anything; every other thing on the table rests within 1 mm (mine)
  of where it stood.
  NOTE (ruling B5320 (4)): the row reads the player's things and nobody's things on his side of the table. The men's
  things are out of it, since the men play on while the hand works: MEASURED on the red test 757b2b31, stack.Sal.14
  went 413.3 mm on seed 1987 and 351.5 mm on seed 5, stack.Donnie.14 338.2 mm on seed 9, each a man's own bet.
- (C9) Set down: the camera stands again within 10 mm of where it stood and within 5 degrees of upright (both mine);
  the hand comes back to rest in the rest pose as B3142 (5) left it, to the last number.
- (C10) Nothing else moves: line_ticks for seeds 1987, 2, 5 and 9 as they stand (B1105, B1116: the new step draws no
  number from the stream on a night that does not use it); the let-go as it stands (B2910 (4)); tsc 0; the hands'
  group with nothing red beyond the rows red by name; the four alone; no file of the table's, the shop's, src/core
  or the light's changed; vite.config.ts changed only if the test is a browser test.
- (C11) Time: the script's whole time with one press, from the reach to the hand at rest: MEASURED first, then a bar.

## UNKNOWN, said before any build

- Which hand: the camera's first place (0.21, 0.13) is on the player's right; the test that takes it today uses the
  left hand.
- Whether a played night lets the hands lift a thing while a move of the game is asked (the move reader's rules).
- Who calls the script on a played night (the night's player buys nothing today).
- What the men do at a snap with no man named.

## Rulings since (B5312, B5320)

- (C6): form (a). The hand: the right. The offered numbers stand as the bars and none moves after a build.
- Who calls the script: the hands' own test, with the scripted hands' `add`.
- NOT BUILT, kept as a note: the way the whole hand's script would call it on a played night is one more option on
  `playerHands` (src/hands/player-script.ts: PlayerHandsOptions, and `think`, which would lay the camera's lines at
  a named step when the hands are idle and the right hand is empty), passed by whoever makes the night's hands
  (src/capture/worldtake.ts line 128, read only for the hands, B794). A night that does not pass it draws no number
  more and lays no line more.
- (C5), a find passed to the shop by the lead: MEASURED on the red test, the camera held up before the chest stands
  0.830 to 0.885 m from Donnie's drawn head, 0.979 to 1.037 m from Vince's, 1.060 to 1.075 m from Sal's, against the
  shop's 0.4 m.

## Way (b), ruling B5342: the hand turns the held camera in the grip (bars as words, before any build)

Why: MEASURED by sums (seed 1987, night.later, pipeline/look/bench/hands_tools/camera_script/probe6.mts, probe7.mts):
the camera as bought stands unturned with its lens toward the player; a thing that is not flat and not wrapped keeps
in the hand the turn it had when taken (src/hands/system.ts: `turn = ... : from.q`), so the lens of a taken camera
lies along the forearm (in the right hand 0.013, 0.149, 0.989; in the left 0.470, 0.132, 0.873). Places where the
print falls on clear felt on the player's side with the lens on Donnie: 44; of them inside the arm's bars (reach
0.54 m at most, the wrist's bend 75 degrees at most): right 0, left 0.

The same sums with the camera turned in the hand about its own up (of the 44 places, those inside both arm's bars;
the wrist's bend over them; the least reach):

| the turn | right hand | left hand |
| --- | --- | --- |
| none (today) | 0 | 0 |
| a quarter, +90 degrees | 44; 10.9 to 47.9 degrees; 0.471 m | 20; 16.9 to 36.0 degrees; 0.476 m |
| a quarter the other way, -90 | 0 | 0 |
| a half, 180 | 24; 49.7 to 65.1; 0.503 m | 4; 71.3 to 74.0; 0.531 m |
| to the named way (the lens along the hand's own +x) | 44; 10.9 to 47.9; 0.471 m (a turn of 90.0 degrees) | 20; 43.7 to 56.8; 0.496 m (a turn of 62.7 degrees) |

The hand stays the right (B5312 (3)): the right holds in 44 of 44, the left in 20 of 44.

- (C12) The turn. As the fingers settle (with the grip's own blend, the same smooth step that moves the thing into
  the grip's place) a held camera turns in the hand about its own up alone, to the named way: its lens' part across
  its up lies along the hand's own +x. From the stand as bought that is a quarter (MEASURED by sums 90.0 degrees in
  the right hand). At the blend's end: the lens within 1 degree of the named way; the camera's up in the hand as it
  was taken within 0.1 degree; the camera's middle in the hand where the grip puts it today, to 0.1 mm; on no tick
  does the camera turn faster in the hand than the blend's own step gives.
  MY READING, said in one line to the lead: "a quarter about its own up" is written as "to the named way", which IS a
  quarter from the stand as bought, because a camera set down after the turn stands a quarter turned (B2910 (4): no
  change to the let-go), and a fixed quarter laid on at the next take would put its lens a half turn off.
- (C13) With it, (C4) and (C6) read together inside the arm's bars as they stand: the wrist's bend 75 degrees at the
  most on every tick of the script (B904, tests/hands.arm.test.ts), the wrist 0.54 m at the most from the shoulder
  (REACH.stretchM). Neither number is moved.
- (C14) The null row: every other thing's hold the same. hand.whole and night.later, seeds 1987, 2, 5 and 9: the
  hands' hash and the things' hash the same in 8 of 8, line_ticks the same in 4 of 4; the hands' group the same line
  for line but for the rows that take a camera, each of which is named with its numbers before and after.
- (C15) Scripted hands alone. A mouse's, a controller's and a tracked hand's hold of the camera reads the same to the
  last number before and after: one row each, red or green as today, seen before the build.
- (C16) Seen failing first: (C12)'s row and (C13)'s row are red on the commit before the build.
- (C17) The turn's speed (B5378 (5); a bar written after the build, so the build was not shaped to it): the camera
  turns in the scripted hand in no one tick further than the fastest turn in the hand of a thing that already stands
  in the play-through, the stack's, 23.72 degrees in one tick. Where the number comes from, MEASURED on K7 b5f8ba4b
  with /tmp probe10 (hand.whole, 6,840 ticks, each seed; a held thing's turn against its own wrist from one tick to
  the next): the stack 23.65, 23.68, 23.72, 23.72 on seeds 1987, 2, 5, 9 (47.29 and 47.37 over two ticks on 1987 and
  2); the card 20.42, 29.35, 29.35, 29.35 (37.67 and 54.15 over two ticks). The camera, night.later, seeds 1987, 2, 5,
  9: 2.08, 10.84, 19.92, 23.58, 19.92, 10.84, 2.08 degrees on its seven ticks (89.26 whole), 23.58 at the most in one
  tick, 43.50 over two ticks (one drawn frame at 30 a second); the wrist's own turn in those ticks 0.00. The bar says
  only that the camera turns no faster than things in hands already turn in the game. Whether that speed reads as a
  hand's on film is UNKNOWN: no approved picture shows a move. No build of a slower turn without the lead's word.
- (C7), second half, stays NOT MET by name (find 7): MEASURED after the build, the five tips' middles against the
  camera's box as turned (the box is 120 by 95 by 134 mm; the turn lays its 134 mm where its 120 mm lay).

What the three other sources do with a held camera today (read, not run):
- A mouse's hand NAMES its hold (src/hands/sources/mouse.ts line 1807, `holds: h.holds`), as the scripted hand does;
  the system puts the camera in the fist's grip with the turn it had when taken, and the mouse's four wrist turns
  (down, you, men, up) then turn wrist and camera together.
- A controller's hand leaves `holds` out (controllers.ts, lines 2 and 3); the system takes the camera when the fingers
  close on it, into the same grip with the turn it had; the wrist is the player's own.
- A tracked hand: the same code path as the controller's by reading (tracked.ts line 3); what a real tracked hand
  does with it is UNKNOWN (no headset run).

A FIND for (C15), said before the build: the hands' system cannot tell a scripted hand's hold from a mouse's. Both
name the thing in `HandInput.holds`; `HandInput` (src/core/world.ts, read only for the hands, B794) carries no word
of which source speaks, and the system is made in src/core/systems.ts with no option. So a turn laid in
src/hands/system.ts on "a camera whose hold the source names" turns a mouse's camera too. The same holds for the one
line of a306e2a7 (its gate is "a fist's grip and a hold the source names"): MEASURED null on the group, by reading a
mouse's pinch on a held fist is the script's own 0, what a mouse does with it on a live page UNKNOWN.
Ways to keep it to scripted hands alone:
  (i) one more field left out by every other source in `HandInput` (src/core/world.ts: not the hands' file);
  (ii) the turn laid on every hold the source names, the mouse's with it, with the mouse's rows read before and after;
  (iii) the turn asked by the pose alone, no word of the source: the camera turns in the grip only while the hand
       that holds it stands in the script's own camera pose (the wrist within a named angle of it), which no other
       source's hand takes by its own lines; a second gate of the same kind as a306e2a7's.

## The step as built (B5320 (6), B5363 B): `work` in src/hands/sources/scripted.ts, the lines' maker `cameraLines`

MEASURED on night.later, seeds 1987, 2, 5 and 9, the right hand, tests/hands.camera-press.test.ts (2 of 2):

| | 1987 | 2 | 5 | 9 | bar |
| --- | --- | --- | --- | --- | --- |
| (C1) moved before held, mm; ticks not held | 0.0; 0 | 0.0; 0 | 0.0; 0 | 0.0; 0 | 1; 0 |
| (C2) closings; flashes; on the same tick | 1; 1; yes | 1; 1; yes | 1; 1; yes | 1; 1; yes | 1; 1; yes |
| (C4) lens off Donnie's head; up off upright, degrees | 5.8; 5.4 | 6.0; 5.4 | 6.7; 5.5 | 5.3; 5.7 | 10; 10 |
| (C5) camera to Donnie's head at the press, m | 0.716 | 0.722 | 0.702 | 0.726 | none (the shop names a man at 0.4) |
| (C6) prints; at rest on the felt; room round its circle, mm | 1; yes; 7.5 | 1; yes; 10.0 | 1; yes; 10.0 | 1; yes; 10.0 | 1; yes; over 0 |
| (C7) the drawn index's tip moved, mm | 17.1 | 17.1 | 17.1 | 17.1 | 8 at the least |
| (C8) his things moved over 1 mm; hits of the camera | 0; 0 | 0; 0 | 0; 0 | 0; 0 | 0; 0 |
| (C9) back, mm; off upright, degrees; rest pose the same | 0.7; 0.0; yes | 0.7; 0.0; yes | 0.7; 0.0; yes | 9.0; 0.0; yes | 10; 5; yes |
| (C11) the script's time, s | 4.60 | 4.62 | 4.78 | 4.95 | none yet |
| (C13) the wrist's bend at the most, degrees; reach at the press, m | 48.7; 0.512 | 49.0; 0.507 | 49.0; 0.507 | 49.0; 0.507 | 75; 0.54 |

Finds, said to the lead, nothing of the table's moved for them:

- (C6) holds only where the right hand rests. With every thing's outline and the print's taken as circles, as the bar
  reads them, the room round the print is 7.5 to 8.8 mm at the most by the script's sums (places 5 mm apart), with the
  print's middle at (0.151, 0.408 to 0.412): between the house card's circle (0.005, 0.286, radius 114 mm) and the
  felt's rim. With the right hand's own rest place counted as a thing, no place has room: -8.2 to -7.7 mm at the
  most. As built the script does not count the holding hand's rest place. MEASURED after the script, seeds 1987 and
  9: the print lies where it fell (moved 0.0 mm), and the right hand at rest stands over it: four fingertips and
  three knuckles over the print in plan, 55.1 to 92.2 mm over the felt (their middles; the skin is 9.5 mm).
- (C13)'s reach is read at the press. Over the whole script the wrist stands 0.727 m at the most from the shoulder's
  place over the seat: that is the take of a camera that stands at (0.21, 0.13), as tests/hands.take-standing.test.ts
  takes it today; the script's own pose is 0.507 to 0.512 m.
- (C9) on seed 9 the camera stands 9.0 mm from where it stood, against 10: the put's own way, not changed here.
- (C7), second half, NOT MET by name: not read again after the turn.
- The tick of a closing in the test was counted one late as first written (world.tick after the step); corrected in
  the test's own commit before the build, said there.

## How the camera lies in the hand (ruling B5405 (2)): ONE read, no build

The find it answers (the shop's builder, 3:08 PM MT, Dec 9, on a line without the turn): just after `take`, the wrist not
led, the lens points at the player. All below MEASURED on K7 b5f8ba4b (probes in /tmp, night.later, the right hand)
unless said; the press pose is the step's (K9 1bdb95fe), read in a copy of the tree.

What the grip is. The camera has NO grip of its own. `gripNameFor` (src/hands/grips.ts) gives it the generic fist
(radius 0.06 over 0.024, not flat): reach "over", palm down, from above, counted as the stand-in hands.grip.fist. The
glass, the bottles and the roll have authored grips with reach "side" (WRAP_GRIPS); the camera has none.

Where the hand lies on it, in the camera's own axes, mm (x its own +x, y its up, z toward the lens; the box is plus or
minus 60, 47.5, 67), the same on seeds 1987, 2, 5 and 9:
- the wrist's middle -74.7, 39.3, -3.0: past the camera's -x end (its holder's right as he stands behind it), 8 mm
  under its top;
- the four knuckles -3.5, 50.0 and z -37.0, -12.0, 13.0, 35.5: a row along the middle of the TOP, 2.5 mm over it, from
  back to front;
- the tips, thumb first: (15.9, 21.7, -34.7), (18.1, 0.4, -33.1), (48.2, 4.9, -11.9), (45.0, 16.8, 13.0), (24.7, 24.6,
  35.1): every one INSIDE the box, 11.8 to 26.1 mm deep ((C7), second half);
- the hand's +x is the camera's +z (the lens, by (C12)); the hand's +y the camera's up but for 8.6 degrees.
In words: the palm lies ON TOP of the camera, the hand across it from its right end, the fingers bent down into its
body. No finger is behind it and none under it; against the box none is before it (against the thing itself two
are: the read of its triangles below).

Which way it faces.
- As bought it stands with the lens at the player (0 0 1).
- With no field (a mouse's, a controller's, a tracked hand's hold; and every hold before K7) it keeps that turn in the
  hand: at the `show` pose the lens points at the felt (171.4 degrees off the room's up), 110.2, 112.3 and 110.5
  degrees off Sal's, Vince's and Donnie's heads.
- With the field (K7) at the `show` pose: the lens along the room's +x, 29.9 degrees off Donnie's head, 95.6 Sal, 152.1
  Vince; the camera's top toward the player (its up 81.4 degrees off the room's up).
- At the press (K9's step, which leads the wrist): the lens 5.3 to 6.0 degrees off Donnie's head (73.9 to 74.1 Sal,
  129.9 to 131.7 Vince), the camera 5.3 to 5.7 degrees off upright, 0.722 to 0.726 m from his head. Inside the shop's
  rule as its builder states it (22.5 degrees, 0.05 to 2.0 m); whether that rule then names Donnie is UNKNOWN (the two
  lines have not been run together).
- The back at the press: 36.9 to 37.0 degrees off the line from the camera to the eye (the eye taken at 0 1.2 0.9, the
  shop's builder's number, STATED). The camera lies 21.2 to 21.3 degrees off the eye's own line to Donnie's head, 0.612 m
  from the eye: 70 mm under it, 260 mm to its right, 550 mm ahead. It is held out to the side, not between the eye and
  the man. Why it is there: of the places tried it is the one where the print falls on clear felt ((C6)).

The print's slot.
- The table makes the print off the camera's long end, level, on the side toward the player (src/scenes/table/
  bought.ts, "Off its end: level, toward the player"). With the lens on a man that end is the camera's BACK: the print
  is made at 0.0, 9.7, -125.1 mm in the camera's axes, 58 mm behind its back face.
- The stand-in drawn for the camera (src/shop/props3d.ts, buildCamera) has its print at the FRONT, low, under the lens;
  it draws no shutter and no finder. STATED from the file; which shape the page draws in the hand was not read.
- Both are the table's and the shop's. Said, not touched.

What a turned grip would cost. A grip of the camera's own (the palm on its right end) moves where the thing sits in the
hand for whoever holds it. By reading, not by a build, the rows that read that place:
- tests/hands.camera-turn.test.ts (R1) to (R6): (R3) holds the middle to 0.1 mm against the hold without the field,
  and (R2) the up's move to 0.1 degree: both compare with the generic fist;
- tests/hands.hold-source.test.ts (S6), (S7): the camera's pinch in the fist;
- tests/hands.camera-press.test.ts: (C4), (C6), (C7), (C13) (the step's search for a place reads the turn in the hand);
- tests/hands.take-standing.test.ts; and the rows that take a bought camera by hand in tests/shop.by-hands.test.ts,
  tests/shop.takeoff-table.test.ts, tests/shop.takeoff.test.ts, tests/shop.print.test.ts, tests/table.bought.test.ts;
- B5363 B (2): a mouse's, a controller's and a tracked hand's hold are not changed. A grip of the camera's own changes
  them unless it too is gated to the script's field; gated, the camera lies two ways in the game.
How many of those rows go red: UNKNOWN without a build.

Bars as words (none has a row; none is built):
- (G1) The palm on the camera's right end: the four knuckles' middles outside the camera's -x face or within 5 mm of
  it, and none over its top face. Today: over the top's middle, 2.5 mm above it. NOT MET.
- (G2) No tip's middle inside the box: (C7), second half, as it stands. Today 11.8 to 26.1 mm inside. NOT MET.
- (G3) The thumb behind, the fingers before or over: the thumb's tip behind the back face; the index's tip on the top
  face; the middle, ring and little tips before the front face or under the base. Today all five lie within the
  box's own length (z -34.7 to 35.1 against plus or minus 67). NOT MET.
- (G4) Nothing of the hand before the lens or the flash: no knuckle and no tip before the front face inside the
  front's outline. Against the kind's BOX the furthest point of the hand toward the lens is at z 35.5 of 67: none
  before the box's face. Against the THING (the read of its triangles below, where the housing's front is at z 3.9)
  the ring's tip lies before the flash window and the little's before the lens barrel: NOT MET. See (C21).
- (G5) At the press the lens within 10 degrees of the man's head and the camera within 10 degrees of upright: (C4).
  Today 5.3 to 6.0 and 5.3 to 5.7 in the copy; read on the commit before it is called met.
- (G6) The back toward the eye. No number: no approved picture shows a camera in a hand. Today 36.9 to 37.0 degrees
  off, the camera 21.3 degrees off the eye's line to the man. The number is the lead's to give.
- (G7) The print leaves by the slot that is drawn. Today it is made behind the back face. The table's and the shop's
  row, not the hands'.
- (G8) Scripted hands alone, or every source: the lead's to say before any build ((C15) says scripted alone today).

## The five tips against the camera's own triangles (ruling B5437 (4)): ONE read, no build

A box is not the thing. The camera the page draws is the shop's model (src/shop/props3d.ts, buildCamera) at the one
scale that makes its longest side the kind's (src/shop/draw3d.ts, buildThingModel): 248 triangles on both tiers, scale
1.5402. In the camera's own axes, mm: the base is x plus or minus 60.1, y -47.5 to -13.6, z -67.0 to 22.3; the upper
housing x plus or minus 57.0, y -16.7 to 48.0, z -60.8 to 3.9; the lens barrel a round of 24.6 about x 0, y 14.1, out to
z 27.0; the flash window x 15.4 to 46.2, y 23.4 to 41.8, out to z 11.6; the print a sheet under 4 mm thick, low, z 11.6 to
67.0. So the front third of the kind's box (z 22.3 to 67) is air over a print, and the housing's front is at z 3.9.

MEASURED with /tmp probes (a winding number over the 248 triangles: 1 inside one closed shape; the least distance to
the nearest triangle that has open air past it), the right hand, night.later, the tick the print is made on the step
(K9 1bdb95fe, a copy of the tree); the same to 0.1 mm on seeds 1987, 2, 5 and 9. At the `show` pose of K7's lines (pinch 0
there, seed 1987) the thumb's middle is 20.6 mm in and the index's 23.1 mm in; the other three as here.

The tips' middles (the game's own points, the same on both tiers; the tip's ball is 9.5 mm in radius):

| tip | at x, y, z | in the thing | from its surface |
| --- | --- | --- | --- |
| thumb | 15.9, 21.7, -34.7 | INSIDE | 26.1 mm |
| index | 18.1, 0.4, -33.1 | INSIDE | 27.8 mm (14.0 to an inner face) |
| middle | 48.2, 4.9, -11.9 | INSIDE | 8.8 mm |
| ring | 45.0, 16.8, 13.0 | outside, before the housing's front, under the flash window | 6.7 mm |
| little | 24.7, 24.6, 35.1 | outside, 11.2 mm before the lens barrel's front, 3.7 mm outside its rim seen along the lens | 11.9 mm |

The drawn skin of each finger's last joint (the hand's files of K7 posed by the page's poser, src/hands/clay-pose.ts):

| last joint | rough: points inside, deepest | film: points inside, deepest |
| --- | --- | --- |
| thumb | 247 of 247, 30.2 mm | 3,723 of 3,723, 30.0 mm |
| index | 239 of 239, 29.2 mm | 2,510 of 2,510, 30.3 mm |
| middle | 247 of 248, 21.7 mm | 2,714 of 2,731, 21.3 mm |
| ring | 33 of 234, 2.2 mm (in the flash window) | 256 of 2,428, 3.2 mm |
| little | 0 of 177, the nearest 5.2 mm off | 0 of 1,572, the nearest 5.2 mm off |

In words: the thumb, the index and the middle finger are sunk whole into the camera's body; the ring finger lies
before the flash window with its pad 2 to 3 mm in the glass; the little finger hangs in the air, its skin 5 mm off the lens
barrel's rim, before it. This corrects (G4)'s "today" above, which read the kind's box: two fingers ARE before the camera's front.

The same read on the grips that stand (K7, seed 1987, each taken by the right hand's `take` and `show`; against the
KIND'S SHAPE, the table's own disc or box, not the drawn triangles):

| thing, grip | tips' middles from the surface | last joints' skin, rough | last joints' skin, film |
| --- | --- | --- | --- |
| whiskey glass, its own | 9.6 to 14.7 mm, none inside | thumb 10 of 247 in, 1.2 mm; the four 0.5 to 1.4 mm off | thumb 211 of 3,723 in, 1.3 mm; the four 0.5 to 1.4 mm off |
| banded stack, the pinch | 9.7 to 15.6 mm, none inside | thumb 1 in 0.1, middle 1 in 0.1, ring 9 of 234 in 2.0 mm; index 2.0 and little 4.3 mm off | thumb 169 in 1.3, middle 12 in 1.0, ring 79 of 2,428 in 2.8 mm; index 2.0 and little 4.1 mm off |
| whiskey bottle, its own | 9.5 to 15.5 mm, none inside | thumb 8 of 247 in, 0.5 mm; the four 0.6 to 1.7 mm off | thumb 112 of 3,723 in, 0.5 mm; the four 0.6 to 1.6 mm off |
| the camera, the generic fist (its box) | 11.8 to 26.1 mm INSIDE, all five | all points of all five in, 27.8 to 34.2 mm | all in, 28.1 to 35.1 mm |

The roll was not held by that line on this night (UNKNOWN).

The bar as words, before any build (no row; none is built):
- (C18) No tip's middle is inside the camera itself: its winding number over the camera's own triangles under 0.5,
  each of the five, on seeds 1987, 2, 5 and 9, at the press and at the `show` pose.
- (C19) Each tip that holds lies ON the thing: its middle 9.5 to 15.6 mm from the surface (the span of the glass, the
  stack and the bottle: one ball's radius, and up to 6.1 mm more). By the lead's B5451 (5) it binds the tips the grip
  names as holding: the thumb, the middle, the ring and the little finger HOLD; the index PRESSES, is free of (C19)
  and stays bound by (C18), (C20) and (C21) (and by (C7)'s 8 mm at the closing). The numbers are what stands today for
  the glass, the stack and the bottle: a no-worse bar, not a likeness bar.
- (C20) No point of a last joint's drawn skin more than 2.8 mm inside the thing, on either tier (the deepest that
  stands: the ring finger on the banded stack on film).
- (C21) No tip's middle before the lens barrel's rim or the flash window (inside their outlines seen along the lens).
  This is (G4), said against the thing.
- (C7)'s second half (8 mm, against the box) stays as it is written and NOT MET; (C18) to (C21) do not move it.
The numbers 9.5 to 15.6 and 2.8 are what stands today, MEASURED; whether they are the bar is the lead's to say.

The rows (B5451 (5): the four as ONE test commit, seen red first): tests/hands.camera-tips.test.ts, the right hand on
night.later, seeds 1987, 2, 5 and 9, at the press (the tick the print is made) and at the `show` pose, both tiers.
The three numbers are held to the reads' own rounding (0.05 mm). (C20)'s depth is the read's: of a last joint's points
inside, the one farthest from any triangle, and its distance to the outer skin.

MEASURED Dec 9, 2026 in a copy of the step laid over the chain's tip, with the generic fist: 9 rows, 5 passed (the
shape and the four seeds' reads), 4 failed, each of (C18) to (C21):
- (C18) 48 of 80 reads inside (the thumb, the index and the middle on every seed, moment and tier);
- (C19) 48 of 64 off the bar (the thumb and the middle inside; the ring 6.7 mm off, under 9.5; the little 11.9 mm,
  inside the bar);
- (C20) 56 of 80 over 2.8 mm (the thumb, the index and the middle on both tiers; the ring on film, 3.2 mm);
- (C21) 8 of 40: the little finger's middle on every seed and moment.
A correction of the table above, found by the row: the little finger's middle (24.7, 24.6, 35.1) lies INSIDE the
flash window's outline seen along the lens, by 1.3 mm, 23.5 mm before the window, and 2.2 mm outside the barrel's
widest circle (24.6 mm; 3.7 mm outside its front rim, 23.1 mm). The ring's middle lies 6.6 mm under the window's
outline. So in (C21)'s own words it is the little finger that is before the flash window, not the ring.

## THE WRAP (the lead's B5463 (3), B5473 (4), B5483, B5496): the bars as words, written before its build

The lead's words for the hold: "the right end in the palm, the thumb behind the back face, the index on top, the three
others before the housing, clear of the lens barrel and the flash window". The fingers alone, the camera left where
(R1) to (R3) held it, cannot meet (C18) to (C21) (MEASURED, a scan of each finger's curl against the camera's own
triangles: the little finger alone is outside both outlines at 0.462 to 0.464 and nowhere else); the lead's B5483 (3):
the wrap is built. B5496: the way in is (a): the bought camera stands with its back to the player (a half turn about
the upright at the same place: the table's to lay; on this scratch one line of the hands' builder's own, marked), the
right hand of a script slides to its right end with the fingers forward, closes, lifts and aims.

- (W1) The camera goes with the hand (the readers' find (i): the hand stood still while the camera turned under it,
  103.4 to 104.5 degrees drawn over five ticks). From the first held tick to the let-go the camera's turn in the
  hand's own frame changes by no more than 3 degrees from one tick to the next and 15 degrees in all, and its middle
  there by no more than 3 mm from one tick to the next. Before the wrap: 23.6 degrees in one tick, a quarter turn in
  all. Row (R8) of tests/hands.camera-turn.test.ts.
- (W2) No camera drawn over the hand (find (ii)): (C20)'s 2.8 mm for EVERY point of the drawn hand's own skin (the
  palm, the ball of the thumb, all the fingers' bones), not the last joints alone, both tiers, at the show and at the
  press.
- (W3) No finger past an edge (find (iii)): each tip falls on the face it is named for, inside that face's outline:
  the thumb's middle behind the housing's back face, the middle's, the ring's and the little finger's before the
  housing's front face, each inside the housing's breadth and the body's height; the index's over the top face, inside
  the housing's breadth and depth.
- (G1), (G3), (G4) as written above, with the lead's word of 4:52 PM MT, Dec 9: (G3) is read
  against the HOUSING's front face (z 3.9 mm), not the kind's box; (G2) is held by (C18) against the camera's own
  triangles; (C7)'s second half against the box stays NOT MET by name for the three tips that lie before the housing.
- (G6) At the closing the camera's back stands no more than 45 degrees off the line from the camera to the player's
  eyes (B5463 (3)). Row in tests/hands.camera-press.test.ts.
- (G8) Scripted hands alone, and the right hand alone (B5312 (3)): the left hand's hold of a camera is as it was.

The rows. tests/hands.camera-wrap.test.ts lays the camera where `CAMERA_WRAP` of src/hands/grips.ts has it in the right
hand's frame and reads (C18) to (C21), (W2), (W3), (G1), (G4) and the index's press on both tiers' built hands at the
show (pinch 0) and at the press (pinch LENS.closed): no night is stepped. tests/hands.camera-turn.test.ts holds the
night to that place: (R1) the lens within 1 degree of the wrap's, (R3) the middle within 0.1 mm of the wrap's on every
held tick, (R8) = (W1). tests/hands.camera-tips.test.ts reads (C18) to (C21) on the night as before, with the thumb's
reach round as the hand has it.

(R1) to (R3), the words before beside the words now (B5483 (3): only the words of the camera's place in the hand
change, no number loosens):
- (R1) before: "the lens' part across the camera's up lies within LENS_DEG of the hand's +x part across it".
  Now: "the lens lies within LENS_DEG of where the wrap has it in the hand (CAMERA_WRAP's turn: along the fingers)".
  LENS_DEG stays 1; the whole angle is read now, not its part across the up. The left hand's (R5) keeps the old words.
- (R2) unchanged: "the camera's up in the hand stays within UP_DEG of where it was on the first held tick, on every
  held tick". UP_DEG stays 0.1.
- (R3) before: "the camera's middle in the hand is where the same hold WITHOUT the field has it, tick for tick, within
  MIDDLE_MM, and that hold without the field keeps the turn it had when taken within KEPT_DEG". Now: "the camera's
  middle in the hand is where the wrap has it (CAMERA_WRAP's place), on every held tick, within MIDDLE_MM; and the
  same hold WITHOUT the field keeps the turn it had when taken within KEPT_DEG". MIDDLE_MM stays 0.1, KEPT_DEG 0.001.
- (R4), by the same change: the whole turn it reads is "that hold's turn to the wrap's", where it was "that hold's
  lens to the hand's +x, about the up". STEP_SLACK_DEG stays 0.01.

Printed with the wrap's rows, no bar: how near the palm's own skin comes to the camera. The hand's fingers bend all
three joints by one number, so the hand cannot hook square round the housing's front edge with the palm flat on the
right end; the palm stands at a slant, a gap between it and the end. The number is in the build's report.

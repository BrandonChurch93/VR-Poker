# The drawn sleeve against the solved line, and the night with grown outlines: forecast. 12:48 MT Dec 11

The hands' builder, by the lead's B6432 (3). Pushed before either run. Read only, one process at a time, standing
tree ad2d9f1e, no src line, no build, no draw. Tools pushed with this: sleeve_line/ring.print.mts (3a) and
sleeve_line/cloth.print.ts (3b). Scratch: nothing named, offered or laid.
ONE SEED IS ONE SEED: (3a) is one night (hand.whole, seed 1987); (3b) is the four nights 1987, 2, 5, 9.

## Misses first, found while writing the tools (BY FILE, nothing run on a night)
1. A FAULT IN MY OWN TOOL whole.print.ts, not named before: its line runs STRAIGHT from the wrist toward the solved
   elbow for 520 mm. BY FILE (sleeve.ts 415 to 443, armAim; ruling B732, 3) the drawn sleeve turns at the cloth's
   elbow, SLEEVE.forearmM = 260 mm from the wrist, onto the line to the shoulder whenever the elbow is on its circle
   (lifted over 0). So from 260 to 520 mm my line was not where the upper-arm piece is drawn. The 0 ticks in 4 of 4
   nights and the control stand for the first 260 mm; for the upper-arm piece they are NOT a read of the drawn arm.
   The under read's 41 of 50 lay 50 to 115 mm from the wrist: on the forearm, not touched by this.
2. Before this forecast I read the built hands' rough files at rest in Node (explore.mts: the meshes, the parts,
   the cloth's extent along the arm). That is a read of the file, not of a night; I name it because it ran first.
3. (3a) reads the ROUGH tier's file only. The film tier's cloth is NOT READ.

## Can the sleeve's posed mesh be read in Node: YES, BY FILE
tests/hands.forearm.test.ts loads the built hand with GLTFLoader, poses it with poseClayHand and reads each point
where the page's shader would put it (getVertexPosition). ring.print.mts does the same, posed as built.ts line 131
poses it (the world's wrist, pinch, curl, the thumb's number, the wrists of the 7 ticks before). Nothing is drawn.
At rest BY FILE: the cloth (part "cuff") runs from -3 to 520 mm along the arm, with rings to about 290 mm and then
the end cap; across the arm it reaches 44 to 58 mm one way and 30 to 48 mm the other, to 240 mm from the wrist.

## (3a) what is read
211 ticks: the control's 111 planted (1000 to 1099, 4000 to 4009, 7777) and 100 more, every 93rd from 93 to 9300
with 1023 (a planted tick) put to 1100. Each arm, five places: 40, 80, 120, 160, 200 mm from the wrist along the
solved line. The ring: the cloth's points within 10 mm of the plane square to the solved line there. Its middle:
their mean. Half-width: the most any point of the ring lies from that middle, square to the line.

| row | what                                                                          | forecast              |
|-----|-------------------------------------------------------------------------------|-----------------------|
| R1  | rings read, of 211 ticks x 2 arms x 5 places                                  | 2,110 of 2,110        |
| R2  | the wrists before given, at the least                                         | 7                     |
| R3  | the DRAWN line to the ring's middle, most, at 120, 160, 200 mm, both arms     | 6 mm or less          |
| R4  | the DRAWN line to the ring's middle, most, at 40 and 80 mm, both arms         | 25 mm or less         |
| R5  | LEFT arm, the SOLVED line to the ring's middle, most, at 120 to 200 mm        | 6 mm or less          |
| R6  | RIGHT arm, the SOLVED line to the ring's middle, median, at 120 to 200 mm     | 6 mm or less          |
| R7  | RIGHT arm, the SOLVED line to the ring's middle, most, at 200 mm              | 10 to 80 mm           |
| R8  | the largest half-width, all ticks, arms and places                            | 52 to 64 mm           |
| R9  | where the largest half-width is                                               | at 160 or 200 mm      |
| R10 | seconds                                                                       | under 60              |
R3 is the check of the read itself: if the ring's middle is not on the line the page draws on, my ring is wrong.
R4 and R7 are the rows I am least sure of (the cloth near a bent wrist; the right sleeve eased over 8 ticks).

## (3b) what is read
cloth.print.ts with GROW = the largest half-width (3a) finds, given on the command line. Every thing's radius and
top grown by GROW. Three reads in one pass: SOLVED (whole.print.ts's own straight line, grown, as ordered); DRAWN
(the line the page draws on: armAimDrawn, the forearm to 260 mm, then the upper-arm piece turned at the elbow,
grown); DRAWN0 (that drawn line with nothing grown). DRAWN and DRAWN0 are mine, added because of miss 1.
A grown outline says the cloth MAY be inside: the sleeve is not round. It is an "at most", not a count of cloth.

| row | what                                                                          | forecast              |
|-----|-------------------------------------------------------------------------------|-----------------------|
| B1  | SOLVED grown: left arm against roll.You.0, nights with any tick               | 2 or more of 4        |
| B2  | SOLVED grown: right arm against glass.You, nights with any tick               | 1 or fewer of 4       |
| B3  | SOLVED grown: pairs of arm and thing on any tick, all nights                  | 1 to 6                |
| B4  | SOLVED grown: ticks with any arm inside any thing, each night                 | 0 to 600 of 9300      |
| B5  | DRAWN grown: pairs                                                            | SOLVED's, one more or fewer |
| B6  | DRAWN0 (the drawn middle line, nothing grown): pairs                          | 0 in 4 of 4 nights    |
| B7  | seconds                                                                       | under 200 (stopped at 300) |
B1 to B5 are guesses from where things lie by file (the rest pose, his roll beside his stacks, his glass 215 mm
from the resting right wrist). I expect to miss among them and will say so at once.

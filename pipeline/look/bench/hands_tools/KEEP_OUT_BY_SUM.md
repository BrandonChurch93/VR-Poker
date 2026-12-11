# What would keep the cloth out of the glass at the take, by sum on the 41 starts (the lead's B6502 (4), (5))

The hands' builder, 2:33 PM MT Dec 11. On paper and by sum: a tool alone (sleeve_line/keepout.print.ts), no src
line, nothing built, nothing drawn, no place moved, one process. Tree ad2d9f1e, 0 changed before and after.
Forecast and tool pushed before the run (c030d20a; the tool set right and pushed again, 8f28e225). Print:
sleeve_line/keepout.ad2d9f1e.txt. One run that counts, 61 s, exit 0.

## Misses first

1. THE TOOL'S FIRST RUN STOPPED ITSELF 4 s in, one line printed (kept as sleeve_line/keepout.failed.txt, counted in
   nothing): it had no rule for a start where the hand never holds the thing (4 of the 41). Set right (such a
   start is reckoned on the last 2 s of its read), pushed, then run once. I knew of the starts never held
   (TAKE_ALL_CLOTHS_READ.md: 6 right) and did not set them beside the tool.
2. K3 MISSED. I forecast the grasp's turn found in 41 of 41 at 20 to 90 deg. BY SUM it is found in 4 of 41.
3. K6 MISSED IN PART: I forecast each size to 14 mm larger than to 0 mm; the elbow's lift to 14 mm is found in 16
   of 41 only (to 0 mm in 41).
4. BY SUM NONE OF THE THREE, ALONE AND SMALL, KEEPS THE CLOTH OUT AT THE GRASP. See below.
5. A SUM, NOT A READ OF CLOTH. No cloth is posed. The arm is the paper's line (the world's wrist to elbowFor's
   elbow) with balls of the rough ring's own half-widths; the solved line is not the drawn cloth; balls 40 mm
   apart leave the cloth between them some mm outside, so "0 mm or more" does not prove the cloth out: the 14 mm
   bar is the paper's margin. The ring's half-width is its greatest in any way across; if the cuff is flatter
   than it is wide the sum says too much. Whether the body can make a lift or a turn (the shoulder, the wrist's
   bend, the fingers on the thing) is NOT READ. The hold to the read's end alone (31 ticks reckoned a start,
   every fourth and the last); the way in and out is not reckoned. Rough tier's widths. One seed is one seed:
   the free places are of seed 1987 and seeds 1 to 9 with nothing bought before; with an earlier order lying at
   place 1 the sums are UNKNOWN.

## BY SUM (41 starts; the control held: the sum not clear of glass.You on every tick reckoned in 41 of 41)

Today: the sum against glass.You -52.98 to -46.72 mm at the least; the forearm 260.00 mm long, 3.07 to 3.79 deg
up from level. Against every standing thing the sizes are those against glass.You alone in 41 of 41.

| the change, alone | to 0 mm | to 14 mm (the paper's bar) |
| --- | --- | --- |
| (a) the elbow lifted about the wrist, the wrist kept | 41 of 41: 44.25 to 87.75 deg up, the elbow 174.82 to 245.19 mm higher | 16 of 41: 54.25 to 63.50 deg, 201.51 to 220.64 mm; NONE to 90 deg in 25 |
| (b) the grasp turned about the held thing, the elbow solved anew | 4 of 41: 23.50 to 41.00 deg (2 one way, 2 the other); NONE to 180 deg in 37 | 4 of 41: 30.00 to 56.00 deg; NONE in 37 |
| (c) the hand straight over the grasp, its turn kept | 41 of 41: 78 to 111 mm over the grasp | 41 of 41: 94 to 129 mm |

By order (starts; (a) the elbow's rise to 0 mm; (a) found to 14 mm; (c) to 0 mm; (c) to 14 mm; today's from-over
height, scripted.ts line 397, twice the thing's half-height and 40 mm):

| order | starts | (a) rise, mm | (a) to 14 mm found | (c) to 0 mm | (c) to 14 mm | today's from-over height |
| --- | --- | --- | --- | --- | --- | --- |
| bottle_rocket | 9 | 237.41 to 238.15 | 0 | 78 to 90 | 96 to 108 | 80.0 |
| dice | 10 | 174.82 | 10 | 111 | 129 | 56.0 |
| darts | 9 | 241.43 to 242.18 | 0 | 104 | 121 | 52.0 |
| quarters | 6 | 198.25 | 6 | 102 | 121 | 64.3 |
| flare | 7 | 240.76 to 245.19 | 0 | 78 to 90 | 94 to 106 | 78.0 |

At today's from-over height the sum against glass.You on the last tick is -31.06 to 1.72 mm: 0 mm or more in 16
of 41 (bottle_rocket 9, flare 7), 14 mm or more in 0. The height (c) needs to 14 mm is 16 to 73 mm more than
today's from-over height.

(b)'s four: bottle_rocket seeds 1 and 2 (41.0 and 40.0 deg one way), flare seeds 1 and 3 (23.5 deg the other).

## What each is, the lines it touches, the rows I reckon it moves

(a) THE ELBOW'S LIFT. Size BY SUM: the forearm from 3 to 4 deg up to 44 to 88 deg up, the elbow 175 to 245 mm
higher; to the bar found in 16 of 41. Lines: src/hands/sleeve.ts, elbowFor (line 168 on). It is given the wrist
alone and knows no thing on the table, so it would need the standing things handed in: its callers in
src/hands/index.ts, src/hands/sources/mouse.ts and src/hands/sources/scripted.ts change with it. Rows I reckon it
moves (BY FILE, a guess, not run): the rows of the six test files that call elbowFor (hands.arm, hands.lean,
hands.upper-arm, hands.sleeve-end, hands.fan-hold, hands.camera-press) wherever a thing stands near the arm;
the rest pose only if a thing stands near the resting arm (the resting arm's cloth is inside nothing in 100 of
100, so I reckon 0 at rest); every sleeve picture at a take. It is the arm's solver: the widest of the three.

(b) THE GRASP'S TURN. Size BY SUM: none to 180 deg in 37 of 41. The thing lies so near glass.You that the
sleeve's first ball stands in the glass's outline whichever way the hand comes at felt height. Lines: scripted.ts
take's `turned` (462, 463, 480) and the keep-off turns (570 to 584, KEEP_OFF_TURNS_DEG 5 to 60 deg, today by the
hand's balls, solidClear 592 to 610). Rows: not reckoned further; by sum it is not a way.

(c) A WAY FROM OVER WITH THE ARM COUNTED. Size BY SUM: the arm is clear by the bar with the wrist 94 to 129 mm
over the grasp or higher, in 41 of 41; lower than 78 to 111 mm it is not clear even to 0 mm. So it keeps the
cloth out on the way down to that height and on the way up from it, and NOT at the grasp. Lines: scripted.ts 395
(TAKE_OVER_CLEAR_M 0.04: the over height would be 16 to 73 mm more), 396 to 397 (fromOver, one more case), the
take (462 to 481), and the paper's A, B, C (WAY_COUNTS_ARM_ON_PAPER.md: about 40 lines added, 3 changed, one
file). Rows I reckon it moves: the paper's own forecast stands (F6: 0 to 6 rows of 104, a guess); a second reach
draws more numbers from the stream (lines 391 to 393), so every line of a night after such a take moves.

## The one I would try first, and why

(c), and I say what it does not do. Why: it is found in 41 of 41 by sum; it asks nothing of the body that is NOT
READ (no lift, no turn of the grasp); it is one file and already on paper; and a cloth read of a trial of it
would say how many of the cloth's ticks are left, which no sum says. What it does not do: at the grasp itself
the cloth stays in the glass. BY SUM only (a) takes it out there, at 175 to 245 mm of the elbow's rise, and to
the bar in 16 of 41 only. With no place moved (B6477 (5)) I know no small change that keeps the cloth out at the
grasp; I name none.

## B6502 (5): how long the shop's lines leave the hand at the grasp

NOT READ by name. The shop's records (pipeline/look/bench/shop_pass*, 49 folders, and shop_tools) say no count of
ticks of the hand at the grasp; I searched their words, I ran nothing. BY FILE alone:
- the shop's lines by hands are in tests/shop.by-hands.test.ts: a take, a toss, a rest (lines 233 and 243) and a
  take, a rest (line 341). The second is the form of my run-on read (MEASURED: the cloth's run 43 to 57 ticks,
  leaving the glass 30 to 36 ticks after the hold).
- scripted.ts, the take (462 to 481): after the closing phase (0.1 s) come a pause of blendInSeconds (0.12 s,
  config/showcase.json line 1151) and two settles of 0.10 to 0.14 s each; BY SUM at 60 ticks a second 7 and 6 to 8
  and 6 to 8, so 19 to 23 ticks, the hand ending 12 mm over the grasp, before the next line begins. How long
  the toss's reach then keeps the cloth in the glass is NOT READ.

## Forecast against read

| row | forecast | BY SUM | held |
| --- | -------- | ------ | ---- |
| K1 | the control holds | holds | yes |
| K2 | (a) to 0 mm: 150 mm or more, or none, in 41 of 41 | 174.82 to 245.19 mm in 41 of 41 | yes |
| K3 | (b) to 0 mm: 20 to 90 deg in 41 of 41 | found in 4 of 41 | NO |
| K4 | (c) to 0 mm: 60 to 140 mm | 78 to 111 mm | yes |
| K5 | clear at today's from-over height in 0 to 41 | 16 of 41 | yes |
| K6 | to 14 mm each size larger, by under 30 deg, 30 deg, 20 mm | (a) 10.00 to 10.75 deg in the 16 found, none in 25; (b) 6.5 to 15.0 deg; (c) 16 to 19 mm | in part |
| K7 | against every thing as against glass.You alone in 30 to 41 | 41 of 41 | yes |
| K8 | 20 to 120 s | 61 s | yes |

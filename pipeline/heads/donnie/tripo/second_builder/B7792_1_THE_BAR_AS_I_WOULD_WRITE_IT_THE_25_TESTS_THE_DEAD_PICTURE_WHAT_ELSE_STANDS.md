# B7792 3: the bar as I would write it; the 25 test files; the dead
# picture; what else stands between the two and an offer

Written 10:02 AM MT Dec 14, after the tool (b7792.tests.py, pushed first at
d197bed94; exit 0; reads in b7792_tests.reads.json). On paper; no
start; no test run; no line typed; no head file made; no fetch.
Nothing chosen: the bar and the repaint are NOT CHOSEN. No bar MET.

## (i) The bar as I would write it, in one line

THE BAR (a proposal for the lead to rule; mine by no right): the drawn
mean red over green of the BLOTCH box (rest x 0.050 to 0.090, y -0.056
to -0.038) over that of the CLEAN box (rest x 0.030 to 0.070, y -0.118
to -0.100), both carried by the ride and the flow, reads inside the
range my copy of the approved FRONT picture (F3) gives with its boxes
moved 4 px: at rest 1.073 to 1.108, at the laugh 1.027 to 1.093; on
film and on rough.
[B7863 3, added 2:11 PM MT Dec 14: every LAUGH range here stands on boxes
laid by MY LOOK (four marks by my look on the copy; W3 of B7847_4_2), so
said beside each.]

Read from the seat, night.later seed 3, tick 190 (rest) and 3671 (the
laugh); his left cheek. What each reads under it:

                    placed heads           the repaint's two
    film, rest      1.2750  over by 0.167  1.1379  over by 0.030
    film, laugh     1.2028  over by 0.110  1.0805  INSIDE
    rough, laugh    1.1873  over by 0.094  1.0882  INSIDE
    rough, rest     1.2754  over by 0.167  1.1615  over by 0.054

Placed: 0 of 4 inside. The repaint's two: 2 of 4 inside, both at the
laugh; both rest cells over. Nothing is chosen by this.
[MENDED 11:34 AM MT Dec 14: the repaint's 2 of 4 is by two ways MIXED
(mine on every px, the copy's range with dark px out). One way on
both, dark px out: 1 of 4; every px: 0 of 4 (B7796_3_1, f87716f7b).]
What the lead should know before ruling it: the band's width is my 4
px, a choice; the copy's boxes are by my look, not a fit; the copy is
a front view and my stills are from the seat; the copies carry a blush
and the clean boxes sit on the moustache's tip. Against the SIDE copy
(P3, at a laugh; 1.046 to 1.065) the two laugh cells would lie over by
0.016 and 0.023. The light's builder's stated numbers (1.16, 1.20) are
on his boxes and do not cross to these.

## (iii) The old picture lying dead

In each scratch head the old colour picture's bytes still lie in the
binary, named by no view (film 469,558 B unnamed, rough 445,807 B: the
picture and its padding); they are the placed file's own bytes.
WHAT WOULD TAKE IT OUT, by file, NOT TYPED: my own tool b7764.blotch.py
(this folder; not under src). Where it now lays the new picture at the
binary's end and points the picture's view there, it would lay it in
the old picture's place and move every later view's byteOffset by the
difference: 182 views on film (the picture is view 7 of 190), 166 on
rough (view 0 of 167). No accessor, no point, no other picture moves.
pipeline/mouth/glbio.py holds no writer for it by its seven def lines.
No such file is made: a make is NOT GRANTED.

SIZE WITHOUT IT, by sum in memory (the placed file's own order):

                 placed      scratch     without it   over placed
    film         7,731,296   8,227,792   7,758,308    +27,012
    rough        3,489,212   3,958,392   3,512,636    +23,424

(My mail of 9:53 AM said +27,014 and +23,428 by subtraction; the sum
with padding gives 2 and 4 less.) The new pictures are larger than the
old: film jpeg 496,494 B for 469,482; rough png 469,175 for 445,752.

BESIDE ROUGH'S CAP. Guard: "rough's cap" in my mail was the repaint's
cap on RED, K, not a limit on bytes. By number: film's K 2.7026,
rough's 2.8423 (5.2 in 100 apart); with rough capped at film's the sum
gives rough at rest 1.1406 beside film's 1.1379.
Limits on BYTES, by file: config/showcase.json l.1416 largestFileMb 10
(tests/scene.men.heads.test.ts l.72: 10,000,000 B a head file): both
tiers under it with or without the dead picture. l.1417 firstLoadMb 25
and l.1415 totalMb 400: readings NOT HELD. budgets.rough holds
triangles, draws and textureMb 256, no bytes of a file; the picture's
size in texels is unchanged.

## (ii) The 25 test files that name donnie-head, one by one

By my reading of their lines; NO test was run. The repaint keeps every
accessor, so a file that reads points, shapes or nodes is NOT TURNED.

WOULD TURN under either of the two (1 file):
- tests/men.headdrawn.test.ts: l.449 holds head.json equal to what
  src/scenes/men/headtable.tool.ts gives from the files, and that text
  carries each head's blob (head.json l.6, l.7). It turns until
  head.json is made again. (l.87 takes the blob by git hash-object for
  its printed lines; l.329 is a comment.)

READS THE COLOUR PICTURE'S PX, NOT TURNED by sum (1 file):
- tests/scene.donnie.mouth-tone.test.ts: l.31 runs pipeline/mouth/
  paint_tone.py on the head file: the chin's skin and the teeth's
  fronts. On a repainted texel: 0 of 77 chin points and 0 of 1,608
  teeth points on film; 0 of 16 and 0 of 308 on rough. Rough's other
  texels are the same to the level (png). Film's picture was written
  again as a jpeg: 2,487 texels outside the repaint moved, 16 levels
  at the most, 0.0008 in the mean; whether one lies under a chin point
  is NOT READ.

READS THE FILE'S SIZE, NOT TURNED (1 file):
- tests/scene.men.heads.test.ts: l.72, each head at most 10,000,000 B;
  it also loads the heads (points, names).

READ THE FILE FOR POINTS, SHAPES OR NODES ONLY, NOT TURNED (17 files):
faces.donnie-chin (l.72); faces.donnie-laugh-mouth (l.30);
faces.donnie-m74-eye-aim (l.145); men.collarband (l.109, l.209);
men.collargap (l.72); men.neckseen (l.123); men.outsidesip (l.45);
men.wayin (l.62); men.wrists60 (l.96, by its own file()); scene.donnie.
mouth-inside (l.105, l.353);
scene.donnie.mouth-neck (l.86); scene.donnie.mouth-reach (l.95);
scene.donnie.mouth-rim (l.81); scene.donnie.mouth-rows (l.102);
scene.donnie.mouth-tongue-width (l.74); scene.sal.b707-sip-look
(l.412); shop.by-hands (l.1137, l.1177; head.json's eyes against the
file's eyeballs, points).
Six of these (the mouth files) and scene.men.heads parse the file by
three's GLTFLoader in their own lines; whether that loader decodes a
picture in node is NOT READ.

NAME IT ONLY, read no head file (5 files): faces.config (l.221, a
url); men.actlaugh (l.20, a comment);
scene.donnie.body (l.93, a name; its size line l.99 is of the body
files); scene.donnie.loading (l.57, a name); ui.faceview (l.50, a
url).

1 + 1 + 1 + 17 + 5 = 25.

## (iv) What else stands between the two and an offer

 1. The bar, ruled: the lead's.
 2. One cap K for both tiers or each its own: the lead's to rule; the
    make mine, NOT GRANTED.
 3. The dead picture taken out: mine (my tool); a make NOT GRANTED.
 4. head.json l.6, l.7 made again by headtable.tool.ts, or
    tests/men.headdrawn.test.ts l.449 turns: the lead's to grant.
 5. The tests of record run on the two (mouth-tone, men.heads,
    men.headdrawn, the forehead, laugh-lip and collateral tests): none
    run: the lead's to grant, mine to run.
 6. A look at the stills beside the approved pictures: a reader's.
 7. Pale or not: a reader's; my measure for it follows, not judged.
 8. His cheek test on his own boxes and stills, on the two: the
    light's builder's.
 9. Rest reads 0.06 to 0.07 over the laugh on the same boxes, the term
    NOT PARTED: the light's builder's file; mine to measure.
10. His RIGHT cheek, also repainted (71,207 texels film, 7,222 rough),
    has no box and no reading: mine.
11. One view, one night, two ticks: mine.
12. Film's picture written again as a jpeg (2,487 texels moved outside
    the repaint): mine to say; a reader's to see.
13. The first-load reading with +27,012 and +23,424 B, NOT HELD: mine
    to read by a grant.
14. The two lie in /dev/shm alone, in no commit; my branch parts from
    the top's line at fc7c1554e: the lead's and the joiner's.

## The forecasts

F76 STOOD by my reading: only mouth-tone reads the picture's px.
F77 STOOD: 1 file holds a size number for a head (scene.men.heads);
none holds a hash; men.headdrawn takes the blobs itself and through
the tool.
F78 STOOD: none turns by the points; 1 turns, by the pin.
F79 STOOD: +27,012 and +23,424.

## My misses

1. Two reads before the reads were named, and the fetch of 9:54 AM
   (both said in B7792_0).
2. My mail of 9:53 AM gave +27,014 and +23,428; by sum 27,012, 23,424.
3. "Rough's cap" in that mail was not plain: it read as a byte limit.
4. The tests are judged by reading their lines, not by a run.
5. MENDED 10:10 AM MT: this paper first put tests/men.wrists60.test.ts
   among the files that only name the head (16 and 6). It parses the
   head file at l.96 for its points: 17 and 5. The one that would
   turn is unchanged.

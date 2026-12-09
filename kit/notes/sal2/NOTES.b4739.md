# B4739: the ONE rule for the wing's run and width, and the trial of the facing's front ends on U

Sal's scene's second, Dec 9, 2026, 12:33 AM MT. Nothing of src, tests, tools or public moves in this commit; no form
is in src. Each line is MEASURED (the command is given), STATED (another's word) or UNKNOWN. Nothing here says a look
is right; the look is the readers' (sheet on the branch sheets/sal2, its key with the lead alone).

Tree: agent/sal2-collar-wing-bars (over 49c6e2735; the rough body here is the one before the fold.1 mend).
Scripts ran from /tmp; copies lie beside this note as `scratch/b4739.*`.

## 1. The rule (B4739 (2)): `scratch/b4739.ratio.py.txt`

    python3 /tmp/k/thirteen/rule/ratio.py copy
    python3 /tmp/k/thirteen/rule/ratio.py <name>=<still.png>:<close|seat> ...

The same steps on the copy's cut and on a cell (the two tone masks alone have the copy's own thresholds, m2's):

1. skin = the largest joined piece of skin-tone px, holes filled (cells R>=110, G>B, G/R<=0.72, B/R<=0.50; copy
   R>=85, G>B, G/R<=0.58, B/R<=0.50).
2. collar tone = not skin and (cells R>=200, G/R>=0.73, 0.50<=B/R<=0.90, G>B; copy R>=175, G/R>=0.59,
   0.44<=B/R<=0.90, G>=B-2).
3. centre column = the middle of the skin's extent over the picture's upper half.
4. jaw row = the lowest px row on which the skin's run through the centre column is at least a tenth of the skin's
   greatest breadth (the same on the copy and on a cell: B4739's "the jaw row set the same way on both").
5. measure row = 0.60 W over the jaw row; W = the middle one of the skin's 13 extents about that row; in the copy the
   violet-lit px at the head's edge count into the head.
6. a wing = the collar-tone px above the jaw row of the largest joined collar-tone piece on that side of the centre
   column. run = (jaw row - the wing's top row) / W. width = the wing's px on the row half way up / W.
7. bars: width over the copy's 0.80 to 1.25; run over the copy's 0.85 to 1.30; each side by itself.

The copy's cut: /tmp/k/thirteen/copy/v1.png (a copy in /tmp), (1193, 516) to (1525, 818), 332 by 302 px, not scaled.
Cells: cut from a 1280 by 720 still as the sheet cuts them (close (130, 300) to (570, 700); seat (480, 280) to
(800, 560)).

MEASURED, the copy by this rule (`scratch/b4739.ratio.print.txt`, line 1): centre column x 163, jaw row y 174, measure
row y 46, head x 58 to 271, W 214 px; picture left: top y 93, run 81 px = 0.379 W, width (row y 133) 18 px = 0.084 W;
picture right: top y 107, run 67 px = 0.313 W, width (row y 140) 22 px = 0.103 W.

| the copy | W px | jaw row | run left | run right | width left | width right |
|---|---|---|---|---|---|---|
| this rule (MEASURED) | 214 | 174 | 0.379 | 0.313 | 0.084 | 0.103 |
| m2 on m366 (STATED) | 209 | 174 | 0.388 | 0.321 | 0.091 | 0.105 |
| x2 on m366 (STATED) | 211 | 135 / 144 | 0.204 | 0.180 | 0.057 | 0.081 |

Each of the rule's four numbers lies between x2's and m2's; none falls outside both readers'.

MEASURED, the cells over the copy's (run left, right; width left, right), same print and `b4739.ratio.f7.print.txt`:

| kind | row | run L | run R | width L | width R |
|---|---|---|---|---|---|
| U | film close | 1.01 | 0.94 | 0.69 OUT | 0.57 OUT |
| U | film seat | 0.99 | 0.94 | 0.66 OUT | 0.54 OUT |
| U | rough close | 1.15 | 1.06 | 0.79 OUT | 0.87 |
| U | rough seat | 1.09 | 1.06 | 0.77 OUT | 0.78 OUT |
| U + facing (F1, F7) | all four | as U | as U | as U | as U |
| W (dropped) | four rows | 1.07 to 1.19 | 1.17 to 1.32 (rough close 1.32 OUT) | 2.07 to 2.23 OUT | 1.62 to 1.90 OUT |
| A (as it stands) | four rows | 0.23 to 0.37 OUT | 0.28 to 0.42 OUT | 1.42 to 1.61 OUT | 0.82 to 1.08 |

So by B4739's bars U's run is in on 8 of 8 sides and U's width is under 0.80 of the copy's on 7 of 8 sides
(0.54 to 0.79). The test row tests/scene.sal.collar-wing-eyes still holds the withdrawn floor 0.177; it is not changed
in this commit (a test commit of its own, the row seen failing first, on the lead's word).

## 2. The trial (B4739 (3)): the facing's front ends on U

Draw tool: `scratch/b4739.draw25.mjs.txt` (draw24 + `form.facing {a0, a1, cz, tab}`): the facing's points (film: the
shirt's island over 0.4 m broad at y 1.058 to 1.096, 656 points; rough: the body's islands of 30 and 28 points at
y 1.060 to 1.078) within a0 degrees of his front (about x 0, z -0.021) go in to the facing's own inner edge, radius
and height from a table `tab` of [degrees, radius, y]; the share falls to 0 at a1. No other point is moved: the
wing, the band, the cap stand (MEASURED by `b4739.coat.py.txt`: the points that differ between U's geom and F7's geom
number 560 film and 58 rough, the facing's counts in the tool's own line). The coat's mesh is not in the form's
hands: the geom is the tier's cloth mesh alone (film sal_shirt, rough sal_body).

Forms (`scratch/b4739.form.*.json`), 13 eyes each (`b4739.<name>.13eyes.txt`, summed in `b4739.13eyes.sum.txt`;
command: `/tmp/k/thirteen/face/geom.sh <name> <form>` then `python3 sum.py <names>`). Pale px = shirt cloth that is no
wing within 6 px of the head; sums of the 13 eyes:

| form | range (a0 / a1 deg) | table | film pale px (eyes with 0) | rough pale px: pieces of 30 + 28, island of 187 |
|---|---|---|---|---|
| U | none | | 1332 (0) | 449 + 309, 55 |
| F1 | 80 / 110 | each point's own window | 313 (3) | 58 + 154, 55 |
| F2 | 80 / 110 | 33 places | 361 (3) | 0, 55 |
| F3, F4 | 125 / 150, 150 / 180 | 33 places (flawed: outer-row points taken as inner edge) | 30 (9) | 0, 55 |
| F5 | 80 / 110 | 9 places | 310 (3) | 0, 55 |
| F6 | 150 / 180 | 9 places | 0 (13) | 0, 55 |
| F7 | 115 / 135 | 24 places from the 286 ring points within 3 mm of the band's surface | 0 (13) | 0, 55 |

- The worded range (to 80 degrees, F5) leaves 310 film px at 10 eyes: the ring from 80 degrees back still shows
  beside the head from the higher and the side eyes. The bar "pale px 0 at 13 eyes" is reached in the film only
  when the ring is taken in to about 115 degrees whole (F7; 560 of 656 points moved, the most 109.7 mm; the 96 points
  behind 135 degrees not moved). THIS IS WIDER THAN THE LEAD'S WORDING; it is said in the mail.
- Rough: the pieces of 30 and 28 points read 0 px at 13 eyes from F2 on. The 55 px left are all on the island of 187
  points (band and made cap), at 6 eyes [7, 0, 7, 0, 0, 0, 0, 10, 1, 0, 10, 20, 0]; the lead's bar names 64 px for
  that island; this print reads 55.
- Gap px (short runs between head and wing), sums of 13 eyes, the same for U and every form: rough 2770, film 3536.
  By part with F7: rough 2481 jacket + 217 + 35 (two islands that are not pale) + 37 (the island of 187); film 2243
  jacket + 1285 waistcoat + 8 tie. (With U the ring's own 699 film px and the pieces' 353 rough px were among them.)
- The head's points moved 0.000 mm between the fitting and the still in every draw (the tool's B4547 line).
- B4153's rows: film count most 0.0145, run least 0.364 left, 0.271 right (in). Rough count most 0.0195 (in), run
  least 0.402 left (in), right 0.167 at the eye x-0.15_y1.3 (UNDER 0.24); the other 12 eyes 0.303 to 0.376. The
  same number for U alone on this tree: it is U's, not the facing's. Why that eye reads low: UNKNOWN (not looked into).
- The coat (`b4739.coat.print.txt`, point to the coat's surface): F7 film 560 points moved, least 11.8 mm before and
  after, none under 2 mm; F7 rough 58 points, least 42.8 mm before, 65.0 mm after. F6 (the whole ring) film: least
  1.4 mm before, 0.3 mm after at 144 degrees, 12 points under 1 mm: F6 is not the form for that reason.
- F7 at four eyes (`/tmp/k/thirteen/face/four.sh f7 F7.json`): px differing from U's still by more than 8 in a
  channel: rough close 98, film close 209, rough seat 22, film seat 35. By `bars.py`: pale rough close 79 to 7,
  film close 123 to 0, rough seat 13 to 0, film seat 15 to 0; run, width, gap, step and wing px the same as U's.
- The ratios of section 1 are the same for U and F7 on all 16 numbers (not worsened, not bettered).

## 3. The sheet

`scratch/b4739.sheet8.py.txt` (no key in this commit): four rows (film close, rough close, film seat, rough seat),
the copy left, two cells (U and F7), the lot drawn row by row and drawn again if one kind lies in the same cell in
every row. The picture is a commit of its own on the branch sheets/sal2 (never merged); the key is with the lead.

## 4. NOT MET, by name (B4739 (4))

- The wing's width: under 0.80 of the copy's on 7 of 8 sides (section 1).
- The gap: purple-brown px between the wing and the jaw (rough 2770, film 3536 px over 13 eyes); the next trial
  (the coat's collar behind the wing), its bars to the lead first.
- The wing's outline: the leaf end and the inner edge's steps (both readers of m366: not the copy's outline, edge or
  shading); the trial after the gap.
- Rough: 55 px of the island of 187 points beside the head at 6 eyes; which of its triangles are band and which cap:
  UNKNOWN.
- Rough: B4153's run right 0.167 at one eye of 13 (bar 0.24), with U as with U + facing.

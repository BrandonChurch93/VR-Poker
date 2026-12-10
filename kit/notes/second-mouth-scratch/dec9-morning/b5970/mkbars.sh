#!/bin/bash
# SCRATCH mkbars.sh <label> <mm> <t71> <t100> <film hash> <holes line> <cost line>: B5970 (4), the bars of the film trial, written before its draw.
n=$1; mm=$2; a71=$3; a100=$4; fh=$5; holes=$6; cost=$7; O=/tmp/l13/$n.bars.txt
cat > $O <<X
B5970 (4): BARS of the film trial $n, written before its draw. Clock $(TZ=America/Boise date '+%-I:%M:%S %p') MT, Dec 10; disk $(df -m /tmp | awk 'NR==2{print $4}') MB, memory $(free -m | awk 'NR==2{print $7}') MB.
Base bcbbbe7c: rough 695d329a, film 1b847a62. Trial tool: bcbbbe7c's with the fit changed alone.
ONE thing changed on film: pipeline/mouth/fit/donnie.json gains wallsIn.film = [ring 1, turns 0.97 to 0.99, +$mm mm]:
the hollow's ring-1 row at his LEFT corner (row 12224) moves $mm mm toward the hollow's middle.
By the closed trial wr1's one entry the rough file changes too (wallsIn.rough ring 1, turns 0.49 to 0.51, -4.0 mm; 235c0bdc).
Trial files, MEASURED (bash /tmp/l11/l11_make.sh): film $fh (7,732,964 B), rough 235c0bdc (3,489,212 B).

READ BY FILES BEFORE THE DRAW, MEASURED (t2_filmsim.py, t2_cost.py, t2_true2.py, t2_holes2.py; outs beside this file):
- kept px of the base's far frames (the row's own px): base 0, 71, 78, 0; reckoned for the trial 0, $a71, $a100, 0.
- cost, by the far eye of tick 100, window 420,330 to 740,480, 70 poses (rest, 67 shapes at 1, ticks 71 and 100): $cost
- holes, 70 poses by 55 eyes, lines 0.25 mm apart: $holes
- open edges: the count in all is the base's in every pose (sum 15,134 both).
- BAR (c) IS NOT MET BY THE FILES BEFORE THE DRAW: the holes above. Every candidate I read opens holes or shows at rest (list below).
- candidates read by files and set down before any draw, none committed, none drawn:
  ring 1, turns 0.49 to 0.53, -6.0 mm (his right corner, rows 12201, 12202; file 8b02e453): kept px 0, 59, 49, 0; at rest 6 px (base 0); HOLES 53 lines in 3 poses (mouthClose 38, noseSneerRight 14, mouthLeft 1); more px than the base in 66 of 70 poses.
  the same rows -4.0 mm: at rest 8 px; -2.0 mm: at rest 0 px, sum 860 against 759 (window 420,330 to 680,480).
  ring 1, turns 0.97 to 0.99 (his left corner, row 12224): +2.0 mm (e678d54e) kept px 0, 61, 71, 0, HOLES 5 lines in 3 poses (viseme_TH 3, viseme_kk 1, jawOpen 1); +3.0 mm (fb0eefde) 0, 57, 69, 0, HOLES 6 in 3 poses (viseme_TH 3, jawOpen 2, viseme_kk 1).
- the base's 7 open loop edges of 6.45 mm (edgeBack) lie as they lay; nothing is opened there.

FILM BARS (B5970 (4)):
(a) near class px on the band, ticks 40, 71, 100, 125: tick 71 at most $a71, tick 100 at most $a100 (mine, under the base's 71 and 78); ticks 40 and 125 stay 0.
(b) no dot count over the base's 0, 0, 0, 0; no slit over the base's 0, 0, 0, 22 px; clause (b) px not over the base's 9, 0, 2, 31.
(c) 0 open edges more than the base's and 0 holes at the corners in the shapes, by the files. NOT MET before the draw (above): the film part closes by name on it; the draw is run for the numbers of (a), (b), (e), (f).
(d) no file changed but the film file and, by the closed trial's one entry, the rough file.
(e) 0 px differ outside the mouth's box on each of five stills against the base's (boxes named now: 642,443,962,661 at fov 26.3; 660,341,980,559 at fov 70); one base still drawn twice as control.
(f) no green unit row turns red, the bytes rows counted apart (B5970 (1)):
    pipeline.mouth.bytes, donnie rough: record 695d329a, new 235c0bdc.
    pipeline.mouth.bytes, donnie film: record 1b847a62, new $fh.
    No pin is rewritten.
ROUGH BARS (B5965 (4), drawn again in the same run): (a) near class at most 1 px tick 71, 0 px tick 100, 0 px ticks 40 and 125;
(b) dots not over 6, 1, 4, 2; (c) 0 open edges and 0 holes by the files (wr1's read stands: same file 235c0bdc);
(d) as written it reads "film file byte for byte": in this run the film file changes by design (B5970 (4) (d)), so I read it as
    "rough file byte for byte wr1's 235c0bdc". STATED: my reading; the lead's to rule.
(e) 0 px differ outside the mouth's box on five rough stills against the base's; (f) as above.

RED I EXPECT: the two bytes rows above (apart from (f)); world.donnie.fardots film rows that hold the near class at 0 (px remain at ticks 71 and 100),
the slit row at tick 125 (22 px, the base's); scene.donnie.mouth-inside row A (red on the base); Sal's two bytes rows (red on the base, not mine).
A bar NOT MET closes that tier's part by name. Nothing is named, offered or cut into a sheet.
X
echo $O

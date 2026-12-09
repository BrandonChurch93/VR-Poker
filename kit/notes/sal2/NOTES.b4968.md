# NOTES b4968 (Sal's scene, second): the close of O5, the print of the line, the ONE form Q1 and its close

Scratch only. Nothing here is in src, nothing is placed. Every number is MEASURED on my machine by the command
named, unless marked STATED or UNKNOWN. No key of any sheet is here or in any commit. Files named `b4968.*` lie in
`scratch/` (`b4968.line.*` = /tmp/k/thirteen/line, `b4968.q1.*` = /tmp/k/thirteen/q1).

## 1. Rulings
- B4968 (5:33 AM): the upright form (O5) is closed, not carried. The standing collar (F7, "today") stays. One print,
  no mend (the dark line inside the left wing of O5), then ONE form more, bars first.
- B5013 (6:13 AM): the bars Q-a to Q-g for the ONE form Q1 are taken as written, set before the draw; the standing
  ones are not moved; Q-e is read px for px at the cell's scale, the 8 px of Q-g given in W beside it; Q-a and Q-b
  are read over the form's own tip row. "met, the sheet with a null row to the clerk and the key to the lead alone;
  not met, closed by name with the numbers; no second form."

## 2. NOT MET list
### O5, the upright form: CLOSED BY NAME (B4968)
STATED by the lead: "It brings a line the standing collar does not have, and neither form has the copy's lower end
(17 px broad and blunt against 11 to 13 px ending in 1 to 3)."
### Standing finds, named by the second reader on both cells alike (STATED, B4968)
- the jagged edge under the jaw (a 6 px jump at x 121 in row 4; seen in rows 3, 6, 8);
- the flat collar tone with a brown rim line;
- the strip beside the jaw;
- the sharp points.
### P1 (the painted parting, sheet m406): closed on L6b (B4929); the two readers of m406 (STATED, read by my key)
- x1 (mailed 6:32 AM): a line in P1's cell on all 10 lot rows, 0 px on the null row; on film at tick 124 the line lies
  on the cloth (203 of 306 px on one side, 128 of 230 on the other); the width is the same in both cells (close film
  0.0651 / 0.0613 W, close rough 0.0690 / 0.0766 W; the copy 0.0517 / 0.0552 W); on both cells alike: a ragged jaw
  edge on the film rows, a vest-tone strip beside the upper wing on the close rows.
- rq3 (mailed 6:39 AM): a band in P1's cell alone on all 10 lot rows, 0 px on the null row; film tick 124: 183 and
  152 px, "reads as a stroke on the cloth, not as the parting"; film tick 58 8 px; film laugh 4 px; the rough tick
  rows 0, 0 to 2, 0 px; nearer the copy on the seat and close rows = P1's cell (seat film on one side "only weakly";
  the cell's line 1 px against the copy's 3; "hard-edged" against the copy's "soft, unbroken"); on both cells alike:
  a stepped edge of skin against the collar, a vest-tone strip beside the wing.
- The readers agree. P1's close on L6b stands.
### Q1, the ONE form of B4968 (2) / B5013: CLOSED BY NAME (section 5). No second form.

## 3. The print of B4968 (1): what draws the dark line inside the left wing of O5 (mailed 6:04 AM)
Files: `b4968.line.read.o5_*.txt`, `b4968.line.rim.o5_*.txt`, `b4968.line.move.print.txt`,
`b4968.line.why.print.txt`, `b4968.line.where.print.txt`; scripts `b4968.line.*.py.txt`, the draw
`b4968.line.part37.mjs.txt` (draw34 + shots of the normals, the place in the file and the corner's number).
- Where (`where.print`): rough left 15 line px, all 2 to 10 px from the outline's outer end, rows 552 to 589; rough
  right 1 px (11 to 40 px in); film left 5 and right 4 px, all over 40 px in.
- Why the left alone (`why.print`): the left wing's long side (file points 7192 and 7143, 136.7 mm) has one end that
  O5 moves 17.69 mm and one it does not move, and carries 3 points the cut added (moved 13.27, 8.85, 4.42 mm); the
  right wing's like side (6142, 6092) is moved 0.00 mm at both ends and carries none.

## 4. The bars of Q1 (mailed 6:09 AM, taken by B5013), each side, each tier, the close eye unless said
Q-a outer lean at most 8.0 deg, by the kind map and by colour. Q-b breadth at 0.03 W over the tip row at least
0.062 W. Q-c the whole-edge bow B by colour (from the chin row by colour to 0.03 W over the tip row) at most 4.4 px.
Q-d inner lean by the kind map at most 38.3 deg; the inner step at 13 eyes at most 5.5 px rough, 9.0 px film.
Q-e the lower end by colour at the cell's scale: the runs on the rows 0..4 over the tip row at least 9 12 14 15 17
(left), 6 9 11 12 14 (right); under the tip row at most one row of 2 px or fewer. Q-f 0 line px within 10 px of the
outline's outer end (both tiers; close, seat, both side eyes), the leaf's outermost point at no height past the border
strip's. Q-g 0 px differing from today's still (any channel by more than 2) further than 8 px from the wings (close,
seat). Standing and not moved: (a) to (e) of B4790, L2, L5, L8, L6a to L6e, run 0.30 W left / 0.24 W right, count
0.02, head move 0.1 mm at most, the by-colour reading before a sheet, no dark strips.
The copy at the cell's scale (`b4968.line.lower2.py.txt`): left tip row 0.222 W under the chin row, runs 9 12 14 15 17,
none under, B 1.3, inner lean 30.1, outer lean 7.1, breadth 0.070 W; right 0.225 W, 6 9 11 12 14, one row of 2 under,
B 2.4, inner 38.3, outer -3.6, 0.063 W.

## 5. Q1 = form "g" (`b4968.q1.sim6.py.txt`, parameters `b4968.q1.g.json`, the two tables `b4968.q1.g.*.table.json`)
### What it is
A warp of the close eye's picture done on the wing's points after F7's cut (the form `b4968.q1.form.Q1.json` = F7 +
a table of a level move dx and a lift dy for each wing point, in the file's metres; drawn by `b4968.q1.draw38.mjs.txt`).
In the picture (768 x 768, centre column 352, 1 px about 1 mm in the file):
- outer law o: 0 over row 460, a bend from 460 to 480, then 0.25 px a row down to row 569.1; under it today's left
  outer end laid on a straight line running in 0.10 px a row, held under row 628 (o on the rows 470 / 490 / 517 / 548 /
  568 / 606 / 632: 0.6 / 5.0 / 11.8 / 19.5 / 24.5 / 36.6 / 41.4 px);
- inner law i: 0 over row 553, 0.733 px a row to row 594 (bends of 3 and 8 rows), 0.12 px a row under it; i = o - 9
  on row 632 (i on 556 / 568 / 581 / 606 / 632: 0.5 / 8.8 / 18.3 / 29.3 / 32.4 px);
- a point goes out level by i + S (o - i); the share S comes from today's picture: 1 on the outer 5 px of a row's run
  over row 556 and on the outer 9 px under it (at most 0.25 / 0.55 of the run), 0 on the inner 2 px, on wing px under
  the jaw and the chin over row 556 and on the wing's own border sides over row 556; between, the mean of the
  neighbours. Points seen under row 632.9 are set up onto it. A place on a wing side it is no end of takes that
  side's move.
- 1,112 of 2,034 rough wing points and 6,754 of 20,100 film wing points move, the most by 43.9 / 44.0 mm (draw logs);
  the lift is 3.65 / 2.77 mm at most (`g.print`).
### Offline, before the draw (`b4968.q1.g.print.txt`; a raster of the wing alone, no other mesh; not a draw)
By-colour frame: rough left / right: runs 14 16 17 18 19 / 14 16 16 18 19, none under; B 2.9 / 3.2 px; inner lean
35.8; inner step 2 px; outer lean 5.3; breadth 0.090 W; tip row 0.328 / 0.324 W under the chin row by colour (0.273 /
0.270 W in the head mask's frame). Film: runs 13 15 16 17 19, none under; B 3.7 / 4.2; inner lean 31.4; outer lean
6.5 / 5.2; breadth 0.084 W. Rough: 7 triangles change sign, 5 of them inside the wing (2387, 2395, 2406 right; 2809,
2822 left, at the jaw corner's joint); 4 hole px at the right outer edge, in a crack that today's own raster shows
too (6 hole px today, 4 of them in that crack); 5 of today's wing px lost over row 556. Film: 25 change sign, 17
inside; 0 holes; 3 px lost.
### 13 eyes on the simulated geometry (`bash gap/behind.sh`, `b4968.q1.g.13eyes.txt`, read by face/read.py against f7c)
- Bar (b), gap px in runs of 6 or fewer no more than today's at each of 13 eyes: NOT MET. Rough: close 425 against
  424. Film: seat 89 against 85; x0_y1.1 264 against 259; x0.15_y1.1 276 against 274; x-0.15_y1.3 139 against 134.
  Sums 2770 > 2771 rough, 3536 > 3545 film.
- Step most 5.5 px rough (today 5.5), 8.0 px film (today 9.0). Count most 0.0152 rough, 0.0119 film. Run least
  0.396 W left, 0.165 W right rough (today's own least right is 0.167 at the same eye x-0.15_y1.3, under 0.24 as it
  stands); film 0.359 / 0.265. Pale 55 > 55 rough, 0 > 0 film.
- Two changes of the parameters tried offline for bar (b) alone, neither drawn: "h" (the inner law 0 down to row 556):
  rough close 425 against 424; film 5 eyes over (seat 87 / 85, x0_y1.1 262 / 259, x0.15_y1.1 275 / 274, x-0.15_y1.3
  138 / 134, x0_y1.3 439 / 437). "k" (the inner law 0 down to row 564, the share 0 within 6 px under the jaw down to
  row 567): rough 2 eyes over (close 425 / 424, x-0.15_y1.1 120 / 119); film 3 eyes over (seat 86 / 85, x-0.15_y1.1
  317 / 315, x-0.15_y1.3 136 / 134), with breadth 0.092 to 0.102 W and rough right inner lean 37.9.
### The draws: the close eye, both tiers (`bash q1/draw.sh`; 2 draws, one at a time, 10 s between)
Head move 0.000 mm in both (logs). The drawn geometry stands 0.001 mm at most from the simulated one, same index.
By colour and by the drawn wing mask (`python3 line/lower2.py Q1=/tmp/k/thirteen/face/q1_g`, `b4968.q1.g.lower2.txt`):
- THE LEFT WING'S LOWER END MEETS THE HAND. `b4968.q1.g.hand.txt`: of the simulated left wing 116 px (rough, rows 612
  to 632, x 234 to 243) and 127 px (film, rows 613 to 632, x 235 to 243) are not in the drawn wing mask; the id shot
  shows one other mesh on them (the one that holds the finger at the left of the still). On row 620 that mesh is seen
  to x 241 (film); today's left wing begins at x 275, Q1's simulated at x 235, drawn at x 242. The offline raster was
  of the wing alone and did not hold the hand.
- Left by colour (the cream joins the finger's pale skin, so the reading is not of the wing alone): rough tip row 667
  (0.465 W under the chin row), runs 13 17 21 23 25, one row of 3 px under, B 37.5 px, outer lean 19.2, breadth
  0.125 W; film tip row 667 (0.575 W), runs 15 20 24 26 27, B 45.2 px, outer lean 22.2, breadth 0.126 W.
  Left by the drawn wing mask: rough runs 11 11 12 12 12, outer lean 16.8, breadth 0.055 W, inner lean 35.8; film
  9 10 10 11 11, outer lean 16.8 (16.5 in the by-colour frame), 0.055 W, inner lean 31.4.
- Right by colour: rough tip row 630 (0.320 W under the chin row 548), runs 13 15 17 17 19, one row of 2 px under,
  B 2.9 px, outer lean 6.6, breadth 0.082 W. Film tip row 630 (0.433 W under the chin row 517), runs 13 15 16 18 19,
  ONE ROW OF 11 PX under the tip row, B 4.3 px, outer lean 5.2, breadth 0.084 W. Right by the drawn wing mask: rough
  runs 14 16 16 18 19, outer lean 5.3, 0.090 W, inner lean 35.8 (this script's own inner step on the picture reads
  20 px there, 2 px on the simulated one: not looked into); film 13 14 16 17 19, 5.3, 0.086 W, inner 31.4.
- Q-f at the close eye (`b4968.q1.g.where.txt`): line px rough 2 left, 2 right; film 6 left, 4 right; 0 of them
  within 10 px of the outline's outer end. Seat and side eyes: not drawn, UNKNOWN. The leaf's outermost point against
  the border strip: not read, UNKNOWN.
- Q-g at the close eye (`b4968.q1.g.far.txt`): px differing by more than 2: 16,276 rough, 13,841 film; 0 of them
  further than 8 px from the wings (the farthest 1 px). 8 px = 0.031 W of the draw's W (256 rough, 261 film). Seat:
  not drawn, UNKNOWN.
### By the bars
- Q-a NOT MET left (19.2 / 22.2 deg by colour, 16.8 by the drawn mask; bar 8.0); met right (6.6 / 5.2; 5.3).
- Q-b NOT MET left by the drawn mask (0.055 W; bar 0.062); met right (0.082 to 0.090 W).
- Q-c NOT MET left (37.5 / 45.2 px; bar 4.4); met right (2.9 / 4.3).
- Q-d inner lean met (35.8 rough, 31.4 film; bar 38.3); inner step at 13 eyes met (5.5 / 8.0).
- Q-e NOT MET: left rough one row of 3 px under the tip row and the left reading joined with the hand; right film one
  row of 11 px under the tip row. Right rough met.
- Q-f met at the close eye; seat and sides UNKNOWN. Q-g met at the close eye; seat UNKNOWN.
- Standing (b) NOT MET at 1 eye rough, 4 eyes film (above).
- The tip row's height: 0.320 W (rough right) and 0.433 W (film right) under the chin row by colour; 0.273 / 0.270 W
  in the head mask's frame; the copy 0.222 / 0.225 W.
### What flattered the bars, said plainly
The outer edge bends on rows 460 to 480, above the rows B is read on (chin row by colour 517 film, 548 rough). The
band beside the jaw is broader (o is 11.8 px on row 517, 19.5 on 548). The inner edge is bent above the rows the
inner lean is read on (0.733 px a row added from row 553 to 594, then 0.12). The tip goes about 41 px (44 mm)
outward. The breadth 0.082 to 0.090 W is broader than the copy's 0.063 to 0.070. Triangles turn at the jaw corner's
joint. The rough material is not two-sided in the file (sal-body.rough.glb, doubleSided False; film True).
### CLOSE: Q1 is NOT MET and is closed by name. No sheet, no key, no second form. Seat and side eyes were not drawn.

## 6. Beside the list: rough.cap.json (B5063, B5064, B5068, B5080)
On e70b61c8 `npm run sal:cap` (exit 0): made depth 34 mm (held 34; deepest allowed 40); rays at ticks 0, 58, 124:
0, 0, 2; 35 mm 0, 0, 1; 36 to 40 mm 0, 0, 0; points through the jacket 0. tests/scene.sal.collar-cap.test.ts: 1
failed, 3 passed before; 4 passed after. One commit of the file alone, 157bd7d3 on agent/sal2-rough-cap, laid by the
joiner as cc321ab3 (STATED). B5080: the bar CAP_RAYS_MOST stays 2; 36 mm goes on my list as ONE trial after Q1,
bars first, then one sheet by lot through the clerk.

# B6203: way (A) on scratch, the result

Written 6:36 AM Mountain Time, Dec 11, after the reads. The bars are those of BARS_b6203.md (pushed at 3ae13c1d
before any tool); none is moved or written again here. The prints are the chain_*.out files beside this one.
Nothing is named, offered, laid, carried or placed. pipeline/mouth/make_piece.py is neither changed nor run.

## Misses and limits first

1. (K5) NOT MET by its number: 1 row red with the refit laid that is not red on the tip, against 0 asked. MEASURED.
   The row: head.sal-b4038-laugh-lower-row, "film: the record speaks of the pair that stands (sha256 of
   sal-head.film.glb)". Read once more with the CONTROL laid (the fit's own file, no ease): the same row red, and
   no other. So the row turns on the file's sha256, not on the ease. It is of the kind the forecast named.
2. The refit is NOT a file that could land. It is the fit's file of a523cca8 with the ease; it lacks the three
   changes made to the film file in place after that fit (aabb19bd, 3596bfb5, 023fffa2). MEASURED: the landed file
   against the control differs in 2 images and in 2 shapes (mouthSmileLeft 107 rows, mouthSmileRight 109 rows).
3. The lip-rim row is MET on scratch only. On the joined line 0743e0b4e it stays red and NOT MET by name.
4. (K6)'s count has no still beside it that is known to differ in sight. That the page drew the file handed to it
   is STATED by the tool's text (proofb29.mjs lines 119 and 123: the page's request for the man's head is answered
   with the file's bytes); no line of the tool prints that the route was taken, so in this run it is UNKNOWN by
   print. The count says: the control's still and the refit's still are the same bytes, at each of the two faces.
5. A slip of mine: I cleared the four stills' folders with the draws' own log lines (145, 147, 150 and 93 B) in
   them before I copied them here. The stills' lengths and sha256 stand in chain_draw.out.
6. A slip of mine in the tool: chain_draw.out's last line reads "the end of stage built". It is the end of stage
   draw; the loop's `set --` overwrote the stage's name. The numbers on that line are the run's.
7. A wrong expectation of mine: each draw took 89 to 96 s, where I had said about 25 s. Load read 1.11, 2.78, 3.35
   and 3.86 before the four draws, each under the stop of 4.
8. A row red on the tip itself, not of this refit: faces.sal-smile-teeth-band, 1 row of 1, red on the tip and red
   with the refit laid, the same in both. Whose it is: UNKNOWN. I mend nothing there.
9. Rows red on the tip and red with the refit, unchanged: pipeline.mouth.bytes sal rough and sal film;
   head.sal-b4038-laugh-lower-row rough level and rough seat.

## The bars

| bar | asked | read (MEASURED) | |
|---|---|---|---|
| (K0) | sha256 d8ca9014, 120129b4, a461f884 | d8ca9014 (9,426,848 B), 120129b4 (5,378,748 B), a461f884 (5,451,236 B) | MET |
| (K0b) | the control reads the same two edges, 3.195 and 3.178 mm within 0.001 | rows 25699 to 25706: 3.1950 mm; rows 25687 to 25694: 3.1782 mm; 2 over 3.0 mm | MET |
| (K1) | the refit differs from the control in jawOpen's step at rows 25694 and 25706 alone | 0 attributes; the index list the same; 1 of 70 shapes, jawOpen, 2 rows, 25694 and 25706; 0 json fields; 0 images; the same length 5,378,748 B; 18 bytes of the bin differ | MET |
| (K2) | row 25694 by 0.428 mm, row 25706 by 0.445 mm, each within 0.001 | 0.4282 mm and 0.4450 mm | MET |
| (K3) | 0 edges over 3.0 mm; the two edges at 2.750 mm within 0.001 | 0 over 3.0 mm of 1,466 edges; 2.7500 and 2.7500 mm; the longest in the box 2.762 mm (skin, 6342 to 6350); the gums' longest 2.756 mm (25711 to 25718) | MET |
| (K4) | rule (a)'s row red on the tip, passed on the refit; no other row of the file red | tip: 6 rows, 1 red, B1705 (3)(a) film; refit laid: 6 rows, 0 red; 1 row changed, failed to passed | MET |
| (K5) | 0 rows red on the refit that are not red on the tip, 8 files | 1 (the sha256 row of head.sal-b4038-laugh-lower-row; red with the control laid as well) | NOT MET |
| (K6) | 0 px differ at each face, the refit against the control | laugh: 0 of 921,600 px, both stills 1,481,624 B, sha256 7ab92b8a; aaWidest: 0 of 921,600 px, both stills 1,478,771 B, sha256 299faab6. Root read 780 MB before each draw | MET |

Forecasts: (K0) to (K4) and (K6) held. (K5) was written NOT SURE, with the kind of row named; the row that turned
is of that kind. The forecast "holds" of (K0b) held, so the fit went on.

## The refit

- ONE fit, 95 s, 0 lines on the tool's stderr. Out: /dev/shm/mi/b6203/built.film.glb, 5,378,748 B,
  sha256 6890be1a1ab7a009a12c2f06dfb4380b537849c9f290b550a76076806fda5223, git blob 1565a8f0. In shared memory
  alone; not in git, not on root.
- The tool: the tip's fit_mouth_first.py (git blob 35ff9ff0) with the 20 lines of `gumJawEase` laid before the
  shapes are written, the same text as in this branch's fit_mouth.py (MEASURED: the same). 20 lines differ from
  the tip's tool, all added. The recipe's one key more, under film:
  `[{"row":1839,"toward":1832,"toMm":2.75},{"row":1851,"toward":1844,"toMm":2.75}]`.
- The tool's own word: file rows 25694 toward 25687, was 3.1782 mm, moved 0.4282 mm, is 2.75 mm; file rows 25706
  toward 25699, was 3.195 mm, moved 0.445 mm, is 2.75 mm. Through the flesh: 0 points at each of 16 faces.
- The piece: 4,231 triangles, 2,366 points, as on the tip. No row renumbered.

## The draws (B6203 (3))

Sal, film, the code's seat eye (0, 1.20, 0.90) on (0, 1.20, -0.859), 70 degrees, 1280 x 720, preset
hand.before-draw. Four draws, one at a time: the control and the refit at the laugh's peak, the control and the
refit at the face aaWidest (viseme_aa 1.0 with jawOpen 0.749, baked by the tip's bake.py; the two baked files
differ in POSITION at rows 25694 and 25706 alone, 17 bytes). Root 780 MB and shared memory 2,594 to 2,597 MB
before each. ONE count: 0 px differ at each face. See limit 4.

The picture: stills/mouth1/b6203_refit_seat_eye_laugh_aaWidest_2x_nearest.png (commit 6275f60e on stills/mouth1),
1280 x 480, sha256 97275e50. Left the refit at the laugh's peak, right the refit at aaWidest; each a crop
x 480 to 800, y 240 to 480 of the frame, scaled 2 times, nearest neighbour. SEEN, left: the mouth open and wide,
a light row along its upper edge, dark under it, the cigar from the mouth's right side of the picture. SEEN,
right: the mouth open and tall, dark inside, the cigar across the opening, a lighter patch low in the opening
under the cigar. I see no gum's under face in either. I judge nothing.

## B6203 (6), by file and no run

- Sal's recipe on the tip (pipeline/mouth/fit/sal.json) names the tool fit_mouth_first.py. MEASURED (chain_pre.out).
- The last fit of Sal's pair is a523cca8 (authored Dec 8, 6:20 PM Mountain Time). It wrote the film file
  120129b4. pipeline/mouth/built/bytes.json and sal.film.json were last changed by that commit. MEASURED by
  `git log` on the two paths.
- Between that commit and the tip, three commits that are not merges change public/assets/men/sal-head.film.glb:
  aabb19bd (29 texels of sal_normal_film), 3596bfb5 (the lid-split lift, in place; it names
  pipeline/mouth/built/sal.laughstrip.json as well), 023fffa2 (browL's lower edge, +0 B). Each one's name list
  holds the film file and no file of the fit: not fit/sal.json, not bytes.json, not sal.film.json. MEASURED by
  `git show --name-only`. The landed file is a461f884, not the record's 120129b4.
- So, STATED from those lists: a film make by the builder of Sal's head does NOT pass through fit_mouth.py. He
  changes the landed file in place. My lines would NOT ride with his next film file.
- And the other way: a refit of mine from the recorded head pair (7396dda5) DROPS his in-place changes, the three
  above and the lower-lid make if it is made in place as well. They would have to be carried over the refit again.
- Two orders the lead may set, in words, neither done:
  (i) his make first, then the ease laid in place on his file: jawOpen's step at two rows, 18 bytes of the bin, the
      file's length the same. His bytes change once by his make and once by the ease.
  (ii) the ease first by a refit, then his three changes and his make carried over it. More of his work is redone.
  Under either, pipeline.mouth.bytes' Sal film row is red today and stays red until the record is written again by
  bytes_record.py.
- Whether his lower-lid make is in place or by another way: UNKNOWN to me. I said nothing to him.

# B4967 (4)(b): ONE print, no mend. Which step puts the tongue's paint over the 142 px

Asked: which of the fit's own steps (the jaw's turn 10.39 to 10.40 degrees, the rooms' rounds 3 to 2, or the chin's rows the fit
reads) puts the tongue's paint over 142 px of the lower row when VT82's recipe is fitted over pair n instead of pair x
(film, laugh, 13.3 degrees: lower row 2,840 px to 2,698).

Tool `step142.py`; print `step142.vt82_vt82n.film.txt`. It reads the two fitted film files and the two stills already drawn;
it fits nothing and draws nothing. Run: `VTOOL=<tool tree> python3 step142.py <fit over x> <fit over n> pipeline/mouth/trials/vince.VT82.json <still over x> <still over n>`.

MEASURED:

- The step is the rooms' step (`flesh.py` `make_room`). Over pair x it moved two whole lower teeth at the recipe's face jawOpen1,
  into the jawOpen target: `lower x +3.6 z +41.6` by 0.85 mm and `lower x -5.8 z +42.0` by 1.85 mm (the fit's report). Over pair n it
  moved no tooth at that face (report: `teeth {}`), and the rounds fall 3 to 2 with it.
- In the files: the lower row's rest places are the same (0 of 804 differ). In the laugh (jawOpen 0.5) 146 points stand elsewhere by
  over 0.1 mm, 73 and 73, the two teeth above and no other: 0.420..0.422 mm and 0.920..0.922 mm, all of it in the jawOpen target.
  Over pair n the two teeth stand lower and further forward in the laugh: mean (x, y up, z forward) (+0.027, -0.377, +0.185) mm
  and (-0.057, -0.823, +0.409) mm.
- The jaw's turn alone: the other 658 points of the lower row differ by no more than 0.023 mm in the laugh (0.045 mm in the jawOpen
  target at weight 1; 98 of them by over 0.01 mm in the laugh); the tongue's 122 points by no more than 0.013 mm.
- On the stills, by column band of the lower row: x 441..479 loses 87 px (its top stands lower in 38 of 39 columns, by 2 px in 27
  and by 3 or more in 11); x 480..520 loses 58 px (lower in 39 of 41 columns, by 1 px in 20 and by 2 px in 19); x 401..440 gains 3;
  x 521..575 gains 0. -87 - 58 + 3 = -142. The 233 px whose part differs: 130 and 78 in the two bands, 6 and 9 in the outer ones.
- The chin's rows: the head's rows within 6 mm of the two teeth at face jawOpen1 are 7; all 7 stand elsewhere over pair n, by up to
  2.345 mm, mean 1.678 mm forward. The fit's own reader of the flesh (`flesh_mask`, `through`: the skin and part 5, the hollow)
  on the fit over pair n's piece at that face: 0 lower row points in the flesh with pair n's skin as fitted; 0 with pair x's head
  rows laid in alone; 5 points (1 and 4, in the two teeth; deepest 0.95 mm) with pair x's head rows AND the fit over pair x's
  hollow laid in. The hollow's points differ at that face in 103 of 315 points, by up to 2.272 mm.

READ (STATED, from the numbers above): not the jaw's turn (0.023 mm at the most against 0.42 and 0.92 mm). The rooms' step: over pair x the
two front lower teeth met the hollow's wall where it rode pair x's chin, and each stepped toward the hollow's middle, up and back;
over pair n the chin's rows and the hollow's wall on them stand forward of the teeth, no tooth is in the flesh, no step is made,
and the two teeth stand 0.38 and 0.82 mm lower in the laugh, so the tongue's paint shows over their tops.

UNKNOWN: which of the fit's steps shapes the hollow's wall differently over pair n (the print reads the fitted files, not the
steps between); whether the step over pair x was needed by the eye. No mend made; no fit, no draw.

# B4967 (4)(c) / B4982: the joiner's pair n against mine, and the gate's four rows on the refit

MEASURED: agent/whole-game-upper-unread-2 at c6d8dcd4af481f93af264259fa6192f18031395c holds `public/assets/men/vince-head.film.glb`
blob 72111dd2 and `vince-head.rough.glb` blob b8de1b3f: the same two blobs the refit VT82n was made over. No fit made again.

The gate's four rows (`gate/vt82ngate.sh`; `gate/gsum.txt`; the rows' own prints `gate/jn1.rows.print.txt`, `gate/jn0.rows.print.txt`):
`tests/faces.head.vince.test.ts` alone (blob f4548f5a, 47 rows), project unit, on that tree as laid (jn0, the standing pair n) and with
the refit's two files in the two head files' place and nothing else (jn1). No test file touched.

| | jn0, the standing pair n | jn1, the refit VT82n |
|---|---|---|
| rows passed / failed | 36 / 11 | 34 / 13 |
| row 1, film (line 1018, expect at line 1100) | green | RED: 166 points of the skin, hair or brow stand where no pinned point stands within 0.01 mm at rest; 21,989 held at a pinned point's place, 0 of them moving otherwise in a shape the mend does not name; the piece's 2,369 points: 2,297 where no pinned point stands, 72 at a pinned point's place, 72 moving as it |
| row 1, rough | green | RED: 55 points where no pinned point stands; 5,636 held, 0 moving otherwise; the piece's 549: 517 and 32 (32 moving as it) |
| row 2, film (line 1280, expects at lines 1298 and 1300) | green (6 mm: 138 through, 135 deeper than 0.2 mm) | green: pushed 20 mm, 282 points through, 278 deeper than 0.2 mm (at 6 mm: 0 and 0) |
| row 2, rough | green (6 mm: 58 through, 54 deeper than 0.2 mm) | green: pushed 20 mm, 50 through, 48 deeper than 0.2 mm (at 6 mm: 0 and 0) |

Rows the standing pair reads green and the refit reads red: 2 (row 1, film and rough). The points file the row reads is the tree's
`pipeline/heads/vince/tripo/shape_pins.points.json`, pairOf be506651 (pair x); the refit is over pair n. Vince's head STATES he makes
the two pin files anew on pair n as one commit; the row is read again on the refit when they land.
The other 11 red rows are red on both (the toothpick's rows and the lips shut at rest, read on the head as laid); on one of them
(rough, the toothpick's inner end hidden from the seat) the numbers differ between the two.
The gate on the refit: NOT MET (2 rows red that the standing pair reads green).

Picture for the print (stills/mouth1, `b4967_vince_lower_row_tops_over_pairx_and_pairn_film_laugh_13deg_5x.png`): SEEN: the two middle
lower teeth's tops stand lower over pair n, the left of the two by more; the two outer teeth look the same in both.

# B4995 (2): row 1 again, with Vince's head's two pin files made anew on pair n

`sheet9b.sh` (its second half); `gate_pins/gsum.txt`; the row's own prints `gate_pins/jp0.rows.print.txt`, `gate_pins/jp1.rows.print.txt`.
The joiner's unread tip c6d8dcd4 with the two pin files of agent/head-vince 4a8d41e8 laid (shape_pins.json blob 9092fa4f,
shape_pins.points.json blob b45c79d2; pairBefore and pairOf 5c7a3ad2, 68 shapes, the mend names none); the file alone, project unit.

| | jp0, the pair as laid | jp1, the refit VT82n |
|---|---|---|
| rows passed / failed | 36 / 11 | 35 / 12 |
| row 1, rough | green | GREEN: 0 points where no pinned point stands; 5,691 held at a pinned point's place, 0 moving otherwise in any of the 68 shapes; the piece's 549 points: 517 and 32 (32 moving as it) |
| row 1, film | green | RED: 27 points of the skin stand where no pinned point stands within 0.01 mm at rest; 22,128 held, 0 moving otherwise in any of the 68 shapes; the piece's 2,369: 2,297 and 72 (72 moving as it) |

The 27 (rows 5545, 5549, 5759, 5778, 5780, 5795, 5797, 5809, 5810, 5813, 5827, 5829, 5830, 5882, 5883, 5885, 5886, 5887, 5937, 21706,
21742, 21748, 21750, 21760, 21761, 21897, 21905): the fit's report says `restLipsClosed.skinPointsMoved 27`, the largest move 0.362 mm
(the fit shuts the lips at rest on film: 32 columns with a slit, 0.14 mm median, 0.19 mm largest, before; 0 after). MEASURED after the first writing of this
line: the refit's film skin rows standing over 0.01 mm from every point of pair n's file at rest are 27, the same 27 row numbers the
test names, 0.016 to 0.362 mm away.
The gate on the refit with the new pins: NOT MET, 1 row red that the standing pair reads green (row 1, film). No fit made; no row changed.

# B4967 (5) / B4995 (1): the short sheet (sheet 9)

`vsheet9.py`; stills by `sheet9draw.sh` (film, the pair as laid) and `sheet9b.sh` (rough, both). The spoken frame of the pair as laid was
not drawn: `bake.py` asks the mark `mouthInside`, which the pair as laid does not carry (print in `sheet9draw.out.txt`); so the null
row is the film laugh at 26.3 degrees. The sheet and the copy's cut are on sheets/mouth1; the key is not in the tree.

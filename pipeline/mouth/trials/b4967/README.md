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

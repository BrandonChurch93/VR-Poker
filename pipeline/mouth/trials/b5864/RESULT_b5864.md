# RESULT_b5864.md: B5864 (2), (3), (4), (5), Dec 10. Prints: chain_reach.out, salfit.out, salgap.out. Words and bars pushed before each tool.

## (2) The tool's own check: the second scratch switch (MEASURED)
The thing named before the run: the whole head shape of VT102f, triangles 0..43170, left out of the lights' shadow pictures the same way as the band was.
The same frame as Report 347, one eye (the code's seat eye C), two draws (84 s, 79 s).
- (H0) MET: C as it stands against Report 347's C_std: 0 px differ (the same bytes: 1,246,243 B, sha256 ff7226ed5ebb9871).
- (H1) MET: off `bandOut: null`; on 43,171 triangles, index 129,513, 86,342 places of the index changed, shadowCalls 16, afterCalls 16.
- (H2) MET: 10,456 px of 921,600 differ, greatest step 60 of 255 at x 607, y 427 (as it stands 112, 87, 67; head out 172, 140, 116); box x 557..682,
  y 287..540; head out lighter in 10,407 px, darker in 49; by step 1: 928, 2..3: 1,205, 4..7: 1,695, 8..15: 2,291, 16..31: 3,139, 32..63: 1,198, 64 and over: 0.
  Inside the mouth's cut of b5852_shadow.png (x 552..711, y 335..424): 2,796 px differ, greatest step 59. Head-out still: 1,248,616 B, sha256 305414f935a4114c.
- (H4) MET: the switch taken back (clone at d3a519d4, status names proofb29.mjs alone, the copy the same, `bandOut` 0 times in both files).
So: a switch laid this way is shown by a picture to reach the draw. Report 347's 0 px for the band stands as MEASURED of the still; that the band's own range
of 37 triangles was the range flattened is shown by its count alone (74 index places changed), as said before the run. Why the band reads 0: UNKNOWN.
Picture: stills/mouth1/b5864_reach.png (1,216 x 546): three cells cut x 520..719, y 285..544, x2 NEAREST. SEEN: with the head out, the neck, the scarf's top,
the collar and both shoulders lighter; in the painting, white (1..7) on the scarf's lower part and under the lower lip, yellow (8..31) on the shoulders, the
scarf, the lips' corners, under the nose and under both brows, red (32 and over) on the collar under the chin.

## (3) Stills cleared
The four stills of Report 347 and the two of this run are removed from shared memory with the run's marker files: 7,368 kB (7.2 MB) freed. Their sha256
lines stay in chain_sh.out and chain_reach.out.

## (4) Sal's carried pair against the joined tip agent/whole-game-upper bfa3d3fa, by files alone (MEASURED; salfit.out, salgap.out)
Carried: agent/mouth-inside-fit-sr1 ab1fa9cd, film blob 6fe1e593 (sha256 120129b4), rough blob 523eaa32 (d0c8a901, trial SR1). The tip's: film blob b0697561
(a461f884, 5,451,236 B), rough blob f7e0655d (b59581fc, 3,397,200 B). Both were fitted to the head pair of 7396dda57 (d8ca9014, c48cb2a3) by the tip's own
records; the tip's records name the fit's sizes (5,378,748 and 3,354,136 B), not the tip files' sizes.
Both tiers: the same counts of points, triangles and piece points; the same triangles' rows; the same shape names; rest places differ in 0 rows; normals,
colours, uv and parts differ in 0 rows; the cigar and the eyeballs the same.
- FILM. The head's rows (23,855; 814 in the mouth's box): 204 differ, 0 in the box, 0 in the box widened by 10 mm. Two shapes: mouthSmileRight 106 rows,
  greatest 0.569 mm (row 1516); mouthSmileLeft 98 rows, greatest 0.158 mm (row 3770). They stand 36.32 to 46.52 mm from the nearest row of the piece. The
  piece's 2,366 rows: 0 differ. Rows of mine that read them: none.
- ROUGH. The head's rows (5,942; 528 in the box): 43 differ, 4 in the box, all 43 in the box widened by 10 mm. Two shapes: jawOpen 37 rows (0 in the box),
  greatest 13.377 mm (row 85: its step carried 0.0, -10.8, -1.98 mm; the tip's 0.0, 2.57, -2.24); sal_laughUpperLip 19 rows (4 in the box), greatest
  3.032 mm (row 0; carried 0 in all 19), in the box 2.877 mm. The nearest row of the piece at rest: 0.00 to 11.14 mm, middle 4.79; under 2 mm 5 rows, under
  5 mm 22, under 10 mm 39. Two of the 19 have a row of the piece on them at rest (piece rows 6479 and 6481): at weight 1 of sal_laughUpperLip the head's row
  and the piece's row stand 2.876 and 2.877 mm apart in the tip's file, 0.000 in the carried. For jawOpen no differing row has a piece row on it (nearest
  1.90 mm).
  The piece's 583 rows: 206 differ, in one shape, sal_laughLowerRow, each by 0.628 mm: that is trial SR1 itself (the carried rough is SR1; the tip's piece is
  the one before it).
- Against the head it was fitted to: the head's rows in the box standing over 0.001 mm from every point of it: film 333, rough 172, greatest 1.000 mm, the
  same in the carried and in the tip's (the fit's own closing of the lips).
What this does not say: whether anything of it is seen (no still drawn, no row of a test run); who changed the tip's files after the fit, and on which commit
(UNKNOWN; the scratch fetch was of the tip alone); whether the 2.88 mm at the two pairs is the head's upper-lip flap as its builder meant it (STATED as likely
from the shape's name; not read).
The tool salfit.py read "triangles of the piece sewn to the head: 0": the piece's loop rows are its own rows, not the head's. My assumption in
WORDS_salfit.md was wrong; salgap.py reads the same by place.

## (5) STATED
My notes hold no line on the red at Sal's mouth corner of Working Look 986 (searched: pipeline/mouth and kit, by name and by words). I have mended nothing of
Sal's since B5238; whether it is mended, by whom and on which commit is UNKNOWN to me.

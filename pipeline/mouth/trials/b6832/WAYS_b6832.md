# WAYS_b6832: every way left by which a lining px can show where the lay puts skin nearer

Written at 11:14 PM MT (clock read), on B6832 (11:12 PM). On paper, by file; no page run, nothing drawn. It names no cause, moves no bar and
calls nothing MET. Labels: MEASURED (read from a print named), STATED (my own word), NOT READ.

## What is to be told

Five px are counted as a mouth part where the lay puts skin nearer the eye:
- at frame 46 (read K's four): c2 (504, 545) triangle 9462, lining; c3 (497, 527) triangle 8765, lining; c3 (502, 562) triangle 8772, lining;
  c3 (528, 556) triangle 11358, lower teeth;
- at frame 20: c1 (472, 535), lining, no triangle named yet. MEASURED (RESULT_PX20B_b6803.md): skin nearest at 64 of 64 places of the px, the
  lining 13.55 mm behind at the least.

What stands, with its print:
- MEASURED (RESULT_D_b6803.md): at the head's draw at frame 46 the page held the four triangles' corners within 0.0006 px and 0.0005 mm of the
  lay's, the 68 weights are the lay's, the head's matrixWorld is the lay's to 9.62e-10. L1 is not met by these numbers.
- MEASURED (read A, RESULT_A_b6724.md): the triangle drawn alone shows 12.25, 15.07, 15.85 or more, 13.19 mm BEFORE the lay's skin.
- MEASURED (read B): the page's stored depth of the skin lies within 0.75 mm of the lay's skin at six px of frame 46.
- MEASURED (read K; b6697; WHY_b6777.md): one mesh, one material, one list of triangles, groups 0; at the head's draw depthTest true, LEQUAL,
  depthWrite true, cull BACK, front CCW, BLEND False, polygon offset False, alpha to coverage False, samples 4, depth bits 24.
- By sum (RESULT_RA_b6788.md): the four triangles are 0.0545 to 0.1877 px at their thinnest; their planes slope 39.35 to 108.07 mm of depth a
  px; A's mm is met at 0 of 4 sample places in each cell.

## The ways, each with the one read that parts it from the others, and its cost

| | the way | what stands on it now | the one read that parts it | cost |
|---|---|---|---|---|
| W1 | L2 as I hold it: the page's rasteriser gives a face thinner than a px, at one of its 4 samples, a cover or a depth that the face's exact outline and plane do not give there | NOT READ. The four are thinner than 0.19 px and slope up to 108 mm a px, so a move of a corner by a part of a px moves the depth by mm. For (472, 535) no triangle is named | by sum: the named triangle with its corners moved to the rasteriser's own grid (1/16 px and 1/256 px, both tried), then which of the 4 sample places it covers and its depth there, beside A's 12.25, 15.07, 15.85, 13.19 mm. If a grid gives A's mm, L2 fits the numbers; if none, it does not. Its limit: the page's grid and its sample places are not read (STATED both) | by sum, under 10 s, no MB. To read the grid on the page (the renderer's name, SUBPIXEL_BITS, the sample places): one page with no scan, forecast 30 s (band 20 to 45 s), no still |
| W2 | the skin's nearest face at the px is turned from the eye and culled (cull BACK is MEASURED), so the page draws no skin there though the lay counts it | for (472, 535) the lay of px20b took only faces that face the eye and still found skin nearest at 64 of 64. For the four: not printed face by face | (2) below, by sum: at the px's centre and the 4 sample places, the nearest skin face of any facing, and whether it faces the eye | by sum, under 12 s |
| W3 | the px's centre (or a sample place) lies inside no skin face; only a skin face's plane, carried past its outline, covers it | NOT READ at the centre and the 4 places for the five px | (2) below: inside a facing skin face (px from its outline, how thin the face is) or inside none | the same start |
| W4 | a seam: two skin faces meet along a side whose corners are different rows standing at different places, or a side is a rim with one face only; a gap stands at the place | NOT READ. (2) parts it at the five places with W3 (a gap at a place reads as "inside no facing skin face"); it does not tell a seam from a plain outside | by sum: the skin's sides within 1 px of each of the five px: shared by two faces by the same rows, by other rows (how far apart the mates are, in px), or a rim | by sum, under 10 s |
| W5 | depth write, depth test, alpha test, alpha hash, transparent or side on the material lets the skin write no depth there | MEASURED at the head's draw at frame 46: test on, LEQUAL, write on, BLEND False; one material by file with doubleSided and alphaMode not set; USE_ALPHATEST 0. USE_ALPHAHASH: NOT READ. At frame 20 the state is not read; the mesh and material are the same (STATED) | (2) below, by file: the file's materials, the '#define' lines for the alpha names in b6697's fragment program, the tip's src lines under src/faces and src/scenes/vince that name them | the same start |
| W6 | draw order, and the paint: the head is one draw (MEASURED), so order inside it does not decide. But the COUNT is read from the paint's still: a second draw after the head, of the part's faces alone, by another program (a flat-colour material), tested LEQUAL against the head's stored depth. If that program gives the same face a nearer depth than the head's own did, the px turns green though the head's own draw shows skin there | NOT READ whether the head's own draw shows the lining at that sample of the plain still. Read A measured the triangle drawn alone, which is the paint's kind of draw | on the page: at the px, the head's own draw with its parts told apart sample by sample (read K's hook, one still a px) | a page run: with the scan about 250 s; mailed, not started |
| W7 | a pass after the draw carries green into a px where no sample holds the paint | NOT READ. The reader prints each of the five as a group of 1 px | by file, from the stills on hand: the px and its 8 neighbours in the plain and the painted still; a carried green would lean on a green neighbour | by file, under 5 s |
| W8 | the lay's skin is not the page's skin at that px | frame 46: read B, within 0.75 mm at six px, and RESULT_D's numbers. Frame 20: the lay's check holds on the upper teeth (0.847); the skin's stored depth at (472, 535) is NOT READ on the page | on the page: read B's kind at frame 20, c1, that px | a page run, about 250 s with the scan; mailed, not started |
| W9 | the draw's eye is not the lay's MADE eye | MEASURED at c3 (RESULT_D): the camera's matrixWorld is the lay's to 4.94e-10. At c1 and c2: not read; the same lines make them (STATED) | read in any next page run; no time of its own | none by itself |

STATED: W1 is the only way above that needs nothing to be other than as measured so far. W2 to W5 are parted by the one start of (2). W6 and
W8 need a page. W4's own read and W7 are by sum or by file and wait for a word.

## (2): the cheapest read, by sum. Words and forecast, before the start

Tool: `px5_b6832.py`, a pushed copy of the lay's lines of `px20_b6803.py` (from `import json, struct` to `cr = lambda`), with its own lines
after. No page, no draw. One start, limit 60 s (`timeout 60`).

For each of the five px, at the px's centre and at the four sample places (the page holds 4 samples a px, MEASURED; the places are r2's own
four, MADE, not read from the page):
- the nearest skin face of any facing, and whether it faces the eye;
- the nearest skin face that faces the eye: whether the place lies inside it (px from its outline; the face's least height and longest side),
  or inside none, in which case the nearest facing skin face by outline and its plane's depth carried to the place;
- the px's own part there, and the named triangle's plane, in mm behind or before that skin.
Frame 46 takes the probe's matrixWorld and weights (MEASURED as the page's own in RESULT_D); frame 20 takes the page's own of B6803 (2)'s run.

Then by file: the materials in the head's file (doubleSided, alphaMode, alphaCutoff, base colour, extensions) and which the head's one list
uses; the lines of the tip's src under src/faces and src/scenes/vince that name side, depth write, depth test, alpha test, alpha hash or
transparent (read, not changed, not followed line by line); the '#define' lines of b6697's pushed headFragment.glsl for USE_ALPHAHASH and its
kin. Depth write and depth test are not things a glTF file says: the tool says so and names where they are MEASURED.

Forecast, written before the start:
- Seconds: 6 s (band 3 to 15 s), limit 60 s. MB: none; a print of some KB.
- At the px's centre, 5 of 5: the nearest skin face of any facing faces the eye. So W2 is not met at the centre.
- At the px's centre, 5 of 5: the centre lies inside a facing skin face (not its plane alone). So W3 is not met at the centre.
- At the 20 sample places: inside a facing skin face at 18 or more of 20. I hold this loosely.
- The named triangle holds the px's centre at 0 of 4 and one sample place at 2 or more of 4 (R-a put it on or by place b in three cells).
- Materials by file: one material for the head's one list, doubleSided not set, alphaMode not set. '#define USE_ALPHAHASH': 0 lines.
- The src lines: a count, no forecast of what they say; they are printed, not followed.

What it would say, STATED before the start: if all hold, W2, W3 and W5 are not met by these numbers at the places read, W4 is not met at
those places, and W1, W6, W7, W8 are what is left. If a place lies inside no facing skin face, W3 or W4 is met there and the seam read is
the next by sum. Nothing here names a cause.

## Not done, by name

- No page run. W6's and W8's reads need one: their cost is mailed and they are not started.
- W1's grid read, W4's seam read and W7's neighbours read are by sum or by file; none is run without a word.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET by name. Row 10 (L2) stays open. The four px stay.
- No src line changed, no head file changed, nothing placed, offered, laid or deleted.

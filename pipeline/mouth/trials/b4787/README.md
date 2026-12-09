# b4787: what of Sal's fitted head pair differs from the pair it is fitted over (B4787 (8), B4802)

Written 1:48 AM Mountain Time, December 9, 2026. Read from the files alone; no draw, no browser file, no test run. Nothing here changes a head file.

The files read (sha256's first 12, film / rough):

| name here | what | film | rough |
| --- | --- | --- | --- |
| old | the head's own files under the join's link before (a9697fba): film of 7649f817d, rough of 8739fea96, UNFITTED | 78a3d3d26a50 | 0388439a2d86 |
| a9697fba | the pair in the join's link before: my fits 127892bc2 (film, over 7649f817d) and e07e39699 (rough, over 8739fea96) | ff0b29915ba5 | 4147d553f5b0 |
| unfit | the head's 7396dda57, UNFITTED | d8ca9014976f | c48cb2a35a49 |
| fit | bd865c5d, my fit over 7396dda57 (laid by the joiner as 1f68b5ad) | 120129b402d5 | e9947cac015a |

MEASURED:

- `b2518.py` is the python of tests/scene.sal.b2518-brow-fold-nostril: it reads the albedo PICTURE inside the head file, not the mesh. Left brow, film sd / greatest step and rough: old 0.48 / 2 and 0.524 / 1; a9697fba the same; a60d195ec UNFITTED film 6.098 / 53 (rough 0.524 / 1); 7396dda57 UNFITTED 6.098 / 53 and 4.81 / 20; bd865c5d fitted 6.098 / 53 and 4.81 / 20. Bars 0.75 and 3.
- `pairdiff.sal.{film,rough}.txt` (unfit against fit): all 7 pictures the same bytes; outside the mouth's box (|x| under 45 mm, y -105 to -15, z over -60) 0 points in a triangle, 0 triangles, 0 uv, 0 normals, 0 colours and 0 of the 69 shared shapes' deltas differ; the points left out are in no triangle of the unfitted file (`twins.py`).
- `pairdiff.sal.*.head_*_to_7396dda57.txt` (old against unfit, the head's own steps) and `pairdiff.sal.*.a9697fba_to_bd865c5d.txt` (the two links' pairs): outside the mouth's box the two give the same counts: film 454 skin points with another delta (mouthSmileLeft 231 points to 1.41 mm, cheekSquintLeft 424 to 0.89 mm, sal_cigarClench 21 to 0.62 mm), rough 20 (sal_cigarClench to 0.79 mm); the albedo picture differs on both tiers and the normal picture on film.
- `eyebox.sal.txt`: the left eye's box, film: the head's steps moved mouthSmileLeft on 310 points and cheekSquintLeft on 514, upward only; at the laugh's weights 523 points stand up to 1.26 mm higher (5.3 px at 13.3 degrees); rough 0 points; the fit against its base 0 points on both tiers. The albedo in the test's left brow box: film 115 texels differ by over 8 (60 by over 40, greatest 83 of 255), rough 10 (all over 40, greatest 70); the fit against its base 0 texels.
- `lipmove.sal.{film,rough}.txt`, `lipmove.shapes.sal.txt`: inside the mouth's box the fit moves 368 film and 206 rough lip points at rest in y alone by up to 1.00 mm, and jawOpen's delta alone takes the move back (nil at weight 0.430); at the flap test's laugh (jawOpen 0.45) they stand within 0.05 mm of the unfitted file's.
- `flapreckon.sal.txt`, `flapreckon.sal.sweep.txt`: a reckoning beside tests/scene.sal.laugh-flap, NOT the test (the head's turn in the room is left out, and the test counts a px by a colour step of 24, not by cover). Head on, px of the box where a head triangle lies nearer the eye than the cigar: old 0 and 0, a9697fba 0 and 0, unfit film 4 and rough 3, fit film 3 and rough 3, all of them skin, none of the mouth's parts. The test's own counts are 0 and 27 on film; the reckoning does not reach 27, so the size is not explained by it.

SEEN in `browL.film.png` (stills/mouth1): the picture of 7396dda57 holds a grey patch with a spike at the lower edge of the test's left brow box that the older picture does not.

UNKNOWN: why the flap test counts 27 where the reckoning counts 3; the cause of the rough right eye's notch (no point and no shape differs in the eye's box on rough).

## The lip-rim row (1:52 AM MT): the one row that IS of the fit

Sal's head (1:50 AM) reads tests/scene.sal.lip-rim.test.ts 6 of 6 on his unfitted 7396dda57 (film greatest part 2.75 mm, 0 over 3 mm) and 1 failed of 6 on
1f68b5ad (film 3.19 mm, 2 over). `liprim.py` is that block of the test in python (no browser): MEASURED the same numbers, 2.75 / 0 unfitted and 3.19 / 2
fitted on film; rough 2.75 / 0 on both. The two edges are not the lip's: they are two diagonals of the mouth's own LOWER GUM (part 4; points 25687-25694,
11.27 mm long, parts 3.178 mm; 25699-25706, 10.79 mm, 3.195 mm), which the test reads because the piece is drawn inside the head's own draw (clay_head)
and its zone (|x| under 36 mm, y -98 to -81.5, z over 25) holds 457 of the piece's points beside the skin's 128. The other diagonal of each of the two
quads would part 1.913 and 1.625 mm. The skin's own edges in the zone read 2.76 mm at most on the fitted file. Nothing mended here.

## The gum's two diagonals turned, as a trial into /tmp (1:55 to 1:57 AM MT). Nothing on the fit branch.

`turnEdges.patch` is the change to a scratch copy of bd865c5d's fit_mouth_first.py (a key `turnEdges`, off unless a fit names it); the recipe is
bd865c5d's fit/sal.json with `"turnEdges": {"film": [[1832, 1839], [1844, 1851]]}` (points counted from the piece's first); `fitT.sh` ran it on film over
7396dda57's film file. MEASURED: out file sha256 7c8ec4affb1d..., 5,378,748 B (the same size as bd865c5d's); `glbsame.turn.film.txt`: against bd865c5d's
film file 1 accessor of 177 differs, the head's index list, in 4 rows of 49,288 (48333, 48334, 48353, 48354); every point, uv, normal, colour and shape
holds the same bytes; triangles 49,288, the piece's 4,231 and the band's 119 as before. `liprim.turn.txt` and `liprim.testrun.txt`: the test's first
block reads film 2.76 mm, 0 over 3 mm (was 3.19, 2); the test file itself 6 passed of 6 on the trial's film with bd865c5d's rough, and 1 failed of 6 on
bd865c5d's pair in the same scratch folder. Rough is not touched (no key for it). NOT DONE: no draw of it; Sal's other rows were not run on it.

`m375.reading.txt`: y2's answer on m375 read by the key beside x2's (the record; nothing placed or named).

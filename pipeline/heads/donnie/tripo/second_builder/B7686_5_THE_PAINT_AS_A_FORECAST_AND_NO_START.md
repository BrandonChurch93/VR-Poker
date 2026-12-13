# B7686 5 (i), (ii): the paint as a FORECAST; my bound passes 600 s

Written 7:42 AM MT Dec 13. Reading only. No start. The copy NOT opened. No
file changed but papers and reads in my folder. Tool (pushed first,
20fb53de2): b7686_paint.reckon.py; reads: b7686_paint.reckon.json.
No bar MET. Nothing chosen, landed or placed.

## MISSES FIRST

- NO START: my bound by launch is 617 s (hand sum), over 600 s. B7686
  5 (iii) then says: no start; mail, naming the cells I would drop.
- The picture is NOT what is dark. Film picture's own patch over
  cheek (linear luminance, the sets' texels): 0.9434; rough 0.9167.
  The copy's is 0.893 (0.919 without the boxes' overlap). A paint to
  0.89 under X1 would make the film picture's patch 1.188 of its
  cheek (hand sum 0.9434 x 1.2588): a pale mark painted against a
  light. So what is left is light or form, not paint.
- The patch has NO box of use in the picture: the CHEEK's texels lie
  inside the PATCH's box (below). A paint needs a shape, not a box.
- The rough's texels are by the NEAREST rough point to the fit's rest
  place (median 3.66 mm off, greatest 10.94 mm), not by triangle: 193
  texels only. Coarse.
- Which way v runs in the fit I took from a weak sign: correlation of
  the picture's luminance with still A 0.417 (v as it is) against
  0.114 (1 - v).
- The sheen's share s of the patch's level is UNKNOWN; I give 0 to
  0.2. The fit is a MODEL (b7328).
- "The pack" of this repository (package.json 47, tools/pack.mjs)
  makes REVIEWER packs of stills and clips. It opens no head file. I
  read the lead's "pack" as what makes the head's picture again; if
  that is wrong, say so.

## (i) The paint step, a forecast

WHICH PICTURE (both in the join's tree, read "rb", decoded in memory):
- film: public/assets/men/donnie-head.film.glb (db9ba1f1, 7,731,296
  bytes), image "donnie_clay_face-colour.film", jpeg, 469,482 bytes
  (b0983c35), 2048 x 2048, INSIDE the head file.
- rough: public/assets/men/donnie-head.rough.glb (6d6ee6fb,
  3,489,212 bytes), "donnie_clay_face-colour.rough", png, 445,752
  bytes (383c5e5e), 1024 x 1024, INSIDE the head file.
- In both the materials donnie_clay_face AND donnie_clay_teeth use
  that one picture. Whether teeth texels lie in the box: NOT READ.

WHICH PX, and how found from kept stills: sets PATCH (2,011 px) and
CHEEK (1,527 px) on kept still A (b7610.driver.py 18 to 30); the fit
(b7328 fit.npz) gives each skin px its u, v in the film picture and
its rest place.
- film, PATCH: 2,011 distinct texels; box cols 958 to 1878, rows 341
  to 1234 (921 x 894); 5 to 95 in 100: cols 1040 to 1854, rows 386
  to 1172. CHEEK's: cols 939 to 1941, rows 250 to 1892; 5 to 95 in
  100: cols 963 to 1432, rows 408 to 1071. They overlap.
- CHEEK texels by distance to the nearest PATCH texel (film): the
  same texel 1; within 4: 5; within 8: 41; within 16: 124 of 1,527;
  median 56.4 texels. On still A 142 CHEEK px lie within 3 px of a
  PATCH px.
- rough, PATCH: 193 texels; cols 356 to 965, rows 19 to 722; 5 to 95
  in 100: cols 497 to 818, rows 127 to 665.
- by rest place (m; +x his left, +y up, +z out): x 0.0183 to 0.1074,
  y -0.1197 to -0.0059, z -0.1268 to 0.0347: his left cheek and jaw
  side. The paint's shape would be the PATCH px through the fit, each
  with the texels about it, feathered 8 texels; not the box.

THE CHANGE IN NUMBERS, lightness alone (all three linear channels
times one factor F; hue kept):
- F = 0.89 over (patch over cheek): X1 1.2588; X2 1.2606; as the
  page stands 3.6817.
- film PATCH texels' mean as levels 212.4, 138.9, 132.6 becomes at
  1.2588: 235.2, 154.3, 147.4; texels with a channel past 255: 1 of
  2,011. Rough: 208.8, 132.9, 127.3 becomes 231.3, 147.7, 141.5; 0 of
  193.
- At 3.6817 (the page as it stands): 1,900 of 2,011 film texels pass
  255 (94.48 in 100). NOT paintable.
- With hue: NOT RECKONED. Under X2 the patch's step to the copy
  without lightness is 3.8 (kept read); I would paint lightness alone.

HOW FAR TOWARD 0.89 (the cheek left alone; s 0, 0.1, 0.2):
- as the page stands (0.24), paint 1.2588: 0.304, 0.298, 0.292.
- under X1 (0.707), paint 1.2588: 0.890, 0.872, 0.853.
- under X2 (0.706), paint 1.2606: 0.890, 0.872, 0.853.

WHAT IT DOES:
- to the cheek at rest: RECKONED small: 41 of 1,527 CHEEK px lie
  within the 8 texel feather. Not drawn.
- at the laugh: texels go with their triangles, so the paint stays on
  the same skin. How it reads there: UNKNOWN. Not drawn.
- on the rough tier: the picture's numbers RECKONED above; how it
  draws from the seat: UNKNOWN. The rough has never been read there.
- from another seat or light: UNKNOWN; a patch 1.188 of its cheek in
  the picture is a pale mark wherever the light does not darken it.

WHOSE EACH FILE IS:
- public/assets/men/donnie-head.film.glb and .rough.glb: the head's
  builder's, taken by the joiner file by file (src/scenes/donnie/
  built/shipped.ts 3 to 5); as they lie they are the pair FITTED by
  the mouth's build. B6402 (2): nothing is built on Donnie's head.
- a mask in the grade instead: src/world/lights.ts, the quality
  team's. pipeline/mouth: the mouth's builder's.

WOULD IT BE MADE AGAIN AND UNDONE:
- tools/pack.mjs: no. It reads no head file.
- pipeline/mouth/build.sh (lines 2 to 7): reads the head pair out of
  git at a NAMED COMMIT, never the working tree, and writes the
  fitted pair to public/assets/men. A paint laid only in the fitted
  pair of record WOULD be undone by its next run. A paint in the
  head's own pair at the commit it names would carry, if the fit
  keeps the picture's bytes: I found no line in fit_mouth.py or
  glbio.py that writes a picture (one grep; NOT READ whole).
- pipeline/heads/donnie/tripo/bake_tier.py (Blender) draws the
  colour picture again from Brandon's file by rays: that WOULD undo
  it. pictures.py only makes a picture smaller or encodes it again.

Q1 to Q4 (written in the tool before the read): Q1 0.85 to 1.15:
0.9434 STOOD. Q2 under 5 in 100: 0.05 STOOD. Q3 1,000 to 8,000:
2,011 STOOD. Q4 over 0: 41 STOOD.

## (ii) The forecast for the ONE start; it is NOT begun

WHAT WOULD BE SERVED: the picture lies INSIDE the head file, and the
page asks for the head file. So the served scratch is a copy of the
head file in /dev/shm whose one colour picture alone is changed (the
old binary chunk kept whole, as the three-run tool's run C, kept
record of b7308, fbb5e51c), answered
for /assets/men/donnie-head.<tier>.glb for that launch. Not placed.
No head file of record changed. This is WIDER than "the colour
picture alone" by the head file's other bytes, copied unchanged.

TOOLS NOT WRITTEN: the scratch maker for a shape through the fit,
both tiers; my launch tool with the head answered (the three-run
tool's lines 137 to 141, 155); a laugh still from the turned seat.
None is trialled. There is no retry.

CELLS, each named in the picture (paint 1.2588, lightness alone):
- "film, rest, as it stands": kept A (same tree, head db9ba1f1). No
  launch.
- "film, rest, paint": launch 1.
- "rough, rest, as it stands": launch 2. "rough, rest, paint": 3.
- "film, laugh, as it stands": launch 4. "film, laugh, paint": 5.
  Row F1.33, seed 2, tick 21659, as B7171's kept record.
- "the copy": its cell from my kept sheet. No read of the copy.

F LINES:
- F1 film rest paint against A: px changed outside his head's box 0;
  inside 1,800 to 8,000.
- F2 its PATCH level 0.160 to 0.171 (A 0.1353); patch over cheek
  0.285 to 0.305; CHEEK 0.5597 to 0.565.
- F3 PATCH clipped 0; CHEEK clipped 446 to 486 (A 466).
- F4 rough: paint over as it stands on A's PATCH px 1.18 to 1.26; its
  own patch over cheek: NO BAND (never read).
- F5 laugh: px changed outside his head's box 0; the sets of A do NOT
  hold there (no fit at the laugh): NO BAND.
- F6 least memory by launch: rest 2,050 to 2,300 MB (kept: 2,120 and
  2,247); laugh 2,000 to 2,400 (kept record fell 2,685 MB from its
  start; from 5,020 that is 2,335); rough UNKNOWN, taken as film's.
  All above my floor of 1,600 MB. Gates 4,900 and 1,640 before each.

BOUND BY LAUNCH: rest film 112 s (kept: 111.2, 112.2; 223 s the
two); rough 112 each TAKEN, not measured; laugh 140.5 each (B7171's
kept record: ready 9.6 s, drawn 140.1 s). 112 + 112 + 112 + 140.5 +
140.5 = 617 s (hand sum); with a tenth of room 679 s. OVER 600 s.
If rough took half of film's time it would be 505 s (556 with room):
I cannot back that.

So: NO START. CELLS I WOULD DROP: the two laugh cells. Then three
launches, 336 s, 370 s with room. Why those: A's sets do not hold at
the laugh, so those cells could be read by eye only; they are the
slowest; they need a tool not written. The other choice, dropping
the two rough cells: 393 s, 432 s with room.

ALSO, for the lead to weigh: as the page stands the paint is forecast
to bring patch over cheek to 0.29 to 0.30 only. 0.85 to 0.89 is
forecast only under X1's reach, which these cells do not draw.

OUTCOMES BY LETTER (had it begun): A every launch drew and F1 to F3
stood; B every launch drew and an F line fell; C a launch stopped
itself (memory, time, the wall); D the scratch head was not answered
or a launch was not begun: no still.

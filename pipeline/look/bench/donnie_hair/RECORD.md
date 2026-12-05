# Donnie's hair, fringe and brows: proofs

Branch `agent/head-donnie-hair`, started from `4a1eada6` of `agent/head-donnie`. Every claim is labelled MEASURED, STATED or UNKNOWN.

## How the pairs are made (STATED: the commands; MEASURED where a number is given)

- `tools/render3x.sh <head> <out> <samples>` runs the head's own `pipeline/heads/donnie/render_proofs.py` with the head's own `shots.json` (camera, lamp, sky, small mirror lamp), both unchanged. The one number that differs is `pxPerMm`: 6 instead of 2 (three times), changed in a copy written to the work folder at run time.
- `tools/pair3x.py` cuts the sheet's panel with the head's own `compose_proofs.panel` (imported) from copies in `/tmp/ref` (never from `references/approved`), at the same 6 px/mm with the eye line on the same row, and puts it left of the render. Front box: 300 x 245 mm; side box: 420 x 380 mm.

## Starting point (commit 4a1eada6, the shipped `public/assets/men/donnie-head.film.glb`, nothing of mine in it)

| Picture | What | Samples |
|---|---|---|
| `start_4a1eada6.front.3x.jpg` | left F3 rest panel, right the shipped film head, front | 48 |
| `start_4a1eada6.side.3x.jpg` | left P3 profile panel, right the shipped film head, side | 48 |

MEASURED: a build of `build_head.py` at 4a1eada6 on this machine wrote a film file of 9,208,476 bytes, the same size as the shipped one.

MEASURED on that start pair with `tools/measure.py` (the column "Start 4a1eada6" of every table below): the crown 13.7 side px higher than P3's (the reader gave 13), the brows' median thickness 28.0 and 28.3 reader px against the sheet's 18.7 and 22.3 (the reader gave 28 against 20), the fringe's tips 3.7 mm wide 3 mm above the tip against the sheet's 9.8.

## How each number is measured (`tools/measure.py`; STATED: the method; every number it prints is MEASURED)

Both pictures of a pair are measured the same way, at 6 px/mm, and the result is said in the reader's pixels: front 2 px a mm (the eyes' distance 92 mm = 182 to 184 px), side 0.765 mm a px (the sheet's ear 107 x 75 px). "Hair" is a pixel darker than 140 of 255 whose red stands less than 55 over its blue.

1. Strands. A strip across the crown on the front pair: 100 mm wide (x -50..50 mm), z 135..150 mm over the eye line. On each row the brightness is smoothed over 0.3 mm, the slow part (smoothed over 2.5 mm) is taken off, and each dip that lies more than half the row's own spread under the crests on both its sides is one groove. Given: grooves per 100 reader px (mean over the rows) and the contrast (the spread of that brightness, of 255). STATED limit: a level row crosses fanned strands at a slant, the same on both pictures.
2. Fringe. The lower outline of the hair over the forehead (in each column, going up from z 58 mm, the first hair pixel; |x| under 92 mm). A lock is counted at each low point of that outline that stands 2.5 mm or more under the outline on both its sides (two within 5 mm are one). The tip's shape is given as the lock's width 3 mm and 6 mm above its tip (a blade's point is narrow there). STATED limit: locks that overlap to their tips count as one, on both pictures; the reader's "about 8" and "about 12" are STATED counts by eye and are not this count.
3. Brows. The biggest piece of pixels darker than 112 over each eye (z 13..48 mm, |x| 12..78 mm), closed over 1 mm. Thickness = the run of brow pixels down a column: the median and the thickest over the brow's columns, in reader px. Inner end: how many millimetres in from the inner end the brow reaches 80% of its thickness 8 mm in (0 = cut square). STATED limit: on the right of the picture the sheet's brow lies beside shaded skin, so its thickest is too large; the left one is the cleaner reading.
4. From the side. Crown = the highest row with 5 mm or more of hair, in mm over the eye line. The two panels do not lie on one column, so every place front-to-back is given from the forehead's front (the first pixel that is not the ground, rows z 44..56 mm). Fringe = the hair's frontmost pixel in rows z 62..100 mm; roll = the same in z 108..130. Sideburn lock = in each row z 8..-34 mm the first run of hair that starts 70 to 150 mm behind the fringe's front and has skin in front of it: its front edge, its width (to the ear), and the lowest row that has one.

Counts: `tools/try_build.py` builds the two head files with `hair_build.py` put in place of `build_head.py`'s hair, fringe and brows in memory (his file is not edited, his `build()` runs). `tools/counts.py` reads the files with his `file_facts.py` and writes `counts.json`; `pipeline/heads/donnie/hair.test.mjs` prints each count beside its limit and fails when one is over.

## c2: two-level strand picture, leaf fringe, brows, crown, sideburn lock (first build of hair_build.py)

Code commit: c7a8f7cc. Proof pictures: 6 px/mm, 24 samples, the head's own camera and light.

| Picture | What |
|---|---|
| `c2.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c2.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c2.rough.front.3x.jpg` | the same, rough head, front |
| `c2.rough.side.3x.jpg` | the same, rough head, side |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c2.film.measure.json` and `c2.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 19 | 13.4 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 7.5 | 6.5 | 7.3 |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 4 | 5 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 10.8 | 9.8 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 16.1 | 14.5 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 20.3 | 17.7 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.8 | 3.8 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 19 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 3.7 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 169.3 | 168.8 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | -0.9 | -1.6 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -10.6 | -10.3 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1 | -0.7 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 8.6 | 9.8 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 108.2 | 109.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 30.5 | 26.5 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 109 | 110.8 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 25.2 | 23 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 111.6 | 111.3 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 20.5 | 21 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10110 + 704 = 10814 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29607 | 30,000 |
| Film file: bytes | 9233644 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1150 + 192 + 60 + 60 = 1462 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1970 + 240 + 88 + 88 = 2386 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13788 | 14,000 |

### What stands open after c2 (STATED by eye on the four pictures unless marked)

- Strands: MEASURED the contrast of the grooves is 7.5 of 255 against the sheet's 18.8; the fine strands are faint and the locks' grooves read as even, upright lines on the roll. The fan toward the fringe's root is weaker than F3's.
- Beside the forehead, seen from the front, the strands read as near-level stripes; F3's run down the side of the head.
- Fringe: the locks are slimmer than F3's, each with one or two grooves, and stand apart to near their roots; one lock on the right of the front picture is cut by the skin and shows as a loose leaf (also in the side picture). From the side the locks read as separate thin leaves where P3 has a mass. The tool counts 4 tips against the sheet's 6.
- Sideburn lock: MEASURED 25.2 mm wide at 12 mm under the eye line against P3's 29.3; it runs to the ear as the ear stands in 4a1eada6 (the ear's front is MEASURED about 134 mm behind the forehead's front, P3's about 140). Its foot is narrower than P3's.
- The mullet's lower locks show a seam where they meet the lump (side picture).
- F3 and P3 do not agree on the crown: the first row with hair is 176 mm over the eye line on F3 and 170 on P3 (MEASURED). c2 follows P3 (the fault was measured from the side).
- UNKNOWN: how any of this reads to the blind reader.


Added with c3 to number 1 (strands), by the lead's B825 (4): on each row of the strip the distance from one counted groove to the next is taken; `spacingSpread` is the spread (standard deviation) of all those distances over their mean (0 = evenly spaced grooves), `depthSpread` the same for the grooves' depth. Both pictures the same way.

## c3: the rough head's zigzag out, the fan, the temple, uneven grooves, the crown after F3, the fringe on the skin

Code commit: 2e345c1f. Proof pictures: 6 px/mm, film 48 samples, rough 24, the head's own camera and light.

| Picture | What |
|---|---|
| `c3.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c3.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c3.rough.front.3x.jpg` | the same, rough head, front |
| `c3.rough.side.3x.jpg` | the same, rough head, side |
| `c3.rough.seat-angle.proof-light.3x.jpg` | the rough head alone from the seat's angle, under the PROOF light (not the game's) |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c3.film.measure.json` and `c3.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 22.3 | 21.6 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 7.3 | 6.5 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.45 | 0.48 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.57 | 0.72 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 3 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 13 | 12.4 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 47.8 | 22.2 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 20.3 | 17.3 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.8 | 3.8 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 19 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2 | 3.8 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 176.2 | 176.5 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 8.1 | 8.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -12.2 | -11.7 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -3.1 | -2.5 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 6.5 | 8.7 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 108.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 31.5 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 108 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 25.8 | 24.2 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.3 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.3 | 22.3 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10191 + 704 = 10895 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29688 | 30,000 |
| Film file: bytes | 9109124 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1154 + 192 + 60 + 60 = 1466 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1970 + 240 + 88 + 88 = 2386 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13788 | 14,000 |

Samples in c3: the two film pairs are at 48 samples (the lead's B809), the two rough pairs and the seat-angle picture at 24.

One more picture: `c3.rough.seat-angle.proof-light.3x.jpg`, the rough head alone at 6 px/mm, turned 43.7 degrees and seen from 5.4 degrees under the eye line (the seat's angle, STATED by the head's builder from `pipeline/look/bench/donnie_head_pass5/pairs/shots_eyes_at_3x.json`). The light is the head's PROOF light and NOT the game's. The game's light was tried with `node src/world/bench/men.mjs --head <rough glb> --views close --tier rough`; it stopped after 141.6 s with "Men failed: No head's stand-in found for donnie" (the page does not mount the head yet, STATED by the head's builder). No picture of the rough head in the game's light exists.

### The bars in c3, each said (MEASURED numbers from the table above; film / rough)

| Bar | Sheet | c3 | Said |
|---|---|---|---|
| 1 strands: grooves per 100 reader px | 16.5 | 22.3 / 21.6 | NOT MET (the start had 22.6; c2 had 19.0 / 13.4; the finer, uneven grooves of c3 count higher) |
| 1 strands: contrast of the grooves | 18.8 | 7.3 / 6.5 | NOT MET |
| 1 strands: spread of the spacing (B825 (4)) | 0.49 | 0.45 / 0.48 | within 0.04 of the sheet's (c2 film: 0.58) |
| 1 strands: spread of the depth | 0.46 | 0.57 / 0.72 | film within 0.11, rough 0.26 over |
| 2 fringe: locks | 8 STATED by the reader; the tool counts 6 tips on the sheet | 8 locks built; the tool counts 3 / 4 tips | NOT MET by the tool's count: the locks lie against each other and the lower outline shows fewer tips than the sheet's |
| 2 fringe: tip width 3 mm above the tip | 9.8 mm | 13.0 / 12.4 | rounder than the sheet's by the tool; the start had 3.7 |
| 3 brows: thickness, median | 18.7 / 22.3 px (left / right of the picture) | film 20.3 / 20.3, rough 17.3 / 19.0 | within 2 px on film, within 3.3 px on rough; the reader's bar was 20 |
| 3 brows: inner end | 1.2 / 1.5 mm | film 1.8 / 2.0, rough 3.8 / 3.8 | film within 0.6 mm; rough NOT MET (60 points a brow) |
| 4 crown from the side | 170.0 mm | 176.2 / 176.5 | B825 (2) allows up to 176.0 (F3 wins): NOT MET by 0.2 mm film, 0.5 mm rough. From the front the first row with hair follows F3's 176 |
| 4 fringe's place | -9.8 mm | -12.2 / -11.7 | 3.1 / 2.5 reader px further forward than the sheet's (the start: 16.1 px further back) |
| 4 sideburn lock | front 110.4, width 29.3 mm at -12 mm (the lead's number: 28) ; foot -28 | front 108.0 / 109.6, width 25.8 / 24.2, foot -28 / -26 | present; width NOT MET by 3.5 / 5.1 mm; built to the ear as it stands (ear's front MEASURED about 134 mm behind the forehead's front, P3's about 140) |

### What stands open after c3 (STATED by eye on the pictures unless marked)

- Strands: the fine strands are fainter than the sheet's (contrast MEASURED above). On the rough head the grooves read as wide bands and the top and back show flat facets (front, side and seat-angle pictures).
- Top from the front: a rounder, higher dome than c2's, with a fan toward the middle; the roll's lower edge shows a small pucker in the middle on film and an uneven line on rough.
- Fringe: 8 leaf locks with strand lines under the roll; from the side they read as thin spikes with gaps between them where P3 has a mass, and one outer lock lies back along the temple.
- Temple: the strands run down and back on a slant so that the front view reads as F3's (B820); P3's side strands are more level.
- Crown from the side: higher than P3's with a slight hump near the top.
- Sideburn lock: a tongue narrower at its foot than P3's.
- Mullet: the lower locks show a seam where they meet the lump; on rough the tail ends in a few pointed wedges.
- The film count has no room: hair plus fringe is exactly 10,895 of 10,895 points.
- UNKNOWN: how any of this reads to the blind reader.


## c4: strands shaded as rolls, the temple as a fan, crown inside 176, fringe nearer the forehead

Code commit: 29a8e5bb. Proof pictures: 6 px/mm, film 48 samples, rough 24, the head's own camera and light.

| Picture | What |
|---|---|
| `c4.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c4.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c4.rough.front.3x.jpg` | the same, rough head, front |
| `c4.rough.side.3x.jpg` | the same, rough head, side |
| `c4.rough.seat-angle.proof-light.3x.jpg` | the rough head alone from the seat's angle, under the PROOF light (not the game's) |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c4.film.measure.json` and `c4.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 20 | 20.8 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 12.5 | 11 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.48 | 0.49 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.5 | 0.61 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 5 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 13.8 | 12.8 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 47.7 | 21.6 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 20.3 | 18.3 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.7 | 3.7 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 19 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 3.8 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 175.7 | 175.7 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 7.5 | 7.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -10.7 | -10 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1.2 | -0.3 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 6.8 | 7.8 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 108.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 31.5 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 108 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 26.2 | 24.2 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.3 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.7 | 22.3 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10182 + 704 = 10886 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29679 | 30,000 |
| Film file: bytes | 9131688 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1154 + 192 + 60 + 60 = 1466 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1970 + 240 + 88 + 88 = 2386 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13788 | 14,000 |

Samples in c4: the two film pairs are at 48 samples, the two rough pairs and the seat-angle picture at 24. `c4.rough.seat-angle.proof-light.3x.jpg` is the rough head alone from the seat's angle (turned 43.7 degrees, seen from 5.4 degrees under the eye line) under the head's PROOF light, NOT the game's (the page does not mount the head; see c3).

### What changed in c4 (STATED: the change; MEASURED where a number is given)

- Strands: one strand seen across was flat on top with dark edges only (`rodPower` 0.4), which on the 6 px/mm strip of c3 read as flat bands with thin dark lines. It is now a parabola (`rodPower` 1.0), so each strand is shaded from crest to groove, and its crest is lighter in streaks (`colour.crestTimes` 0.7). 44 strands a repeat of 45 mm, gathered into locks of 1 to 8; the locks' grooves are deeper (1.5 mm) and darker (`grooveTimes` 0.15), the fine grooves weaker (`fineGrooveTimes` 0.6).
- Temple: the combed direction now fans from a point by the roll's corner (`flow.templeComb.fanPoint` [55, 125]): down to the sideburn, back over the ear. One straight comb direction met the level strands behind it in closed rings behind the ear (STATED on the side pair of c3).
- Crown: `crown.topMm` 173.5 to 173.0, to sit inside the 176.0 of B825 (2).
- Fringe: the tips stand 12.5 mm off the forehead (15), the locks are 6.5 mm thick (5.5), 14 to 17 mm wide, and narrow to their tips from 0.45 of their length.
- Mullet's lower locks: thin at their root (`tips.rootThin` 0.35), sunk 9 mm, 48 mm long; the lump gives up 40 points on film so that hair plus fringe has room under 10,895.

### The bars in c4, each said (MEASURED numbers from the table above; film / rough)

| Bar | Sheet | c4 | Said |
|---|---|---|---|
| 1 strands: grooves per 100 reader px | 16.5 | 20.0 / 20.8 | NOT MET (3.5 over; c3 22.3, start 22.6) |
| 1 strands: contrast of the grooves | 18.8 | 12.5 / 11.0 | NOT MET (c3 7.3 / 6.5, start 7.3) |
| 1 strands: spread of the spacing (B825 (4)) | 0.49 | 0.48 / 0.49 | within 0.01 of the sheet's |
| 1 strands: spread of the depth | 0.46 | 0.50 / 0.61 | film within 0.04, rough 0.15 over |
| 2 fringe: locks | 8 STATED by the reader; the tool counts 6 tips on the sheet | 8 locks built; the tool counts 5 / 4 tips | NOT MET by the tool's count |
| 2 fringe: tip width 3 mm above the tip | 9.8 mm | 13.8 / 12.8 | wider than the sheet's by the tool; the start had 3.7 |
| 3 brows: thickness, median | 18.7 / 22.3 px (left / right of the picture) | film 20.3 / 20.3, rough 18.3 / 19.0 | within 2 px on film, within 3.3 px on rough; the reader's bar was 20 |
| 3 brows: inner end | 1.2 / 1.5 mm | film 1.7 / 2.2, rough 3.7 / 3.8 | film within 0.7 mm; rough NOT MET |
| 4 crown from the side | 170.0 mm | 175.7 / 175.7 | inside the 176.0 that B825 (2) allows (F3 wins from the front); 7.5 side px over P3's |
| 4 fringe's place | -9.8 mm | -10.7 / -10.0 | 1.2 / 0.3 reader px further forward than the sheet's (the start: 16.1 px further back) |
| 4 sideburn lock | front 110.4, width 29.3 mm at -12 mm (the lead's number: 28); foot -28 | front 108.0 / 109.6, width 26.2 / 24.2, foot -28 / -26 | present; width NOT MET by 3.1 / 5.1 mm; built to the ear as it stands |

### What stands open after c4 (STATED by eye on the pictures unless marked)

- Strands: each strand is now shaded as a rounded roll, on film and on rough; the grooves are still fainter than the sheet's (contrast MEASURED above) and, in the middle of the roll, run upright and near-parallel where F3's fan out.
- Fringe: 8 leaf locks with strand lines; from the side they read as thin locks with gaps where P3 has a mass, and the outer lock lies back along the temple.
- Temple and side: the strands fan from the roll's corner down to the sideburn and back over the ear; the closed rings behind the ear of c3 are not seen on the c4 side pair. A crease runs where the level strands of the top meet the temple's fan.
- Rough head from the seat's angle: the mullet's tail ends in a few pointed wedges.
- Mullet on film: the lower locks' roots still show as a patch with its own strand direction.
- Sideburn lock: narrower at its foot than P3's.
- A small pucker at the roll's lower edge in the middle.
- Film count: hair plus fringe 10,886 of 10,895.
- UNKNOWN: how any of this reads to the blind reader.


## c5: the rough tail's points closed blunt, a stronger fan on the roll

Code commit: 7361c829. Proof pictures: 6 px/mm, film 48 samples, rough 24, the head's own camera and light.

| Picture | What |
|---|---|
| `c5.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c5.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c5.rough.front.3x.jpg` | the same, rough head, front |
| `c5.rough.side.3x.jpg` | the same, rough head, side |
| `c5.rough.seat-angle.proof-light.3x.jpg` | the rough head alone from the seat's angle, under the PROOF light (not the game's) |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c5.film.measure.json` and `c5.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 19 | 20.7 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 12.6 | 11 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.49 | 0.53 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.51 | 0.62 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 5 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 13.8 | 12.8 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 47.7 | 21.6 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 20.3 | 18.3 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.7 | 3.7 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 19 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 3.8 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 175.7 | 175.7 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 7.5 | 7.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -10.7 | -10 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1.2 | -0.3 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 6.8 | 7.8 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 108.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 31.5 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 108 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 26.2 | 24.3 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.3 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.7 | 22.3 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10182 + 704 = 10886 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29679 | 30,000 |
| Film file: bytes | 9131692 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1154 + 192 + 60 + 60 = 1466 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1994 + 240 + 88 + 88 = 2410 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13812 | 14,000 |

Samples in c5: the two film pairs are at 48 samples, the two rough pairs and the seat-angle picture at 24. `c5.rough.seat-angle.proof-light.3x.jpg` is the rough head alone from the seat's angle under the head's PROOF light, NOT the game's (see c3).

### What changed in c5 (STATED: the change; MEASURED where a number is given)

- Rough head's tail: the mullet's lower locks are four-sided on rough and ran to a point (read as wedges from the seat's angle on c4's picture). Their rows are now set nearer the end (`tips.rowsToTip` 1.6), the last ring keeps 0.42 of the belly's width on rough (`tips.endShare`) and the end is closed flat. This costs 24 triangles on rough (12 locks, one four-sided end each): hair 1,994 against 1,970.
- The fan on the roll: `flow.fan` 3.0 (2.0).

### The bars in c5, each said (MEASURED numbers from the table above; film / rough)

| Bar | Sheet | c5 | Said |
|---|---|---|---|
| 1 strands: grooves per 100 reader px | 16.5 | 19.0 / 20.7 | NOT MET (2.5 over on film; c4 20.0, start 22.6) |
| 1 strands: contrast of the grooves | 18.8 | 12.6 / 11.0 | NOT MET (start 7.3) |
| 1 strands: spread of the spacing (B825 (4)) | 0.49 | 0.49 / 0.53 | film equal to the sheet's to two places, rough 0.04 over |
| 1 strands: spread of the depth | 0.46 | 0.51 / 0.62 | film within 0.05, rough 0.16 over |
| 2 fringe: locks | 8 STATED by the reader; the tool counts 6 tips on the sheet | 8 locks built; the tool counts 5 / 4 tips | NOT MET by the tool's count |
| 2 fringe: tip width 3 mm above the tip | 9.8 mm | 13.8 / 12.8 | wider than the sheet's by the tool; the start had 3.7 |
| 3 brows: thickness, median | 18.7 / 22.3 px (left / right of the picture) | film 20.3 / 20.3, rough 18.3 / 19.0 | within 2 px on film, within 3.3 px on rough; the reader's bar was 20 |
| 3 brows: inner end | 1.2 / 1.5 mm | film 1.7 / 2.2, rough 3.7 / 3.8 | film within 0.7 mm; rough NOT MET |
| 4 crown from the side | 170.0 mm | 175.7 / 175.7 | inside the 176.0 that B825 (2) allows; 7.5 side px over P3's |
| 4 fringe's place | -9.8 mm | -10.7 / -10.0 | 1.2 / 0.3 reader px further forward than the sheet's |
| 4 sideburn lock | front 110.4, width 29.3 mm at -12 mm (the lead's number: 28); foot -28 | front 108.0 / 109.6, width 26.2 / 24.3, foot -28 / -26 | present; width NOT MET by 3.1 / 5.0 mm; built to the ear as it stands |

### What stands open after c5 (STATED by eye on the pictures unless marked)

- Rough head from the seat's angle: the tail now ends in a few short blunt four-sided pegs in place of points; they still read as separate blocks, not as P3's soft rounded locks. On the rough side picture the strand lines kink a little at the facets' edges.
- Strands: fainter than the sheet's (contrast MEASURED above); in the middle of the roll they still run more upright than F3's fan; a small pucker at the roll's lower edge in the middle.
- Fringe: from the side thin locks with gaps where P3 has a mass; the outer lock lies back along the temple.
- Film mullet: the lower locks' roots show as a patch with its own strand direction.
- Sideburn lock: narrower at its foot than P3's.
- UNKNOWN: how any of this reads to the blind reader.


## c6: a clump level in the strand picture, thicker fringe locks, the rough head in the game's light

Code commit: 27b14f85. Proof pictures: 6 px/mm, film 48 samples, rough 24, the head's own camera and light.

| Picture | What |
|---|---|
| `c6.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c6.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c6.rough.front.3x.jpg` | the same, rough head, front |
| `c6.rough.side.3x.jpg` | the same, rough head, side |
| `c6.rough.seat-angle.proof-light.3x.jpg` | the rough head alone from the seat's angle under the head's PROOF light, not the game's |
| `c5.rough.seat.game-light.*.jpg`, `c6.rough.seat.game-light.*.jpg` | the rough head in the seat on the join's page in the game's own light (see below) |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c6.film.measure.json` and `c6.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 18.3 | 19.2 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 13.8 | 12.1 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.49 | 0.51 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.48 | 0.59 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 4 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 14.8 | 13.8 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 35.6 | 35.1 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 20 | 18.3 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1 | 3.7 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 18.8 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 3.7 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 175.7 | 175.7 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 7.5 | 7.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -11 | -9.8 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1.6 | 0 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 4.2 | 5.5 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 108.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 31.5 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 108 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 26.2 | 24.3 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.3 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.7 | 22.3 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10182 + 704 = 10886 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29679 | 30,000 |
| Film file: bytes | 9129988 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1154 + 192 + 60 + 60 = 1466 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1994 + 240 + 88 + 88 = 2410 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13812 | 14,000 |

Samples in c6: the two film pairs are at 48 samples, the two rough pairs and the seat-angle proof-light picture at 24.

### What changed in c6 (STATED: the change; MEASURED where a number is given)

- Strand picture: a third, wider level. Each run of 2 to 4 locks (`strandPicture.clumpLocks`) is one clump with a deeper groove between clumps (`clumpDeepMm` 2.0) and its own darkening in the tint (`colour.clumpGrooveTimes` 0.38), so that the grooves do not all read at one strength. It is still one row drawn out along the strand, 512 px film and 256 px rough.
- Fringe: the locks are thicker front to back (`fringe.thickMm` 8.0, was 6.5), keep their full width at the root (`rootShare` 1.0) and stand 11.5 mm off the skin at the tip (`tipStandMm`, was 12.5), aimed at the mass P3 shows from the side.
- No change to the lump, the crown, the sideburn lock, the tail or the brows. Counts are c5's.

### The bars in c6, each said (MEASURED numbers from the table above; film / rough)

| Bar | Sheet | c6 | Said |
|---|---|---|---|
| 1 strands: grooves per 100 reader px | 16.5 | 18.3 / 19.2 | NOT MET (1.8 over on film; c5 19.0, start 22.6) |
| 1 strands: contrast of the grooves | 18.8 | 13.8 / 12.1 | NOT MET (c5 12.6 / 11.0, start 7.3). In the same strip the sheet's mean brightness is 83.2 and mine 65.0 (MEASURED, `/tmp/strip.py` on the 16-sample dev picture), so part of the gap lies in the base brightness, which is the head's `hair_colour` and light |
| 1 strands: spread of the spacing (B825 (4)) | 0.49 | 0.49 / 0.51 | film equal to the sheet's to two places, rough 0.02 over |
| 1 strands: spread of the depth | 0.46 | 0.48 / 0.59 | film within 0.02, rough 0.13 over |
| 2 fringe: locks | 8 STATED by the reader; the tool counts 6 tips on the sheet | 8 locks built; the tool counts 4 / 4 tips | NOT MET by the tool's count, and one fewer than c5 on film: the thicker locks close the gaps the tool counts |
| 2 fringe: tip width 3 mm above the tip | 9.8 mm | 14.8 / 13.8 | wider than the sheet's by the tool (c5 13.8 / 12.8); the start had 3.7 |
| 3 brows: thickness, median | 18.7 / 22.3 px (left / right of the picture) | film 20.0 / 20.3, rough 18.3 / 18.8 | within 2 px on film, within 3.5 px on rough; the reader's bar was 20 |
| 3 brows: inner end | 1.2 / 1.5 mm | film 1.0 / 2.2, rough 3.7 / 3.7 | film within 0.7 mm; rough NOT MET |
| 4 crown from the side | 170.0 mm | 175.7 / 175.7 | inside the 176.0 that B825 (2) allows; 7.5 side px over P3's |
| 4 fringe's place | -9.8 mm | -11.0 / -9.8 | 1.6 / 0 reader px further forward than the sheet's |
| 4 sideburn lock | front 110.4, width 29.3 mm at -12 mm (the lead's number: 28); foot -28 | front 108.0 / 109.6, width 26.2 / 24.3, foot -28 / -26 | present; width NOT MET by 3.1 / 5.0 mm; built to the ear as it stands |

### The rough head from the seat in the game's own light (B882 (2))

Drawn on the join's page, not on my branch: a detached checkout of `origin/agent/whole-game` at f7807930 in `/tmp/join` (nothing committed or pushed there), my rough file copied over its `public/assets/men/donnie-head.rough.glb` (sha256 of c5's file 62dcc79380f7c593..., the same in both places, MEASURED). Command, from that checkout:

`node src/world/bench/still.mjs --view eyes --preset night.open --seed 1987 --tier rough --format 1920x1080 --place 0,1.25,0.898 --aim <aim> --fov <fov> --out <file>`

| Picture | Head file | Aim | Fov | Scale against the faces' owner's 640 x 640 at fov 17 |
|---|---|---|---|---|
| `c5.rough.seat.game-light.whole.jpg` | c5 (7361c829) | 0.999, 1.275, -0.205 | 17 | 1.69x (1080 / 640) |
| `c5.rough.seat.game-light.3x.upper.jpg` | c5 | 0.999, 1.345, -0.205 | 9.6 | 3.0x (1.69 x tan 8.5 / tan 4.8); hair, fringe, brows, eyes |
| `c5.rough.seat.game-light.3x.lower.jpg` | c5 | 0.999, 1.215, -0.205 | 9.6 | 3.0x; mouth, ear, tail |
| `c6.rough.seat.game-light.whole.jpg` | c6 | 0.999, 1.275, -0.205 | 17 | 1.69x |
| `c6.rough.seat.game-light.3x.upper.jpg` | c6 | 0.999, 1.345, -0.205 | 9.6 | 3.0x |

Each has the page's own `.record.json` beside it (preset night.open, seed 1987, tier rough, place, aim, fov). The place is the one the head's builder passed on (STATED by the faces' owner, B865). The aim is NOT his [0.761, 1.19, -0.35]: with that aim my first still had the head at the frame's right edge (his eyes near 87% of the width of a 1920 x 1080 frame, STATED by eye on that still, with the back of the head outside the frame), so the aim was moved onto the head. Each still was opened and holds Donnie's head with this hair on it (STATED by eye). The page printed eight "404" lines for resources on every still; UNKNOWN which resources.

What is seen in them (STATED by eye, not a score):

- The hair reads warm red-brown in this light, further from the sheet's dark cool brown than under the proof light. The colour is the head's `hair_colour`.
- On the roll over the fringe the strand lines break into a saw-tooth at the facets' edges; on the head's side they run as smooth combed lines. The saw-tooth is in c5 and c6 alike.
- The fringe reads as flat pointed blades with dark edges, 7 to be counted, not as fat locks with round tips.
- The tail behind the ear: broad stripes with kinks, ending in three blunt pegs below the ear's level; they read as separate blocks.
- The brows read as ridged pads with a rounded inner end.

### What stands open after c6 (STATED by eye on the pictures unless marked)

- Rough, the roll's saw-tooth: the strands' places are solved on the dense surface and carried to about 1,150 points; where the flow bends over the roll each facet draws its own straight hatch. Next: fewer, fatter strands across on rough only, or the roll's points laid along the flow.
- Rough fringe: pointed blades in the game's light (above). Rough has 21 points and 55 triangles of room (MEASURED), which is too few to round eight tips; points would have to come out of the rough lump.
- Strands: contrast still under the sheet's (MEASURED above).
- Fringe: by the tool the locks now merge (4 tips counted against the sheet's 6); from the side it is nearer a mass than c5's.
- Film mullet: the lower locks' roots show as a patch with its own strand direction below the ear. Not touched in c6.
- Sideburn lock: narrower at its foot than P3's.
- UNKNOWN: how any of this reads to the blind reader.


## c7: rough head: the roll's saw-tooth, the fringe's blades; the hair's mean colour; a skin of any mesh

Code commit: af0ab4d1. Proof pictures: 6 px/mm, 24 samples, the head's own camera and light.

| Picture | What |
|---|---|
| `c7.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c7.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c7.rough.front.3x.jpg` | the same, rough head, front |
| `c7.rough.side.3x.jpg` | the same, rough head, side |
| `c7.rough.seat-angle.proof-light.3x.jpg` | the rough head alone from the seat's angle under the head's PROOF light, not the game's |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c7.film.measure.json` and `c7.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 18.1 | 20 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 13.7 | 13.9 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.48 | 0.43 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.49 | 0.55 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 3 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 12.7 | 13.5 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 24.2 | 22.4 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 19.7 | 15.7 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.2 | 3 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 18.7 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 6 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 175.7 | 175.7 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 7.5 | 7.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -11 | -11.3 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1.6 | -2 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 4.2 | 6.3 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 108.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 31.5 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 108 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 26.2 | 24.3 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.3 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.7 | 22.3 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10182 + 704 = 10886 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29679 | 30,000 |
| Film file: bytes | 9129988 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1154 + 200 + 60 + 60 = 1474 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1994 + 256 + 88 + 88 = 2426 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13828 | 14,000 |

Samples in c7: all four pairs and the seat-angle proof-light picture at 24 samples. The film file is c6's bit for bit (sha256 of `donnie-head.film.glb` equal in the two builds, MEASURED), so the film numbers differ from c6's only by the samples (c6's film pairs were at 48).

### What changed in c7 (rough head only; STATED: the change; MEASURED where a number is given)

- The roll's saw-tooth (B905 (1a)). Cause, found by a build with the rough normal picture laid flat (dev h1): on the rough head each facet draws the strands with its own lean, and the page lights the strands' normal picture facet by facet, so each facet came out as a block of its own brightness. With the normal flat the blocks were gone (STATED by eye on the game's-light still). c7 keeps 0.35 of the normal's steepness on rough (`strandPicture.roughNormalTimes`) and makes the tint's grooves a little darker there (`strandPicture.colour.roughPower` 1.3), so the strands are carried more by the tint. The film picture is not touched.
- The fringe's blades (B905 (1a)). Rough locks were 6 rows by 4 points with the last row 0.12 of the width: a flat front face, two steep side faces and a point. Now 5 rows by 5 points across a 90 degree arch (`fringe.grid.rough` [5, 5], `fringe.archDeg`), rows placed by hand (`fringe.rows.rough`): the last three rows are 0.92, 0.66 and 0.32 of the width at 0.62, 0.88 and 1.0 of the length, so the lock ends blunt. Cost: 8 points and 16 triangles (fringe 200 points, 256 triangles).
- Brows: not changed in shape. They use the same strand picture, so on rough their ridges are flatter too.

### The bars in c7, each said (MEASURED numbers from the table above; film / rough)

| Bar | Sheet | c7 | Said |
|---|---|---|---|
| 1 strands: grooves per 100 reader px | 16.5 | 18.1 / 20.0 | NOT MET (rough c6 19.2) |
| 1 strands: contrast of the grooves | 18.8 | 13.7 / 13.9 | NOT MET (rough c6 12.1) |
| 1 strands: spread of the spacing (B825 (4)) | 0.49 | 0.48 / 0.43 | film within 0.01, rough 0.06 under |
| 1 strands: spread of the depth | 0.46 | 0.49 / 0.55 | film within 0.03, rough 0.09 over |
| 2 fringe: locks | 8 STATED by the reader; the tool counts 6 tips on the sheet | 8 locks built; the tool counts 3 / 4 tips | NOT MET by the tool's count |
| 2 fringe: tip width 3 mm above the tip | 9.8 mm | 12.7 / 13.5 | wider than the sheet's by the tool |
| 3 brows: thickness, median | 18.7 / 22.3 px (left / right of the picture) | film 19.7 / 20.3, rough 15.7 / 18.7 | film within 2 px; rough left 3 px under the sheet's and 2.6 under c6's with no change of shape: the tool's hair rule drops the lighter ridge pixels (STATED) |
| 3 brows: inner end | 1.2 / 1.5 mm | film 1.2 / 2.2, rough 3.0 / 6.0 | film within 0.7 mm; rough NOT MET |
| 4 crown from the side | 170.0 mm | 175.7 / 175.7 | inside the 176.0 that B825 (2) allows |
| 4 fringe's place | -9.8 mm | -11.0 / -11.3 | 1.6 / 2.0 reader px further forward than the sheet's |
| 4 sideburn lock | front 110.4, width 29.3 mm at -12 mm; foot -28 | front 108.0 / 109.6, width 26.2 / 24.3, foot -28 / -26 | present; width NOT MET by 3.1 / 5.0 mm |

### The rough head from the seat in the game's light, before (c6) and after (c7) (B905 (1))

Same command, place, aims and fovs as in c6's section (the aim [0.999, 1.275 / 1.345 / 1.215, -0.205] is the one the lead took for the hair, B905 (2)); 1920 x 1080 at fov 9.6 is 3.0x of the faces' owner's 640 x 640 at fov 17.

| Picture | What |
|---|---|
| `c7.rough.seat.game-light.before-after.whole.jpg` | left c6 (27b14f85), right c7, fov 17 (1.69x) |
| `c7.rough.seat.game-light.before-after.3x.upper.jpg` | left c6, right c7, 3x: hair, fringe, brows |
| `c7.rough.seat.game-light.before-after.3x.lower.jpg` | left c6, right c7, 3x: ear and tail |
| `c7.rough.seat.game-light.whole.jpg`, `.3x.upper.jpg`, `.3x.lower.jpg` | c7 alone, each with the page's `.record.json` |
| `c6.rough.seat.game-light.3x.lower.jpg` | c6's lower still, drawn now for the pair |

Two things about these stills, both MEASURED on the page:

- The page's console says "preset=night.open is not usable; using night.later". `night.open` is not among the presets of `src/capture/presets.ts` at f7807930. So every game's-light still of mine (c5, c6, c7) is the light the page gives for that address, which by its own words is night.later's. The records beside the pictures still say night.open, because that is what was asked.
- The 404 lines: `still.mjs` prints eight, the page's own list of what it asked for and did not get holds 96 addresses on one still: 48 names, each once under `/audio/opus/voice/` and once under `/audio/mp3/voice/`, all `.json` (the voice lines' side files). None is a picture or a head file. The full list is in `game-light.missing-addresses.json`.

What is seen, before against after (STATED by eye, not a score):

- The roll: before, blocks of unequal brightness with the strand lines stepping from facet to facet; after, the blocks are much fainter and the lines run through, with small kinks left at some facets.
- The fringe: before, flat blades with dark edges running to points; after, rounder locks that end blunt. They still narrow to a small flat end, not to the sheet's round tip.
- The side over the ear: little change; a few kinked lines.
- The tail: not touched; kinked stripes in a herringbone and three blunt pegs.
- The strands' relief is fainter after (the price of the flatter normal).

### The hair's mean colour (B905 (1); MEASURED, `tools/hair_colour.py`, `c6.hair-colour.json`, `c7.hair-colour.json`)

8-bit sRGB means, R, G, B; in brackets the mean taken in linear light and said as sRGB.

| Where | Mask | Mean colour |
|---|---|---|
| F3 rest tile (copy) | one mask for both front pictures: hair on the sheet's copy AND on my render, 40 mm or more over the eye line, without the forehead's window (no fringe, brow, skin), shrunk 4 px; about 462,700 px at 6 px a mm | 87.5, 67.6, 66.9 (91.6, 71.9, 70.9) |
| Film head under the proof light (c6 = c7's film file) | the same mask | 69.5, 50.7, 46.3 (75.2, 54.5, 49.6) at 48 samples; 69.5, 50.6, 46.3 at 24 |
| Rough head from the seat in the game's light, c6 | another camera, so not the same pixels: two hand-set shapes wholly inside the hair (the roll; the side over the ear), 74,896 px | 49.4, 22.6, 13.9 (61.8, 29.6, 18.1) |
| The same, c7 | the same two shapes | 47.7, 21.2, 12.8 (59.5, 27.5, 16.3) |

Read so (MEASURED): under the proof light mine is darker than the sheet's (18 of 255 less red, 21 less blue) and warmer (red over blue 1.50 against 1.31). In the game's light it is darker again and much redder (red over blue 3.6). The reader's single sample (the sheet 27, 15, 14 against the render 96, 68, 62) is not what the whole hair gives. The colour is the head's `hair_colour`; my tint multiplies it by 1 at the middle strand and less in the grooves. The three numbers were sent to the head's builder at 10:38 AM MT.

### A skull that is not the head's (B905 (3); `tools/any_skin.py`, `tools/build_on_mesh.py`)

- `any_skin.AnySkin(points, triangles)` offers `from_front` and `nearest` on any triangle mesh in the head's frame; `read_mesh` reads .glb, .gltf, .obj, .ply or .stl; a frame file (scale, axes, where the eye line's middle is) brings a file in another frame into the head's.
- `build_on_mesh.py --check` (MEASURED, `on_mesh.check.json`): the head's own rest skin given once as `build_head.Skin` and once as `AnySkin`; hair, fringe and both brows, film and rough: the same point counts, the same faces, furthest apart 0.0 mm.
- `build_on_mesh.py --mesh` on a stand-in skull that is not his (his rest skin made 4% larger, smoothed, thinned to a third, written as a GLB in metres standing 0.3 m aside and 1.2 m up, read back through a frame file; MEASURED, `on_mesh.standin.json`): it runs; film hair 9,765 + fringe 704 = 10,469 points, brows 540; rough 1,433 points and 2,424 triangles, as built before a file's splits. The stand-in's top is 163.0 mm against his 157.2; the hair's top stays at 175.5 / 175.8 because the crown is hair.json's number. No picture of the stand-in was drawn: UNKNOWN how it looks.
- It writes the parts laid on the skin (`parts.<tier>.npz`, and a `.glb` for looking), not bound: binding stays with the head's owner. It also prints the skull's own numbers (top, forehead's front at six heights, half width at five) that hair.json's crown, ear hole and hairline loop are to be measured against on a new skull.

### What stands open after c7 (STATED by eye on the pictures unless marked)

- (b) the film mullet's lower-lock patch and the hair's ends beside the neck in the front view ("sharp pointed polygon spikes", the blind reader at 10:22 on c4); the rough tail's herringbone and pegs go with it.
- (c) the sideburn lock's foot (width MEASURED above).
- Strands' contrast under the sheet's (MEASURED); the rough strands' relief is fainter than c6's in the game's light.
- Rough brows' inner end (MEASURED above).
- UNKNOWN: how any of this reads to the blind reader.


## c8: the hair's colour by the tint; the seat against V1 through room.v1; a record that says what the page gave

Code commit: 6e9c7639. Proof pictures: 6 px/mm, 24 samples, the head's own camera and light.

| Picture | What |
|---|---|
| `c8.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c8.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c8.rough.front.3x.jpg` | the same, rough head, front |
| `c8.rough.side.3x.jpg` | the same, rough head, side |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c8.film.measure.json` and `c8.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 18.3 | 19.1 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 17.3 | 16.1 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.49 | 0.43 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.49 | 0.53 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 3 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 12.7 | 13.5 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 24.2 | 22.2 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 19.7 | 15.7 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.2 | 3 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 18.7 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 6 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 175.7 | 175.7 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 7.5 | 7.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -11 | -11.3 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1.6 | -2 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 4.2 | 6.3 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 108.8 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 31.5 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 108 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 26.2 | 24.3 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.3 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.7 | 22.3 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 10182 + 704 = 10886 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29679 | 30,000 |
| Film file: bytes | 9129988 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1154 + 200 + 60 + 60 = 1474 | 1,487 |
| Rough: hair + fringe + brows, triangles | 1994 + 256 + 88 + 88 = 2426 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13828 | 14,000 |

Samples in c8: all four pairs and the seat-angle proof-light picture (`c8.rough.seat-angle.proof-light.3x.jpg`) at 24 samples. The shapes are c7's: the film file has c7's size to the byte (9,129,988) and c7's counts; only the hair's and the fringe's colour moved (MEASURED: the counts; STATED: no shape was edited).

### What changed in c8 (B923 (1) and (2))

- The hair's colour by the tint alone. `strand_picture` now also sets `STRAND_GAIN["hair"]`, three numbers (red, green, blue), which the head's `hair_colour("hair")` multiplies the points' colour by; it is used for the hair and the fringe. The brows ask under "brow" and get the old single number, so they are not changed. The tint picture itself stays grey (one picture serves hair, fringe and brows). The numbers are `strandPicture.colour.hairTimes` [1.57, 1.81, 2.25] in hair.json. None of the head's files is edited.
- One more number, said plainly because B923 asks for "film and rough from one tint": `strandPicture.colour.roughHairTimes` 0.8 multiplies all three on the rough head only. With the film's three numbers alone the rough hair read 97.3, 74.6, 73.6 in its mask against F3's 87.4, 67.5, 66.8 (red 9.9 over, outside the 8), because the rough normal is flatter (c7) and shades the grooves less. It is one grey factor: the hue's three numbers are the film's. If the lead wants strictly one tint, taking this key out puts the rough head back to 97.3, 74.6, 73.6.
- The record's writer (B923 (2)): `tools/game_still.mjs` draws the game's-light stills from now on. Its record holds `asked` and `given` apart; a fallback the page prints ("preset=X is not usable; using Y", "view X does not exist; drew Y") is parsed into `given.preset` / `given.view` and `given.fellBack`, and every line the page wrote that is not a 404 is kept in `pageSaid`. MEASURED by asking for `night.open` on purpose: `c8.record-writer.fallback-test.record.json` says asked night.open, given night.later, with the page's own line. The stills of c5, c6 and c7 stay as they are: what night.later gives (their records say night.open, which was only what was asked).
- `tools/hair_colour.py` takes `--tier`; `tools/seat_colour.py` is new (below); `tools/build_on_mesh.py` writes its looking file so that the head's proof camera can draw it (for B923 (4); not yet drawn in this commit).

### The hair's mean colour under the proof light (B923 (1); MEASURED, `tools/hair_colour.py`, `c8.hair-colour.json`, `c8.rough.hair-colour.json`)

8-bit sRGB means, R, G, B, in the one mask of c7's section (hair on the sheet's copy AND on my render, 40 mm or more over the eye line, without the forehead's window, shrunk 4 px).

| Where | Pixels | F3 in that mask | Mine | Mine less F3 | Bar: within 8 |
|---|---|---|---|---|---|
| Film head, c7 af0ab4d1 (24 samples) | 462,684 | 87.5, 67.6, 66.9 | 69.5, 50.6, 46.3 | -18.0, -17.0, -20.6 | NOT MET |
| Film head, c8 | 459,475 | 87.5, 67.6, 66.8 | 87.3, 67.2, 66.3 | -0.2, -0.4, -0.5 | MET |
| Rough head, c7 (`c7.rough.hair-colour.json`, measured now on c7's renders) | 458,488 | 87.4, 67.5, 66.8 | 77.3, 56.6, 51.5 | -10.1, -10.9, -15.3 | NOT MET |
| Rough head, the film's three numbers alone (not committed; from that run's printout, its renders were drawn over by the next run) | not kept | 87.4, 67.5, 66.8 | 97.3, 74.6, 73.6 | +9.9, +7.1, +6.8 | NOT MET on red |
| Rough head, c8 (with 0.8) | 458,439 | 87.4, 67.5, 66.8 | 87.3, 67.3, 66.3 | -0.1, -0.2, -0.5 | MET |

The grooves' contrast did not fall (the fault table above): film 17.3, rough 16.1 against c7's 13.7 / 13.9; the sheet's is 18.8, so the aim is still NOT MET by 1.5 / 2.7.

### The game's light: V1's own hair against the rough head from the seat through room.v1 (B923 (1), (2); MEASURED, `tools/seat_colour.py`, `c8.seat-colour.json`)

The still: `node pipeline/look/bench/donnie_hair/tools/game_still.mjs --join /tmp/join --head <donnie-head.rough.glb> --view room.v1 --preset hand.whole --seed 42 --tier rough --format 1280x720 --frame 2000 --out <png>`, on a worktree of agent/whole-game at a9ddf406 with only Donnie's rough head file swapped (the tree's own file is put back afterwards; nothing committed there). This is the light's owner's call (`tools/seat-4bars.py`, `kit/notes/seat-4bars.md`, agent/wrap-and-salhand-trials 6cbf4b85, STATED by him at 10:57 AM MT). The page printed no fallback on these stills (their records' `given`).

Two readings on each picture: mine, a hand-set shape wholly inside the hair of the roll's top (mean R, G, B and red over blue; V1 6,602 px, seat 1,789 px); and the light's owner's box (the brightest 1 in 100 of luma), so that my row sits beside his. V1 is a copy in `/tmp/`; the approved file is not opened for writing. The shapes are drawn on `c8.seat.room.v1.shapes.jpg` (V1, c7, the film's numbers alone, c8).

| Picture | My shape: mean R, G, B | Red over blue | Off V1 in 100 (R, G, B) | His box: brightest 1 in 100 | Off V1's 131.1 |
|---|---|---|---|---|---|
| V1 (copy), Donnie's hair | 70.1, 44.3, 45.7 | 1.53 | - | 131.1 | - |
| c7 af0ab4d1 (`c7.rough.seat.room.v1.jpg`) | 79.5, 41.1, 27.2 | 2.92 | +13.4, -7.2, -40.5 | 131.2 | +0.1 |
| F3's tint, rough not dimmed (not committed) | 102.5, 58.2, 43.8 | 2.34 | +46.2, +31.4, -4.2 | 159.8 | +21.9 |
| c8 (`c8.rough.seat.room.v1.jpg`) | 90.8, 50.9, 37.9 | 2.40 | +29.5, +14.9, -17.1 | 149.4 | +14.0 |

Read so (MEASURED): the tint that meets F3 under the proof light leaves the seat's hair 29.5 in 100 over V1's on red and 17.1 under on blue; green is 14.9 over. That is more than 15 on two channels, so by B923 (1) both rows went to the light's owner and to the lead and the colour is changed no further. Before the tint (c7) the seat's blue was 40.5 under V1's with red 13.4 over: the page's light and grade turn the hair red (red over blue 2.9 at c7, 2.4 at c8, against V1's 1.5) whatever the tint. F3's hair under the proof light and V1's hair are not one colour either: F3 87.5, 67.6, 66.8 (red over blue 1.31) against V1's 70.1, 44.3, 45.7 (1.53), in different lights. UNKNOWN: which of the two the lead takes as the hair's aim in the game.

### The bars in c8, each said (MEASURED numbers from the table above; film / rough)

| Bar | Sheet | c8 | Said |
|---|---|---|---|
| Hair's colour under the proof light, each channel within 8 of F3's | 87.5, 67.6, 66.8 | 87.3, 67.2, 66.3 / 87.3, 67.3, 66.3 | MET (rough with its own 0.8, said above) |
| Seat's hair within 15 in 100 of V1's on every channel | 70.1, 44.3, 45.7 | 90.8, 50.9, 37.9 | NOT MET (red +29.5, blue -17.1); rows sent, nothing more changed |
| 1 strands: grooves per 100 reader px | 16.5 | 18.3 / 19.1 | NOT MET |
| 1 strands: contrast of the grooves | 18.8 | 17.3 / 16.1 | NOT MET by 1.5 / 2.7 (c7 13.7 / 13.9) |
| 1 strands: spread of the spacing | 0.49 | 0.49 / 0.43 | film equal, rough 0.06 under |
| 1 strands: spread of the depth | 0.46 | 0.49 / 0.53 | film 0.03 over, rough 0.07 over |
| 2 fringe: locks | 8 STATED by the reader; the tool counts 6 tips on the sheet | 8 locks built; the tool counts 3 / 4 tips | NOT MET by the tool's count |
| 2 fringe: tip width 3 mm above the tip | 9.8 mm | 12.7 / 13.5 | wider than the sheet's by the tool |
| 3 brows: thickness, median | 18.7 / 22.3 px | film 19.7 / 20.3, rough 15.7 / 18.7 | as c7 (not changed) |
| 3 brows: inner end | 1.2 / 1.5 mm | film 1.2 / 2.2, rough 3.0 / 6.0 | film within 0.7 mm; rough NOT MET |
| 4 crown from the side | 170.0 mm | 175.7 / 175.7 | inside the 176.0 that B825 (2) allows |
| 4 fringe's place | -9.8 mm | -11.0 / -11.3 | 1.6 / 2.0 reader px further forward |
| 4 sideburn lock | width 29.3 mm at -12 mm; foot -28 | width 26.2 / 24.3, foot -28 / -26 | width NOT MET by 3.1 / 5.0 mm ((c), not yet done) |

### What stands open after c8

- B923 (4): one picture of the stand-in skull's result from the front and the side.
- (b) the film mullet's lower-lock patch and the hair's ends beside the neck in the front view; the rough tail's herringbone and pegs.
- (c) the sideburn lock's foot.
- The seat's hair against V1's (the rows above), with the light's owner and the lead.
- UNKNOWN: how any of this reads to the blind reader.


## c8a: one picture of the stand-in skull's result (B923 (4)); no change to hair_build.py or hair.json

Code commit: 43aa6b5f. The head files are c8's (6e9c7639), not built again.

| Picture | What |
|---|---|
| `on_mesh.standin.film.front-side.jpg` | the stand-in skull with my film hair, fringe and brows laid on it by `tools/build_on_mesh.py --mesh`, left front, right side; drawn by the head's `render_proofs.py` with `shots.json`'s camera and light through `tools/render3x.sh` at 4 px a mm (twice the proofs'), 16 samples; `.record.json` beside it |

- The stand-in is the one of c7's section: the head's rest skin made 4% larger, smoothed, thinned to a third, written in metres 0.3 m aside and 1.2 m up, read back through a frame file. It is not a foreign skull: its ear, forehead and nape lie about where his do. So this picture shows that the route runs and draws, not how the hair would sit on a skull of another shape (UNKNOWN until one is given).
- I looked at the picture before putting it here: it holds the stand-in skull with the hair, the fringe and both brows on it (STATED by eye). The looking file carries the points' colour and the tint as a colour picture, not the head's materials, so its colours are not the head's and are not to be compared.
- What is seen (STATED by eye, not a score): the hair closes against the forehead and the temple with no gap in either view; the ear comes through the hair's ear hole; the lock in front of the ear is there; the brows lie on the brow ridge; the fringe hangs in front of the forehead as on his head; the tail's lower skirt is the same separate row of tips as on his head ((b), not yet done).
- How it sits, MEASURED (`build_on_mesh.py` now prints `sits`: each point's distance from the skull on its outward side, `on_mesh.standin.json`; the same on the head's own rest skin in `on_mesh.check.json`):

| Piece, film | On the stand-in: points under the skin by over 1 mm / deepest / median off / furthest off, mm | On the head's own rest skin |
|---|---|---|
| hair | 419 / 22.3 / 19.7 / 97.7 | 415 / 11.6 / 24.1 / 102.6 |
| fringe | 7 / 3.0 / 13.1 / 23.3 | 8 / 3.3 / 13.4 / 24.5 |
| each brow | 0 / 0.8 / 2.5 / 3.0 | 0 / 0.8 / 2.5 / 3.0 |

  Rough: hair 177 / 24.7 / 18.0 / 99.1 (own skin 161 / 15.4 / 23.2 / 103.9); fringe 1 / 1.5 / 13.5 / 22.3 (4 / 2.0 / 13.6 / 23.5); each brow 0 / 0.8 / 0.8 / 3.0 (the same).
  Read so: the hair's points that lie under the skin are its tucked edges (about as many on both skulls); on the 4% larger stand-in the hair stands 4.4 mm less proud at the median and its deepest tucked point is 22.3 mm under against 11.6, because the crown, the ear hole and the hairline loop are hair.json's numbers and did not grow with the skull. That is the list B905 named to be measured again on a new skull.
- `build_on_mesh.py --check` run again after the change: the same point counts, the same faces, furthest apart 0.0 mm (MEASURED, `on_mesh.check.json`).

## c9: the mullet's lower locks as fat round-ended locks on the lump; the ends beside the neck; the rough tail (B905 (b))

Code commit: b236138a. The built hair stops here by ruling B972 (4) and B981: Brandon's own head of Donnie replaces the built one. What follows is in `tripo/RECORD.md`. Proof pictures: 6 px/mm, 24 samples, the head's own camera and light.

| Picture | What |
|---|---|
| `c9.film.front.3x.jpg` | left F3 rest panel (copy), right my hair, fringe and brows on the film head, front |
| `c9.film.side.3x.jpg` | left P3 profile panel (copy), right the same film head, side |
| `c9.rough.front.3x.jpg` | the same, rough head, front |
| `c9.rough.side.3x.jpg` | the same, rough head, side |

Each picture has a `.record.json` beside it (camera, light, samples, box). The measurements are in `c9.film.measure.json` and `c9.rough.measure.json`.

### The four faults (MEASURED, `tools/measure.py`)

| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |
|---|---|---|---|---|
| 1 strands: grooves per 100 reader px across the crown | 16.5 | 18 | 18.1 | 22.6 |
| 1 strands: contrast of the grooves in that strip (spread of brightness, of 255) | 18.8 | 17.3 | 16.3 | 7.3 |
| 1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced) | 0.49 | 0.47 | 0.43 | - |
| 1 strands: spread of the grooves' depth over its mean | 0.46 | 0.49 | 0.51 | - |
| 2 fringe: locks counted (tips of the lower outline) | 6 | 3 | 4 | 7 |
| 2 fringe: tip width 3 mm above the tip, median, mm | 9.8 | 12.7 | 12.2 | 3.7 |
| 2 fringe: tip width 6 mm above the tip, median, mm | 19 | 47.2 | 21.4 | 6 |
| 3 brow, left of the picture: thickness, median, reader px | 18.7 | 19.7 | 15.7 | 28 |
| 3 brow, left of the picture: thickness, thickest, reader px | 22.3 | 21.7 | 20 | 33 |
| 3 brow, left of the picture: inner end reaches 80% of its thickness after, mm | 1.2 | 1.2 | 3 | 1.7 |
| 3 brow, right of the picture: thickness, median, reader px | 22.3 | 20.3 | 18.7 | 28.3 |
| 3 brow, right of the picture: thickness, thickest, reader px | 30.3 | 22 | 20.3 | 35.7 |
| 3 brow, right of the picture: inner end reaches 80% of its thickness after, mm | 1.5 | 2.2 | 5.3 | 2.2 |
| 4 crown: height over the eye line, mm | 170 | 175.7 | 175.7 | 180.5 |
| 4 crown: mine less the sheet's, side reader px (0.765 mm) | - | 7.5 | 7.5 | 13.7 |
| 4 fringe: its front, mm behind the forehead's front (minus = in front) | -9.8 | -11 | -11.2 | 2.5 |
| 4 fringe: mine less the sheet's, side reader px (plus = further back) | - | -1.6 | -1.8 | 16.1 |
| 4 roll: its front, mm behind the forehead's front | 5.5 | 2.8 | 8.7 | -0.3 |
| 4 sideburn lock at 0 mm: front edge, mm behind the forehead's front | 109.9 | 107.1 | 109 | 113.1 |
| 4 sideburn lock at 0 mm: width, mm | 33.8 | 38.3 | 27.2 | 20.5 |
| 4 sideburn lock at -12 mm: front edge, mm behind the forehead's front | 110.4 | 107.8 | 109.6 | - |
| 4 sideburn lock at -12 mm: width, mm | 29.3 | 26.3 | 24 | - |
| 4 sideburn lock at -20 mm: front edge, mm behind the forehead's front | 111.9 | 108.1 | 110.1 | - |
| 4 sideburn lock at -20 mm: width, mm | 24.3 | 23.8 | 22 | - |
| 4 sideburn lock: lowest row that has it, mm over the eye line | -28 | -28 | -26 | -22 |

### Counts against the budget (MEASURED, `counts.json`, checked by `hair.test.mjs`)

| Count | Got | Most |
|---|---|---|
| Film: hair plus fringe, points | 9933 + 704 = 10637 | 10,895 |
| Film: the two brows, points | 270 + 270 = 540 | 540 |
| Film file: points | 29430 | 30,000 |
| Film file: bytes | 9118692 | 9,500,000 |
| Film file: draws | 11 | 11 |
| Rough: hair + fringe + brows, points | 1160 + 200 + 60 + 60 = 1480 | 1,487 |
| Rough: hair + fringe + brows, triangles | 2021 + 256 + 88 + 88 = 2453 | 2,465 |
| Rough file: draws | 4 | 4 |
| Rough file: triangles (the head's own cap is 14,000) | 13855 | 14,000 |

Samples in c9: the four 3x pairs, the four lower pairs and the seat-angle proof-light picture (`c9.rough.seat-angle.proof-light.3x.jpg`) at 24 samples.

### What changed in c9 (B905 (b): the film mullet's lower locks and the ends beside the neck, with the rough tail)

- `_tips` in hair_build.py is written again and `lump.tips` in hair.json with it (the two files travel together). Before: a separate row of pointed tips under the lump. Now: fat locks (film 22, rough 10) laid at equal steps round the lump's outline as it was carved, each beginning under the lump's surface, coming out as a shallow wedge, following the lump down and hanging on past its lower edge to a round lobe (a half circle of 3 rows on film, 2 on rough, closed flat). The ends are asked for at -156 beside the neck and -172 in the middle of the back.
- `lump.slices`: the two lowest rows (-160, -156) are one row at -152; half width 4 mm more at -60, -68 and -80. `lump.hairline`: the last three points are [168, -70], [175, -100], [178, -200] (were [146, -70], [152, -100], [152, -200]): the mullet's front edge behind the ear is cut further back (P3).
- `tools/lower_pair.py` is new: the 3x pairs' box stops 40 mm under the eye line, so it cuts a second pair of the same renders from -20 to -200 mm and measures the ends on the sheet's copy and on the render alike (`c9.film.mullet.json`, `c9.rough.mullet.json`). `tools/hair_colour.py` now also gives the luma at the 10th, 50th and 90th hundredth and the lightest and darkest tenth's mean colour (B959 (2)).
- The colour is not touched: `hairTimes` and `roughHairTimes` are c8's.

| Picture | What |
|---|---|
| `c9.film.front.lower.3x.jpg` | left F3 rest panel (copy), right the film head, front, from 20 to 200 mm under the eye line |
| `c9.film.side.lower.3x.jpg` | left P3 profile panel (copy), right the film head, side, the same heights |
| `c9.rough.front.lower.3x.jpg`, `c9.rough.side.lower.3x.jpg` | the same, rough head |

### The mullet's lower locks and ends (MEASURED, `tools/lower_pair.py`; mm; heights from the eye line; film / rough)

The hair is told by the same mask as the other measurements (dark and not red), which takes the sheet's black collar for hair too: where the collar lies behind the hair the sheet's row is given as it reads and marked.

| What | Sheet | c8 6e9c7639 | c9 |
|---|---|---|---|
| Side: front edge behind the forehead's front at -100 | 171.8 | 156.8 / 158.3 | 165.0 / 163.5 |
| Side: front edge behind the forehead's front at -110 | 172.0 | 156.3 / 156.7 | 163.8 / 161.8 |
| Side: front edge behind the forehead's front at -120 | 171.3 | 153.7 / 155.8 | 159.7 / 159.8 |
| Side: front edge behind the forehead's front at -130 | 169.8 | 150.7 / 151.0 | 157.5 / 158.3 |
| Side: rear edge behind the forehead's front at -100 | 275.8 | 278.0 / 278.0 | 278.2 / 278.2 |
| Side: rear edge behind the forehead's front at -120 | 284.3 | 286.2 / 286.5 | 286.8 / 286.3 |
| Side: rear edge behind the forehead's front at -140 | 287.5 | 289.5 / 289.3 | 291.2 / 290.0 |
| Side: rear edge behind the forehead's front at -160 | 286.0 | 297.7 / 297.7 | 236.3 / 283.0 |
| Side: rear edge behind the forehead's front at -170 | 286.7 | 271.0 / 232.8 | 262.7 / 276.8 |
| Front: outer edge from the middle at -60 | 120.8 | 117.1 / 115.5 | 114.3 / 113.0 |
| Front: outer edge from the middle at -80 | 120.1 | 116.9 / 117.1 | 114.5 / 112.0 |
| Front: outer edge from the middle at -100 | 118.2 | 119.2 / 119.1 | 113.9 / 112.5 |
| Front: outer edge from the middle at -120 | 118.8 | 120.2 / 120.7 | 122.2 / 123.2 |
| Front: outer edge from the middle at -140 | 127.9 | 123.3 / 122.6 | 126.3 / 122.1 |
| Front: where the hair stops in the columns 112 to 128 mm from the middle, middle value | -159.5 (lowest -159.7, 17 columns) | -166.6 (lowest -171.5, 20 columns) / -168.5 (lowest -172.2, 19 columns) | -153.2 (lowest -155.7, 25 columns) / -148.5 (lowest -152.3, 27 columns) |

Mine less the sheet's, the range over those rows (film / rough): front edge c8 -19.1 to -15.0 / -18.8 to -13.5, c9 -12.3 to -6.8 / -11.5 to -8.3 (minus = further forward); rear edge at -100 to -140 c8 +1.9 to +2.2 / +1.8 to +2.2, c9 +2.4 to +3.7 / +2.0 to +2.5 (plus = further back); outer edge c8 -4.6 to +1.4 / -5.3 to +1.9, c9 -6.5 to +3.4 / -8.1 to +4.4.

The sheet's rear edge at -160 and -170 and its stop in the front columns are read where the jacket lies under the hair: the stop reads the hair's own dark outline and the collar's edge with it, so the sheet's -159.5 is 2 to 3 mm lower than the lobes' ends seen by eye on the picture (about -157, STATED).

### The colour under the proof light after the new locks (MEASURED, `tools/hair_colour.py`, `c9.hair-colour.json`, `c9.rough.hair-colour.json`; bar: each channel within 8 of F3's)

| Where | F3 in the mask | Mine | Luma at the 10th / 50th / 90th hundredth: F3 | Mine | Lightest tenth: F3 | Mine | Darkest tenth: F3 | Mine |
|---|---|---|---|---|---|---|---|---|
| Film head, c9 | 87.5, 67.6, 66.9 | 87.5, 67.4, 66.4 | 42.9 / 70.5 / 103.6 | 36.1 / 73.2 / 105.3 | 128.4, 106.7, 104.9 | 140.9, 107.6, 106.0 | 46.1, 30.0, 31.2 | 31.9, 25.0, 24.8 |
| Rough head, c9 | 87.4, 67.5, 66.8 | 87.1, 67.1, 66.1 | 42.8 / 70.3 / 103.5 | 38.7 / 72.2 / 103.3 | 128.4, 106.7, 104.9 | 139.6, 106.5, 104.7 | 46.1, 30.0, 31.2 | 33.9, 27.0, 26.7 |

### The numbers that are read off the skull (B943 (2))

If a generated skull for Donnie comes, three things in hair.json are measured on it before the hair is laid, because they do not grow with the skull: the crown (`lump.crown.topMm`, `lump.crown.fromMm`, with the rows of `lump.slices`, which are the lump's half width, front and back at each height), the ear hole (`lump.ear.centre`, `lump.ear.radius`, `lump.ear.fromHalfWidthMm`) and the hairline loop (`lump.hairline`, with `lump.rollEdge`).

### What is seen on the lower pairs (STATED by my eye; not a score, the blind reader's is the lead's to arrange)

- I looked at all four lower pairs before putting them here: each holds the head's lower half with the hair beside and behind the neck.
- Film: the lower edge ends in rounded lobes, lower at the back than beside the neck. Still there: the locks' beginnings show as a row of scallops at about 80 to 95 mm under the eye line in the side view, where the sheet's strands run through unbroken; two small dark marks on the side face at about -65 and -98.
- Rough: the ends are blunt, not pointed. Still there: the locks' beginnings show as peaked shapes at about 85 to 100 mm under the eye line; the lower edge reads as one level line at about -150 with one block at the back to -172; the strand picture runs in zigzags on the lump's lower part as before.
- Front, both tiers: on the bare rest skin the locks behind the neck show under the lobes beside it, where the sheet's collar and shoulders cover them.

### The bars in c9, each said (MEASURED numbers from the tables above; film / rough)

| Bar | Sheet | c9 | Said |
|---|---|---|---|
| Counts inside the budget | - | the counts table above | MET (checked by `hair.test.mjs`) |
| Hair's colour under the proof light, each channel within 8 of F3's | the colour table above | the colour table above | MET on both tiers, the tint not touched |
| (b) mullet's front edge against P3 at -100 to -130 | 169.8 to 172.0 mm | 157.5 to 165.0 / 158.3 to 163.5 | NOT MET: 6.8 to 12.3 / 8.3 to 11.5 mm further forward (c8: 15.0 to 19.1 / 13.5 to 18.8) |
| (b) rear edge against P3 at -100 to -140 | 275.8 to 287.5 mm | 278.2 to 291.2 / 278.2 to 290.0 | 2.4 to 3.7 / 2.0 to 2.5 mm further back (c8: 1.9 to 2.2 / 1.8 to 2.2): on film 0.2 to 1.7 mm further back than c8 |
| (b) outer edge against F3 at -60 to -140 | 118.2 to 127.9 mm | 113.9 to 126.3 / 112.0 to 123.2 | NOT MET at -60 to -100: 4.3 to 6.5 / 5.7 to 8.1 mm narrower (c8: from 3.7 narrower to 1.0 wider / from 5.3 narrower to 0.9 wider): worse than c8 there |
| (b) ends beside the neck against F3 | stop at -159.5 by the tool, about -157 by eye | -153.2 / -148.5 | film 6.3, rough 11.0 mm short of the tool's reading (c8: 7.1 / 9.0 mm too long) |
| 1 strands: contrast of the grooves | 18.8 | 17.3 / 16.3 | NOT MET by 1.5 / 2.5 (open: the crown strip alone, after (c), B959 (2)) |
| 2, 3, 4 | the fault table above | the fault table above | not worked on in c9; against c8 every number is within 0.3 except, on the rough head, the grooves per 100 px 19.1 to 18.1, the fringe's tip width 13.5 to 12.2 and the right brow's inner end 6.0 to 5.3 (UNKNOWN why these moved: no key of the roll, the fringe or the brows was changed) |

### What stands open after c9

- (b) is not closed by these numbers: the locks' beginnings show (both tiers), the film's upper side beside the neck is 6 mm narrower than F3's, the front edge is still 7 to 12 mm further forward than P3's. Cause of the last, STATED from the build: the lump's cut face behind the ear is laid down on the neck skin as a slope, so the realised edge lies in front of the cut line whatever `lump.hairline` says.
- (c) the sideburn lock's foot (width at -12 mm 26.3 / 24.0 against 29.3).
- The grooves' contrast on the crown strip alone (B959 (2)), kept only if the whole hair's 10th and 90th luma stay within 1.0.
- Rough brows' inner end; the fringe's tips by the tool.


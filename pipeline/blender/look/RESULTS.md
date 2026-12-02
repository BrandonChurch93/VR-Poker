# Sal, which starting head: what was measured

The newest part is on top: the session of head_builder_four (2 December 2026, 6:28 to 8:13 AM Mountain Time), then round 2's third pass (the chosen head and the hand-over), then round 2 as reviewed (`ac9e80f`), then round 1, all three unchanged. Rounds 4 to 7 (head_builder_three) have no part here: their numbers are in `git show 39da6afc:pipeline/blender/look/HANDOVER.md`.

## Session of head_builder_four (2 December 2026): the lower face from forms, the jaw, F and V, fault 18, the eyes, the cigar's ride

Every number is MEASURED (a command of this folder, the face player's test or the faces' check printed it) unless it is marked STATED or UNKNOWN. Nothing here says a face is good or finished. No mouth shape is proven by a talking clip. The base is the head of ad65ac4 (the middle row of the sheets); "now" is the full build of b4f8755 (2 min 30 s).

### The numbers, base to now

| What | Base (ad65ac4) | Now (b4f8755) |
|---|---|---|
| Film head: points, names, bytes | 17,777; 68; 7,403,016 | 17,777; 68; 7,402,392 |
| Rough head: points, names, bytes | 7,898; 53; 2,563,512 | 7,902; 53; 2,560,684 |
| Gate (`tests/faces.head.test.ts`, `tests/look.winding.test.ts`) | 8 of 8; the winding test did not exist | 8 of 8; 4 of 4 |
| Stretch p99, `jawOpen` | 3.159 | 3.08 |
| Stretch, `jawOpen` with `mouthClose` | 2.026 | 2.015 |
| Stretch, `mouthClose` alone | 10.505 | 8.76 |
| Stretch, `mouthRollUpper` / `mouthRight` / `mouthLeft` | 3.469 / 3.251 / 3.067 | 3.287 / 3.182 / 3.041 |
| Stretch, median of 65 shapes | 1.661 | 1.695 |
| Upper teeth through the skin at rest | 6 of 280, 1.15 mm | 6 of 280, 1.15 mm (kit/14 section 9 NOT met) |
| Lower teeth, tongue through at rest | 0, 0 | 0, 0 |
| `viseme_FF`: upper / lower teeth through | 9 / 4 (0.67 mm) | 0 / 20 (2.8 mm): the lower row is WORSE |
| `viseme_PP`: upper teeth through | 31, 1.96 mm | 2, 0.21 mm |
| `viseme_aa`: upper teeth through | 21, 1.82 mm | 24, 2.15 mm |
| Shapes that add points through; sum of points | 40; 792 | 40; 762 |
| `cigar_lip_line_mm` | (not read on the base) | -, -, -3.65, -3.38, -4.65, -4.87, -2.70, -0.69, 0.69, 1.29, 1.29, 0.97 |
| Faces' check, the jaw follows the loudness | 29 of 30 (lowest 0.47, median 0.702): FAIL | 30 of 30 (lowest 0.66, median 0.782): PASS |
| Chin's travel at `jawOpen` 1 (point 966) | 36.97 mm | 57.82 mm, of it 33.38 mm down (2aa71f1: 58.6 mm) |
| Lips' opening at the widest speech shape (the faces' code) | 22.96 mm | 26.81 mm (2aa71f1: 26.68) |
| Lower lip to upper teeth at the 25 F and V sounds, point to point | 4.11 to 8.33 mm, median 4.74 | 0.24 to 5.33 mm, median 0.84 (2aa71f1: 1.23 to 5.44, median 1.66) |
| Closures reached; lip-to-teeth by height | (STATED by the faces' owner: passed) | 31 of 31; 25 of 25 |
| Record: lips' gap at `viseme_aa` / `jawOpen` (clench at 1) | 24.31 / 34.34 mm | 27.01 / 33.33 mm |
| Record: lower lip to upper teeth, rest / `viseme_FF` (clench at 1) | 5.46 / 2.53 mm | 2.98 / 0.81 mm |
| The cigar at `jawOpen` 1, from the skin beside it (the face player's test) | film 2.3 mm on 2490b8d; 10.4 mm on 1db259f | film 0.0 mm; rough 1.6 mm (near 0 by the way the ride is made, see below) |
| The cigar's node from the head's origin | 20.7 mm left, 66.1 under, 46.3 in front | 24.0, 63.8, 44.2 |
| Blink: front points of an eyeball showing at 1 | 0 of 816 | 0 of 816, shut at 1.0, both heads |

The fits now (film): P: press 0.15, roll 0.05, close 0, gap -0.5 mm. F: upper lip up 0.35, `mouthRollLower` 0.3, `jawOpen` 0.1, `mouthShrugLower` 0.1.

### The outline against F1 (`measure_face.py`, the rest still; widths as shares of the height from the top to the chin)

| Row of the height | F1 | Base | Now |
|---|---|---|---|
| 0.60 | 0.725 | 0.703 | 0.706 |
| 0.65 | 0.675 | 0.703 | 0.712 |
| 0.70 | 0.669 | 0.697 | 0.712 |
| 0.75 | 0.656 | 0.685 | 0.712 |
| 0.80 | 0.688 | 0.679 | 0.693 |
| 0.85 | 0.706 | 0.673 | 0.626 |
| 0.90 | 0.713 | 0.685 | 0.558 |
| 0.95 | 0.713 | 0.697 | 0.423 |

- Gap to F1 over all rows (the tool's own line): base mean 0.018, largest 0.033; now mean 0.044, largest 0.29.
- Gap to F1 over rows 0.05 to 0.85 (worked by hand from the tool's table): base mean 0.018, largest 0.033; now mean 0.023, largest 0.080 (row 0.85).
- The lead's ruling (7:33 AM): the gap is read on rows 0.05 to 0.85. Rows 0.90 and 0.95 are his collar on F1 (STATED by eye) and are the body's to cover; the neck stays as it is.
- Feature lines (F1 / base / now): mouth line 0.659 / 0.667 / 0.672; nose underside 0.562 / 0.581 / 0.583; mouth width 0.355 / 0.203 / 0.219 (the tool reads the built mouth short: STATED).

### The head's width over its height: P1, F1, the build (asked by the lead for the body's builder; nothing was changed for it)

- The body builder's rule (`pipeline/blender/sal/shares.py` at d420c77 on agent/blender-sal), run by this builder on the copy `out/work/look/ref/P1.png`: 1.148, the same number as the body's builder. But the rows it picks are not the head. "The head's widest row" is looked for in the top 0.18 of the standing height (rows 0 to 269 of 1501) and the row found is row 269, the LAST row of that window, 310 px wide, where the collar and shoulders begin; the "neck row" is the same row. So 1.148 = 310 px (the collar line) over 270 px (0.18 of the height). Row widths on P1: the head's widest 293 px at rows 130 to 140 (the ears' level, ears in); the narrowest under it 222 px at row 240 (the jowl meets the collar); 245 px at row 250, 313 px at row 270.
- Widest row (ears IN on all three; no cigar in that row) over the height from the top to the face's lowest row: P1 1.19 to 1.22 (293 px over 241 to 246 px: the lowest row is where the jowl meets the collar; the chin's end is under the collar; a laughing face); F1 0.775 (`measure_face.py`, chin row set by hand at 0.83 of the picture; the collar hides the chin's end there too); the build 0.791 (the true chin point; base 0.789). These three do NOT read the same height: on P1 the mouth sits just above the collar (SEEN), on F1 a chin is in view under the mouth.
- A share that needs no chin, widest row (ears in) over top to the mouth line: F1 1.176, the build 1.177 (both `measure_face.py`); P1 about 1.34 (293 px over 218 px; the mouth row on P1 read by eye on the crop, a laugh with the upper lip raised: STATED, not a tool's number). `measure_face.py` did not find P1's eye or mouth line.
- UNKNOWN: whether P1's head is seen from above or tilted. The lead's ruling (7:33 AM): the head stays built to F1.

### What each step found and changed

1. The lower face (70a52f5, 09054da). The two ramps that widened the under-jaw and the neck to F1's collar rows are gone; `sculpt.forms` builds the hanging cheek, the chin's ball and dimple, the second chin with its crease and the neck's ramp as named volumes. The cheek's outward move was then cut (0.03 and 0.045 of the width to 0.01 and 0.015): `jawOpen` 3.132 to 3.08, the widths at 0.75 and 0.80 from 0.755 and 0.755 to 0.712 and 0.693. The downward hang, not the outward move, is what keeps `jawOpen`'s stretch under the base's.
2. The jaw (4369213). Cause, by measure: round 7's `carriedAsTheJaw` (2c2ff49) made the jaw's shapes the template's move times the teeth's scale, fading out under the chin: the chin travelled 36.97 mm, 58.6 on 2aa71f1. Second cause: the other shapes were carried through the sculpt's chin stretch (`mouthShrugLower` lifted point 966 by 22.55 mm; the template's own is 8.2). Mend: `sculpt.jawSwing`. A stiff fit on the lower teeth gives the swing (jawOpen 20.67 degrees, worst fit 2.56 mm); below the lips the jaw's shapes follow it and the other shapes move as the template's times the teeth's scale. Tried and not kept: `jawOpen` carried through the whole sculpt (stretch 4.95, pair 3.561).
3. F and V and the lips' opening (4991aca). Cause: `sal_cigarClench` (at 1 in those frames) pushed the middle of the lower lip down 9 to 11 mm. The mouth's corner had moved 2.7 mm inward with the rest shape, the cigar with it (21.4 mm from the middle, 24.07 on 2aa71f1), and the cigar's axis lay 3.5 mm under the lip line. Mend: `cigar.acrossFromMiddleM` 0.0241 and `cigar.axisOnTheLipLine`. The opening: `jawOpen` opens the lips 33.23 mm (38.74 on 2aa71f1), so `speechJawShare` 1.19 multiplies jawOpen's share in the speech recipe (this builder's own choice; the lead let it stand as a means).
4. Fault 18, the dark tick beside the nose under the eye (22f27c0, 7a9eba8, b102d6e). First trace: 8 sliver triangles at the lower lid's edge from the thumb marks (rows 0.099 mm apart where 0.561 is usual); mended, the tick was still SEEN. The cause: the groove under each bag (`lateOps`) began at its full 4.5 mm depth at its inner end, on the nose's side wall. Shown by turning the nose-to-mouth fold off (tick still SEEN) and by fading the groove's ends (tick NOT SEEN at 5 times the size; a faint groove still SEEN). With the larger pouch of the eyes' step the tick came back at a 9 mm fade and was NOT SEEN at 16 mm.
5. The eyes (b102d6e). Upper lid's roll 7 to 9 mm out; pouch 10.5 to 14 mm out and 8 to 9 mm tall. `eyeBlinkLeft` stretch 2.676 to 2.635; `eyeLookDownLeft` 2.989 to 2.83. A deeper groove (6 mm, 4 mm wide) brought fault 18 back: not kept. No count changed; no highlight mesh.
6. The cigar's ride (b4f8755). After step 3 the ring of lip points the cigar rode on held both lips: the ride was half the lower lip's move and at `jawOpen` 1 the film cigar ended 10.4 mm from the skin beside it. Now `cigar.rideFromNearestSkinPoints` 24: the ride is the mean move of the 24 skin points nearest the cigar's surface, on each head by itself. Film ride at `jawOpen` 1: (0.0, -20.8, -13.3) mm (Y up, +Z front); rough (0.0, -12.2, -7.3). The face player's test reads the same 24 points: its number no longer checks the ride from outside. Tried and not kept: the ring cut to the lower lip alone (film 4.1 mm, rough 15.1 mm, the gate failed on the rough head).
7. What stands in the mouth's opening (rays from the front on the film head's points, the cigar left out, 4 mm apart; the place a ray first meets is given as its y: 0 is the head's middle, the front is negative, and the lips' skin beside the opening stands at y -15 to -41 mm). At `jawOpen` 1 with the clench at 1, on b4f8755 (70 rays, 6 to 30 mm left of the middle, 64 to 100 mm under the eye line): 65 meet the GUMS mesh first (the lower gum's front at y +4 to +21 mm at 92 to 100 mm down; above it the gum mesh's far wall at y +59 to +84), 5 meet the skin of the lips' edge, none the tongue or the mouth's dark inside. So the pale pink piece that reviewers named in the hole under the cigar is most likely the gums (the gum's clay colour is pink: STATED; that it is what the reviewers saw is not MEASURED). First mend (7b7dcd4): the lower gum goes with its row of teeth (`look.json` `mouthPartsShiftM.gums_lower`, 8 mm down and 3 mm back, as the row). Before, at rest, the lower gum's front stood up to 6.0 mm above the lower teeth's top edge at the middle; now its top is 3.7 mm under that edge and 4.2 mm behind the teeth's front. At the shapes of the reviewers' frame 131 (`viseme_aa` 0.702, `jawOpen` 0.05, `viseme_I` 0.05, frowns 0.318, clench 1; 6 to 38 mm left of the middle): before, the gum was met first across the opening, its front at y -8 to +26 mm in the lower three rows, and the lower teeth on 3 rays; now the lower teeth are met first on 9 rays (y -12 to +15), the gum's front at y +6 to +11 on 4 rays above them, and above that the gum mesh at y +15 to +84. Still open: over most of the opening a ray meets the gum mesh's far wall (y +48 to +84), not the mouth's dark inside. SEEN on the laugh's still after the mend: the pink slab inside the mouth sits lower; a small pale piece under the cigar's lower edge, between the cigar and the lower lip, that was not SEEN before. Whether reviewers still see a hole is UNKNOWN.
7b. The cigar's ride read from outside (7:54 AM; the manager's word: the test that reads the ride's own 24 points does not prove the ride). The 260 points of the cigar's mesh, moved by the file's `rideM`, against the nearest place on the skin, clench at 1; film now / film before the ride was changed (b102d6e) / rough now / rough before, mm: `jawOpen` 0: 0.29 / 0.29 / 0.22 / 0.22; 0.25: 0.42 / 1.04 / 0.82 / 1.24; 0.5: 1.60 / 3.44 / 3.28 / 3.81; 0.75: 2.73 / 7.33 / 6.91 / 6.03; 1: 4.70 / 10.06 / 9.66 / 8.28; `viseme_aa` 1: 3.85 / 7.47 / 7.29 / 6.32; `viseme_O` 1: 4.41 / 1.27 / 4.95 / 3.85; `viseme_U` 1: 2.39 / 1.93 / 2.17 / 1.37. Cigar points in the flesh on the film head now: 11 at `jawOpen` 0 (deepest 11.51 mm in; the same before), 4 at `viseme_O` 1 (8.73; none before), 6 at `viseme_U` 1 (12.44; 6.20 before). So the film cigar is nearer the skin than before at every `jawOpen` and at `viseme_aa`, and is NOT at 0: 4.70 mm at `jawOpen` 1. The rough head's cigar is farther than before at `jawOpen` 0.75 and 1, `viseme_aa` and `viseme_O`: the lead's bar for the rough head is not met by this measure. The table, its rule and its limits are in HANDOVER.md, step 0.
8. The teeth through the lips: not mended. At `viseme_FF` the 20 points are the front faces of the lower front teeth (72.7 to 80.5 mm down, within 7.5 mm of the middle). At rest the 6 points are the top row (the roots' edge, 55.1 mm down) of the upper front teeth, in the upper lip's inner wall. One try, not kept: rolls 0.0 and 0.15 allowed in the F's fit gave lower teeth 0 and upper 4 (0.27 mm) at `viseme_FF`, but the F and V distance went to 3.99 to 5.45 mm, median 4.86.

### What reviewers named on stills of this head (STATED by the lead, 7:33 and 7:40 AM; not this builder's finding)

On D1.79, builds of 2490b8d and 1db259f: a dark hole under the cigar at the widest frames (49, 131, 174, 178) with a pale piece in it; at frame 68 a folded, rolled-out lower lip with a lobe beside the cigar; a square dent under the lower lip at frames 52, 63, 87, 167, 170, 174. The ride (step 6) was changed after those stills; whether the hole is still there on stills of the tip is UNKNOWN.

### Seconds

The one command 149 to 162 s; a quick build with exports and the teeth table 45 s; the gate 1 to 2 s; the faces' check 5 s; the measure 2 s; a sheet 3 s.


## Round 2, third pass: the chosen head alone, and the hand-over

This part written 4:24 AM Mountain Time, Dec 2, 2026. The starting head is chosen (decision B40): `ict_facekit`. From 4:06 AM the builder worked on that head only; the other head's last record is commit `aa3915b` (its script, files and numbers are as they were there; `pipeline/blender/sal/sal.json` has since been tuned for the chosen head and no longer rebuilds the other one as it was). Every number is MEASURED unless it says STATED; what a still shows is SEEN, by the builder alone: a fault is closed only by a fresh reviewer. No number here was made with a voice file's letter times (kit/addenda/009, section 4, does not apply).

### The one command

From the root of a fresh clone, on Linux with python3 (and node and npm for the three.js check):

```
pipeline/blender/look/rebuild_all.sh --only=ict_facekit
```

It installs Blender into `.tools/blender`, fetches the template into `.tools/templates`, copies F1 and P1 into `out/work/look/ref/`, builds the head with every still and both exports, measures stretch and the teeth-and-tongue table, and runs `check_glb.py` and `check_three.mjs`. MEASURED on this machine (4 cores, 7 GiB, no graphics card) with Blender and the template already in place: exit code 0, 145.35 s for the build, about 150 s for the whole command by the clock. UNKNOWN: the time of the two downloads on a fresh machine (not timed in round 2). It writes `out/work/look/ict_facekit/`: `sal-head.film.glb`, `sal-head.rough.glb`, `record.json` (every number below), `stills/`; the checks' text is under `out/work/look/chk/ict_facekit/`. Without `--only` the same script builds both heads and the review sheets, as in the second pass.

A quick look while tuning (about 20 s, 16 samples, four preset stills only):

```
.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit out/work/try --stills=presets --samples=16
```

### Where each thing is set

| what | file | key |
| --- | --- | --- |
| the four presets (which units, how much) | `pipeline/blender/sal/sal.json` | `presets` (`neutral`, `open laugh`, `scowl`, `sceptical side-eye`) |
| what the rest face holds of the template's own units (lid over the iris) | `sal.json` | `restMix` |
| how one unit is bent for Sal (brow drop, brow lift, squint, smile, sneer, lower-lip shrug) | `sal.json` | `shapeOps` |
| the masses: skull, jowls, chin, nose, ears, lips, lid hood, bags | `sal.json` | `sculpt.dome`, `sculpt.ops`, `sculpt.lateOps` (after the stiff eye region), `sculpt.eyeScale`, `sculpt.eyeSetBackM` |
| brows and hair fringe (reliefs on the rest surface) | `sal.json` | `sculpt.reliefs` |
| teeth (count, height, width, how much smaller the lower row is) | `sal.json` | `teeth` (`perJaw`, `heightM`, `widthShare`, `lowerShare`, `boxy`, `archShare`) |
| tongue (size and place) | `sal.json` | `tongue` |
| cigar and the clench shape `sal_cigarClench` | `sal.json` | `cigar` |
| the 15 speech shapes, each a mix of the head's units plus the builder's two tongue moves | `pipeline/blender/look/speech_from_units.json` | `mixes` (one row per `viseme_*`), `tongue` (`tipLiftM`, `backLiftM`, `outM`, `pastTeethM`) |
| the template's own facts, and the lower row set lower for this template | `pipeline/blender/look/look.json` | `templates.ict_facekit` (`mouthPartsShiftM.teeth_lower`) |
| shapes measured together | `look.json` | `stretch.mixes` |
| camera, light, clay, sizes of the stills | `look.json` | `render`, `frame` in `sal.json` |

### Numbers of the chosen head as it is now

| file | head points | budget | shapes | MB | limit MB | check_glb.py | check_three.mjs |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| sal-head.film.glb | 17777 | 30000 | 68 | 7.31 | 10 | PASS: all 1 files carry all 68 shape names on the head | PASS: three.js finds every shape by name in every file |
| sal-head.rough.glb | 7903 | 8000 | 47 | 2.48 | 10 | PASS: all 1 files carry all 47 shape names on the head | PASS: three.js finds every shape by name in every file |

The rough head carries the 15 speech shapes and the shapes the presets use (47 names), checked against a config that lists those names; the film head carries all 68, checked against the repo's names for this man.

Surface stretch, film head, each shape alone at value 1: 67 shapes move the skin; median p99 1.654; 63 of 67 over 1.25. The five worst: mouthClose 12.732, mouthRollUpper 3.308, jawOpen 3.256, mouthRight 3.133, mouthLeft 2.977. (First pass, `ac9e80f`: median 1.593, 63 of 67 over 1.25, worst mouthClose 12.393.)

`mouthClose`: alone 12.732 now (12.393 on the first pass); `jawOpen 1 + mouthClose 1` 3.309 now (3.4 on the second pass), largest triangle 39.775, farthest point 44.2 mm. How the shape is meant to be used (STATED, from the ARKit set it belongs to): it is never driven alone; it shuts the lips over a jaw that `jawOpen` has opened, so its number alone is the lips pulled through a jaw that has not moved and is not a fault of the head. The number to judge it by is the mix. `numbers.md` now prints both side by side with this line (`make_sheets.py`).

Seconds of this build: build_native 2.08, stretch 0.53, through 2.52, objects 0.36, stills_presets 13.31, stills_eyes 24.01, stills_speech 47.8, stills_through 12.37, stills_stretch 26.38, export_film 0.6, export_rough 2.28, rough_stills_presets 13.11, total 145.35.

### Teeth and tongue inside the flesh, shape by shape (kit/14, sections 3 and 9)

How it is measured (`build_head.py --through`, table `through` in `record.json`): for every shape alone at value 1, a ray is cast straight to the front from every point of the upper teeth, the lower teeth and the tongue; a point is counted when the ray crosses the soft surface (skin and the inside of the mouth) an odd number of times, which means the point sits inside the flesh of a lip or a cheek. Points counted at rest are taken off, so a row says what the shape alone adds; the depth is the distance from the deepest such point to the nearest soft surface.

What the measure cannot yet be trusted for (STATED): at rest it counts 81 of 280 points of the upper teeth (deepest 11.02 mm), 14 of 280 of the lower teeth and 0 of 108 of the tongue. UNKNOWN whether those upper teeth are truly sunk in the gum and lip at rest or whether the template's soft surface is open there and the count is wrong. `jawOpen` alone adds 110 points of the upper teeth although the upper teeth do not move with the jaw: either the soft surface moves over them or the count flips where the inside of the mouth is open; this is why the table is a first measure and not yet a gate. Eyeballs against lids are not in the measure. A point inside the flesh is hidden from the camera; a point that shows through the outer skin would be a SEEN fault, and none is SEEN in the four crops.

45 of 68 shapes add at least one point. The rows the reviewers asked about, and the shapes used most:

| shape alone at 1 | upper teeth points | lower teeth points | tongue points | deepest mm |
| --- | ---: | ---: | ---: | ---: |
| viseme_TH | 29 | 0 | 0 | 1.43 |
| viseme_FF | 43 | 107 | 24 | 10.09 |
| viseme_DD | 23 | 0 | 0 | 1.02 |
| viseme_nn | 22 | 0 | 0 | 0.78 |
| viseme_kk | 23 | 0 | 0 | 1.22 |
| viseme_RR | 43 | 0 | 0 | 4.38 |
| viseme_aa | 63 | 0 | 0 | 4.43 |
| viseme_E | 17 | 0 | 0 | 1.3 |
| viseme_O | 69 | 0 | 0 | 7.74 |
| jawOpen | 110 | 6 | 0 | 6.39 |
| mouthClose | 0 | 18 | 0 | 2.45 |
| tongueOut | 0 | 0 | 10 | 6.01 |

The four worst, kept as crops `stills/through_1.png` to `through_4.png`: mouthRollLower (214 points, 13.63 mm), viseme_FF (174 points, 10.09 mm), mouthLeft (99 points, 8.61 mm), mouthRight (100 points, 8.52 mm). SEEN on the four crops: no tooth and no tongue shows through the outer skin; in FV the upper row shows between the lips and the lower lip covers the lower row.

What this says of the two cases the reviewers could not rule out: TH adds no tongue point (0) after the tongue mend below; FV adds 107 points of the lower teeth and 24 of the tongue, up to 10.09 mm deep: the rolled-in lower lip (`mouthRollLower`, the worst single shape) passes over and into the lower row. That fault is true by this measure and is NOT mended.

Minutes of the builder on the chosen head alone, from the lead's mail of 4:06 AM to the sheet sent at 4:25 AM: 19 (MEASURED from the two times; no other head was worked on in them).

### What the third pass mended, with the still that shows it (SEEN by the builder; for fresh reviewers to close or keep)

Sheet (made by `before_after_sheet.py`, sent to the lead at 4:25 AM; `out/` is not in the repo): `out/work/look/sheets3/chosen_head_before_after.png` and `.jpg` (F1 on top, the head of `ac9e80f` as reviewed at 3:55 AM in the middle, the head now at the bottom; same camera and light). Stills are under `out/work/look/ict_facekit/stills/`.

1. (a) Rest, `preset_1.png`: the upper lid crosses the top of the iris and a bag line sits under the eye (`restMix` eyeBlink 0.1, eyeWide 0; bags and groove in `lateOps`). Before: a round stare with the whole iris.
2. (a) Side-eye, `preset_4.png`: both eyes open and narrowed, both turned to his right; no eye is shut, so the smeared shut lid is not in the panel (mended in the pass of 3:59 to 4:06, kept).
3. (a) Laugh, `preset_2.png`: some iris shows in each eye (before: pale slits with none).
4. (b) Scowl, `preset_3.png`: the mouth is shut in a downward arc, no teeth and no gum; the brows slant down toward the nose (`browDown*` in `shapeOps`; `scowl` has no `mouthUpperUp`).
5. (c) Laugh, `preset_2.png`: 14 teeth to a jaw in place of 10, lower and closer together; the lower row is set 8 mm lower and is smaller (`lowerShare` 0.7), and no lower tooth shows beside the cigar.
6. (d) All four: the cigar is 29 mm across (before 20), tips down and forward, and enters the lips 26 mm in from the corner.
7. Masses, `preset_1.png`: the jowls are wider than the temples; the dome is narrower (0.89); the ears are smaller and closer to the head; the nose ends lower.
8. A fault of the third pass itself, found and mended: with the lower row set lower the tongue went down with it and no tongue showed in TH. The tongue now keeps the jaw's height (`build_head.py`, where `tongueOut`, `tongueTip` and `tongueBack` are made). SEEN, `speech_units_viseme_TH.png`: the tongue lies between the rows again.

### What is not mended (SEEN on the same stills unless it says otherwise)

1. (a) The laugh's top lid is a flat arc, not F1's crescent; the eyes show less iris than F1's.
2. (a) Eyes closed (`eyes_2_closed.png`): a thin dark line where the lids meet; a sliver of eyeball still shows on his right eye. A short dark nick sits at the nose end of the bag line under his right eye in every eye still.
3. (c) The teeth are still separate blocks with a dark gap between each, not a soft band partly under the lip. A dark crease still runs from the inner eye corner toward the nose wing in the laugh.
4. (d) The lips do not wrap the cigar: its inner end shows as a wedge where it enters the mouth. The lips are fuller than before by a small amount only; the lower lip does not push up as F1's does. The cigar is still shorter and less tipped than F1's.
5. Inside the mouth: the box with upright side walls and the paler wedge at one corner of AA were not touched. The lower row is now narrower than the upper and sits lower, and is not seen in the speech stills; UNKNOWN whether a real voice line needs it seen. The upper teeth are still mostly under the lip at the widest opening.
6. Speech marks: NL and TD show the tongue filling the gap behind the upper teeth (`speech_units_viseme_nn.png`, `_DD.png`) but no distinct tip, and the two look alike; KG shows a paler raised tongue (`_kk.png`); R differs from them by rounder, narrower lips only (`_RR.png`). UNKNOWN whether a blind reviewer can now tell them apart: not reviewed.
7. FV: the lower row inside the rolled lower lip, as measured above.
8. Brows: a corner at the top of each arch and ragged edges; F1's are even wedges with combed strands.
9. Masses: no distinct second chin and no ball of a chin; the dark side stripe still runs upright at each temple; the nose is still a wide wedge without F1's long hanging bulb; the ears are still lower than F1's; the crown is smooth, not lumpy.
10. The rough head (`rough_preset_*.png`, the four presets only): a dark nick in one brow in the side-eye.
11. UNKNOWN: how the head reads under the scene's own light; every still is plain clay under one key light.

### Next steps for a fresh faces builder, toward the look sample of Phase 3

1. Run the one command; open `out/work/look/ict_facekit/stills/`; read `README.md` in this folder for every option. For a before-and-after sheet under F1 (the one sent to the reviewers of this pass) run `before_after_sheet.py`; its first lines say how the earlier head is built from its commit.
2. Trust the pass-through measure before using it as a gate: render a cut through the mouth at rest (a camera from the side with the near half of the head hidden) and see whether the upper teeth the measure counts at rest are inside the gum. If the template's surface is open there, count against a closed copy (fill the open edge of `mouth_interior`) and then set a limit; add eyeballs against lids with the same ray test along each lid's normal.
3. FV and `mouthRollLower`: limit the roll where the lip meets the lower row (a `shapeOps` entry for `mouthRollLower`, the way `mouthShrugLower` has one), or move the lower row back with the roll; re-measure until the row adds 0 points.
4. Speech marks: in `speech_from_units.json` give `tongueTip` a higher lift and less jaw for NL than for TD, light the inside of the mouth enough for the tip to be seen, and have two blind reviewers name all 15 again (first pass: 13 of 15 each).
5. Mouth box: replace the template's `mouth_interior` walls with a bag that follows the cheeks (the rule for a head without a mouth bag is `add_bag` in `build_head.py`), and remove the pale wedge at the corner of AA.
6. Cigar: make `sal_cigarClench` wrap the lips round the cigar's whole section (now it parts them and closes along a tangent), then lengthen and tip the cigar (`cigar.lengthM`, `cigar.direction`).
7. Teeth: one band per jaw with shallow notches in place of blocks (`teeth.boxy` toward 0 and a shared base), partly under the upper lip in the laugh.
8. Lids: a crescent top lid for the laugh (`shapeOps` for `eyeSquint*` and `cheekSquint*`), a lid line when shut.
9. Masses, in F1's order: hanging jowls and a second chin (`sculpt.ops`, keep each move under about 0.6 of its radius or the surface folds), the nose's bulb and pinched bridge, ears higher, a lumpier crown, the temple edge softened where the fringe relief runs.
10. Brows as combed wedges (`sculpt.reliefs`).
11. Only then the look sample: the scene's light and clay material, frame times measured on the target headset, and the three.js check on the files as shipped. Budgets stay as in `config/` (30,000 and 8,000 points, 10 MB).

### Records of this pass

`record.json` of the build holds the SHA-256 of `build_head.py`, `sculpt.py`, `templates.py`, `look.json`, `speech_from_units.json` and `sal.json` as built:

| file | sha256 |
| --- | --- |
| `pipeline/blender/look/build_head.py` | `99038dc18a2cbca0a7392ad8f724dafadd8fce4b080ccf5a35a09c934e9cec7b` |
| `pipeline/blender/look/sculpt.py` | `f13f8dfdc790dbfdd96ac36a8abd163a8071397dae906b89724f1487b6a9193c` |
| `pipeline/blender/look/templates.py` | `c97de0a06332ea00ee886dadbcbc9c83765533a29fd924db0c6655d75e281023` |
| `pipeline/blender/look/look.json` | `b434b1eb1f6b84003e57efbe37fe389a0e7ab0e16eea84cb174cdb8453e467cf` |
| `pipeline/blender/look/speech_from_units.json` | `5d85fd9f808a18eb6bb23e66fdb203ffa78b2b94f85524e12e772283d68b5982` |
| `pipeline/blender/sal/sal.json` | `0e30650832e28afdf2d5f8831aa9da29bdf34786fb55e0c1bb14452b82f534a8` |

Licences: `ASSETS.md` is as round 1 left it; nothing under `references/approved/` was opened for writing or handed to a tool (copies in `out/work/look/ref/` were read).

## Round 2

This part written 3:54 AM Mountain Time, Dec 2, 2026 (`TZ=America/Boise date`). Machine: 4 cores, 7 GiB, no graphics card; Blender 5.3.0; three r185 on Node.

The two heads carry new random letters, V and Z, as on the sheets. Which template is which is in `out/work/look/key.json` on the machine that built them and in the report sent with the sheets; it is kept out of this file and off every review picture. Every number below is MEASURED unless it says STATED. No number here was made with a voice file's letter times (kit/addenda/009, section 4, does not touch still mouth shapes and presets).

### What round 2 changed, the same recipe on both heads (STATED: what the scripts now do; SEEN: what a still shows)

1. Eyes: the eyeballs are larger and set back (`eyeScale`, `eyeSetBackM`); the upper lid hood, the bags and the groove under them are pushes laid on after the stiff eye region (`sculpt.lateOps`); the rest face holds a share of the template's own `eyeWide` (`restMix`). SEEN: at rest both heads show an upper lid over the iris and a bag below; in the laugh the eyes are narrow slits with white still showing, not F1's half-open crescents; in the side-eye one eye is shut to a line.
2. Brows: the brow strip is a relief on the rest surface, level at rest, so it rides with every brow unit. SEEN: at rest the brows are level bars with a gap over the eye; they lift in the laugh; one lifts alone in the cocked-brow panel; in the furious panel they drop and knot, with a nose wrinkle and one side of the upper lip raised (`mouthUpperUp` 0.8 on one side, 0.25 on the other).
3. Lower face: jowls, a second chin and a fuller lower lip are pushes kept under about 0.6 of their radius, so space does not fold (the flat shelf under the jaw in round 1 was a fold). SEEN: jowls and a fold under the chin on both; the chin has no distinct ball as F1's has.
4. The cigar sits on the lip line 20 mm in from the corner; `sal_cigarClench` parts the lips round its roundness and closes the gap along a tangent before the corner. SEEN at rest: the lips close round it on both heads, no point where lip meets cigar. SEEN in the laugh (clench 0.7): on one head a lower tooth shows under the cigar at the corner; on the other a small dimple stays above the cigar at the corner.
5. Teeth are the builder's separate blocks on both heads (`builder_teeth`), and a head whose template has no tongue part gets the builder's (`builder_tongue`); `tongueOut` is made by the builder on both, measured on the sculpted head. SEEN: separate teeth in the laugh on both; a tongue tip between the teeth in TH on both.
6. The 15 mouth shapes are one recipe from each head's own units (`speech_from_units.json`) on both heads, and are the set in the exported files. The head whose template brings 15 mouths of its own keeps them as a second set for stills only (`--speech-set`, stills `speech_template_*`).
7. A small surface detail only one template needs is a relief of that template alone (`sculpt.reliefsByTemplate`): a sunk shaded spot under each nose wing on the template without nostril holes.

### What still differs from F1 and P1, as SEEN on the stills beside copies of F1 and P1

1. No nostrils show from the front on the head whose template has none: the underside of its nose faces straight down, and the shaded spot is hidden. UNKNOWN whether it shows from below.
2. The nose is less of a ball than F1's on both heads, in front view and in profile.
3. The chin has no distinct ball; F1's has one above the second chin.
4. The laugh: eyes are slits, not crescents; the mouth is a wide flat opening with a row of upper teeth, where F1's is lopsided and shows the tongue side; the cigar corner as in item 4 above.
5. The brow at rest sits under a ridge shadow and may still read stern; F1's rest brow is lower at the outer end and the lid heavier.
6. The furious panel bares fewer teeth on one head than on the other.
7. Hair fringe is a flat block at the sides; F1 has combed strands. Skin has no pores or thumb marks at this size.
8. UNKNOWN: whether either head reads as clay under the real light of the scene; the stills are plain clay under one key light.

### Numbers (the same text as `numbers.md` sent with the sheets)

### Exports (sparse shapes, no shape normals)

| head | file | head points | budget | shapes | came with the starting head | made by the builder | MB | limit MB | how |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| V | sal-head.film.glb | 25911 | 30000 | 68 | 52 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 8.77 | 10 | template layout subdivided once |
| V | sal-head.rough.glb | 5375 | 8000 | 46 | 30 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 1.34 | 10 | template layout as it comes |
| Z | sal-head.film.glb | 17697 | 30000 | 68 | 51 | 17: tongueOut, viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 7.3 | 10 | template layout as it comes |
| Z | sal-head.rough.glb | 7897 | 8000 | 46 | 30 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 2.48 | 10 | template layout decimated (collapse), shapes carried over by nearest place on the old surface |

### Surface stretch, summed over every shape (film head)

| head | shapes | median p99 | worst p99 (shape) | shapes with p99 over the limit | stretched cm2, all shapes | squeezed cm2, all shapes |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| V | 67 | 1.501 | 3.504 (eyeBlinkLeft) | 54 | 2233.0 | 2173.8 |
| Z | 67 | 1.593 | 12.393 (mouthClose) | 63 | 1691.0 | 2012.0 |

### The five worst shapes of each head (stretch p99 at value 1, film head)

| head | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| V | eyeBlinkLeft 3.504 | eyeBlinkRight 3.418 | sal_cigarClench 2.807 | mouthClose 2.38 | browOuterUpRight 2.372 |
| Z | mouthClose 12.393 | mouthRollUpper 3.335 | eyeBlinkRight 3.162 | jawOpen 3.13 | eyeBlinkLeft 3.125 |

The 15 speech names in the files and in the tables here are the set called units on every head.

### Minutes of the builder, round 2

One builder, from the job's start (10:02:23 UTC) to these sheets (10:52:34 UTC): 50 minutes, MEASURED from the work log's stamps. Minutes on one head alone are MEASURED from stamps, each within about 2 minutes: the head without a tongue of its own (three tries at sliding the fused tongue, then the builder's tongue), and the head whose nose ends lower (a nostril dent of its own) and whose upper teeth sat high (4 to 7 mm). All other work was one recipe for both heads and is split evenly.

| head | minutes on this head alone | share of the common minutes | sum |
| --- | ---: | ---: | ---: |
| V | 7 | 16.5 | 23.5 |
| Z | 10 | 16.5 | 26.5 |

Common minutes (one recipe, both heads): 33.

No number in this file was made with a voice file's letter times: the sheets judge still mouth shapes and presets only (kit/addenda/009, section 4, does not touch them).

### How far each speech shape moves the skin (farthest point, mm, at value 1)

| shape | V | Z |
| --- | ---: | ---: |
| viseme_sil | 0.1 | 0.1 |
| viseme_PP | 9.2 | 9.7 |
| viseme_FF | 7.9 | 14.9 |
| viseme_TH | 11.2 | 12.0 |
| viseme_DD | 9.4 | 10.0 |
| viseme_kk | 14.1 | 14.7 |
| viseme_CH | 14.9 | 16.1 |
| viseme_SS | 9.9 | 12.0 |
| viseme_nn | 6.5 | 7.0 |
| viseme_RR | 12.7 | 13.5 |
| viseme_aa | 34.0 | 36.6 |
| viseme_E | 17.6 | 17.6 |
| viseme_I | 12.7 | 15.2 |
| viseme_O | 26.3 | 27.2 |
| viseme_U | 15.6 | 19.6 |

### Seconds (one run, both heads building side by side)

| head | build_native | build_film | stretch | objects | stills_presets | stills_eyes | stills_speech | stills_stretch | export_film | export_rough | rough_stills_presets | total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| V | 0.9 | 2.99 | 0.71 | 0.49 | 26.67 | 46.12 | 174.36 | 26.05 | 0.7 | 0.15 | 12.87 | 292.01 |
| Z | 1.82 | 0.0 | 0.44 | 0.35 | 24.99 | 47.46 | 91.41 | 51.53 | 1.25 | 2.83 | 26.73 | 248.81 |

### What causes the worst stretch on each head

Z: `mouthClose`, p99 12.393, largest single triangle 111.972 (MEASURED). It is a unit that came with the starting head, not a shape the builder made. MEASURED: at value 1 its farthest point moves 51.9 mm, against 57.7 mm for `jawOpen` on the same head; the most stretched triangle lies on the middle line below the lower lip, at x -1.4 mm, z -77.7 mm (chin at -150.6 mm). SEEN on the stretch still: alone at value 1 the lower lip is carried up over the upper lip to the underside of the nose, while the chin stays. STATED: the unit is the one that shuts the lips over an opened jaw, so alone it lifts the lower lip by nearly the whole travel of the jaw and the skin between lip and chin pays for it. UNKNOWN (not measured in this round): the stretch of `mouthClose` together with `jawOpen`, which is how it is meant to be used; no preset uses it, and the speech recipe uses it once, at 0.05 in `viseme_PP`. The same unit on the other head: p99 2.38, farthest 39.8 mm.

V: `eyeBlinkLeft`, p99 3.504, largest single triangle 41.318 (MEASURED), also a unit that came with the starting head. MEASURED: its farthest point moves 18.1 mm; the most stretched triangle lies at the outer corner of the eye, at x 58.0 mm, z -0.7 mm. STATED: round 2 enlarged the eyeballs, set them back and opened the rest lids a little (`restMix`), so the upper lid has farther to travel over a short strip of lid skin, and the strip stretches most where the moving lid meets the still skin at the corner. SEEN on the eyes still: closed, the lid line on this head has a kink near the outer corner; on the other head a thin sliver of eyeball still shows at closed.

### Checks (`pipeline/blender/test/check_glb.py` and `check_three.mjs`, both unchanged)

The checks were given a config that lists Sal's names only (the repo's config lists the extra shapes of all three men), and for the rough head the names the rough head carries.

| head | file | bytes | head points | budget | morph targets (head) | names found | sparse accessors | share of points stored per shape | check_glb |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| V | sal-head.film.glb | 8774540 | 25911 | 30000 | 68 | 68 of 68 | 68 | 30.2% | PASS |
| V | sal-head.rough.glb | 1344256 | 5375 | 8000 | 46 | 46 of 46 | 46 | 29.3% | PASS |
| Z | sal-head.film.glb | 7300540 | 17697 | 30000 | 68 | 68 of 68 | 68 | 37.6% | PASS |
| Z | sal-head.rough.glb | 2483504 | 7897 | 8000 | 46 | 46 of 46 | 46 | 39.8% | PASS |

| head | file | head points | names found | position targets | normal targets | jawOpen: points moved | jawOpen: farthest mm | shapes in memory MB | parse ms | check_three |
| --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| V | sal-head.film.glb | 25911 | 68 of 68 | 68 | 0 | 14859 | 53.7 | 21.1 | 37 | PASS |
| V | sal-head.rough.glb | 5375 | 46 of 46 | 46 | 0 | 2894 | 54.4 | 3.0 | 18 | PASS |
| Z | sal-head.film.glb | 17697 | 68 of 68 | 68 | 0 | 12408 | 57.7 | 14.4 | 34 | PASS |
| Z | sal-head.rough.glb | 7897 | 46 of 46 | 46 | 0 | 5447 | 57.5 | 4.4 | 21 | PASS |

### Records

Script hashes of this run:

| file | SHA-256 |
| --- | --- |
| `pipeline/blender/look/build_head.py` | `170f442699f69615ba8963a02c5e2e8fbaf3dc20e38e699749d25874e1a742dd` |
| `pipeline/blender/look/sculpt.py` | `f13f8dfdc790dbfdd96ac36a8abd163a8071397dae906b89724f1487b6a9193c` |
| `pipeline/blender/look/templates.py` | `c97de0a06332ea00ee886dadbcbc9c83765533a29fd924db0c6655d75e281023` |
| `pipeline/blender/look/look.json` | `072cf746a2b98b4d31c48de9e103f9f6c7cc60139248e6c2782aa399ce22282a` |
| `pipeline/blender/look/speech_from_units.json` | `5d85fd9f808a18eb6bb23e66fdb203ffa78b2b94f85524e12e772283d68b5982` |
| `pipeline/blender/sal/sal.json` | `96f3248352e21d4c7538f90f63f8c2c7a5c7cff3ea8036b5afeb7023cb73be2e` |

Both records carry the same hashes: yes.

## Round 1 (as written then; letters A and B are round 1's, not round 2's)

Run finished 2:02 AM Mountain Time, Dec 2, 2026. This file written 02:03 Mountain Time (both from `TZ=America/Boise date`).
Machine: 4 cores (Intel Xeon, 2.90 GHz), 7.8 GiB, no graphics card, Linux-6.1.155-x86_64-with-glibc2.43; Blender 5.3.0; three r185 on Node 20.20.2.

The two heads are called A and B here, as on the sheets. Which template is which is in `out/work/look/key.json` and in each head's `record.json` on the machine that built them, and in the report sent with the sheets; it is kept out of this file and off every picture so that the sheets can be judged without it. The table of exports does say how many shapes came with each starting head and which the builder made.

Every number below is MEASURED unless it says STATED.

### Exports (sparse shapes, no shape normals)

| head | file | head points | budget | shapes | came with the starting head | made by the builder | MB | limit MB | how |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| A | sal-head.film.glb | 22461 | 30000 | 68 | 51 | 17: tongueOut, viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 8.06 | 10 | template layout as it comes |
| A | sal-head.rough.glb | 7955 | 8000 | 45 | 29 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 2.39 | 10 | template layout decimated (collapse), shapes carried over by nearest place on the old surface |
| B | sal-head.film.glb | 26033 | 30000 | 68 | 67 | 1: sal_cigarClench | 7.66 | 10 | template layout subdivided once |
| B | sal-head.rough.glb | 5031 | 8000 | 45 | 44 | 1: sal_cigarClench | 1.04 | 10 | template layout as it comes |

### Surface stretch, summed over every shape (film head)

| head | shapes | median p99 | worst p99 (shape) | shapes with p99 over the limit | stretched cm2, all shapes | squeezed cm2, all shapes |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| A | 67 | 1.695 | 13.96 (mouthClose) | 61 | 2369.1 | 2867.6 |
| B | 67 | 1.466 | 5.086 (sal_cigarClench) | 56 | 2510.9 | 2415.3 |

### How far each speech shape moves the skin (farthest point, mm, at value 1)

| shape | A | B |
| --- | ---: | ---: |
| viseme_sil | 0.1 | 0.1 |
| viseme_PP | 9.1 | 12.2 |
| viseme_FF | 13.3 | 8.7 |
| viseme_TH | 16.7 | 8.2 |
| viseme_DD | 13.7 | 7.0 |
| viseme_kk | 20.9 | 9.3 |
| viseme_CH | 14.9 | 10.0 |
| viseme_SS | 12.4 | 8.8 |
| viseme_nn | 9.6 | 7.9 |
| viseme_RR | 14.7 | 11.0 |
| viseme_aa | 52.1 | 48.5 |
| viseme_E | 24.6 | 10.7 |
| viseme_I | 15.8 | 15.1 |
| viseme_O | 37.4 | 14.6 |
| viseme_U | 21.3 | 8.7 |

### Seconds (one run, both heads building side by side)

| head | build_native | build_film | stretch | objects | stills_presets | stills_eyes | stills_speech | stills_stretch | export_film | export_rough | rough_stills_presets | total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 1.85 | 0.0 | 0.49 | 0.38 | 25.34 | 44.06 | 93.8 | 44.36 | 0.87 | 2.82 | 25.53 | 239.5 |
| B | 0.71 | 2.95 | 0.69 | 0.41 | 25.79 | 47.49 | 92.79 | 46.3 | 1.06 | 0.19 | 22.68 | 241.06 |

### three.js finds every shape by name (`pipeline/blender/test/check_three.mjs`, unchanged)

The check was given a config that lists Sal's names only (the repo's config lists the extra shapes of all three men), and for the rough head the names the rough head carries.

| head | file | head points | names found | position targets | normal targets | jawOpen: points moved | jawOpen: farthest mm | shapes in memory MB | parse ms | result |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| A | sal-head.film.glb | 22461 | 68 of 68 | 68 | 0 | 14694 | 83.5 | 18.3 | 117 | PASS |
| A | sal-head.rough.glb | 7955 | 45 of 45 | 45 | 0 | 5395 | 82.5 | 4.3 | 17 | PASS |
| B | sal-head.film.glb | 26033 | 68 of 68 | 68 | 0 | 14920 | 79.7 | 21.2 | 34 | PASS |
| B | sal-head.rough.glb | 5031 | 45 of 45 | 45 | 0 | 2722 | 80.3 | 2.7 | 17 | PASS |

### The hours each cost

From the job's start (1:01:44 AM) to this file (02:03:20 AM): 62 minutes of one builder, MEASURED from the work log's stamps. Nearly all of it was work both heads share (the frame, the sculpt, the eyes, the cigar, the presets, the stills, the stretch measure, the exports, the sheets); that is split evenly. What only one head needed is STATED: my estimate afterwards, because only two of these items were stamped as they happened (the teeth of B, about 6 minutes; the blink of A, about 2 minutes). Each estimate could be 5 minutes out either way, which is more than the difference between the two heads: on this measure they cost the same.

| head | its own work (STATED) | minutes of its own (STATED) | half of the shared 39 minutes | hours |
| --- | --- | ---: | ---: | ---: |
| A | reading its files and part ranges; the 16 shapes it does not bring (tongueOut and the 15 speech shapes, made as mixes); finding the tongue by place; reducing it to the rough budget, with the crash on the way and carrying the shapes over; its blink scaled by 1.12; its own neutral mouth | 11 | 19 | 0.51 |
| B | reading its mesh, groups and two shape packs; the dark inside of the mouth it does not bring; its teeth band found hidden behind the lip, lowered 4 mm, and its own laugh weights; subdividing once for the film head | 12 | 19 | 0.52 |

Machine time for one full build of one head (build, stretch measure, 4 + 6 + 15 + 12 + 4 stills, two exports) is in the seconds table above.

### Records

Each head's `record.json` holds: the SHA-256 of the six files the head is built from, the Blender version, the machine, the seconds of every step, what the template lacked, which shapes the builder made and how, the full stretch table, the exports and the names on the rough head.

Script hashes of this run (the same for both heads):

| file | SHA-256 |
| --- | --- |
| `pipeline/blender/look/build_head.py` | `9f454d9a3397a8d4516a34d71687373ef503f3c96bb606af7e28c83e24278d24` |
| `pipeline/blender/look/sculpt.py` | `04d996d80e4b021517238517d28fadd2820afdec17d84333cc2456424190ea3e` |
| `pipeline/blender/look/templates.py` | `c97de0a06332ea00ee886dadbcbc9c83765533a29fd924db0c6655d75e281023` |
| `pipeline/blender/look/look.json` | `98015a784a9cc231a61f0dad89a24f500ba5fad41f946b4e0b23b15b363c7dad` |
| `pipeline/blender/look/speech_from_units.json` | `00d0cbf33ed0b054d686d25f792a1d28d6573b26d8ff435f9b317454c2d07ffd` |
| `pipeline/blender/sal/sal.json` | `4a23894339c14f00f1fcfc2b65554274e87d39dba800a373b6e26547ddc47a8b` |

Both records carry the same hashes: yes.

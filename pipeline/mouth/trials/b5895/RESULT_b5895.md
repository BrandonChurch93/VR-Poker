# B5895 (4) and (5): what was read (written 8:28 AM MT, Dec 10). Reads; no build; no file of the tree changed.

Tree read: the joined tip bfa3d3fa (scratch clone in shared memory). Prints beside this file; every number below is from them.

## (a) the upper lip's roll shape on Sal's rows: MEASURED (ask_sal.out)
- Sal's rows by `public/faces/index.json`: 294 of 657 (272 lines by letters, 17 sounds and 5 cues by pulses), 60 Hz.
- `mouthRollUpper` is listed by 0 of the 294. The greatest weight the rows' files ask of it is 0; so there is no row, tick or length to name.
- By sum over the rows' curves, every tick of every row: the two pairs (6479 on 3378, 6481 on 3401) stand 0.000 mm apart (no row lists a shape
  that parts them). At weight 1 the file reads 11.383 and 11.306 mm, as before.
- STATED, from reading code and not measured: outside `*.tool.ts` the name stands in src only in `src/scenes/sal/built/sip.ts` (line 677, a
  comment; line 725, a list of shapes used to find lip points). It is not in `src/faces`. Whether sip.ts ever has it drawn is UNKNOWN.
## (b) not drawn: the gap of (a) is 0.000 mm, not over 1 mm, at every weight the rows ask.
## (c) the page's own count of draw calls: MEASURED (chain_tip.out, chain_built.out)
- The seat's frame of B5872 (3) (70 degrees, 1280 x 720, rough, the laugh's peak), one draw a file:
  tip's file: calls 81, triangles 178,952, samples 1 (a sample: 79 calls, 178,948 triangles); the build ac9cdbe3 by --head: the same four numbers.
- The count by part (26 rows) is the same line in both; `sal.built`: 7 shapes, 6 materials, 8 draws, 19,026 triangles in both.
- Both stills: sha256 1d87003b...5a32, the bytes of B5872's tip seat still. The UNKNOWN under (R4) is read: the same count.
## (d) of the 70 shapes: MEASURED (ask_sal.out)
- 38 shapes step head row 3378 or 3401 by over 0.5 mm at weight 1. 35 name both piece rows and part neither pair (0.000 mm).
- 3 do not name piece row 6479 or 6481:
  | shape | names 6479 / 6481 | gap at weight 1 | greatest weight the rows' files ask |
  |---|---|---|---|
  | mouthRollUpper | no / no | 11.383 and 11.306 mm | 0 (listed by 0 rows) |
  | sal_laughUpperLip | no / no | 2.877 and 2.876 mm | 0 by the files (listed by 0 rows); STATED from code: face.ts line 145 lifts it to the laugh's own level (up to 1), live.ts lines 952 and 964 name 0.65 and 0.35 |
  | cheekSquintRight | yes / no | 0.000 and 0.000 mm (head row 3401 steps 0.000 mm in it) | 1.000: row D1.r03 (cue), first at tick 11, 11 frames at it (longest run 4 = 0.07 s), 65 frames = 1.08 s at half or over; spoken: row D2.41, tick 62, 2 frames |
- Other than I said I expected (two shapes): three by the letter of the rule; the third parts neither pair.
- Wider than asked: of the 61 pairs of a piece row on a head row at rest, 3 shapes part any pair by over 0.001 mm: mouthRollLower (52 pairs,
  greatest 14.452 mm; listed by 0 rows), mouthRollUpper (61 pairs, 11.402 mm; 0 rows), sal_laughUpperLip (the 2 pairs).
- The film file (not asked): my tool's first print said 34 shapes part one pair (26178 on 6769). That was the tool's pairing and not the file:
  two head rows, 6769 and 6786, stand at the same place at rest and the tool took the first. Against 6786 two shapes part it (mouthRollLower
  1.370 mm, mouthRollUpper 5.737 mm), both listed by 0 rows (pair_film.out, pair_film.2.out). The 3.971 mm of pair_film.out is of the wrong
  pairing and is void. sal_laughUpperLip parts no pair of the film file.
## (5) the patch over Sal's left eye
- No gap the seat can see was read by (a), (b), (d) beyond the laugh shape's own; no sum of a mend is owed by them.
- Read 1, by files, MEASURED (eye_files.out): the two rough files have the same five meshes with the same counts. Of 7 pictures 6 are the same
  bytes. The colour picture `sal_mended_albedo_rough` (1024 x 1024) differs in 5 texels, x 118..120, y 136..137, greatest step 70; all 5 are
  brighter in the tip (mean brightness 130.8 against 85.1). 17 triangles of head.001 meet them on the picture (16 points, at rest x 31.2..44.4,
  y 3.0..8.5, z 32.0..35.0 mm in the file's frame).
- MEASURED (eye_points.out): head.001's indices, POSITION, NORMAL, TEXCOORD_0, COLOR_0 and _PART are the same in both files, row for row. Three
  shapes differ (jawOpen 37 rows, sal_laughUpperLip 19, sal_laughLowerRow 206; 249 rows in all); the nearest of those rows to the 16 points
  stands 74.8 mm away at rest; none within 30 mm.
- Read 2, leaving draws out: STOPPED, NOT MADE (chain_scan_tip.out). The script counted 0 draw calls in the still, which my words named as the
  stop. And the still it drew whole is another picture: 329,562 of 921,600 px differ from B5872's tip still of the same frame and file (sha256
  7201c041...5ed2 against 0b0cfdad...07ee). Seen side by side at half size: Sal's mouth less open and his brows placed otherwise. Why is UNKNOWN.
  No second try was made; the carried file's run was not started.
- So: that the 184 px come of those 5 texels is NOT MEASURED by leaving draws out. What the files say: at that place of the head the two files
  differ in those 5 texels and in nothing else within 30 mm. Seen in the painting: the carried's still has a dark dash over the eye that the
  tip's has not; the carried's picture has dark texels at x 118..120, y 136..137 that the tip's has not.
## Slips, by name
- I read the tip's tree by hand before the words of (4) were pushed (said in the words).
- ask_sal.py paired a piece row with the first of two head rows at one place (the film line); found by a second tool, not before.
- The whole still of the stopped run was compared and looked at; the look at half size was scaled BILINEAR and is not pushed.

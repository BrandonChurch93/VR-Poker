# B7403 (6): what can differ between the tiers at those px. Paper only

Clock 9:24 PM MT, Dec 12 (read by the command that wrote this line). Root free 1957 MB. By file, zero starts, no
script run for it. No file of Vince's head opened (`pipeline/heads`: none). Nothing changed, mended, placed, offered
or laid. No cause is named.

## What was read by hand for this paper (named)

- Before the words of (5): the reads named in `WORDS_b7403.md`, on the work tree of `/dev/shm/c79` (d3a519d4e, which
  is NOT the pair; my fault, said in the words' added line).
- After the read of (5), on the pair itself: `git diff --name-only 0743e0b4 HEAD -- src` in c79 (24 names); which of
  eleven named files differ; `git show 0743e0b4:src/world/lights.ts` kept as `/dev/shm/mi/lights_pair.ts.txt` (scratch,
  unpushed, 1,816 lines); its lines 128 to 160, 808 to 815, 1053, 1066 to 1069, 1344 to 1360, 1388, 1450 to 1462,
  1493 to 1495, and its lines holding "mouthBox", "vinceMouth", "feltStrength", "tier ===".
- Of the files below, the same in the pair as in d3a519d4e (by `git diff --quiet`): `src/world/materials.ts`,
  `look.ts`, `index.ts`, `src/core/headsetgrade.ts`, `src/scenes/vince/built/headdrawn.ts`, `built/index.ts`,
  `src/faces/headcast.ts`, `glb.ts`. Differ: `src/world/lights.ts`, `src/faces/head.ts`, `src/capture/api.ts`.

## The px this is about (Report 497 and 498, not read again)

Part 4's own px in rows 543 to 553, columns 544 to 549: film 51 px, 63.4, 13.9, 10.1 (Lum 24.1); rough 29 px,
97.5, 27.1, 21.0 (Lum 41.6). Rough over film: 1.54, 1.95, 2.08. The 34 px of mixed triangles on rough: 106.3, 34.5, 26.1.

## What can differ, which file holds it, and what the read of (5) has already told

| # | What | Held by | Told by (5)? |
|---|---|---|---|
| 1 | The rows' point colours | the two head files, attribute COLOR_0 of the head's draw | YES, MEASURED: part 4's rows hold 115, 29, 29 on rough (3969, 3964, 3990) and on film (16132, 16054; 16061 holds 118, 30, 30). At this place the tiers' point colours for part 4 do not differ by more than 3 of 255. |
| 2 | Which rows stand under the px (the mesh) | the two head files, POSITION, indices, _PART | YES, MEASURED (read10, read11): rough's 34 px are triangles of parts 3 and 4 mixed; part 3's rows 3951, 3970 hold 144, 41, 37. Film's px here are one triangle, all part 4. |
| 3 | The head's material in each file (colour factor, pictures, roughness, metal, own glow) | the two head files, the head's draw's material | NO. One thing seen in passing, MEASURED: rough's head draw holds TANGENT and TEXCOORD_1, film's does not. What uses them: NOT READ. |
| 4 | How the page makes the head's material on each tier (does it take the file's, is the point colour used, does it mark the head as carrying its own mouth shade) | `src/scenes/vince/built/headdrawn.ts` (36 lines), `built/index.ts` (100), `src/faces/head.ts` (195; line 56 `headSetOf` picks "rough" or "film"), `src/faces/headcast.ts` (76), `src/faces/glb.ts` (174) | NO. NOT READ past names and counts. |
| 5 | The light's rule for the mouth | pair's `src/world/lights.ts`: line 1388 marks a point as inside where _part is 3, 4 or 5; line 1494 scales all light on inside px by 0.11; line 1350 to 1353 turns this on for Vince where the head has a _part attribute and does not carry `userData.mouthInside` (line 811). Vince's `mouthBox` is line 155 | NO. STATED by the file: lines 1388 and 1494 hold no word of tier. Whether the switch of line 1350 lands the same on both tiers: NOT READ (it hangs on row 4). |
| 6 | The lights that differ by tier | pair's `lights.ts`: 1053 (lamp's shadow map 1,024 px on rough), 1068 (the men cast the top light's shadow on film alone), 1355 (a lid crease clamp on rough alone), 1358 with 145 and 146 (Vince's felt strength 0.419, on film 0.533), 1535 (neon, rough) | NO. STATED by the file that they are there; what each does at these px: NOT READ. |
| 7 | The tier's grade and tone | `src/core/headsetgrade.ts` (86 lines; no line with tier, rough or film as a word), `src/world/look.ts` (one such line, 30, about layer pixels), `src/capture/api.ts` (differs from d3a519d4e; not read in the pair) | NO. NOT READ past that. |
| 8 | The stills themselves (px size, the frame, the weights) | the two prints | Told before: both 1080 by 1080, frame 46, the 22 weights the same, eye 1,124.9 and 1,125.9 mm. |

## What (5) leaves standing

- Rows 1 and 2 are told. The rows' colours give, over rough's 34 px, 128.7, 34.7, 32.8: over part 4's 115, 29, 29
  that is 1.12, 1.20, 1.13. The px of the 34 over part 4's px on rough are 1.09, 1.27, 1.24. MEASURED both; no more
  is said of them.
- Part 4's px on rough over film (1.54, 1.95, 2.08) stand beside point colours that are the same on both tiers.
  So that difference is not in rows 1 and 2 of the table. Which of rows 3 to 7 holds it: NOT READ.

## The ONE read I would ask for

By file, zero starts, one script, pushed before it runs, run once:

- from each head file: the head's draw's material as the file holds it (colour factor, roughness, metal, own glow,
  each picture's name, size and which TEXCOORD it uses), and the base colour picture's value at the place of the
  six part 4 rows of (5) (rough 3969, 3964, 3990; film 16132, 16054, 16061);
- from the pair's blobs (0743e0b4, by `git show`, not the work tree): every line of the five files of row 4 and of
  `lights.ts` 1340 to 1365 that holds tier, rough, film, vertexColors, mouthInside or Material, printed as it stands.

Forecast (little trust; I have read none of it):

- (M1) Rough's head material names a picture on TEXCOORD_1 or a normal picture; film's names neither.
- (M2) The colour factor is 1, 1, 1 on both.
- (M3) The base colour picture at the six rows: rough over film between 0.9 and 1.1 in each of R, G, B (my guess
  1.0). If it came at 1.5 to 2.1 the pictures would be of the size of the px difference.
- (M4) At least one of the five files holds a line that treats the head differently by tier (low 1 line, high 12).
- Seconds 3 (low 1, high 30); bound 38 s. If a picture is of a kind my tools cannot open, that part is NOT READ
  and said so.

What would make it fall: (M1) if both materials name the same kinds of picture; (M3) if the pictures differ by
more than 1.1; (M4) if no such line is there (then the difference is in `lights.ts` or the grade, rows 6 and 7).

## Added 9:25 PM MT (the lines above are left as they were)

- Set right, my fault: "its lines 128 to 160" and "1344 to 1360" above say more than I read. Of the pair's
  `lights.ts` I read in full lines 132 to 140, 808 to 815, 1066 to 1069, 1356 to 1360, 1388 to 1392, 1450 to 1462,
  1493 to 1503; the rest by the single lines a search for the named words gave (among them 128, 141, 145, 146, 155,
  157, 1053, 1344, 1350, 1352, 1355, 1535). The whole of the switch of 1350 to 1353 I read on d3a519d4e (its 1336
  to 1339), not on the pair.

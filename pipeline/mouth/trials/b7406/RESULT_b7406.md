# B7406: result of the read, and the paper of (4)

Clock 9:30 PM MT, Dec 12 (read by the command that wrote this line). Root free 1957 MB. Zero starts. One read, run once
(exit 0, 0.7 s, bound 38 s); no second run. Words, forecast, what follows and the reader pushed first at eb45c6059;
the print `out/read12_1.txt` pushed as it came at ff99d9d10 (`.err` 0 B).

## Fallen, not read and faults first

- (M1) FELL. Film's head material names a normal picture too. Rough's does name a picture on TEXCOORD_1 (that half
  held): its metal and roughness picture; film's sits on TEXCOORD_0.
- (M5) FELL: 07307998 is in neither `/dev/shm/c79` nor my work repo. So (3) is NOT READ for the joined top: whether
  the six files are the same blobs there is not known to me. Why: neither clone holds the commit, and I make no
  fetch (a bare fetch is barred to me; a fetch of one commit was not granted). No second script started.
  07307998 is in no paper of mine.
- FELL: the seconds. Forecast 3 (low 1, high 30); came 0.7.
- NOT DONE, my fault: the script prints the commit's full hash (all lines read from
  0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, in c79) but prints each file's blob hash only in the part that needed
  07307998, which did not run. The six blob hashes on the pair are not in the print.
- FAULT, mine, said, not mended: PAPER_b7403's row 4 gave `src/faces/head.ts` as "195 lines; line 56 headSetOf".
  Those are d3a519d4e's. On the pair `headSetOf` is line 64. The script counts one line more than `wc` on every
  file (it counts the empty piece after the last line end): head.ts 248 by the script.
- (M2), (M3) HELD. (M4) HELD by my hand read of the printed lines: 6 lines (8 at most), forecast 1 to 12.
- Not foreseen by me, MEASURED: the material's metal factor is 0 on rough and 1.0 on film.
- Where the ruling differs from my paper: nothing found, 07307998 aside (not in my paper).

## The head draw's material, MEASURED (material 0, "clay_head", on both)

| | Rough cf2fda54 | Film 29570caa |
|---|---|---|
| Colour factor | not named, so 1, 1, 1, 1 | not named, so 1, 1, 1, 1 |
| Metal factor | 0 | 1.0 |
| Roughness factor | 1 | 1.0 |
| Base colour picture | "his_colour", jpeg, 1,024 by 1,024, TEXCOORD_0 | "his_colour", jpeg, 2,048 by 2,048, TEXCOORD_0 |
| Metal and roughness picture | "his_roughness_one_number", png, 4 by 4, 75 B, TEXCOORD_1 | "his_roughness", png, 512 by 512, TEXCOORD_0 |
| Normal picture | "his_normal", png, 1,024 by 1,024, TEXCOORD_0 | "his_normal", jpeg, 2,048 by 2,048, TEXCOORD_0 |
| Occlusion, own glow | none named | none named |
| Base picture at the three part 4 rows (5 by 5) | 254.8, 254.8, 254.8 (all three rows at one place, u and v 0.99219) | 255, 255, 255 (all three at u and v 0.99414) |

- Base picture, rough over film at the rows: 0.999, 0.999, 0.999.
- Both files: extensionsUsed KHR_materials_clearcoat; 3 materials, 4 pictures. The head's material names no extension.
- What the metal and roughness pictures hold at the six rows: NOT READ (not in the grant).

## The pair's lines, MEASURED as printed (all from 0743e0b4, by git, not the work tree)

- `headdrawn.ts`, `glb.ts`: no line holds any of the words.
- No line of the five files holds vertexColors, mouthInside or Material. Every hit holds tier, rough or film.
- `src/scenes/vince/built/index.ts`: 28 and 72 hand the tier on to the loader (not counted: they pick nothing).
- `src/faces/head.ts`: 64 (`headSetOf`: rough tier takes "rough", any other "film"), 65 (`headFile`: the file's name
  by that), 190 (loads that file), 191 (`roughHeadCastsNone` by the tier), 192 (the head made with that set).
  Counted: 5. Lines 16 and 68 take the set as an argument; their bodies are not printed: not counted, NOT READ.
- `src/faces/headcast.ts`: 67, `if (tier !== "rough" || cast) return marked;`. Counted: 1. Its comments (1, 43, 58,
  62) say: on rough the head and the two eyeballs draw nothing into the lamp's shadow picture; film is not
  touched, "there each man's own top light casts too". STATED by the file.
- `src/world/lights.ts` 1340 to 1365: 1355 (a lid crease clamp, rough alone), 1358 and 1359 (felt strength, film's
  own), 1364 (the program's key holds the tier), 1349 and 1354 comments.
- (M4) by the rule of the words: 6 lines. With 16 and 68, 8 at most.

## (4) What follows, as set down before the read

- (M1) fell: the two materials name the same three kinds of picture. They are not the same in their numbers: the
  metal factor (0 and 1.0), the metal and roughness picture (4 by 4 on TEXCOORD_1; 512 by 512 on TEXCOORD_0), the
  pictures' sizes. What that does at these px: NOT READ.
- (M2) held: the colour factor is not the difference.
- (M3) held: the base picture is white at these rows on both. Point colour, mesh and base picture are told; none
  of them is the difference. Left: the metal and roughness of the material, the page's handling, the lights, the
  grade.
- (M4) held: the lines are named above. Each is a place the tiers part; none is a cause until seen at work.
- (M5) fell: what I read on the pair is not shown to stand for 07307998. NOT READ.
- No cause is named. No mend is proposed. The limit of 32 is not changed and no change is proposed.

## The ONE read I would ask next (not started)

By file, zero starts, one script: the metal and roughness picture's own numbers at the six rows on both tiers
(rough on TEXCOORD_1, film on TEXCOORD_0), times the factors: the metal and the roughness each material has there.
Forecast, little trust: rough metal 0 (the factor is 0); film metal 0 to 0.15 (guess 0, the picture's third number
near 0 there); roughness 0.5 to 1.0 on both. Seconds 0.7 (low 0.2, high 10); bound 12 s. What would make it fall: a
film metal over 0.15 at those rows; then film's material is metal there and rough's is not, a thing of the head
files, the head's builder's, carried by the lead.

## Standing

(D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. The lining's colour trial on film CLOSED, NOT MET. Part
4's colour closed by paper as not borne out; not MET. FOUND, NOT MENDED: faces 8765, 8772, 11358, 9457; part 5's
point colour on Vince at C6.21 (LEAVE); the test's 2 red rows of 7; the sheet tool's lot. N2, N3, C6 CLOSED unread,
not met. Lower set parked; proposals 2, 3, 4 not taken. Sheet 20 to no reader; key unopened. The limit of 32 not
changed, none proposed. Nothing called MET on scratch. Nothing named, placed, offered or laid. No file of Vince's
head changed. I sent his head's builder nothing.

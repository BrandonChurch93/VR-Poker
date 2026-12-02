# Hand-over of the faces' code: `src/faces/` and `pipeline/faces/`

One file for both folders. Written by `faces_owner_three` (the third owner), Dec 2, 2026, 9:07 AM MT.
Branch: `agent/faces` (both folders live on it). Read first: `src/faces/CONTRACT.md` (the law of the
face player), `pipeline/faces/FORMAT.md` (the file format), `pipeline/faces/README.md` (part "The cigar
in the stills") and `kit/14-FACES.md` with its addenda. The second owner's record of the earlier heads
and sheets is kept whole in section 12.

Labels: MEASURED (run here today and the number read), STATED (a page or a person says so), UNKNOWN.
Nobody in this build watched a face move or heard a line. No sentence here says a face or a mouth is
right. No mouth shape is proven by a talking clip (addendum 009, section 4).

## 1. What is pushed

Tip of `agent/faces`: the commit that holds this file. Under it: 00cc082, the code as tested (item 5), on a50f04b, the merge of origin/main c9eda71 (join 27). After 00cc082 only this file changed, and `main`'s records (`kit/`) were merged in three times.

| What | Where | State |
| --- | --- | --- |
| Blender's stills move the cigar as the game moves it | `pipeline/faces/sheet_frames.py`, `pipeline/faces/README.md` (part "The cigar in the stills") | The lead's ruling of 8:20 AM MT. The cigar rides by the head file's `extras.rideM` unless a job says `"ride": false`. Every pair of reviewer stills before 8:20 AM MT was drawn with the cigar at rest, which the game never draws (section 4) |
| Large stills of the mouth, with counts | `pipeline/faces/mouth_stills.py` (Blender), `pipeline/faces/mouth_sheet.py` (`render`, `measure`, `sheets`) | New. Chosen frames of a row on one or two heads, the mouth drawn large, the part of each pixel known, counts of what shows under and over the cigar, sheets with neutral names and a key file (section 4) |
| A bench clip of a row, stepped beside smooth | `pipeline/faces/player_clip.mjs` | New. The head alone on the bench page, with the row's sound. Not the kit's clip of Review stop 1 (section 8) |
| A man's four faces beside a copy of his sheet | `pipeline/faces/four_faces.py` | New. Lays the head builder's four stills beside a COPY of F1; refuses a sheet under `references/approved/` |
| `bodyOf` and `applyBody` on Sal's real body | `tests/faces.body.sal.test.ts` | New. 8 of 8 on the film and the rough body file (section 7). Skipped, and it says so, where no body is built |
| `faces.live.neckShare` read from the config (Decision B96) | `src/faces/live.ts` (`LIVE_KEYS`, 38 names: the 37 and this one), `src/faces/body.ts`, `tests/faces.config.test.ts`, `tests/faces.body.test.ts`, `CONTRACT.md` sections 10 and 11 | Done after join 27. `bodyOf(man, root, { config })` reads it through `liveOf(config)`; a caller's own `{ neckShare }` still wins; neither given, or a config without the key, is refused by name; changing it changes no face byte (MEASURED) |
| The records on `main`'s own head | `pipeline/faces/records/bake.json`, `choice.json`, `score.json` | Written on the head built from `main` c9eda71 itself, no `--look-from` (section 3). `score.json` is written only by `npm run faces -- score`; it dated from the first owner's head and was run again |
| Everything of the second owner | sections 1 of the file before this one (git: 03cdb24) | On `main` since join 26 or on this branch: the live layer on the config, `shippedHeadUrl` (B91), `body.ts`, `--look-from` with a whole path, the jaw's INFO line, the player's sheet |

Nothing outside `src/faces/`, `pipeline/faces/`, `public/faces/`, `tests/faces*` and
`tests/pipeline-faces*` was edited. No line was added to `package.json` (the new tools are run with
`node` and `python3`, like `choice.mjs`). No paid service was called and no credential was used.
`git status --short references/approved` printed nothing before every commit.

## 2. What is not pushed, and what is not done

- Nothing of the order of work is left unpushed. Item 5 is on the branch (00cc082). The branch is
  not on `main`: the join is the lead's.
- Everything under `out/work/faces/` is git-ignored and lives on this machine only: the stills, the
  sheets, the clips, the four faces. All of it went to the lead as attachments. Every one can be made
  again with the commands of section 9. Scratch worktrees on this machine, gone with it: `/tmp/look_new`
  (blender-look 7e4cad5), `/tmp/look_old` (1db259f), `/tmp/look_main` (main f7d299f), `/tmp/join27`
  (scratch/join27, never pushed to), `/tmp/look_collar` (blender-look c2997c4f, its head inside), `/tmp/head_1a5d7a5`
  (the built head of 1a5d7a5e). `out/work/look/ict_facekit/` of the clone holds the head built
  from `main` c9eda71; `out/work/sal/` holds Sal's body built from it.
- THE HEAD OF JOIN 27 IS THE HEAD OF `origin/agent/blender-look` 7e4cad5 (MEASURED: the same bytes,
  film sha256 c625a318819a752b). The reviewers of sets K and R named, on that head, an opening over
  the cigar with teeth seen through it at frames 49, 131 and 178 (STATED by the lead, 8:29 AM MT).
  The lead chose (B125): the cigar rests on the lower lip at the corner, as F1's laugh shows it; no
  slit under it at any row; the opening over it is printed, not barred. That is the head's builder's
  to make. When he sends a changed head, the ten frames drawn the game's way are the check (section
  10, step 3). Nothing in my folders changes for it.
- The three rows on the service's timing, A5.07, C6.21 and D1.13, ship as they are (ruling B48, the
  manager's M33): not failed, not remade, left out of every score. MEASURED: `check` says "69 on
  timing that passed the check; 3 on the service's timing as it came".
- Vince and Donnie have stand-in rest faces (`pipeline/faces/moods.json`; `rest.ts` gives them all 0)
  and no head. Left as they are, on purpose. `check` prints NOT RUN for their heads. Their 42 voiced
  lines are baked and not scored on a mesh.
- No man's scene calls `faceAt`, `applyFace`, `bodyOf`, `applyBody` or `moveOwnThing` yet (MEASURED by
  search: no file outside `src/faces/` calls them).
- `?mode=face` on the public page loads no head until the Look lock ships one (section 8).
- While the cigar is in a hand the lips keep the clench of the rest face: not handled; asked of the
  head's builder by the second owner (CONTRACT.md, section 10).
- The numbers of `faces.live` are starting numbers. No reviewer has judged one.

## 3. Sal's head as it stands: 7e4cad5, which is join 27's head

Built by me from `origin/agent/blender-look` 7e4cad5 in a scratch worktree with
`bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`: 2 min 54 s on 4 cores. Film sha256
c625a318819a752b (7,402,392 bytes), rough 0fc87c21a1c41e29. The head built from `scratch/join27`
4e013e0a has the same bytes (MEASURED). The tip of `origin/agent/blender-look` moved to 5700592 after
it; MEASURED: the two differ in `HANDOVER.md` only.

All MEASURED today, beside 1db259f (the second owner's numbers, section 12a):

| | 1db259f | 7e4cad5 (join 27) |
| --- | --- | --- |
| Head gate (`tests/faces.head.test.ts`), nothing loosened | 8 of 8 | 8 of 8 |
| Check: closures; lip to teeth by height (lips also shut on) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (6) |
| Check: the jaw follows the loudness (least 0.5) | PASS, 30 of 30, lowest 0.66, median 0.782 | PASS, 30 of 30, lowest 0.66 (D2.84), median 0.782 |
| Where the check reads the jaw | point 966, 37.87 mm under the lower lip | point 966, 37.87 mm under; `jawOpen` moves it 57.82 mm (33.38 down); lifted most by `mouthShrugLower`, 8.46 mm |
| Choice on D1.79, letters | 3 of 3, 2 of 2, jaw 0.715, passes | 3 of 3, 2 of 2, jaw 0.715, passes |
| Choice, model | 1 of 3, 2 of 2, 0.229, fails | 1 of 3, 2 of 2, 0.229, fails |
| Choice, hybrid | 3 of 3, 2 of 2, 0.315, fails | 3 of 3, 2 of 2, 0.315, fails |
| Rough blink: points of an eyeball that show, open left / right | 126 / 126 | 124 / 128 (WORSE on the left) |
| The builder's own tool `pipeline/blender/look/cigar_skin.py`, run by me: `viseme_O`, points of the cigar under the skin | 0 | 4, deepest 8.73 mm (WORSE) |
| The same, `viseme_U`, deepest | 6.27 mm | 12.44 mm (WORSE) |
| The same, `jawOpen` 1, the cigar's nearest skin | 9.97 mm | 4.70 mm |

The bake against 7e4cad5's look gives the same bytes as `public/faces/` on `main` for all 657 rows
(MEASURED: the bake reads names and the rest face, never the mesh). 657 of 657 rows have a file; top
value 1; 654 closures keep a step of their own at all 4 starts; the same input gives the same file.

ON `main` ITSELF (c9eda71, join 27), MEASURED at 8:44 to 8:46 AM MT: the head built from `main` has
the same bytes (film c625a318819a752b, rough 0fc87c21a1c41e29; about 2 min 40 s). `npm run faces --
--all && npm run faces -- check && npm run faces -- choice` with no `--look-from`: exit 0, the numbers
of the right column above, line for line; no row file of `public/faces/` changed. The records are
committed (00cc082). The lead's own run of join 27: 1,262 tests passed and 14 skipped in 111 files (STATED).

`main` before join 27 (f7d299f, c97dfa9) builds another head: film sha256 04a336883d6ead83. On it the
jaw check FAILS, 29 of 30, lowest 0.47, median 0.702, read at point 964, 7.59 mm under the lip
(MEASURED). That is why join 27 carries a new head.

THE FIRST COLLAR HEAD, `origin/agent/blender-look` 1a5d7a5e (the head's fifth builder, pushed 8:50 AM
MT; not joined). Built here in 2 min 39 s: film sha256 69f9704d497ef8f6 (7,291,176 bytes), rough
f139ec3aa7fb162c. MEASURED beside 7e4cad5 (= 5700592e = `main`), a worse number first:
- WORSE: the head gate's print, film, at `jawOpen` 1 the cigar ends 7.4 mm from the 24 skin points
  nearest it (was 0.0); rough 5.3 mm (was 1.6). The gate's rule passes both; nothing loosened.
- WORSE: `cigar_skin.py`, film: at `jawOpen` 0.25, 3 of 260 cigar points under the skin, deepest
  11.26 mm (was 0); at `viseme_U` the nearest outside point 0.56 mm from the skin (was 2.39); at
  `jawOpen` 1 3.49 mm (was 4.70).
- Smaller: `viseme_O` 0 points under the skin (was 4, deepest 8.73 mm); `viseme_U` deepest 9.09 (12.44).
- Head gate 8 of 8. Film blink 128 / 128 then 0 / 0; rough 124 / 128 then 0 / 0: the same.
- Film cigar rides on 47 shapes (46), longest 24.8 mm at `mouthRight` (24.7 at `jawOpen`); at `jawOpen`
  1 it moves -0.6, -13.9, -10.7 mm (0, -20.8, -13.3). Rough: 33 shapes, longest 17.5 mm at `jawOpen`.
- The bake: 0 of 657 row files differ. Check and choice: the same numbers, line for line.
The ten frames on it are in section 4.

THE SECOND COLLAR HEAD, c2997c4f (the collar fades from 2 to 14 mm, was 6 to 12; STATED by the
builder, 8:58 AM MT; not joined). Built by me unasked at 9:03 to 9:05 AM MT, 2 min 40 s: film sha256
83e3de3a0af50348 (7,292,600 bytes), rough f923ae9102f3bd30. MEASURED: head gate 8 of 8; film at
`jawOpen` 1 the cigar ends 7.5 mm from the 24 nearest skin points, rough 5.3; `cigar_skin.py`:
`jawOpen` 0.25: 3 of 260 under the skin, deepest 11.25 mm; `viseme_U`: 6 under, deepest 9.04 mm,
nearest outside 0.57 mm; `viseme_O`: 0 under; `jawOpen` 1: nearest 3.54 mm; the bake: 0 of 657 row
files differ; check: no FAIL, closures 31 of 31, lip to teeth 25 of 25, jaw 30 of 30, lowest 0.66,
median 0.782. Choice not run on it. Its ten frames are in section 4. The builder asked that the
reviewers' pair stay 1a5d7a5e beside 5700592e.

## 4. The cigar in the stills, and what the ten frames show (item 2)

THE FINDING, MEASURED: `pipeline/faces/sheet_frames.py` drew the head's shapes and left the cigar where
it rests. The face player moves the cigar by the head file's `extras.rideM` at every step. So every
still of every reviewer pair before 8:20 AM MT shows a cigar the game never draws. The lead ruled at
8:20: reviewers get the game's way; the tool now does that when nothing is asked; the earlier pairs
stay in the record only. `pipeline/faces/README.md` says so.

THE TEN FRAMES of D1.79, the letters' way: 49, 52, 63, 68, 87, 131, 167, 170, 174, 178. Drawn at 8
pixels a millimetre, each still 760 by 520, pasted unscaled into the sheets. The lips' opening is 406
pixels wide at the narrowest (frame 68) and up to 710. (At 5.5 pixels a millimetre frame 68's opening
was 280 pixels: too small for the brief's 400.) The sheets are at most 1,568 pixels wide.

MEASURED on the drawn frames, the game's way, pixels of the inside of the mouth that show:

| Frame | Under the cigar, 1db259f | Under, 7e4cad5 | Over the cigar, 1db259f | Over, 7e4cad5 (WORSE on every frame) |
| --- | --- | --- | --- | --- |
| 49 | 8,503 | 933 | 907 | 8,709 |
| 52 | 755 | 45 | 164 | 613 |
| 63 | 1,608 | 57 | 381 | 1,404 |
| 68 | 1,093 | 117 | 11 | 249 |
| 87 | 2,202 | 84 | 302 | 2,067 |
| 131 | 11,220 | 1,657 | 1,263 | 10,837 |
| 167 | 123 | 36 | 38 | 161 |
| 170 | 62 | 24 | 25 | 131 |
| 174 | 3,021 | 118 | 544 | 2,833 |
| 178 | 11,380 | 1,621 | 1,160 | 10,814 |

With the cigar left at rest (the old way) the counts under it are the same on the two heads within
0.5 % (frame 49: 16,631 and 16,606): the old stills could not show the difference between the heads.
The groove under the lower lip, steepest side: 52: 7.80 to 7.17; 63: 7.53 to 7.13; 87: 7.74 to 7.13;
174: 7.35 to 6.89; WORSE at 167: 5.56 to 6.40; 170: 3.82 to 5.16; frame 68: 1.38 to 2.54.
The cigar's move at frame 49: 9.6 mm down and 7.5 mm back on 7e4cad5; 4.4 down, 6.2 back and 2.0
sideways on 1db259f. Every number: `out/work/faces/mouth8/numbers.txt` and `numbers.json`.

THE SHEETS that went out: sets K and R (the game's way; in K the upper picture of each frame is the
older head, in R the newer: `key-K-R.json`), and sets D and W (the cigar at rest, record only).
THE REVIEWERS OF K AND R, STATED by the lead at 8:29 AM MT: asked which head shows "fewer things
that look broken", of 20 answers: the newer 11, the older 2, no difference 7. Both saw the older
head's cigar higher and at or through the upper lip. Both saw on the newer head an opening over the
cigar with teeth seen through it at 49, 131 and 178. Then B125 (section 2).
STATED by the lead from the head's builder (his tool `pipeline/blender/look/cigar_hold.py`): in the
294 files of Sal in `public/faces/` `jawOpen` never passes 0.64 while `viseme_aa`, `E`, `I`, `O`, `U`,
`PP`, `FF`, `RR` reach 1.0. Not measured by me.

THE TEN FRAMES ON THE FIRST COLLAR HEAD (asked by the lead at 8:55, sent 9:00 and 9:02 AM MT).
1a5d7a5e beside 5700592e (whose stills are those of 7e4cad5: the same head bytes), the game's way.
Two pairs went to the lead; he names them for two fresh reviewers; which pair goes out is his.
- Sets G and N, 8 pixels a millimetre, the scale of K and R (`out/work/faces/mouth9/`; in G the upper
  picture is 5700592e, in N the collar head). At this scale the lips' opening at frame 68 is 388
  pixels on the collar head (406 on 5700592e): under the brief's 400.
- Sets H and V, 8.4 pixels a millimetre (`out/work/faces/mouth9b/`; in H the upper picture is
  5700592e, in V the collar head): frame 68 is 408 and 426 pixels; the widest opening 732 of 760.
MEASURED at 8 pixels a millimetre, 5700592e to 1a5d7a5e:

| Frame | Under the cigar, before | Under, collar (LARGER on 9 of 10) | Over the cigar, before | Over, collar (smaller on 10 of 10) | Groove, steepest side, before to collar |
| --- | --- | --- | --- | --- | --- |
| 49 | 933 | 1,122 | 8,709 | 1,213 | 6.52 to 6.96 (steeper) |
| 52 | 45 | 76 | 613 | 224 | 7.17 to 7.40 (steeper) |
| 63 | 57 | 199 | 1,404 | 545 | 7.13 to 6.93 |
| 68 | 117 | 338 | 249 | 55 | 2.54 to 2.78 (steeper) |
| 87 | 84 | 218 | 2,067 | 461 | 7.13 to 7.36 (steeper) |
| 131 | 1,657 | 1,649 | 10,837 | 1,350 | 5.89 to 6.34 (steeper) |
| 167 | 36 | 69 | 161 | 64 | 6.40 to 6.68 (steeper) |
| 170 | 24 | 49 | 131 | 49 | 5.16 to 5.30 (steeper) |
| 174 | 118 | 321 | 2,833 | 760 | 6.89 to 6.68 |
| 178 | 1,621 | 1,712 | 10,814 | 1,295 | 6.55 to 6.37 |

THE SAME TEN FRAMES ON THE SECOND COLLAR HEAD, c2997c4f, drawn unasked at 8 pixels a millimetre
(`out/work/faces/mouth9c/`, with sheets set-P, upper picture 5700592e, and set-Y, upper picture
c2997c4f, and `key-P-Y.json`; not sent to reviewers). MEASURED, 5700592e / 1a5d7a5e / c2997c4f:
under the cigar: 49: 933 / 1,122 / 806; 52: 45 / 76 / 115; 63: 57 / 199 / 151; 68: 117 / 338 / 274;
87: 84 / 218 / 252; 131: 1,657 / 1,649 / 1,015; 167: 36 / 69 / 63; 170: 24 / 49 / 45; 174: 118 /
321 / 229; 178: 1,621 / 1,712 / 1,090. So against 5700592e it is LARGER on 7 of 10 (52, 63, 68, 87,
167, 170, 174) and smaller at 49, 131, 178; against 1a5d7a5e it is LARGER at 52 and 87.
Over the cigar: 49: 8,709 / 1,213 / 1,107; 52: 613 / 224 / 245; 63: 1,404 / 545 / 488; 68: 249 / 55
/ 37; 87: 2,067 / 461 / 467; 131: 10,837 / 1,350 / 1,069; 167: 161 / 64 / 61; 170: 131 / 49 / 46;
174: 2,833 / 760 / 662; 178: 10,814 / 1,295 / 1,051. The groove's steepest side on c2997c4f: 6.99,
7.42, 6.95, 2.17, 7.39, 6.50, 6.69, 5.30, 6.92, 6.40 (frames in order). Frame 68's opening: 390 pixels.

Pale pixels under the cigar on the collar heads: 0 on every frame. The cigar's move at frame 49: 5.9
mm down, 6.7 back, 2.4 sideways (before: 9.6 down, 7.5 back). At 8.4 pixels a millimetre every frame
goes the same direction (`mouth9b/numbers.txt`). What the reviewers say of it: not told to me yet.

## 5. The player's sheets on 7e4cad5 (item 3)

`node pipeline/faces/player_sheet.mjs --row <id> --note "head of 7e4cad5"`, 2 min 6 s and 2 min 0 s a
row. MEASURED: every number is equal to 1db259f's in section 12b. D1.79 stepped: widest 57 px (60),
smooth 62 (65). D1.14: 60 (63) in the laugh and 57 (65) in a word stepped; 60 (62) and 53 (58)
smooth. At every closure a drawn step shows 0 pixels. The one page error is `/favicon.ico`, 404.
Files: `out/work/faces/player-7e4cad5/<row>/`.

## 6. Why tests are skipped where no head is built, and the one line (item 4)

`tests/faces.head.test.ts` (8 tests) uses `it.skipIf(!existsSync(...))` on the head's folder
(`FACES_HEAD_DIR`, or `out/work/look/ict_facekit`). Two tests of `tests/pipeline-faces.test.ts` use
`it.runIf(...)` on the pinned dictionary in `.tools/faces/` and, for one, on the head too. The head
is not in the repo (it is built), and the dictionary is fetched. So on a fresh machine they are
skipped. A skip is not a pass. The one line that builds what they need and runs them:

    bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit && npm run faces -- fetch && npx vitest run tests/faces.head.test.ts tests/pipeline-faces.test.ts

MEASURED: on `main` f7d299f's own head: 19 passed, 2 failed (the jaw), 0 skipped. On a clean checkout
of `scratch/join27` 4e013e0a: 21 passed, 0 failed, 0 skipped; 5 min 7 s on 2 cores; the jaw's line
"30 of 30 lines at or over 0.5 = 1; lowest 0.66, median 0.782". The lead asks for this line in every
join that changes the head. `tests/faces.body.sal.test.ts` (8 tests) is skipped the same way where
`out/work/sal/sal-body.film.glb` is not built; `bash pipeline/blender/sal/make_body.sh quick` builds it.

## 7. The head on a man's body (items 5 and 6 of the old hand-over)

`CONTRACT.md`, section 11, is the contract. The scene calls `bodyOf(man, bodyRoot, { config })` once (it
finds `neck`, `head`, `<man>_head_mount`, `<man>_hold_L`, `<man>_hold_R` by name and fails with the
name; it reads `faces.live.neckShare`, 0.4 today, through `liveOf(config)`), `mountHead(body, head)`
once, and `applyBody(body, face)` once a drawn frame after the body's action wrote its pose. "Takes
the cigar out" is `moveOwnThing(body, head, "R")` and back with `"head"`. Requests 10 and 11 of
`CONTRACT.md`, section 10, are still with the body's and the head's builders.

SAL'S REAL BODY, MEASURED at 8:46 AM MT on `main` c9eda71 (`tests/faces.body.sal.test.ts`, 8 of 8, film
and rough; body built with `bash pipeline/blender/sal/make_body.sh quick`, 1 min 19 s with the head in place): 65 nodes; the
mount `sal_head_mount` hangs under `head`, `head` under `neck`, then `chest`, `spine_2`, `spine_1`,
`hips`, the root; `sal_hold_L` and `sal_hold_R` hang under `hand_L` and `hand_R`; the mount at rest is
at 0, 1.3020, 0.1250 m (y up; the body's record says [0, -0.125, 1.302] in Blender's axes) and leans
0.0000 degrees from the man's axes; 79 performances, 3,239 channels, 0 of them on `neck`, `head` or
the mount; a look of 0.6 rad with `neckShare` 0.4 carries the mount 45.3 mm. So what the body's owner
STATES holds on the file. (The body before join 27 held 40 performances and 1,640 channels.)
One thing that bit: an angle near 0 read with `angleTo` grows 32-bit error past 1e-4 rad; the test
reads it from the sine of the half angle.
Still UNKNOWN, to measure in the room: that the head file's +z is the man's forward after `mountHead`
on the joined man, and that the cigar does not jump at `moveOwnThing` (both hold on the made-up body).

## 8. What Review stop 1 needs from this owner (item 6)

(a) THE CLIP OF SAL TALKING. The kit (kit/08 line 90; kit/14, section 10; `export.files.salTalking` =
"VR Poker - Preview <NN> - Sal Talking - <Resolution>") asks for Sal at the table in the room. It is
made by `npm run clip` (`tools/clip.mjs`, not ours) from a take. It cannot be made today. It needs
from others: the men's scene calling `faceAt`, `applyFace`, `bodyOf`, `applyBody`, `moveOwnThing`;
Sal's body and head joined and shipped at the Look lock; a stepped or smooth switch the capture can
set; `keep` to name the file. Which of the two ships is the lead's to name (kit/14 line 13 STATES
"The stepped, stop-motion movement stays").
What exists in its place, and is NOT that clip: `node pipeline/faces/player_clip.mjs --row <id> --note
"<head>"`: the head alone on the bench page, stepped on the left, smooth on the right, the row's sound
under both. It needs the built head in `out/work/look/ict_facekit/`, the row's file in `public/faces/`,
the row's `.ogg`, the build's Chromium and ffmpeg. MEASURED on 7e4cad5: D1.79: 1520 by 500, 104
pictures a side at 30 a second, 3.47 s, the picture changed 51 times stepped and 103 smooth, 6 closed
pictures a side, 1 min 33 s to make. D1.14 ("Take eight more."): 99 pictures a side, 3.30 s, 49 changes stepped and 98 smooth, 2 closed pictures a side. Files: `out/work/faces/clip/<row>/`. Nobody
watched or heard them.

(b) HIS FOUR FACES BESIDE A COPY OF F1. `python3 pipeline/faces/four_faces.py --stills <head
folder>/stills --sheet out/work/faces/review1/F1.copy.png [--tier rough] --says "head of 7e4cad5"`.
Left: the copy of F1. Right: the head builder's own `preset_1..4.png` (600 by 448), in the config's
order: neutral, open laugh, scowl, sceptical side-eye. Film and rough, 2412 by 940 PNG and 1568 by 611
JPEG: `out/work/faces/review1/`. The name of record (`facesStill` = "VR Poker - <Man> Four Faces <NN>
- <Resolution>") is `keep`'s and the lead's to give.

(c) THE FACE VIEWER'S ADDRESS ON THE PUBLIC PAGE. Today: the live address of kit/PROGRESS.md with
`?mode=face&man=Sal&line=D1.79&stepped=1`. MEASURED on the dev server of this branch: the mode mounts,
`vrPoker.ready` resolves, and the panel prints "no head file for Sal at /assets/men/sal-head.film.glb".
`public/assets/men/` does not exist. So it loads no shipped head until the Look lock writes
`public/assets/men/sal-head.film.glb` and `.rough.glb` (B91, the head builder's command). `?mode=face`
takes no `head=`; only the bench page `src/faces/viewer.html?head=` does. The live page itself:
UNKNOWN from this machine (it answered 403 with a "Just a moment..." check page).

## 9. Every command, with its minutes (MEASURED here: 4 cores, 7 GB, no graphics card)

| Command | What for | Time |
| --- | --- | --- |
| `npm ci`; Blender 5.3.0 into `.tools/blender/` (download.blender.org answered 403 here; a mirror gave the same sha256); `npm run faces -- fetch`; the free model of `pipeline/faces/README.md`, Job 1, into `.tools/models/wav2arkit_cpu/` with a Python in `.tools/venv-faces` | setting up a fresh machine | not timed apart: from the clone to two heads built, 9 min |
| `git worktree add --detach /tmp/look_new <commit>`; link `.tools` and `node_modules` into it; there `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Sal's head of another commit | 2 min 54 s on 4 cores; 4 min 37 s with another build beside it; about 5 min on 2 cores |
| `FACES_HEAD_DIR=/tmp/look_new/out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts` | the head gate | 1 s |
| `npm run faces -- --all --look-from /tmp/look_new --out out/work/faces/faces-<commit>`; `npm run faces -- check --look-from /tmp/look_new --dir out/work/faces/faces-<commit>`; `npm run faces -- choice --look-from /tmp/look_new` | bake, check, choice on a head that is not joined (`choice` and `check` write records: put them back with `git checkout pipeline/faces/records`) | 2 s, 2 s, 3 s |
| `npm run faces -- --all && npm run faces -- check && npm run faces -- choice` (and `npm run faces -- score` for `score.json`) | the same on this checkout's own head, for the records | 5.7 s (and 2 s) |
| The one line of section 6 | the head tests on a fresh machine | 5 min 7 s on 2 cores |
| `python3 pipeline/faces/mouth_sheet.py render --frames 49,52,63,68,87,131,167,170,174,178 --px 8 --width 760 --height 520 --drop 14 --head new=<film.glb> --head old=<film.glb> --out out/work/faces/<dir>`, then `... measure --out <dir>`, then `... sheets --out <dir> --ride on --older old --newer new --names <two neutral names> --older-says "head of <commit>" --newer-says "head of <commit>"` | the ten frames on two heads, the counts, the two sheets and the key | 3 min 13 s a head with `--ride both`; 1 min 5 s a head with `--ride on` (the default); measure and sheets under 20 s |
| `npm run faces -- sheet --row D1.79 --look-from /tmp/look_new` | Blender's stills of the three ways (the cigar now rides) | 3 min 15 s |
| `cp <head>/sal-head.*.glb out/work/look/ict_facekit/`, then `node pipeline/faces/player_sheet.mjs --row D1.79 --note "head of <commit>"` | the player's sheet of a row | 2 min 6 s a row |
| `node pipeline/faces/player_clip.mjs --row D1.79 --note "head of <commit>"` | the bench clip | 1 min 33 s |
| `python3 pipeline/faces/four_faces.py --stills <head>/stills --sheet out/work/faces/review1/F1.copy.png` | the four faces beside a copy of F1 | 2 s |
| `bash pipeline/blender/sal/make_body.sh quick` | Sal's body for `tests/faces.body.sal.test.ts` (the whole build is about 6 min, STATED) | 1 min 19 s |
| `npx tsc --noEmit` | types | under 1 min |
| `npx vitest run tests/faces tests/pipeline-faces` | both folders' tests | 11 s: 77 of 77 in 7 files, 0 skipped, at 8:46 AM MT on `main` c9eda71 merged in, with the head and the body built from it in `out/work/` |
| `npx vitest run` | the whole suite, alone on the machine | 6 min 40 s: 114 files, 1,288 tests: 1,287 passed, 1 FAILED, 0 skipped, at 8:47 to 8:54 AM MT on 00cc082 (origin/main c9eda71, join 27, merged in), with the head and the body built from `main` in `out/work/`. The one failure is not in these folders: `tests/sound.ship.test.ts`, "a row of several pieces: one cut a piece ...", "Test timed out in 5000ms" (it took 5,214 ms). Alone right after, that file passes 16 of 16 and the same test takes 2,854 ms. Told to the lead; nothing changed for it. These folders' 7 files: 77 of 77 inside the whole run |

## 10. The exact next steps for a fresh owner

1. `git fetch origin && git merge origin/main`; `npx tsc --noEmit`; `npx vitest run tests/faces tests/pipeline-faces`.
2. The records stand on `main`'s own head (section 3). When a join changes the head again: build it
   from `main` (`bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`), run
   `npm run faces -- --all && npm run faces -- check && npm run faces -- choice && npm run faces -- score`
   with no `--look-from`, and commit `pipeline/faces/records/` and `public/faces/` if a byte changed.
   If the jaw tests of `tests/pipeline-faces.test.ts` fail on that head, the head is at fault (the
   lead's ruling of 6:57 AM MT); nothing is to be loosened.
3. WHEN THE HEAD'S BUILDER SENDS ANOTHER CHANGED HEAD (B125; c2997c4f is the newest drawn here) and
   the lead asks: build it in a worktree (section 9), then the gate, the bake, the check, the choice,
   `python3 pipeline/blender/look/cigar_skin.py <film.glb>`; then the ten frames the game's way on it
   and on the head it is set beside (on a fresh machine build both; one head's ten stills take 1 min 5 s
   with `--ride on`). Use `--px 8.4` if the brief's 400 pixels must hold on the collar heads at frame 68. Send the table beside section 3's, a worse number first, and the two
   sheets with neutral names and the key. Say what was measured on the frames and nothing about how
   it looks. What to read first: the count over the cigar at 49, 131 and 178 (8,709, 10,837, 10,814
   on 7e4cad5) and the count under it (933, 1,657, 1,621).
4. In every join that changes the head: the one line of section 6, on a clean checkout of the join.
5. When the men's scenes call `faceAt`: check that they pass `lastPerformance` and `head: head.numbers`,
   that a cut line is at rest within one step in a real night, that the action writes `neck` and
   `head` every frame before `applyBody`; then measure in the room the two UNKNOWNs of section 7.
6. At the Look lock: once `public/assets/men/sal-head.film.glb` and `.rough.glb` exist, open
   `?mode=face&man=Sal&line=D1.79&stepped=1` on the dev server and on the public page and read what
   the panel prints (today: "no head file").
7. For Review stop 1: the four faces with the lead's file name; the kit's clip when the men's scene
   and `npm run clip` can make it (section 8); until then the bench clip stands in and says so.
8. When Vince's and Donnie's heads and sheets exist: their rest faces into `moods.json` and `rest.ts`,
   their heads into `HEADS` of `faces.mjs`, their own things into `OWN_THING`, the lid test on their heads.
9. When the sound's owner passes A5.07, C6.21 or D1.13: `npm run faces -- --all` picks the checked
   timing up by itself; until then they ship as they are.
10. Before every push: `git status --short references/approved` prints nothing; the trailer line
    once, on merge commits too (`git commit --amend` before the push).

## 11. Rules that bit, so they do not bite again

- Blender's stills and the game must move the cigar the same way. A still with the cigar at rest
  shows a mouth the game never draws (section 4).
- A still must be drawn large enough before it is counted: at 5.5 pixels a millimetre the narrowest
  mouth of the ten frames was 280 pixels wide.
- `git merge` makes a commit without the trailer: amend it before the push, as a step of its own.
  MEASURED fault of mine at 9:07 AM MT: the merge commit 5b6a1593 (origin/main e98305e5 into this
  branch) was pushed without the trailer, because the merge and the push stood in one command line.
  It cannot be mended without a forced push, which is forbidden. Told to the lead.
- Close only the browser and the server you started, by the handle or the process id (rule B130).
  `player_sheet.mjs` and `player_clip.mjs` do: `browser.close()` and the dev server's own process group.
- STATED by the lead, 8:41 AM MT, not on `main` yet: `launch({ frameLimit: true })` in
  `tools/lib/browser.mjs` leaves out the two no-frame-limit flags, so `page.screenshot` comes back on a
  page that runs its own loop. The tools here do not need it: they open the bench page with `?still=1`.
- The body's file changes with a join: build it again from `main` before reading a count from it
  (40 performances before join 27, 79 after).
- `player_clip.mjs` cut the film at the line's length and lost the last picture of D1.14 (99 taken,
  98 kept). It now keeps every picture taken (`-frames:v`).
- Two head builds side by side on 4 cores take 4 min 37 s each instead of 2 min 54 s.
- Do not save a file under `src/` while a player's sheet runs: the dev server loads the page again.
  The tool asks a lost step again up to three times, then stops.
- Do not start a second dev server while a player's sheet runs: the first one loaded its page again
  and hung for a minute, and the second run failed (ERR_CONNECTION_REFUSED).
- The player's sheet opens the bench page with `?still=1`: the page then draws only when asked.
  Without it the build's capture browser draws as fast as it can and a row took 5 to 8 minutes
  (MEASURED: 0.3 to 0.7 files a second without, about 4.5 a second with).
- `tests/faces.live.test.ts`, "tick for tick, over a minute", ran out of its 5 s when a head was being
  built beside it; alone it passes in 3.8 s. Run the tests with nothing heavy beside them.
- Making a row's player sheet again removes the row's folder first: copy the old sheets away before.
- The cigar's end hides the lips at the very middle of Sal's mouth: a gap counted there is never 0.
- A lit picture of the head needs the head's own point colours: the parts' flat colours are put on
  for one draw and taken off again (`faceBench.parts()` in `viewer.page.ts`).
- `--look-from` must be given to the bake AND to the check, or the check scores the wrong head.
- `choice` and `check` write records into `pipeline/faces/records/`: on a head that is not joined,
  put them back before a commit.
- Commit before `git merge origin/main`. A background job needs `(set -m; cmd >log 2>&1 &)`.
- A test with tens of thousands of `expect` calls times out: compare by hand, throw once.
- The build's capture browser runs its pictures faster than the clock; a measure of real time on a
  page needs a browser started without `--disable-frame-rate-limit`.

## 12. The second owner's record, kept whole (written 7:55 AM MT)

### 12a. The heads before 7e4cad5, MEASURED by the second owner on his builds

Each built from `origin/agent/blender-look` at the commit named, in a scratch worktree, with `pipeline/blender/look/rebuild_all.sh --only=ict_facekit`.
The row files of `public/faces/` baked against each head (the five of the table and a66dac7) are the same bytes (0 of 657 differ; a bake into another folder writes no `index.json`):
the bake reads names and the rest face, never the mesh.

| | 2aa71f1 | ad65ac4 | f18dc06 | 2490b8d (7:20 AM MT) | 1db259f (the newest, 7:30 AM MT) |
| --- | --- | --- | --- | --- | --- |
| Head gate (`tests/faces.head.test.ts`), nothing loosened | 8 of 8 | 8 of 8 | 8 of 8 | 8 of 8 | 8 of 8 |
| Blink, film: points of an eyeball that show from the front, of 240 an eye, open left / right, then in a blink | 127 / 130, then 0 / 0 | 127 / 130, then 0 / 0 | 127 / 130, then 0 / 0 | 128 / 128, then 0 / 0 | 128 / 128, then 0 / 0 |
| Blink, rough | 125 / 130, then 0 / 0 | 125 / 130, then 0 / 0 | 125 / 130, then 0 / 0 | 126 / 126, then 0 / 0 | 126 / 126, then 0 / 0 |
| Film: shapes; points | 68; 17,777 | 68; 17,777 | 68; 17,777 | 68; 17,777 | 68; 17,777 |
| Film, the cigar's ride: shapes; longest; ends apart from the skin beside it at `jawOpen` 1 | 47; 28.1 mm (`mouthRight`); 3.8 mm | 49; 22.7 mm (`mouthRight`); 2.5 mm | 49; 22.8 mm (`mouthRight`); 2.2 mm | 49; 22.7 mm (`mouthRight`); 2.3 mm | 49; 22.8 mm (`mouthRight`); 10.5 mm |
| Rough: points; ride shapes; longest; ends apart | 7,900; 34; 22.4 mm (`jawOpen`); 6.2 mm | 7,898; 35; 13.7 mm (`jawOpen`); 1.9 mm | 7,897; 35; 14.0 mm (`mouthLeft`); 1.8 mm | 7,898; 35; 13.9 mm (`mouthLeft`); 1.8 mm | 7,899; 35; 13.2 mm (`mouthLeft`); 1.7 mm |
| Check: the jaw follows the loudness (least 0.5) | PASS, 30 of 30, lowest 0.691, median 0.795 | FAIL, 29 of 30, lowest 0.47 (D2.84), median 0.702 | FAIL, 29 of 30, lowest 0.47 (D2.84), median 0.73 | PASS, 30 of 30, lowest 0.596 (D2.84), median 0.782 | PASS, 30 of 30, lowest 0.66, median 0.782 |
| Where the check reads the jaw | point 1733, 41.4 mm under the lower lip; `jawOpen` moves it 58.6 mm; lifted most by `mouthShrugLower`, 3.57 mm | point 964, 7.59 mm under; 47.4 mm; `mouthShrugLower` 18.28 mm | point 964, 7.69 mm under; 47.4 mm; `mouthShrugLower` 14.68 mm | point 966, 37.87 mm under; 57.82 mm (33.38 down); `mouthShrugLower` 8.46 mm | the same as 2490b8d |
| For knowing only: the jaw read at point 1733 | 30 of 30, lowest 0.691 | 30 of 30, lowest 0.645, median 0.784 (`jawOpen` moves it 36.97 mm) | 30 of 30, lowest 0.664, median 0.788 (36.97 mm) | not read | not read |
| The lips' opening, widest speech shape (`viseme_aa` 1) | 26.68 mm | 22.96 mm | 22.96 mm | 22.96 mm | 26.81 mm |
| F and V, lower lip to upper teeth, point to point at the 25 sounds | 1.23 to 5.44, median 1.66 mm | 4.11 to 8.33, median 4.74 mm | 4.48 to 8.10, median 5.10 mm | 4.48 to 8.10, median 5.10 mm | 0.24 to 5.33, median 0.84 mm |
| The head's own: at rest; its F shape alone | 1.46; 1.05 mm | 1.41; 0.31 mm | 1.41; 0.76 mm | 1.41; 0.76 mm | 1.41; 0.49 mm |
| Check: closures; lip to teeth by height (lips also shut on) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (5) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (6) |
| Choice on D1.79, letters: closures, lip to teeth, jaw | jaw 0.729 (STATED by the first owner) | 3 of 3, 2 of 2, 0.604, passes | 3 of 3, 2 of 2, 0.633, passes | 3 of 3, 2 of 2, 0.715, passes | 3 of 3, 2 of 2, 0.715, passes |
| Choice, model | 1 of 3, jaw 0.062 (STATED) | 0 of 3, 1 of 2, 0.362, fails | 0 of 3, 2 of 2, 0.352, fails | 0 of 3, 2 of 2, 0.229, fails | 1 of 3, 2 of 2, 0.229, fails |
| Choice, hybrid | jaw 0.141 (STATED) | 3 of 3, 2 of 2, 0.376, fails | 3 of 3, 2 of 2, 0.366, fails | 3 of 3, 2 of 2, 0.318, fails | 3 of 3, 2 of 2, 0.315, fails |

The same on all five: 657 of 657 rows have a file; top value 1; 654 closures keep a step of their own
at all 4 starts; the bake gives the same bytes again; timing 69 checked, 3 on the service's.
Only the letters route passes every check.

What the numbers show about the jaw (STATED as a reading, not as how to build a head): the check finds
the lowest front point under the lower lip and reads how far it drops. On 2aa71f1 that point is the
chin's underside. On ad65ac4 and f18dc06 it is a fold 7.6 mm under the lip, which the lips' shapes lift
by up to 18 mm, so a loud sound with a lip shape on it reads as a jaw that did not drop. On 2490b8d
and 1db259f it is 37.87 mm under the lip again and the check passes.

Worse on 1db259f than on 2490b8d, said first to the lead at 7:31 AM MT: at `jawOpen` 1 the film cigar
ends 10.5 mm from the skin beside it (2490b8d: 2.3 mm): the file's ride moves the cigar 11.2 mm down,
the 24 skin points nearest it move 20.8 mm down. The head test passes it (its rule is "less than half
of the skin's move", 12.4 mm here) and was not touched. Whether it shows: UNKNOWN. Also the hybrid
way's jaw, 0.315 against 0.318. STATED by the head's builder, not measured here: at `viseme_FF` 20 of
280 points of the lower teeth stand in the lower lip, deepest 2.8 mm.
Better on 1db259f: F and V point to point, median 0.84 mm (2490b8d: 5.10); the lowest jaw line 0.66
(0.596); the lips' opening 26.81 mm (22.96).

THE NEWEST HEAD, a66dac7 (its look files are those of b4f8755, pushed 7:40 AM MT; built by me unasked
at 7:51, 2 min 35 s; film sha256 df11f4d8d9175d02, rough 47ed26f44ed8c9cd; table to the lead at 7:55).
MEASURED beside 1db259f: head gate 8 of 8; film blink 128 / 128, then 0 / 0; rough blink 124 / 128
(126 / 126), then 0 / 0; film 68 shapes, 17,777 points; film cigar rides on 46 shapes (49), longest
24.7 mm at `jawOpen` (22.8 mm at `mouthRight`), ends 0.0 mm from the skin at `jawOpen` 1 (10.5 mm);
rough 7,902 points (7,899), 33 ride shapes (35), longest 19.2 mm at `mouthLeft` (13.2 mm), 1.6 mm
apart (1.7). The check and the choice give the same numbers as on 1db259f, line for line (jaw 30 of
30, 0.66, 0.782; opening 26.81 mm; F and V 0.24 to 5.33, median 0.84 mm; letters 0.715, model 1 of 3
and 0.229, hybrid 0.315). The 0.0 mm is not a free measure: the builder STATES the cigar's ride is now
made from the same 24 skin points the head test reads. Whether the hole under the cigar that the
reviewers named is gone on it: UNKNOWN. No still, no reviewer set and no player's sheet was made on
it. It lies in `/tmp/look2/out/work/look/ict_facekit/` (scratch); `out/work/look/ict_facekit/` of
the clone holds the head of 1db259f.

### 12b. Sal talking, for reviewers, before 8:00 AM MT (the second owner's record)

Two kinds of sheets, both stills, both made on the heads of f18dc06 and of 1db259f:

1. THE PLAYER'S SHEETS. `node pipeline/faces/player_sheet.mjs --row <id>`: the face player itself, in
   the build's browser (drawn in software), shows the row at every step of `faces.stepHz` (15 a second),
   stepped and smooth. One small frame a step, the step, the time, the file's frame, the word and the
   sound under it, a red edge where the player says the lips are closed. On each frame the lips' gap is
   counted in pixels: the page draws the same pose again with each part of the head in one flat colour,
   and the count is the run of pixels that are not skin between the lips, 9 mm to the side of the
   mouth's middle that shows less cigar (the count at the very middle is kept in the JSON too).
   Files: `out/work/faces/player/<row>/<row>.stepped.png`, `.smooth.png` (full size, 3,583 pixels wide),
   `.stepped.jpg`, `.smooth.jpg` (no side over 1,568 pixels), `<row>.json` (every number). Copies:
   `out/work/faces/player-1db259f-sheets/`, `player-f18dc06-sheets/` (no full PNG of D1.79 there).
   Sent to the lead at 7:19 AM MT (f18dc06) and 7:45 AM MT (1db259f).

   MEASURED on the drawn frames, 2.954 pixels a millimetre, gap counted 9 mm beside the mouth's middle
   (in brackets: the count at the very middle):

   | Row, way | Head | Widest gap of the row | Widest in a word | Each closure: smallest gap, step, file's frame |
   | --- | --- | --- | --- | --- |
   | D1.79 stepped (52 steps, 3.46 s) | 1db259f | 57 px (60), step 44, "company" [AH] | the same | B of "bottle": 0 px (0), step 20, frame 82. M and P of "company": 0 px (0), steps 45 and 46, frames 183 and 186 |
   | | f18dc06 | 50 px (61), step 44 | the same | B: 0 px (3), step 20. M and P: 0 px (3), steps 45 and 46 |
   | D1.79 smooth | 1db259f | 62 px (65), step 44 | the same | B: 0 px (0), step 21, frame 84 (the step before, frame 80: 1 px). M and P: 0 px (0), steps 45 and 46, frames 180 and 184 |
   | | f18dc06 | 55 px (66), step 44 | the same | B: 0 px, step 21 (frame 80 also 0 px (7)). M and P: 0 px (3) |
   | D1.14 stepped (50 steps, 3.27 s) | 1db259f | 60 px (63), step 6, in the laugh before the words | 57 px (65), step 42, "more" [AO] | M of "more": 0 px (0), step 40, frame 162 |
   | | f18dc06 | 61 px (71), step 6 | 52 px, step 42 | M: 0 px (4), step 40 |
   | D1.14 smooth | 1db259f | 60 px (62), step 22, in the laugh | 53 px (58), step 42 | M: 0 px (0), step 41, frame 164. The step before it (step 40, frame 160, inside the M's sound) shows 6 px |
   | | f18dc06 | 61 px (70), step 22 | 48 px, step 42 | M: 0 px (4), step 41; frame 160 shows 5 px |

   So at every closure of both rows, both ways, both heads, a drawn step shows the lips 0 pixels apart
   beside the cigar, against 48 to 62 pixels at the widest word. On 1db259f the count at the very
   middle is 0 at the closures too (the builder STATES the cigar moved 2.7 mm toward the corner). At
   the F of "for" and the V of "save" (lip to teeth, not a closure) the gap is 11 to 14 pixels on
   1db259f, 8 to 12 on f18dc06. D1.14 starts with a sound the script asks for ("laughing", STATED by
   `script/lines.json`): its first 2 seconds are that sound, with no word.
   The page wrote one error line: a 404. MEASURED by asking each address alone: every file the viewer
   reads answers 200 and `/favicon.ico` answers 404.

2. THE REVIEWER FILES of D1.79 said the three ways (letters, model, hybrid), from Blender's stills
   (`npm run faces -- sheet --row D1.79 --look-from /tmp/look2`), 33 moments, four rows a file, columns
   P, Q, R, nine files a set, two sets with the ways in a different order, a `key.json` beside them, no
   way's name in a picture or a file name. Made by `out/work/faces/reviewer_sets.py <out> <commit>
   ["P,Q,R ways/P,Q,R ways"]` (scratch, not in the repo). Made three times and sent to the lead:
   f18dc06 (7:03 AM MT, `out/work/faces/reviewers-f18dc06/`), 2490b8d (7:24, `reviewers-2490b8d/`,
   made unasked) and 1db259f (7:33, `reviewers/`).

   THE THREE PAIRS' COUNTS, STATED by the lead (stills that fit the sound / that do not, of 31):

   | Pair, head | Set | Model | Hybrid | Letters |
   | --- | --- | --- | --- | --- |
   | First, f18dc06 | 1 (P letters, Q model, R hybrid) | 14 / 17 | 18 / 13 | 26 / 5 |
   | | 2 (P hybrid, Q letters, R model) | 14 / 17 | 19 / 12 | 28 / 3 |
   | Third, 1db259f | 1 (P model, Q hybrid, R letters) | 14 / 17 | 19 / 12 | 28 / 3 |
   | | 2 (P letters, Q hybrid, R model) | 14 / 17 | 19 / 12 | 28 / 3 |

   The lead STATES (7:40 AM MT): three pairs, three heads, one order: model least, hybrid, letters
   most. The second pair's counts (2490b8d) were not told to me. THE CHOICE: the letters' way stands.
   It is also the only way that passes every check of `choice` (MEASURED, section 3). No fourth pair is
   asked on the ways. The record `pipeline/faces/records/choice.json` on `main`'s head was not written
   again by me (section 2).

   WHAT BOTH REVIEWERS NAMED ON THE LETTERS' WAY ONLY, on 1db259f (STATED by the lead): a dark hole
   under the cigar at the right of the lower lip in 15 frames (largest at 49, 131, 178; a pale piece
   inside it in 9); at frame 68 a folded, rolled-out lower lip with a separate lump beside the cigar;
   a square dent under the lower lip at 52, 63, 87, 167, 170, 174. These are the head's builder's to
   mend. The shapes worn there, MEASURED (read from the job the stills were drawn from; the same values
   as the shipped `public/faces/D1.79.json`; 60 frames a second), sent to `head_builder_four` and to
   the lead at 7:42 AM MT:

   | Frame | Word | Top shapes by value |
   | --- | --- | --- |
   | 68 | "good" | `sal_cigarClench` 1.000, `viseme_U` 0.996, `browInnerUp` 0.612, `browOuterUpLeft/Right` 0.529, `eyeWideLeft/Right` 0.345, `mouthFrownLeft/Right` 0.318; `jawOpen` 0 |
   | 49 | "the" | `sal_cigarClench` 1.000, `viseme_TH` 0.800, `mouthFrownLeft/Right` 0.318, `browInnerUp` 0.310, `jawOpen` 0.290 |
   | 131 | one frame before "I" | `sal_cigarClench` 1.000, `viseme_aa` 0.702, `mouthFrownLeft/Right` 0.318, `browInnerUp` 0.212; `jawOpen` 0.05 |
   | 174 | "company" | `sal_cigarClench` 1.000, `viseme_kk` 0.824, `mouthFrownLeft/Right` 0.318, `browInnerUp` 0.239; `jawOpen` 0.11 |
   | 178 | "company" | `sal_cigarClench` 1.000, `viseme_aa` 0.714, `browInnerUp` 0.490, `browOuterUpLeft/Right` 0.435, `mouthFrownLeft/Right` 0.318; `viseme_PP` 0.20, `jawOpen` 0.06 |
   | 52, 63, 87, 167, 170 | the dent | `viseme_aa` 0.28; `viseme_kk` 0.73; `viseme_aa` 0.42; `viseme_O` 0.31; `viseme_RR` 0.51 (clench 1.000 and frown 0.318 on each) |

   MEASURED on all 33 stills of each way: `sal_cigarClench` is 1.000 on every still of all three ways;
   a `viseme_` shape above 0.3 is worn on 29 of 33 stills of the letters' way, 0 of 33 of the model's,
   7 of 33 of the hybrid's. So each named break is the clench at 1 together with one `viseme_` shape.
   UNKNOWN: which of the two makes the hole. A still of each `viseme_` shape alone, with the clench,
   with and without the frown, would say (asked of the head's builder, not made by me).

What these sheets do not say: how the mouth moves between two steps, whether it sits on the sound, or
whether any shape is the right one for its sound. Nobody watched it move. Nobody heard it.


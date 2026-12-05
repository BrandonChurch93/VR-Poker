# Generated men, Pass 2: the arrival command, the per-man table and the bind, on Sal's stand-in

**Standing.** The generated mesh is a Hunyuan3D-2mv mesh (Tencent Hunyuan 3D 2.0 Community License,
https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE): **stand-in, never shipped**, nothing of it under
`public/` (lead, Dec 4, 3:46 PM MT). It was made from a **derived working input (lead, Dec 4, 3:00 PM MT)**, not from
approved pictures. Its colour is **projected, not generated**. Hands, ring, head, and in this pass the shirt and tie,
are ours (Pass 26 files). No score is given here and no blind pair is made in this pass (lead, Dec 4, 4:27 PM MT: the
blind pair is made again with the first Tripo body).

Every number is MEASURED by the script named unless it says STATED or UNKNOWN.

- Code commit: `074cb42e2c840f6b760ef95d4f076382136a8882`, no uncommitted change (in `stills/capture.json`,
  `seat_metrics.json`, `sheets.json`). Site tree: `agent/blender-sal` `2a7d9c65`, tracked files unchanged.
- Built on whole-game `155057ae`.
- One command made everything in this folder but the sheets and the hand-built row:

      SHOTS=rest,plate,sip3,deal3,push3 bash pipeline/generated/arrive.sh sal /tmp/gen/sal_body_apose_fb.hy2mv.shape.glb --head /tmp/gen/sal_head_hy2mv.shape.glb

  Its whole printout is `arrival_run.txt`. With no file named it takes the newest `.glb` in `/tmp/gen/arrivals/<man>/`
  (head: `/tmp/gen/arrivals/<man>/head/`). What it does a step, and what is not built yet for a delivered file:
  `pipeline/generated/TRIPO_ARRIVAL.md`.
- Sheets: `python3 pipeline/generated/make_sheets2.py /tmp/gen/arrive_sal/seat <Pass 1 seat dir> <hand-built seat dir> <Sal Pass 26 folder> /tmp/approved_copy/V1.png <out>`
- Raw files, not committed (over 10,000,000 bytes): body 14,431,368 bytes, sha256 `55405ab8…0d1a`; head 19,649,860
  bytes, sha256 `dc6bf9d9…ce2e` (whole in `arrival.json`, `arrival_head.json`).

## Files

| file | what |
|---|---|
| `arrival_run.txt` | the command's printout: arrival check of body and head, build, performances, seat numbers |
| `arrival.json`, `arrival_head.json` | the arrival check's records |
| `build.film.json`, `build.rough.json`, `fit.json` | the build's records (envelope, shoulder caps, our shirt and tie, weights) |
| `performances.generated.film.json` | all 143 performances, 2,436 steps, Pass 2 trial |
| `performances.handbuilt.film.json` | the same on the hand-built file, measured again today with the same script (same numbers as Pass 1's record) |
| `seat_metrics.json`, `patches_drawn.png` | widths and colour patches of the seat still; where each patch fell |
| `stills/` | the five stills (2720 x 1530, film) and `capture.json` |
| `1_…` to `5_…png`, `sheets.json` | Pass 2 trial, Pass 1 trial, hand-built, approved V1 (copy): seat, hands, collar and tie, shoulders, three moments |

## Arrival check on the stand-in (step 1; `arrival.json`)

945,044 triangles, 257,464 points (257,405 one per place), 430,238 triangles with no area, 1 mesh, 1 piece, 0 open
edges, box 1.6313 x 1.9747 x 0.5621, up y, toes +z, scale to our 1.494 m: 0.75657, no images and no maps, arms clear
of the trunk (27.8 % of the height has arm, gap, trunk, gap, arm), legs apart, mouth box 0 of 1,128 cells with over 2
layers. Head file (step 1b): 1,298,916 triangles, 2 pieces (676,558 and 236), 0 open edges, up axis x, no images,
36.5 x the film head budget; nothing is built from it.

## The bind: all 143 performances, 2,436 steps

| | Pass 2 trial | Pass 1 trial | hand-built |
|---|---|---|---|
| cloth through the table, worst / performances over 5 mm | 0.49 cm / 0 | 3.51 cm / 65 | 0.43 cm / 0 |
| skin (our hand) through the table | 1.51 cm / 40 | 1.51 cm / 40 | 1.51 cm / 40 |
| sleeve in trunk, worst / over 5 mm / at rest | 6.00 cm / 143 / 5.92 cm | 6.00 cm / 143 | 5.21 cm / 143 / 5.00 cm |
| hand in trunk | 5.73 cm / 24 | 1.43 cm / 3 | 5.66 cm / 40 |
| hand in hand | 0.98 cm / 6 | 0.98 cm / 6 | 0.98 cm / 6 |
| hand in head | 0.38 cm / 0 | 0.38 cm / 0 | 0.38 cm / 0 |
| stretch, upper arm L / R | x2.785 / x2.689 | x3.148 / x3.354 | x2.422 / x2.400 |
| stretch, shoulder L / R | x1.767 / x1.927 | x2.485 / x2.317 | x1.962 / x1.962 |
| stretch, chest (generated cloth alone) | x1.946 (x2.232) | x2.549 | x1.480 |
| stretch, spine_2 | x1.701 | (not in Pass 1's top six) | x1.824 |
| stretch, forearm L / R | x1.489 / x1.502 | x1.678 / (not in top six) | x1.525 / x1.567 |

## Counts

| | Pass 2 trial | Pass 1 trial | hand-built |
|---|---|---|---|
| body film: triangles / bytes | 54,967 / 6,133,680 | 54,346 / 5,706,976 | 55,038 / 5,444,764 |
| body rough: triangles / bytes | 22,300 / 4,242,724 | 17,840 / 3,890,032 | 22,494 / 4,121,496 |
| second build, same bytes | yes, film and rough | yes | (not this unit's) |
| skeleton and 143 performances | byte-for-byte the hand-built file's | the same | — |
| seat still, film: draw calls / frame triangles | 233 / 569,940 | 229 / 568,698 | 243 / 570,082 |

Film meshes: skin 3,272, ring 256, our shirt 15,184 (1,116 of 16,300 taken out), our tie 4,587 (645 of 5,232 taken
out), generated suit 31,668. The page's own count of the body reads 56,755, that is 1,788 more than the file's
record; UNKNOWN which objects the page adds.

## Seat still against V1 (`seat_metrics.json`)

| row | V1 (STATED by Sal Pass 26) | Pass 2 trial | Pass 1 trial | hand-built |
|---|---|---|---|---|
| 700 | 510 | 470 (−7.8 %) | 603 (+18.2 %) | 531 (+4.1 %) |
| 760 | 558 | 628 (+12.5 %) | 608 (+9.0 %) | 577 (+3.4 %) |
| 820 | 632 | 612 (−3.2 %) | 623 (−1.4 %) | 634 (+0.3 %) |
| 840 | 667 | 613 (−8.1 %) | 648 (−2.9 %) | 651 (−2.4 %) |

The four rows lie at Sal's upper arm to forearm, not on his shoulder line.

Colour patches, RGB distance to V1's patch (places picked on Pass 1's pictures; `patches_drawn.png` shows where they
fell on this still. Seen there: the sleeve patch lies at the arm's outer edge, the shirt patch on our collar wing, the
tie patch on our knot and the waistcoat patch at the edge of our tie, so the Pass 2 column is not a like-for-like
reading of the generated cloth's colour):

| patch | Pass 2 trial | Pass 1 trial | hand-built |
|---|---|---|---|
| sleeve | 58.1 | 77.3 | 90.9 |
| lapel | 18.8 | 18.8 | 13.5 |
| waistcoat | 52.7 | 21.2 | 51.7 |
| shirt | 52.1 | 70.5 | 56.2 |
| tie | 9.0 | 40.9 | 54.2 |
| back of his right hand | 65.5 | 65.5 | 65.3 |

## What was built for the lead's four points

- (a) the bind. The generated cloth is brought to the hand-built radii a cell (trunk, upper arms, forearms at 0.97),
  then weighted a second time in our rest pose from the hand-built cloth made finer (24 smoothing rounds), 4 bones a
  point. Record: `build.film.json` → `envelope`, `weights`.
- (b) the wrists. Our shirt cuffs stay; the sleeve's end is held 3 mm outside them (73 and 55 points held). Seen in
  `2_hands_2x_vs_V1.png`: a cream cuff between sleeve and hand at both wrists, as on the hand-built. UNKNOWN from any
  view but the seat whether the sleeve's opening shows a gap.
- (c) collar and tie. Our shirt and tie stay (`ours` in `men.json`); pieces of them more than half hidden under the
  generated suit on the trunk's front are taken out whole (1,761 triangles), the tie's hidden triangles are cut, and
  the generated cloth is pressed 4 mm under what stays (245 points).
- (d) the shoulders. Three tries: envelope with no fade (row 700: 515 px; shoulder tips drawn out like plates in the
  picture); envelope with fades (596 px); fades plus shoulder caps, a ball round each arm's top joint (470 px). The
  third is in this build. With the caps against without (every 4th step): upper arm stretch x2.785 / x2.643 against
  x2.588 / x2.548, shoulder stretch x1.727 / x1.927 against x1.926 / x2.124. `GEN_BALL=0` builds without them.

## What differs from the hand-built body and from V1, largest first

1. Chest cloth stretch x1.946 against the hand-built x1.480 (+31 %); upper arm x2.785 / x2.689 against x2.422 /
   x2.400 (+15 % / +12 %).
2. Row 760 is +12.5 % against V1 (hand-built +3.4 %); rows 700 and 840 are −7.8 % and −8.1 % (hand-built +4.1 %,
   −2.4 %): the trial is wider than V1 on row 760 and narrower on the other three.
3. Sleeve in trunk 6.00 cm against the hand-built 5.21 cm, in all 143 performances for both (5.92 cm and 5.00 cm at
   rest: it is there before anything moves).
4. Collar and tie (`3_collar_tie_3x_vs_V1.png`): V1 and the hand-built show a cream shirt front between the collar
   wings down to the waistcoat's V; the trial shows the generated suit's projected colour there, and a patch of the
   generated tie's projected colour under the chin above our knot. Our tie lies over the generated front for
   the whole of its length; on V1 and the hand-built it goes under the waistcoat's V.
5. Shoulders (`4_shoulders_2x_vs_V1.png`): the trial's shoulder tops beside the neck stand higher in the frame than
   the hand-built's; not measured as a number in this pass.
6. Waistcoat (`1_seat_rest_vs_V1.png`): V1 and the hand-built show a waistcoat darker than the jacket; the trial's
   front under our tie is one striped cloth of the jacket's lightness (projected colour).
7. Hand in trunk 5.73 cm in 24 performances (hand-built 5.66 cm in 40).

## Tried and dropped (all on the stand-in)

- Widening share 0 in the fit: rows 500 / 665 / 630 / 596, upper arm x3.64 / x3.21. Dropped for share 0.5.
- Collar: a window cut triangle by triangle (ragged holes); the whole shirt pressed under (a wide cream panel showed);
  press with a lifted margin (ragged V); hidden triangles cut on the shirt as well as the tie (jagged lower edges on
  the collar wings). In the build: whole-piece rule, cut on the tie only.
- Sal's stand-in through Vince's and Donnie's base files as a plumbing test, 3 tries, no generator run: stops at the
  fit (Vince: lower-trunk stretch 0.50; Donnie: no elbow found for the right forearm). UNKNOWN for their own meshes.

## Not done, and why

- The file's own texture is not carried: the stand-in has none, and the path that keeps a delivered file's UV and
  images through the reduction is not written (`TRIPO_ARRIVAL.md`, point 1).
- No side view and no rough still in this pass: the time went to the bind.
- The draw calls (233 a frame) were not worked on (lead: the joined page's question).
- `references/approved`: untouched; `git status --short references/approved` prints nothing and the manifest check
  gives 15 OK at this commit.

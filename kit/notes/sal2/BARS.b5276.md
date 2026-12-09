# sal2: the bars of the gap trial (B5276), written and pushed before any build

Written 12:42 PM MT, Wednesday, Dec 9. Tree of the trial's base: c9dc57f9 (36 mm). No build is made yet; no src line, no test and
no approved file is touched by this commit. The print these rest on: NOTES.b5229.md (commit cdb21b2d).

## The lead's words (B5276 (2)), STATED

- (G1) px of the head (the face's piece or the cut-off part) between the wing and his cloth at ticks 0, 58 and 124, close eye and
  seat, both tiers: 0.
- (G2) what shows there, where anything shows, is shirt or coat cloth, its lit luma inside the 10th to 90th percentile of that
  cloth's own px beside it.
- (G3) the collar's rows as they are (8 passed, 1 expected fail), no head file touched, no bar of the collar's moved, the files'
  bytes said before the build.
- (G4) P1's shade line on the coat (64 of 72 rows, middle 7 px) said beside as a number, no bar.
- The 51 mm cap stays CLOSED by name. ONE trial in the cloth's files alone. No form that is closed by name is opened again without
  a new number.

## How each is read (the print's own rules, gap44.py of NOTES.b5229, not changed for the trial)

The page: night.later, seed 1987, line D2.10, captions off. Close eye: at 0, 1.25, 0.90, aim 0.03, 1.16, -0.58, fov 30, 768 by 768.
Seat: the page's own still "eyes", 1280 by 960, fov 70. Ticks 0, 58 (the action "laugh"), 124 (idle, head yaw -20.6 deg). Rough and film.
Twelve draws. Each px of the id, file-place and room-place pictures is ONE surface (no smoothing).

- HIS LEFT WING: the px of the shirt's mesh (rough sal_body, film sal_shirt) on a wing island (over 200 points, y 0.939 to 1.078 each
  within 4 mm, under 0.13 m broad) whose file x reaches past +0.05 m.
- THE WINDOW follows that wing: the wing's seen px give a least-squares map from the wing's file places to the picture; the file place
  0.10871, 1.05989, 0.11945 (rough) or 0.11041, 1.05684, 0.11237 (film) is put through it; the window is 60 mm to its left, 66 mm to
  its right, 85 mm up, 55 mm down, at the mm per px of that place's depth.
- HIS CLOTH: any px of the meshes sal_shirt, sal_body, sal_jacket, sal_waistcoat, sal_tie.
- (G1) THE GAP, by rows: a run of px that are no cloth of his, starting in the window right after a px of his left wing, with any
  cloth of his at its right end (runs of 80 px or more are not ended). G1 counts the px of those runs that are px of the mesh "head"
  on sal_head_mount, in any piece. Bar: 0 on each of the twelve draws.
- (G2) THE PLACE: the px of G1's runs that are not head px, and the runs of the window that start right after a px of his left wing
  and are cloth of his more than 150 mm further from the eye than the window's middle place on the wing (what is seen through the
  hollow between the wing and the coat's front). Bar, two parts: (i) every px of the place is of sal_shirt / sal_body (shirt) or
  sal_jacket (coat); (ii) for each of those meshes with px in the place, the mean lit luma (0.2126 R + 0.7152 G + 0.0722 B of the
  page's still) of its px in the place lies from the 10th to the 90th percentile of the lit luma of the same mesh's px in the window
  that are not in the place and not more than 150 mm behind. A draw with no px in the place meets G2.
  MY DEFAULTS, named: the waistcoat and the tie may END a run of G1 (they are his cloth) but a px of theirs IN the place does not
  meet (i); in rough the shirt, waistcoat and tie are one mesh (sal_body), so (i) cannot tell them apart there and (ii) is read
  against all of sal_body's px beside.
- (G3) tests/scene.sal.collar.browser.test.ts: 8 passed, 1 expected fail (9), no line of it changed; every other file named
  tests/scene.sal.* and tests/world.sal.* run on the trial, each file's count written, the red rows the same as on the base and no
  other. The two head files are not written. The files' bytes on the base c9dc57f9, before the build (sha256, bytes):
  - public/assets/men/sal-head.film.glb   5356fb21a9c7558ccd6438ff29f1dc0c291e8e3065c57fcfdaee19ff20dd6583, 5451236
  - public/assets/men/sal-head.rough.glb  ffcee66d0c2474eefa6616b4c713fdb3276b7f6dd5084ef7508c1f22024e1b9d, 3397200
  - public/assets/men/sal-body.film.glb   e173dd0daae5b4510e950cfd788098faef8c12c88d55c11b00e3438412981162, 6702452
  - public/assets/men/sal-body.rough.glb  0b7ed72fffc0728cd92891320435d749d93b72670f752c3facb3ee686acd3a55, 4391100
  - src/scenes/sal/built/rough.cap.json   b935d8377a5a1cd6ae3d73ceb8abe76f937d5401b8e392636165dffcd2eb108f, 4303
  - src/scenes/sal/built/rough.cloth.json 4f01b71899ba79458f8598b73c3353daa1e3af572a3c9cb1ec034eb522a93fac, 1377
  The head files the lead placed (ae31794f, the under-collar paint) are not on this base; the trial does not write them either way.
- (G4) no bar. Said beside every result: on the copy of P1 a shade line on the coat right after the collar's edge in 64 of 72 rows,
  middle 7, most 11 px (6.0 / 9.5 mm), luma 73.9 against the coat's 105.0; on the copy of V1 in 14 of 57 rows, 1 px at most. Ours:
  the breadth, by rows, of coat px right after the wing's edge that are darker than the coat's middle luma in the window by 15 or
  more, printed for each draw.

## What the base gives (MEASURED, NOTES.b5229; `python3 /tmp/k/print/tab44.py`)

| G1, head px in the gap | tick 0 | tick 58 | tick 124 |
|---|---|---|---|
| rough, close | 18 | 108 | 162 |
| rough, seat | 4 | 23 | 44 |
| film, close | 103 | 163 | 359 |
| film, seat | 20 | 35 | 76 |

All twelve are over the bar. G2 on the base: the place at tick 124 holds the coat's far side (rough 1495 px, lit luma 59.1; film
206 px, 68.9); its percentile read against the coat beside it is UNKNOWN until the row prints it.

## What would flatter these bars (printed beside, no bar laid by me)

- G1 needs a px of his left wing at the run's left. If the wing is hidden, moved off the place or made narrower, G1 falls with no
  gap closed. Printed for each draw: the left wing's seen px in the window, the map's rms, and the rows of the window in which the
  wing's last px is followed by a head px with no cloth of his after it (not in G1 by its rule).
- G1 is by rows: a head px above or below the wing with cloth beside it is not counted. Printed: the head px in the window cut off
  from the face's piece (the old shape count: 163 rough, 359 film at tick 124).
- A cover that hides the head by standing in front of the wing would also read 0. Printed: the wing's seen px against the base's
  (close tick 124: 8544 rough, 8235 film in the map), and px differing from the base's still outside the window.
- Edges of the lit still are mixed px; the id pictures are not. G1 is read on ids alone.

## Order

1. These words pushed. 2. The row file tests/scene.sal.gap.browser.test.ts (G1 and G2 by the rules above), seen red on the base,
committed and pushed. 3. The means in one line to the lead, then ONE trial in the cloth's files alone. 4. The sheet of 4 and 4 by
lot plus a row with the same picture twice drawn anew, with the question on the notch at ticks 0 and 58.

## Addendum, Dec 9, 1:43 PM MT (B5303; written after the build, nothing of a bar moved by it)

- G1 stays on the print's WHOLE count (B5303 (2)); the row prints the split beside it (runs ending on other cloth; runs ending
  on the left wing itself). My default of counting only runs that end on other cloth was ruled NO.
- G2's place, amended and taken by B5303 (3): every seen px of the added faces, not only those between the wing and his cloth. It
  asks more, not less. On the base the place holds 0 px, so G2's 12 rows passed there on nothing: G2 was NOT seen failing on the
  base (MEASURED, /tmp/k/gap/row.sh base, commit 72aeff69: 12 failed | 12 passed; G1 the print's twelve numbers).
- Printed beside for each cell (B5303 (4)): the wing px hidden by the added faces; the head px covered, and how many of them
  outside the gap; G1 with the added faces not drawn.
- The means (one line, mailed 1:14 PM): new coat cloth faces added to the mesh sal_jacket in both body files, no standing point
  moved. The ONE build: b08f1966 on agent/sal2-gap-trial, unnamed.
- Not foreseen: `npm run sal:cap` found the cap's depth on the built rough body at 34 mm (it held 36 mm). 7 of the 122 faces of
  rough's tick 124 part are left out, being the ones tests/scene.sal.rough-cull.test.ts would count (11 points).
- Tools of this trial: scratch/b5276.*.txt beside this file (the lot's key is not among them).

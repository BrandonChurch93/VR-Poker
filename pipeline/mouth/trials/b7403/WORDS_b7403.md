# B7403 (5): words and forecast, pushed before the read

Clock 9:22 PM MT, Dec 12 (read by the command that wrote this line). Root free 1957 MB, memory 4609 MB, load 0.12. Tip
before this: f7e696a1e. Zero starts of a page. ONE script, `read11_b7403.py`, pushed before it runs, run ONCE, by
file. No src line, head, page or check file is changed. Nothing mended, placed, offered or laid.

## Read by hand before these words (named)

For the paper of B7403 (6), by `rg`, `sed` and `wc` on the scratch clone `/dev/shm/c79` (the pair's tree), names and
a few lines only, nothing run:

- `src`'s folder names; which files hold the words toneMapping, Exposure, vertexColors, envMapIntensity.
- `src/shop/roughthing.ts` lines 1 to 30 (it is about bought things, not heads).
- `src/world/lights.ts` lines 580 to 588, 1050 to 1056, 1326 to 1348, and its lines that hold "mouthBox" or
  "vinceMouth"; counts of lines with tier, rough, film in `src/world/look.ts`, `lights.ts`, `materials.ts`,
  `index.ts`, `src/faces/head.ts`, `headcast.ts`, `glb.ts`, `src/scenes/vince/built/index.ts`, `headdrawn.ts`,
  `src/core/headsetgrade.ts`.
- None of them tells a point colour. No file under `pipeline/heads` was opened.

## What the script does

- Rough cf2fda54cd2315dc: the point colour, as the file holds it, of rows 3951, 3969, 3970, 3964, 3990, with each
  row's part. Then, for the 34 px, the colour those rows give at each px (the three rows of its triangle, weighed by
  where the line from the eye meets it, as read10 cast it): the mean over the 34.
- Film 29570caa9cfa7558: at most six rows, chosen by this rule set now: the rows of the triangles the line meets at px
  (546, 550), (547, 550), (546, 549), (547, 551), in that order, the first six different rows. Their part, place and
  point colour.
- It says how the file holds the colour (the attribute's name, numbers a row, kind). It reads no other row's colour,
  no material, no still.
- Beside them, from Report 497's paper (not read again): the px of the 34 on rough 106.3, 34.5, 26.1; part 4's px on
  rough 97.5, 27.1, 21.0; part 4's px on film 63.4, 13.9, 10.1.

## Forecast (as the file's numbers of 0 to 255)

- (L1) Rough rows 3969, 3964, 3990 (part 4): each R 115 to 133, G 29 to 36, B 29 to 34 (my guess: 115, 29, 29).
- (L2) Rough rows 3951, 3970 (part 3), with little trust, I have no paper on part 3's colour: R 150 (115 to 200),
  G 45 (29 to 80), B 45 (29 to 80); each lighter than 115, 29, 29 by Lum (over 47.3).
- (L3) Film's rows: all of part 4; 115, 29, 29 to the number on at least all but one of them.
- (L4) The mean colour the rows give over the 34 px: R 130 (115 to 165), G 36 (29 to 55), B 36 (29 to 55). Over
  115, 29, 29 that is 1.13, 1.25, 1.25 (low 1.00; high 1.45, 1.90, 1.90). The px of the 34 over part 4's px on rough
  are 1.09, 1.27, 1.24.
- (L5) The colour is the attribute COLOR_0, 4 numbers a row, unsigned bytes, normalised, on both tiers.
- Seconds: 2 (low 1, high 20). Bound 25 s.

What would make them fall: (L1) if a part 4 row holds another colour than part 4's own (then the rows' colours and
not the mix of parts make the px); (L2) if part 3's rows are as dark as part 4's or darker (then the mixed triangles
are not lighter by their rows, and the 34 px are lighter for another reason); (L3) if film's rows differ from
rough's part 4 rows (then the tiers' point colours differ at this place); (L4) follows from them.

## Added 9:24 PM MT, after the read (the lines above are left as they were)

- FAULT, mine, said, not mended: the words above call `/dev/shm/c79` "the pair's tree". It is not. Its work tree
  stands on d3a519d4e, and 24 files of `src` differ between it and the pair 0743e0b4, among them
  `src/world/lights.ts`, `src/faces/head.ts`, `src/capture/api.ts`. So the line numbers above for `lights.ts`
  (580 to 588, 1050 to 1056, 1326 to 1348) are d3a519d4e's, not the pair's. The pair's own numbers are in
  `PAPER_b7403.md`, read from the pair's blob. The read of (5) itself took both head files by their hashes and is
  not touched by this.

# Donnie's rough body and glass, packed to their share of the rough frame

The lead's rulings B373, B412 (5), B419 and B453, Dec 4, 2026. Branch `agent/rough-bodies`.
Code commits: `e418508c` (plan, rough file, glass), `5f38938c` (the loader's lines, alone), `ab992e2b` (chain and
zipper paint), `4398bb92` and `db1897819d5c39f3166943a739519bb28938e55e` (jeans paint). Every picture here is derived;
none is approved. Nothing here says how it looks: only what is the same, what differs and by how much.

## Rebuild

    bash pipeline/blender/donnie/make_body.sh quick && cp out/work/donnie/donnie-body.rough.glb public/assets/men/

MEASURED: the film file keeps its bytes (`7a9e6454…5b7065`); the rough file is `7f30f077…ff12d5` (1,669,588 bytes);
`rough_pack.record.json` is the pack's own record of that run.

The proofs (each from a clean tree; `captures/*.record.json` name the commit):

    node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough
    node pipeline/look/bench/rough_bodies/capture.mjs --man donnie --tier rough --label rough
    node pipeline/look/bench/rough_bodies/capture.mjs --man donnie --tier film  --label film      # about 53 min here
    python3 pipeline/look/bench/rough_bodies/compare.py donnie out/work/rough_bodies/donnie/rough out/work/rough_bodies/donnie/film out/work/rough_bodies/donnie/compare --before out/work/rough_bodies/donnie/before

`before` is the same capture with the tree at `e5575f45` (the joiner's code tip, where this branch starts).

## Draws and triangles (MEASURED, `drawlines.mjs --tier rough`, hand.before-draw frame 33, room.v1, 1280x720)

| | before, `e5575f45` | after, `db189781` | share |
|---|---|---|---|
| body, draws main + shadow pass | 12 + 12 | 2 + 1 | 2 + 1 |
| body, triangles both passes | 22,496 | 9,880 | 10,000 |
| glass, draws main + shadow pass | 5 + 5 | 1 + 0 | 1 + 0 |
| glass, triangles | 368 | 181 | |
| held cards | 1 + 1, 160 | 1 + 1, 160 | 1 + 1 |
| held cards and glass, triangles | 528 | 341 | 1,000 |
| Donnie, whole (with the stand-in head, 1 draw, 288) | | 7 draws, 10,509 | 12 draws, 25,000 |
| the whole frame | 204 draws, 396,100 | 158 draws, 376,217 | 100 draws, 200,000 |

Files: `drawlines_before.*`, `drawlines_after.*`. The whole frame is still over its share by other owners.

## How it is packed (STATED; the plan is `pipeline/blender/donnie/rough_pack.json`)

- `donnie_sleeves`: sleeves and pockets, every triangle (1,260 + 184), the world's cream satin. Its node says
  `extras.castShadow: false`.
- `donnie_body`: 7,036 triangles, one material (`donnie_painted`), each part's colour on its corners. Kept whole:
  skin 1,032, jacket body 1,560, sleeve stripes 792. Thinned: rib 1,172 to 720, tee 360 to 260, zipper 1,272 to 500,
  chain 360 to 240, jeans 1,680 to 1,300, jeans' stitching 264 to 132, shoes 1,312 to 500. It casts by a shadow set
  of 1,400 triangles (700 from the skin, 350 from the sleeves, 350 from the jacket body) written after its own
  triangles and named in `extras.shadowDraw {start,count}`.
- Paint set by measuring the pictures, not by the materials' base colours (linear): chain [0.138, 0.082, 0.008],
  zipper [0.06, 0.035, 0.012], jeans [0.074, 0.118, 0.226], skin [0.64, 0.307, 0.211].
- Glass, rough tier only: one mesh, one material, no shadow.

## Rough after against rough before (MEASURED, `after_against_before/`)

In `printed.txt` and `numbers.json` of that folder the word "film" stands for the rough tier BEFORE the pack: the
script was given the before folder in the film's place. In the pairs, after is on the left. The `*_chest_pair.png`
are the chest (zipper, chain, rib) at the seat's own size and at 3x, for B453 (4).

- Body outline, seat: mean 0.06 to 0.07 px, 99th 1.41, greatest 4.24 px = 7.62 mm (the gap between the thinned
  jeans' legs). At 3x: mean 0.004 to 0.015, 99th 1.0 or less, greatest 1.0 to 2.0 px = 0.81 to 1.62 mm.
- Felt beside his left hand on the side away from the lamp (luma 0 to 255) differs by 0 to 3.72 (rest at 3x:
  83.37 after, 87.09 before; with nothing of his casting 105.01). His right hand's felt: "no felt seen".
- Whole picture, mean absolute difference: 1.21 to 1.24 (seat), 2.11 to 2.39 (3x); on the body 4.64 to 5.35.
- Chain pixels at rest, 3x (3,738 px), red/green/blue: 154.7/96.2/48.1 after, 164.6/108.4/53.5 before. The jeans
  seen from the seat at rest (8,512 px): 134.4/127.9/135.2 after, 135.9/128.6/135.2 before; per pixel they differ
  by 24.5 on the mean (the painted jeans have no weave: the lit side reads paler, the shaded side bluer).

## Rough against film (MEASURED, `rough_against_film/`; rough on the left)

Both tiers at 1280x720, hand.whole, seed 1987: rest = frame 1300 (idle), cards = 1212 (look at his cards),
action = 2940 (sip). `seat` is room.v1; `x3` is the same eye turned to him, field of view narrowed three times.

| state, camera | outline mean px | 99th px | greatest px | greatest mm at the man | felt beside left hand, rough / film / differ |
|---|---|---|---|---|---|
| rest, seat | 1.43 | 25.41 | 39.05 | 70.10 | 77.74 / 80.48 / 2.74 |
| rest, x3 | 2.80 | 46.63 | 50.60 | 41.00 | 83.37 / 87.31 / 3.94 |
| cards, seat | 1.01 | 4.12 | 8.54 | 15.34 | 87.24 / 88.06 / 0.82 |
| cards, x3 | 1.24 | 5.00 | 8.54 | 6.92 | 84.27 / 85.91 / 1.64 |
| action, seat | 1.85 | 33.10 | 42.76 | 76.75 | 68.76 / 69.93 / 1.17 |
| action, x3 | 2.94 | 43.82 | 70.00 | 56.94 | 75.31 / 80.46 / 5.15 |

- Where the greatest sits (MEASURED): one patch at the picture's right lower edge, his left elbow and the jacket's
  side by the chair: film covers 1,089 px (rest, seat) and 5,579 px (rest, 3x) there that rough does not; rough's
  elbow is a straight cut where film's is round. It is the build's own rough shape, not the pack: the rough BEFORE
  the pack against film reads the same greatest (39.05, 50.60, 42.76 and 70.00 px). On his cards the elbow is
  elsewhere and the greatest is 8.54 px.
- Whole picture, mean absolute difference rough against film: 6.16 to 6.31 (seat), 11.40 to 11.71 (3x).
- The two tiers' cameras as recorded differ in the last digits (`sameCameraInBothTiers: false`), as in Vince's
  folder: the film tier draws 16 samples and the record holds the last one's camera (STATED).

## What differs most, worst first (seen in the pairs at 3x, rough against film)

1. Left elbow and the jacket's side: a straight cut on rough, round on film (the numbers above; the same before).
2. Neck and hands: one flat colour; the world's clay dots are not worn on rough.
3. Chain: flat brown-gold on rough, metal with highlights on film. Zipper: a thin straight dark line, not metal.
4. Sleeves and jacket: rough's folds are flat faces with hard edges; film's are round. The black parts' highlights
   read a little greyer.
5. Jeans: no weave. Rib hem: its pale line is fainter.
6. Glass: one roughness; the whiskey's glow is given up; the ice is cut at the whiskey's top.
7. His shadow comes from a coarser set; felt beside the left hand differs from film by 0.82 to 5.15.

## Records

- `captures/rough.*`: commit `db189781…`, clean. `captures/before.*`: commit `e5575f45…`, clean.
- `captures/film.*`: the page was built from `5f38938c…`, clean (`commit`, read when the page was opened; the page
  is a copy of the tree frozen then). Its `commitWhenWritten` reads `db189781…`, clean: the paint commits landed
  while the film capture ran. Between the two (MEASURED, `git diff --name-only 5f38938c db189781`) the rough GLB,
  its plan and Vince's proof folder changed, none of which the film tier loads.
- `drawlines_after.*`: commit `db189781…`, clean. `drawlines_before.*`: `e5575f45…`.
- Tests at `db189781` (MEASURED): `npx tsc --noEmit` no output; `tests/scene.donnie.{actions,body,loading}`,
  `tests/scene.vince.{actions,body,loading}`, `tests/men.test.ts`, `tests/men.sipcut.test.ts`, `tests/join.fans`,
  `tests/join.glass`: 61 passed, 1 skipped, 0 failed. `tests/scene.donnie.body.test.ts` was changed for the pack
  (B453 (1)).

## Seen on the way, not this lane's (both tiers alike)

During "sip" a fan of cards hangs in the air beside his raised arm while a second fan is in his lower hand, and a
glass stands on the table while he lifts one (the two-glasses fault is the joiner's, B471). Cause not looked into.

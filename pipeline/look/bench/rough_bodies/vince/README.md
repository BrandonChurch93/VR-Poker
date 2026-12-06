# Vince's rough body and glass, packed to their share of the rough frame

The lead's rulings B373, B412 (5) and B419, Dec 4, 2026. Branch `agent/rough-bodies`.
Code commits: `9ec597ae` (pack tool, plan, rough file, glass) and `59df977a86f305183bf760c0a50d9b68cb3276c9`
(the loader's lines, alone). Every picture here is derived; none is approved. Nothing here says how it looks:
only what is the same, what differs and by how much.

## Rebuild

    bash pipeline/blender/vince/make_body.sh quick && cp out/work/vince/vince-body.rough.glb public/assets/men/

MEASURED: it writes the film file with the same bytes as before (`038fc079…`) and the rough file
`a4526a58…` (1,294,452 bytes); `rough_pack.record.json` is the pack's own record of that run.

The proofs (each from a clean tree; `captures/*.record.json` name the commit):

    node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough
    node pipeline/look/bench/rough_bodies/capture.mjs --man vince --tier rough --label rough
    node pipeline/look/bench/rough_bodies/capture.mjs --man vince --tier film  --label film      # about 65 min here
    python3 pipeline/look/bench/rough_bodies/compare.py vince out/work/rough_bodies/vince/rough out/work/rough_bodies/vince/film out/work/rough_bodies/vince/compare --before out/work/rough_bodies/vince/before

`before` is the same capture with the tree at `e5575f45` (the joiner's code tip, where this branch starts).

## Draws and triangles (MEASURED, `drawlines.mjs --tier rough`, hand.before-draw frame 33, room.v1, 1280x720)

| | before, `e5575f45` | after, `59df977a` | share |
|---|---|---|---|
| body, draws main + shadow pass | 8 + 8 | 2 + 1 | 2 + 1 |
| body, triangles both passes | 16,856 | 9,928 | 10,000 |
| glass, draws main + shadow pass | 2 + 2 | 1 + 0 | 1 + 0 |
| glass, triangles | 304 | 152 | |
| held cards | 1 + 1, 120 | 1 + 1, 120 | 1 + 1 |
| held cards and glass, triangles | 424 | 272 | 1,000 |
| Vince, whole | 24 draws, 18,176 | 8 draws, 11,096 | 12 draws, 25,000 |
| the whole frame | 204 draws, 396,100 | 188 draws, 389,020 | 100 draws, 200,000 |

Files: `drawlines_before.*`, `drawlines_after.*`. The whole frame is still over its share by other owners.

## How it is packed (STATED; the plan is `pipeline/blender/vince/rough_pack.json`)

- `vince_jacket`: the jacket, every triangle (3,508), the world's leather. Its node says `extras.castShadow: false`.
- `vince_body`: skin, turtleneck, trousers, belt, buckle, buttons, shoes, every triangle (4,920), one material
  (`vince_painted`) with each part's colour on its corners. It casts by a shadow set of 1,500 triangles (900 thinned
  from hands, wrists and neck, 600 from the jacket) written after its own triangles and named in
  `extras.shadowDraw {start,count}`. No triangle of the main pass is thinned or moved.
- The loader reads two marks: `userData.castShadow !== false` and `userData.shadowDraw`.
- Glass, rough tier only: wall and whiskey are one mesh with one material, no shadow.

## Rough after against rough before (MEASURED, `after_against_before/`)

In `printed.txt` and `numbers.json` of this folder the word "film" stands for the rough tier BEFORE the pack: the
script was given the before folder in the film's place. In the pairs, after is on the left.

- Body outline: 0 px (mean, 99th, greatest), 0 pixels in one only, in all three states and both cameras.
- Felt beside his hands on the side away from the lamp (luma 0 to 255), seat: left hand at rest 74.88 against
  74.89; on his cards 72.59 against 72.62; ante 105.47 against 104.81 (left) and 85.45 against 85.14 (right).
  Greatest difference 0.69. With nothing of his casting the same felt reads 106.16, 105.36, 116.76 and 114.43,
  so giving the hands' shadow up would have differed by 11 to 33: over the lead's 10, hence the shadow set.
- His right hand's felt is not seen from the seat at rest or on his cards ("no felt seen").
- Whole picture, mean absolute difference: 0.31 to 0.36 (seat), 1.23 to 1.26 (3x); on the body 1.70 to 2.90.

## Rough against film (MEASURED, `rough_against_film/`; rough on the left)

Both tiers drawn at 1280x720, hand.whole, seed 1987: rest = frame 1300 (idle), cards = 1224 (look at his
cards), action = 784 (ante). `seat` is room.v1 (the player's own size); `x3` is the same eye turned to him with
the field of view narrowed three times.

| state, camera | outline mean px | 99th px | greatest px | greatest mm at the man | felt beside hand, rough / film / differ |
|---|---|---|---|---|---|
| rest, seat | 1.05 | 4.47 | 10.0 | 17.95 | L 75.17 / 75.72 / 0.55 |
| rest, x3 | 1.78 | 7.62 | 22.6 | 18.40 | L 74.20 / 75.00 / 0.80 |
| cards, seat | 1.11 | 5.00 | 11.0 | 19.75 | L 72.68 / 73.18 / 0.50 |
| cards, x3 | 1.83 | 7.81 | 26.2 | 21.29 | L 71.83 / 72.72 / 0.89 |
| action, seat | 0.96 | 4.47 | 12.0 | 21.54 | L 105.84 / 106.17 / 0.33; R 87.37 / 87.84 / 0.47 |
| action, x3 | 1.48 | 7.62 | 22.6 | 18.36 | L 104.26 / 104.57 / 0.31; R 98.23 / 99.01 / 0.78 |

- The outline against film is the build's own rough against film: the pack moved no outline pixel (0 px above),
  so these numbers were the same before the pack.
- The two tiers' cameras as recorded differ by 0.8 to 1.4 mm in place and 0.0012 to 0.0022 in the projection
  (`sameCameraInBothTiers: false`). STATED, not measured further: the film tier draws 16 samples, each moved a
  part of a pixel, and the record holds the last one's camera. The bones and the hands are at the same places
  in both (MEASURED: equal to the last digit in the two `capture.json`).
- Whole picture, mean absolute difference rough against film: 5.40 to 5.71.

## What differs most, worst first (seen in the pairs at 3x)

1. Hands and neck: one flat colour; the world's clay (its dimples and shading detail) is not worn on rough.
2. Turtleneck and cuffs: flat; the knit's ribs are gone.
3. Buckle and buttons: no longer metal (one painted material).
4. Glass: one roughness for wall and whiskey, the wall laid over the whiskey by the order of the triangles.
5. His shadow comes from a coarser set; felt beside the hands differs by 0.69 or less.

## Records

- `captures/rough.*`: commit `59df977a…`, clean. `captures/before.*`: commit `e5575f45…`, clean.
- `captures/film.*`: the page was built from `59df977a…`, clean (`commit`, read when the page was opened; the
  page is a copy of the tree frozen then). Its `commitWhenWritten` reads `e5575f45…`: when the film capture
  ended the tree stood, clean, at `e5575f45` for Donnie's before capture. No file the film tier loads differs
  between the two commits (MEASURED by `git diff --name-only e5575f45 59df977a`: Vince's rough GLB, and source
  and pipeline files the frozen page does not read again).
- Tests at `59df977a` (MEASURED): `npx tsc --noEmit` no output; `tests/scene.vince.{actions,body,loading}`,
  `tests/join.fans`, `tests/join.glass`, `tests/men.test.ts`, `tests/men.sipcut.test.ts`: 0 failed. No test
  file was changed for Vince.

## Seen on the way, not this lane's (MEASURED in hand.whole)

Vince's hold bones do not move during "sip" or "look at his cards", and his glass stays at its place on the table
through "sip"; "ante" does move his right hand. SEEN in the pairs, cause not looked into: two glasses stand at
his place in both tiers (the table's layout has a `glass.Vince` of its own beside the one his props build).

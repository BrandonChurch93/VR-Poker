# Shop, pass 41: what a bought thing costs on the rough tier; the film pair on the card

Every number here was read from a run on this machine. Nothing was rebuilt in this pass.

## 1. Each of the eighteen, one buy in the room, the rough frame

Tool: the joiner's `node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset shop.<thing> --frame 560`,
at `98c28003bd726a319c4fff54a4831620d02c074b`, nothing changed (each `98c28003/things/<thing>.json.record.json` names it).
The things are on the line `shop: shop.scene/shop.active.props`. The card is its own line, 1 draw, in every one of these frames.

| thing | things a buy | meshes | draws, main pass | draws, shadow pass | draws, both | triangles (model) | whole frame, draws | merged, no shadow | merged, casting | roughness | metalness | note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| lighter | 1 | 5 | 5 | 5 | 10 | 140 | 128 | 1 | 2 | 0.32 to 0.9 | 0 to 0.72 |  |
| whiskey_bottle | 1 | 4 | 4 | 4 | 8 | 272 | 127 | 1 | 2 | 0.32 to 0.8 | 0 to 0.55 | picture: label |
| glass | 1 | 4 | 5 | 4 | 9 | 664 | 127 | 2 | 3 | 0.24 to 0.32 | 0.02 to 0.06 | one see-through part (40 triangles, opacity 0.42, both sides): kept as a 2nd draw |
| beer | 1 | 3 | 3 | 3 | 6 | 376 | 125 | 1 | 2 | 0.3 to 0.8 | 0 to 0.62 | picture: label |
| dice | 2 | 2 | 2 | 2 | 4 | 24 | 122 | 2 | 4 | 0.62 to 0.62 | 0.02 to 0.02 | picture: the faces; 2 things a buy |
| peanuts | 1 | 4 | 4 | 4 | 8 | 2284 | 127 | 1 | 2 | 0.76 to 0.88 | 0 to 0.02 |  |
| darts | 3 | 6 | 6 | 6 | 12 | 396 | 131 | 3 | 6 | 0.34 to 0.74 | 0 to 0.7 | 3 things a buy |
| ball | 1 | 1 | 1 | 1 | 2 | 816 | 121 | 1 | 2 | 0.78 to 0.78 | 0 to 0 |  |
| quarters | 1 | 2 | 2 | 2 | 4 | 224 | 123 | 1 | 2 | 0.34 to 0.84 | 0 to 0.72 |  |
| camera | 1 | 7 | 7 | 7 | 14 | 248 | 132 | 1 | 2 | 0.15 to 0.8 | 0 to 0.55 |  |
| boombox | 1 | 5 | 0 | 5 | 5 | 960 | 124 | 1 | 2 | 0.35 to 0.82 | 0 to 0.65 | by the floor, out of the seat's view on this frame: shadow pass only |
| hairspray | 1 | 4 | 4 | 4 | 8 | 632 | 126 | 1 | 2 | 0.54 to 0.78 | 0 to 0.1 |  |
| flare | 1 | 3 | 3 | 3 | 6 | 216 | 124 | 1 | 2 | 0.74 to 0.8 | 0 to 0.05 |  |
| firecrackers | 1 | 3 | 3 | 3 | 6 | 992 | 125 | 1 | 2 | 0.65 to 0.9 | 0 to 0.15 |  |
| bottle_rocket | 1 | 3 | 3 | 3 | 6 | 192 | 125 | 1 | 2 | 0.78 to 0.84 | 0 to 0 |  |
| extinguisher | 1 | 4 | 4 | 4 | 8 | 698 | 127 | 1 | 2 | 0.42 to 0.85 | 0 to 0.55 | picture: label |
| clippers | 1 | 3 | 3 | 3 | 6 | 36 | 125 | 1 | 2 | 0.38 to 0.78 | 0 to 0.65 |  |
| tonic | 1 | 4 | 4 | 4 | 8 | 232 | 126 | 1 | 2 | 0.34 to 0.82 | 0 to 0.55 | picture: label |

Sum over the eighteen buys: 21 things, 67 meshes, 130 draws (63 main, 67 shadow), 9,402 triangles.
With no bought thing the frame is 118 draws, 209,704 triangles (pass 40).
"merged" columns are sums worked out from the meshes, not drawn: no thing was merged in this pass.

The materials, mesh by mesh (colour, roughness, metalness, picture, see-through, shadow), are in `9d1a6273/thingcost.json`
and `9d1a6273/thingcost.txt`, written by `npx tsx pipeline/look/bench/shop_tools/thingcost.ts` at `9d1a6273e2504a1f534597ffa6ad2b6d5200bd1e`.
All 67 are MeshStandardMaterial; none glows; four carry a label picture, the dice carry the faces; one part of the glass is see-through.

## 2. The three nights

Tool: `pipeline/look/bench/shop_tools/thingsnights.probe.ts` (how to run it is in its first lines), at `9d1a6273`, nothing changed.
File: `9d1a6273/nights.json`.

| seed | hands | ticks | most bought things in the room at once | presses on the shop | ticks with the card open |
|---|---|---|---|---|---|
| 2 | 13 | 67,059 | 0 | 0 | 0 |
| 5 | 18 | 93,156 | 0 | 0 | 0 |
| 9 | 24 | 138,154 | 0 | 0 | 0 |

The made-up player of these nights never opens the shop, so there is no moment with a bought thing in the room on any of them.
The frame at "that moment" is then the frame with none: 118 draws, 209,704 triangles.
`config.shop.maxLooseOfAKind` is 9; no number in the config caps the total.

## 3. The film pair on the card

Tool: `node pipeline/look/bench/shop_tools/seat3x.mjs --tier film --out <folder>` (preset `hand.before-draw`, frame 33, 16 samples, 2720x1530),
once at `895e68bf1985f42c1b116288fdce6882b91d93ed` and once at `39d73ab8cb3325f030e7d8184144b11049b79f16`, nothing changed in either
(the records beside the pictures name them). Count: `python3 pipeline/look/bench/shop_pass41/filmdiff.py 895e68bf 39d73ab8` -> `film_diff.json`.

| picture | pixels | pixels that differ | largest step | sha256 of both files |
|---|---|---|---|---|
| `shop_card_3x_film.png` | 4,161,600 | 0 | 0 | `b883166f…e4b5dcc8` (the same file, byte for byte) |
| `shop_seat_film.png` | 4,161,600 | 0 | 0 | `9af6827e…e33a9b833` (the same file, byte for byte) |

The card as the tool saw it: at `895e68bf` 6 materials, 6 groups, 12 triangles, castShadow true; at `39d73ab8` 1 material, 0 groups, 12 triangles, castShadow true
(`run.txt` in each folder). Each run took 12 min 46 to 48 s.

## Not known

- What is seen of a bought thing's lost shadow on the rough tier: nothing was drawn without one.
- Whether a merged thing with one material draws pixel for pixel like the eighteen do now: nothing was merged.
- How many bought things a real player has in the room at once: the three nights buy none.

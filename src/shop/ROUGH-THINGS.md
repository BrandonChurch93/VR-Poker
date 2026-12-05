# The bought things on the rough tier: what each costs now and what it would cost merged (a proposal, B605 2)

BUILT since `537bf160` and `6b25ed20` (Dec 5, 5:25 AM MT): see "Built (B656)" at the foot. The text from here to that heading is the proposal as it was written, when nothing was built. Written Dec 5, 2026, 4:21 AM MT, by the shop's builder. Every number is MEASURED on this machine unless it says STATED or UNKNOWN.

## The three nights

MEASURED with `pipeline/look/bench/shop_tools/thingsnights.probe.ts` at `9d1a6273e2504a1f534597ffa6ad2b6d5200bd1e` (the join's `cbaad2d5`, the card's commits and three bench tools; no change in the tree). Whole nights played by name (`night.first`, capture, the made-up player), one tick at a time:

| Seed | Hands | Ticks | Most bought things in the room at once | Presses of the shop | Ticks with the card open |
| --- | --- | --- | --- | --- | --- |
| 2 | 13 | 67,059 | 0 | 0 | 0 |
| 5 | 18 | 93,156 | 0 | 0 | 0 |
| 9 | 24 | 138,154 | 0 | 0 | 0 |

The made-up player never touches the shop, so on these nights no thing is bought and there is no such moment to count a frame at. The frame with no bought thing is the join's counted frame: 118 draws, 209,704 triangles at `39d73ab8` (the shop 1 draw, 12 triangles).

What bounds the number in a real night: the player's money, and `config.shop.maxLooseOfAKind` (9). There is no cap on the whole. UNKNOWN: how many a person buys.

## What each costs now

MEASURED with the joiner's own count, `drawlines.mjs --tier rough --preset shop.<thing> --frame 560` (1280x720, the view `room.v1`), at `98c28003bd726a319c4fff54a4831620d02c074b`, no change in the tree: one buy of the thing, served and at rest, the card lying beside it. The shop's line for the bought things is `shop: shop.scene/shop.active.props`; the card's line is 1 draw more in every row. The triangles are the model's own (`pipeline/look/bench/shop_tools/thingcost.ts`); the count's number is twice that where every mesh is in both passes.

| Thing | Things a buy | Meshes | Main pass | Shadow pass | Draws now | Triangles | Whole frame now | Merged, no shadow | Merged, casting | Roughness | Metalness | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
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
| all eighteen, one buy each | 21 | 67 | 63 | 67 | 130 | 9,402 | not drawn together | 22 | 43 | | | the sum of the rows above |

- Every mesh is one material (the models are already merged by material) and every one casts a shadow, so a thing costs two draws a mesh.
- Over the shop's share of 10 with the card and ONE buy: the lighter (11), the darts (13), the camera (15). The boombox would be 11 on a frame that sees it.
- The whole frame at these frames is 121 to 132 draws against 100. Eleven of the eighteen frames also have one caption up.
- All 67 materials are `MeshStandardMaterial` and none glows (MEASURED by `thingcost.ts`). No part of a model is moved by the shop's drawer (read in `src/shop/draw3d.ts`: it sets a thing's place and turn only).

## What merging to one draw needs

The model is built once for both tiers (`buildShopKindMesh`). The proposal changes the rough tier alone, in `buildThingModel` of `src/shop/draw3d.ts`: on the film tier the model is used as it is now.

1. One mesh: the model's meshes joined into one geometry.
2. One material, with each part's own colour, roughness and metalness kept exactly:
   - colour: on the corners (the geometry's `color`), as the house card's edges have it since `39d73ab8`;
   - roughness and metalness: a second set of uv pointing each part at its own texel of one small shared picture (a few texels, nearest, no mipmaps), read as the material's roughness and metalness maps. Without this a thing's parts would share one roughness and one metalness, and brass, steel and paper would read the same: the camera runs from 0.15 to 0.8 in roughness and 0 to 0.55 in metalness.
3. The five with a picture (the labels of the whiskey, the beer, the tonic and the extinguisher; the die's faces): the picture stays the material's map on the first uv; the parts with no picture read one plain texel of it, as the card's edges do.
4. No shadow pass: `castShadow` false on the rough tier.

The cost after: 1 draw a thing, the triangles unchanged. Two things do not come to 1 a buy that way:
- the glass has one see-through part (the 40-triangle rim, opacity 0.42, both sides, 2 draws in the main pass now). Kept see-through it is a second draw (drawn one side, 1 draw); made solid the glass is 1 draw and the rim reads as a solid ring. I propose the second draw;
- a buy of dice is 2 things and a buy of darts 3, each with its own place, so 2 and 3 draws. One draw for the pair or the three is possible (one instanced mesh a kind) and is a larger change to how the shop holds a thing; not proposed in the first step.

With the card's 1 draw, the shop then stands at 10 or fewer with up to nine bought things in the room, and passes it at the tenth. One buy of each of the eighteen would be 23.

## What would differ from now, to be measured before it is taken

- UNKNOWN until tried: how much is seen of the shadow each thing loses on the felt. On the rough tier the card's own loss was 0 pixels; a standing bottle's will not be. The middle way is the column "merged, casting": one mesh that still casts, 2 draws a thing.
- UNKNOWN until tried: whether the merged material draws each part to the pixel as now. For the card it did (0 of 921,600 at the seat).
- Nothing on the film tier changes: the same models, the same shadows.

## The order I propose

1. One thing first, the camera (7 meshes, 14 draws, the widest spread of roughness and metalness): built both ways (no shadow; casting), each with a pair from the seat and at 3 times on the rough tier and the count of pixels that differ, and the film pair to show 0 differ. Sent to the lead before any other is touched.
2. On the lead's word which way: the other seventeen by the same code path (it is one function, not eighteen rebuilds), with the count by line per thing and a pair each.
3. The glass's rim and the dice and darts as the lead rules.

Files it would touch: `src/shop/draw3d.ts`, `src/shop/props3d.ts`, `tests/shop.*`. None outside the shop's folders. No number in `config/look.json` or the light's files.

## Built (B656)

The lead took the proposal with five points (B656, Dec 5, 4:50 AM MT). What stands on `agent/shop-unit`:

- `src/shop/roughthing.ts`: `mergeThingForRough` joins a thing's plain solid shapes into one shape with one material (corner colours; roughness and metalness read through `uv1` from the one small picture `shop.rough-table`; a label's picture kept on the one material). A see-through shape stays a shape of its own. `src/shop/draw3d.ts` calls it in `buildThingModel` when the tier is rough, and at no other time.
- THE ONE FLAG: `ROUGH_THINGS_CAST_SHADOW` in `src/shop/roughthing.ts`. `537bf160f363cab2b93647793b8f8d0774e4a866` has it `false`, `6b25ed20b158204a9ebda77b887b4ceb8149ce98` has it `true` (the tip: the things still cast). The lead's ruling on the lost shadows is that one line; the tests read the flag and follow it.
- Correction to the table above: the glass's see-through wall is drawn twice in the main pass (both sides), so the glass joined is 3 draws without shadow and 5 casting, not 2 and 3; the sums for the eighteen are 23 and 45, not 22 and 43.

### The camera, both ways (MEASURED)

Take `shop.camera`, frame 560, rough tier, 1280x720, each from a clean commit.

| | `39c554f8` (as it was) | `6b25ed20` (joined, casting) | `537bf160` (joined, no shadow) |
| --- | --- | --- | --- |
| Shapes of the camera | 7 | 1 | 1 |
| The joiner's count, the shop's line | 15 of 10 | 3 of 10 | 2 of 10 |
| The joiner's count, the whole frame | 130 draws, 204,964 triangles | 118 draws, 204,964 triangles | 117 draws, 204,716 triangles |
| Seat picture, pixels that differ from `39c554f8`, of 921,600 | | 0 | 818 (largest step 114 of 255) |
| 3x picture, pixels that differ, of 921,600 | | 1 (by 1 step) | 5,177 (largest step 114; all darker in the picture with the shadow) |

The 5,177 are the camera's shadow on the felt, on the print in front of it, on its own lower body and under the lens ring.

### Tests restated by tier

The nine tests that held "the rough tier's shapes are the film tier's, and every shape casts" are restated by tier, none removed: `shop.disposal` (pictures by name per tier), `shop.pbr-and-budget` (two: the bounds on every material, the count by tier; `castShadow` on rough equals the flag, triangles equal), `shop.props-integration` (rough draws at most film's and at most 3 a model; boxes by the corners), `shop.props3d.audit` (the same), `shop.tier-switch` (four: the pictures' names per tier, 9 and 10; the box by the corners; a tier's materials the same each time it comes round). New: `tests/shop.roughthing.test.ts`.

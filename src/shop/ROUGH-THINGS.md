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

### The other seventeen (MEASURED)

The same code path as the camera (`mergeThingForRough`), nothing written for one thing alone. Rough tier, 1280x720, the take `shop.<thing>`, frame 560, each picture from a clean commit: before at `39c554f89d78648ec13e1d44cf01ede9d46c16b2`, after at `6b25ed20b158204a9ebda77b887b4ceb8149ce98` (the flag `true`: every bought thing still casts). "Shop's line" is the joiner's own count (`whole_game_join1/drawlines.mjs`), the card's 1 draw in it. "Before" in that column is the count of pass 41 at `98c28003` (the models were the same). Pixels are of 921,600; "step" is the largest difference in any colour channel, of 255.

| Thing | Shapes before | Shapes after | Shop's line before | Shop's line after | Whole frame after | Seat: pixels that differ | 3x: pixels that differ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| darts (3 things) | 6 | 3 | 13 | 7 | 123 | 0 | 0 |
| lighter | 5 | 1 | 11 | 3 | 118 | 1 (step 16, at 254, 677) | 0 |
| glass | 4 | 2 | 10 | 6 | 121 | 0 | 0 |
| whiskey_bottle | 4 | 1 | 9 | 3 | 119 | 2 (step 1) | 22 (step 1) |
| peanuts | 4 | 1 | 9 | 3 | 119 | 1 (step 16, at 254, 677) | 1 (step 1) |
| hairspray | 4 | 1 | 9 | 3 | 118 | 0 | 0 |
| extinguisher | 4 | 1 | 9 | 3 | 119 | 2 (one step 1; one step 16 at 254, 677) | 19 (step 1) |
| tonic | 4 | 1 | 9 | 3 | 118 | 4 (largest step 16, at 254, 677) | 11 (largest step 32; 3 over 4 steps) |
| beer | 3 | 1 | 7 | 3 | 119 | 0 | 3 (step 1) |
| flare | 3 | 1 | 7 | 3 | 118 | 0 | 0 |
| firecrackers | 3 | 1 | 7 | 3 | 119 | 0 | 0 |
| bottle_rocket | 3 | 1 | 7 | 3 | 119 | 0 | 0 |
| clippers | 3 | 1 | 7 | 3 | 119 | 0 | 2 (step 1) |
| boombox | 5 | 1 | 6 | 2 | 118 | 0 | 0 |
| dice (2 things) | 2 | 2 | 5 | 5 | 120 | 0 | 0 |
| quarters | 2 | 1 | 5 | 3 | 119 | 0 | 0 |
| ball | 1 | 1 | 3 | 3 | 119 | 0 | 0 |

- The triangles of every thing are the same before and after (the record of each picture lists the shapes).
- The glass is 6 because its see-through wall stays a shape of its own, drawn twice in the main pass (both sides) and once in the lamp's pass: 3 + 2 for the glass, 1 for the card.
- The boombox lands by the floor, out of the seat's view on this frame: its 1 draw is the lamp's pass. Its two pictures show no part of it.
- The dice and the ball were one shape a thing already; nothing was joined.
- The 3x pictures of the lighter, the flare and the bottle rocket were taken a second time at `e7d1ee2a787b5f21c645387bf11f1fe68bf3fbbb` (the same `src/` as `6b25ed20` but for this file) with the camera aimed at the place the before picture's record names (`--aim-at`). Aimed by the tool's own reading, the box around one joined shape is not to the last decimal the box around its parts' boxes, the aim moved about 0.1 mm and the whole picture moved with it (499,154, 751,869 and 867,808 pixels differ, none of it a change in what is drawn).
- The one pixel at (254, 677) that differs by 16 in four seat pictures is not on a bought thing (they stand near 760, 430). UNKNOWN what it is: to be read from two pictures of one commit.

### Four and nine things in the room (MEASURED)

`pipeline/look/bench/shop_tools/manybought.mjs` at `e7d1ee2a787b5f21c645387bf11f1fe68bf3fbbb`, rough tier, 1280x720, the view `room.v1`: the take `shop.camera` with further buys pressed one after another, the frame taken when all are served and at rest. A thing's "alone" count is the frame with every other shape of the shop set aside (by layers, not by hiding).

| | One (the camera) | Four (camera, lighter, glass, whiskey) | Nine (those and peanuts, hairspray, beer, ball, quarters) |
| --- | --- | --- | --- |
| Frame | 560 | 4,020 | 4,320 |
| The whole frame | 118 draws | 123 draws, 206,180 triangles | 133 draws, 212,294 triangles |
| The shop's line | 3 | 8 | 14 |
| Of them in the lamp's pass | 1 | 5 | 10 |
| Things on the felt, in the seat's view | 1 | 2 (camera, lighter) | 3 (camera, lighter, hairspray) |
| Things by the floor | 0 | 2 (glass, whiskey) | 6 (glass, whiskey, peanuts, beer, ball, quarters) |

- A thing on the felt costs 2 (1 and 1 in the lamp's pass); the glass 5 when it is seen. A thing by the floor is not in the seat's view and costs its lamp's-pass draws only: 1, the glass 2.
- The shop's line passes 10 at the sixth buy of this order: 1 + 2 + 2 + 2 + 1 + 1 + 2 = 11 (reckoned from the rows of the nine-things frame, not drawn at six).
- Nine in view at once and all casting would be 1 + 8 x 2 + 5 = 22 (reckoned). The frame did not come to it because the felt had a clear place for three of the nine.
- The table lands a bought thing on the felt only where its footprint finds a clear place (`src/scenes/table/landing.ts`, `firstClear`), else by the floor at ONE place, `LANDING.floorAt` (0.352, 0.86). MEASURED in the nine-things frame: six things stand at (0.352, 0, 0.86), inside one another. That file is the table's; nothing was changed.

### What two changes would save (reckoned, not built; B680, 3)

(a) One shadow-only shape for all bought things that stand still, rebuilt when a thing is bought or moved, so that the lamp's pass costs 1 draw for all of them.

| | Shop's line now (MEASURED) | With (a) (reckoned) |
| --- | --- | --- |
| One thing (the camera) | 3 | 3 |
| Four things (the frame above) | 8 | 4 |
| Nine things (the frame above) | 14 | 5 |
| Nine things all in the seat's view, one of them the glass (reckoned) | 22 | 13 |

- The reckoning: the card 1, each thing in view 1 in the main pass (the glass 3), the lamp's pass 1 for all.
- What stands against it, read in three r185 (`node_modules/three/src/renderers/webgl/WebGLShadowMap.js`, the walk of the lamp's pass): a shape is drawn into the lamp's pass only if it is visible and on the main camera's layers. A shape that only casts can therefore not be kept out of the main pass by its layers; with a material that writes no colour and no depth it is still 1 draw in the main pass. If no other way is found (UNKNOWN), (a) saves one less than the table says: 5, 6 and 14.
- A thing that is held or sliding moves every frame and would have to cast by itself until it rests: +1 for each such thing.
- The main pass cannot be joined the same way without more: each rough thing's material differs by its label picture, so one draw for all would need the labels on one sheet. Not reckoned further.

(b) The glass's see-through wall not casting on the rough tier: 1 draw less in the lamp's pass for each glass (the glass 5 to 4 in view, 2 to 1 out of view). The pixel count of that change at the seat is not measured yet.

### The economy's line (B656, B680 4)

- MEASURED, held by `tests/shop.economy-stress.test.ts` (it passed in the three nights' run on `6b25ed20`): one buy of each of the 18 items, $390 spent, leaves 21 things standing in the room at once (two dice, three darts).
- STATED from the code and the config, not held by a test: the night has no upper count below the shop's own. `shop.maxLooseOfAKind` is 9 and takes away only the oldest thing of a kind that the head does not see; nine of every kind is 171 things (16 kinds x 9, 9 darts, 18 dice). The shop draws at most 48 models at once (`MAX_DRAWN_THINGS` in `src/shop/things.ts`). Money does not bound it: the men top up without limit, so what a player can win in a night has no cap, and a night ends only on the lost-keys hand or on leaving.
- STATED, reckoned from the prices: from the $200 a player starts with and no winnings, 32 things (9 buys of dice are 18 dice, 3 buys of darts are 9 darts, and 5 more).
- So the counts of four and nine above are well inside one night: the 21 of the stress test is reached by spending $390.

### The film pairs (MEASURED)

Film tier, 1280x720, the take `shop.<thing>`, frame 560, the 3x picture aimed at the bought things; before at `39c554f89d78648ec13e1d44cf01ede9d46c16b2`, after at `e7d1ee2a787b5f21c645387bf11f1fe68bf3fbbb` (camera, darts) and `b20c754e68393af5e1d809ded13b99bbdf438706` (the other sixteen), all three clean, the two later ones the same `src/` as `6b25ed20` but for this file. Both pictures of a pair are aimed at one place, the one the rough picture's record at `39c554f8` names (`seat3x.mjs --aim-from`), for the sixteen; the camera's and the darts' were aimed by the tool's own reading on each commit.

All 18 pairs differ in 0 pixels of 921,600 (largest step 0): camera, darts, lighter, glass, whiskey_bottle, peanuts, hairspray, extinguisher, tonic, beer, flare, firecrackers, bottle_rocket, clippers, boombox, dice, quarters, ball. The camera's picture drawn in the loop is also, to the pixel, the one drawn on a fresh page at `6b25ed20`. The boombox's pair shows no part of the boombox (it lands by the floor).

### The glass's see-through wall not casting on rough (MEASURED; B680, 3b)

`seat3x.mjs --see-through-no-shadow` at `0a525d891901848102d6b6a098a7e53aa69400a2` (same `src/` as `6b25ed20` but for this file), the take `shop.glass`, frame 560, against the pictures of `6b25ed20`. The tool sets the one see-through shape of the bought glass (40 triangles) not to cast after the model is built; the record of each picture shows it held (`castShadow false`).

| | Pixels that differ, of 921,600 | Largest step | Over 16 steps | Where | Draws of the whole frame |
| --- | --- | --- | --- | --- | --- |
| The seat | 285 | 86 | 237 | 757, 541 to 811, 571 | 123 to 122 |
| 3x | 1,796 | 87 | 1,530 | 592, 394 to 737, 458 | 93 to 92 |

The pixels are the glass's shadow on the felt: with the wall not casting, what is left is the shadow of its foot and rim. (The draws here are the page's own count on the still, `stats.calls`; the joiner's count of the same frame is 121.)

### The one pixel at (254, 677) (MEASURED; what decides it UNKNOWN)

- It has one of two values in every seat picture read: (120, 95, 78) or (133, 111, 93). Its neighbours left and right are the same in all of them.
- Both values are in the pictures of `39c554f8` (lighter 133; camera, darts, tonic 120) and both are in the pictures of `6b25ed20` (tonic 133; lighter, camera, darts 120). So it is not a change one way.
- Two runs of the same `src/` give the same value: the lighter's seat picture at `0a525d89` against the one at `6b25ed20`, 0 pixels differ. So it is not a flicker between runs either.
- UNKNOWN what decides it. A guess, not tested: a tie in the order two shapes are drawn in, decided by the numbers three gives its objects, which move when a thing is made of fewer shapes. It is not on a bought thing (they stand near 760, 430).


### One shadow shape for all resting bought things (MEASURED; B719, 2; set to "range" by the lead's B803)

`ROUGH_THINGS_ONE_SHADOW_SHAPE` in `roughthing.ts` is "range". The settings are "off", "shape" and "range"; a page can ask for one with `?shopOneShadow=`, which is how the bench draws each from one commit. A bought thing rests when it sleeps, no hand holds it, it is not on its way, it lies on the felt or by the floor, and its pose is the last draw's. The casting corners of every resting thing go into one shape (`shop.things.shadow`), remade only when the set of resting things changes; the things themselves then do not cast. A thing that moves casts by itself again from that draw on. The numbers below were measured while the setting was "off" and the page asked for each; "layer" was a fourth setting then and is not one now.

Measured at `63a4a2d06d36145a9c1bfb9bf2324281abf65a95`; the tables and pictures are in `pipeline/look/bench/shop_pass44/` (`MEASURES.md`, `63a4a2d0/`).

| Things | The shop's draws now | with "range" | Whole frame now | with "range" | Pixels that differ at the seat and in the 3x |
| --- | --- | --- | --- | --- | --- |
| 1 | 3 | 3 | 117 | 117 | 0 and 0 |
| 4 | 8 | 4 | 123 | 119 | 0 and 0 |
| 9 | 14 | 5 | 133 | 124 | 0 and 0 |
| 21 (stood on the felt by the tool, all in view) | 46 | 25 | 160 | 139 | 1 and 2 (largest step 16 and 2) |

- "shape" hands the shape to the main pass too (no colour, no depth written): one draw and the shape's triangles more than "range" in every frame.
- "range" gives the shape nothing to draw outside the lamp's shadow pass. It is the one that keeps the shape out of the main pass.
- "layer" (a layer the main camera does not draw) casts nothing: three's shadow pass tests a shape against the main camera's layers. 818 pixels differ at the seat at one thing, largest step 114.
- The triangles do not fall (the shape has the corners the things cast with). With the lamp out no shadow pass is drawn and "range" costs nothing.
- The one pixel at (254, 677) moves between two runs of one commit (MEASURED here: the 21's seat picture drawn twice at "off", 1 pixel, step 16). The line above that says two runs give the same value held for the lighter's picture only.

### The three heaviest kinds cut on the rough tier only (MEASURED by the tests; the lead's B851, 2)

The rows of the tables above are as they were measured at their commits and are not rewritten. From this pass the rough tier builds its own model of three kinds (`buildShopThingMesh(id, rough)` and `buildShopKindMesh(…, rough)` in `props3d.ts`; `draw3d.ts` hands them `stage.tier === "rough"`). The film tier's thing and the card's picture are the models as they were.

| Kind | Film triangles | Rough triangles | What is left out or changed on the rough tier |
| --- | --- | --- | --- |
| firecrackers | 992 | 704 | each red tube's two ends are 8 triangles each where they were 10 (the same 10 corners, no corner in the middle); each gold band has no ends (an end was a ring 0.2 mm wide round the red tube) |
| boombox | 960 | 716 | each chrome dome is its front half; each tape reel has no back end and a front end of 10 triangles where it had 12 |
| ball | 816 | 720 | 16 rings from pole to pole where the model has 18; 24 sides round as before. The corners of the ball's outline are other corners than the film tier's |

- Held by name: `tests/shop.roughthing.test.ts` ("triangle for triangle the rough shape carries the film shapes' colour, roughness and metalness, and its box is the film's box") holds the two counts of each of the three, the same looks on no more triangles each, the film's box (the boxes differ by 5.55e-14 mm at most), and the eighteen's sums: 7,294 on the rough tier, 7,922 on the film tier. `tests/shop.pbr-and-budget.test.ts` holds the same two counts a kind and "rough = film" for the other fifteen.
- Not the same as the film tier's shape: the ball's outline (fewer rings); a gap 0.2 mm wide at each end of each gold band, where the band stands off the red tube; the back of each chrome dome and of each reel (inside other shapes on the model). Whether any of it shows from the seat is read on the pair of pictures of the pass's proofs, not here.

### One shape in the frame for the resting plain things (the lead's B394, point 4; B930, point 7)

On the rough tier the joined shape of a bought thing that rests is not drawn by itself: its corners stand, where the thing stands, in one shape, `shop.things.still`, with one material that has the joined shape's numbers (white, the corners' colours, roughness and metalness read from the table's one picture, no label's picture). The setting is `ROUGH_THINGS_ONE_STILL_SHAPE = "own"` in `roughthing.ts` (the lead's B1191; see the section after this one for what "own" is); the page's `?shopOneStill=off|own` goes over it, and "off" is the way back. It is not built on the film tier.

- In it: a thing the table says is asleep, in no hand, on no path, on the table or the floor, that is where it was at the last draw, whose joined shape is the plain one (`stillPartOf`), and whose shadow is kept (with the one shadow shape, the thing is in that shape or never cast; with it off, the one still shape casts as `ROUGH_THINGS_CAST_SHADOW` says). The same reading of "rests" as the one shadow shape's.
- Not in it, drawn as before: a thing with a label (whiskey, beer, tonic, extinguisher: on the page its joined shape carries the label's picture, so it is not the plain one), the glass's see-through wall (the glass's plain joined shape is in it), the two dice and the ball (each one shape already, with its own material), and any thing held, awake, on a path, in the air, or somewhere else than at the last draw.
- It is made anew only when the set of things in it changes (a thing bought, put away, picked up, or come to rest), not each frame.
- MEASURED on the page (`pipeline/look/bench/shop_tools/manybought.mjs --tier rough --things camera --one-of-each`, with it and with `--one-still off`, commit `d0af8b5e`; 21 things at rest in the seat's view): shapes of bought things drawn 22 without it, 9 with it (14 joined shapes as 1; 5,998 corners, 4,932 triangles); the whole frame 130 draws without it, 117 with it; the shop alone 24 and 11. Left drawn by themselves: whiskey, beer, tonic, extinguisher, the glass's wall, two dice, the ball. `tests/shop.onestill.test.ts` holds the same numbers and names with the labels' pictures there. With no picture at all (a test with no canvas) the four labelled things are plain and join too: 22 to 5, 18 as 1, 8,040 corners, 6,510 triangles.
- MEASURED on the page, nine things ordered (six had come by the frame, three of them in the seat's view): the whole frame 109 draws without it, 107 with it; 224 triangles more are sent with it (a thing by the floor outside the view is now sent with the others).
- A thing woken while it stands in the one shape (picked up, knocked, woken in place, sent on a path, moved, put away): on the first draw of the world in which it is so, its own shape is drawn where it is and its corners are out of the one shape, which is made anew in that same draw. Held by `tests/shop.onestill.test.ts` from the corners themselves: every draw shows each thing once, never twice and never not at all, and the one shape holds no corner of a thing it does not show. A thing put down is by itself on the draw it lands and in the one shape on the next.
- The frustum's cull is now one sphere for the 18 where it was one each: with any of them in view, all 18 are sent. Held: `tests/shop.vr-and-culling.test.ts` and `tests/shop.vr-and-perf.test.ts` sweep the one shape with the others (no false cull, culled when facing away), and say their changed claim where they count shapes.
- With the word "on", which stood until B1191 took it out (the one shape drawn from the kept corners alone), the pictures were NOT the same to the pixel. MEASURED (1280x720, the rough tier, `26f54d59` against `53919cfa`, whose code is `456b3291`'s; `pipeline/look/bench/shop_pass52/53919cfa/still/`): 21 things from the seat, 10 of 921,600 pixels differ, nine of them by 1 of 255 in one channel and one by 7; nine ordered things from the seat, 1 pixel by 1; the same nine from above, 4 pixels in one row on the lower outline of the camera, the largest step 42. With `?shopOneStill=off` on `53919cfa` the picture from above is the earlier commit's to the pixel and the two from the seat differ in the one pixel at (254, 677) written of above. Read on the pictures, every pixel that differs is on the boombox or the camera, both in the one shape (one of them is the boombox seen through the bottle before it). The corners of the one shape are each thing's corners moved to where it stands and kept as 32-bit numbers, where before the card moved them in one step: the two ways differ in the last bit, and that is the likeliest cause; it is not proven here. A first drawing on `d0af8b5e` read 6 pixels from above, two of them on the felt's ring of beads: that picture was drawn after the tool's own counting had switched shadows off and on, the tool was mended to draw it first, and the two are gone.

### The one shape is drawn from the things' own corners (the setting "own", B1191)

The lead's bar is 0 pixels differing from the frame without the one shape. A first way, the word "on", kept each
corner where the thing stands (the thing's matrix times the corner, rounded to 32 bits) and let the card's matrix
move it; drawn by itself, a thing's corner is moved once, by the thing's own matrix seen from the camera. The two
differ in the last bit, and a few pixels on an edge fell the other way (10, 1 and 4 pixels in three frames). "on"
did not meet the bar and is taken out: the word is no longer read, by the page or by `makeStillShape`.
With "own" the shape carries each thing's own corners and normals and a row's number at every corner, and a
table (11 texels of four 32-bit numbers a thing: its matrix seen from the camera, that matrix's for normals, its
matrix in the room) is written at every draw, for that draw's camera, with the sums `WebGLRenderer` itself does for
a shape of its own. The vertex shader of the one shape's material (the standard one, five steps changed) moves the
corner by those. The corners where the things stand are kept as well: the cull sphere is theirs, and a material
that is not this one (the lamp's depth pass, a capture's normals) draws from them.

- MEASURED on a scratch commit before this was on the branch, with the new heads in (`MEASURES.md`): 0 pixels
  differ from the commit before the one shape, in the 21 things from the seat, the nine ordered from the seat and
  the nine from above; the frame's draws are those written in the section before this one.
- What it costs each draw, for each eye: for every thing in the shape one product of two matrices and one normal
  matrix (what three.js did for the thing's own shape before), and one table sent (14 things: 154 texels).
- THE LIMIT. It reads the ONE camera three.js hands a draw. In a headset three.js draws the scene once for each eye
  (an `ArrayCamera` of two), and the table is written for each of the two draws. three.js can also draw both eyes
  in ONE draw (the renderer's `multiviewStereo`); this page does not ask for it. If it ever does, the table would
  hold one eye's matrices for both eyes and the resting things would be wrong in the second eye:
  `tests/shop.onestill.test.ts` fails if any file the page is built from names it while the setting is "own". Then
  set the setting to "off", or make the table hold both eyes, first.
- With the one shadow shape off and the things casting, the one shape casts from its kept corners.

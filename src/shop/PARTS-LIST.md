# The shop's 38 rows of `parts/PARTS.json`, as they stand (B441, point 2)

Written by `shop_builder_thirtyone` on Dec 4, 2026 (MT), for the joiner, who is the one writer of
`parts/PARTS.json`. Branch `agent/shop-unit`. The commit for every row: the files as they stand in `5297bc02262d2144c287cf84a708e0b025fd541c`; the stand-in calls were taken out in the commit before it, `10d0e034d8b678a4f3e95673a916eb046b76e055`. Nothing here says how a thing
looks: "built" means only that the part has a lit model of its own shape, drawn wherever the thing is on both
tiers, with no plain unlit shape drawn for it and no `standIn("<id>"` call for it left in `src/`.

## Built: 12 rows

Each is a model made in code. Files that make it, the same four for every row:
`src/shop/props3d.ts` (the model), `src/shop/draw3d.ts` (the drawer: one model for each thing, at the pose of
its entry in `world.things`), `src/shop/things.ts` (which thing is drawn as which model),
`src/scenes/table/kinds.ts` (the kind's row and `BOUGHT`).

| id | model | stand-in call |
|---|---|---|
| `shop.item.lighter` | `shop.prop.lighter` | none ever in `src/` (a bought one is of the table's kind `lighter`, part `table.thing.lighter`) |
| `shop.item.dice` | `shop.thing.die`, two to a buy | none ever (the table's kind `die`) |
| `shop.item.peanuts` | `shop.prop.peanuts` | none ever (the table's kind `peanut_bowl`) |
| `shop.item.darts` | `shop.thing.dart`, three to a buy | taken out of `src/scenes/table/draw.ts` in `10d0e034` |
| `shop.item.ball` | `shop.prop.ball` | taken out, same file |
| `shop.item.boombox` | `shop.prop.boombox` | taken out, same file |
| `shop.item.hairspray` | `shop.prop.hairspray` | taken out, same file |
| `shop.item.flare` | `shop.prop.flare` | taken out, same file |
| `shop.item.bottle-rocket` | `shop.prop.bottle_rocket` | taken out, same file |
| `shop.item.extinguisher` | `shop.prop.extinguisher` | taken out, same file |
| `shop.item.clippers` | `shop.prop.clippers` | taken out, same file |
| `shop.item.tonic` | `shop.prop.tonic` | taken out, same file |

For the lighter, the dice and the peanuts: with the shop's scene not up, a bought one is drawn by the table as
its own thing of that kind, under the table's part (`table.thing.lighter`, `table.thing.dice`,
`table.thing.peanut-bowl`) and the table's flag, not under the shop's id. With the shop's scene up the table
passes over it and the shop's model is the one drawn (`tests/shop.onecopy.test.ts`). Said so that the three are
not taken for more than they are.

Where a call was taken out, the table's drawer no longer makes a plain shape for the part: asked to draw a
thing of it (the shop's scene not up, or a thing of the kind with no `data.bought`) it throws and names the part
(`tests/shop.flags.test.ts`).

What still differs from `kit/13-SHOP.md`, section 9, for all twelve (the lead reads the list against the
pictures; these are facts, not a judgement): each is flat-coloured shapes with no wear; the working sheet of
section 9 was not sent by this builder (an earlier builder's commit `c94ea656` names one, and the picture
`out/shop/VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg` is on the branch from then; whether it was
sent or scored is UNKNOWN) and this builder knows of no score of the unit; four are larger than their kind's row by more than 1 mm, as the drawer sizes them (measured again on
`5297bc02` from `buildShopKindMesh` and `KINDS`): the extinguisher 65.4 mm in x and 3.6 mm in z, the peanut
bowl 20.3 mm up, a dart 11.1 mm in x and 8.2 mm up, the lighter 8.9 mm in x; the other eight are within 0.7 mm. Since the lead's B693 (`src/shop/SIZES.md`) sixteen of the eighteen kinds are within 1.0 mm of their
kind's row on every side (the peanut bowl and the lighter among them), held by `tests/shop.things3d.test.ts`; the dart
(11.1 mm in x, 8.2 mm up) and the extinguisher (65.4 mm in x, 3.6 mm in z) are as they were, their rows in the table's
`kinds.ts` being proposed to the lead.

## Not built: 26 rows

| id | what is missing |
|---|---|
| `shop.house-card` | The shop draws its own lit card (`src/shop/draw3d.ts`, `card.ts`, `menu.ts`, `catalog.ts`, `touch.ts`), but the table still makes its plain unlit card under it each frame and flags it (`.standIn("shop.house-card", ...)` in `src/scenes/table/draw.ts`, the table builder's line); the shop hides that shape while its own card shows. With the shop's scene not up the plain card is what is drawn. Also: the grip `house card` is not built; the tiles' pictures are drawn in code, not made from the models. |
| `shop.buying` | The shop's side is there (`src/shop/buying.ts`, `system.ts`, `engine.ts`: the price leaves the money in stacks, a roll is broken, the serve waits for a gap, `world.shop.serve`, `bought`, `gone`, `made`). The thing arrives only through the table's reader of `world.shop`, which is not on this branch (in the shop's tests a helper stands in for it); Sal's reach, the change and the slide are not acted; past 48 bought things in the room the 49th is drawn by nobody. |
| `shop.item.whiskey-bottle` | The model is there; the drink in a bought bottle is not drawn (the table's liquid is passed over with the thing and the shop's model has no level). |
| `shop.item.glass` | The same: no drink drawn in a bought glass. |
| `shop.item.beer` | The same: no drink drawn in a bought beer. |
| `shop.item.quarters` | The roll's model is there; a loose quarter (kind `quarter`, the same part) is a plain piece of its kind's size. The table's flag for the part stays. |
| `shop.item.camera` | The camera's model is there; a print (kind `print`, the same part) is a plain piece. The table's flag stays. |
| `shop.item.firecrackers` | The string's model is there; a single cracker (kind `firecracker`, the same part) is a plain piece. The table's flag stays. |
| `shop.behaviour.lighter` | The flame is not drawn (`world.shop.lighterLit` says it; nothing reads it); no man's body answers; the answers are captions; the use is a press, not read from the hand. |
| `shop.behaviour.whiskey-bottle` | A second bottle is served and a drink on a man raises its event; nothing is poured or drawn wet (`marks.wet` is said, no man's scene reads it); no body answers; captions; a press. |
| `shop.behaviour.glass` | As the bottle: served, the event raised, nothing drawn of the drink, no body answers; captions; a press. |
| `shop.behaviour.beer` | As the bottle; the new one does not take the place of a lost or broken one of the table. |
| `shop.behaviour.dice` | A throw at a man raises its event; no die is thrown by a hand; no body answers; captions; a press. |
| `shop.behaviour.peanuts` | A nut at a man raises its event; no nut flies; Vince's own bowl at E4.08 is not built; captions; a press. |
| `shop.behaviour.darts` | Board, bull, a catch and a bounce are counted; no dart flies or sticks, none is drawn in the board; no body answers; captions; a press. |
| `shop.behaviour.ball` | Bounce, catch, throw back and Sal's head are counted; no ball moves; no body answers; captions; a press. |
| `shop.behaviour.quarters` | The roll cracks and a handful at a man is counted (`world.shop.made` names the loose quarters for one tick; the table's reader does not read it yet); no coin is drawn; captions; a press. |
| `shop.behaviour.camera` | Flash, recharge, a developing print and `shop.printsKept` are counted (`flashTick`, `prints`); no flash and no print is drawn; no body answers; captions; a press. |
| `shop.behaviour.boombox` | Play, stop and eject are counted and the radio goes down (`world.shop.boomboxPlaying`, read by the room and the sound); no key of the model moves; no body answers; captions; a press. |
| `shop.behaviour.hairspray` | Wet shine, the fire through the flame and soot are counted (`marks`); the ball of fire is not drawn, no man shows soot or shine; captions; a press. |
| `shop.behaviour.flare` | Drawn by the shop: a live light, a glare, sparks, a plume and hanging smoke (`src/shop/flare3d.ts`, `flare.ts`). Missing: the red does not reach the walls, the floor or the table (they take the baked light groups; the light builder's and the room's); the flare's pictures are owed again; no body answers; captions; a press. |
| `shop.behaviour.firecrackers` | String and single are counted and the cards and money go back; nothing jumps and no burst is drawn (`bangTick` is said); no body answers; captions; a press. |
| `shop.behaviour.bottle-rocket` | Launch, spent and set right by the next hand are counted; nothing flies and no run is drawn; no body answers; captions; a press. |
| `shop.behaviour.extinguisher` | Pin, blast, what it puts out and frost are counted (`blast`, `marks.frost`); no white blast, no cloud and no frost on a man is drawn; captions; a press. |
| `shop.behaviour.clippers` | On, cut by zone and man, off are counted (`world.shop.hair`); no hair changes on a man (no man's scene reads it); captions; a press. |
| `shop.behaviour.tonic` | Growth of cut hair and Sal's full head for the night are counted (`world.shop.hair`); no hair changes on a man; captions; a press. |

For every behaviour row (counted from `script/shop_events.json`, `script/moments.json` and
`public/audio/manifest.json`): of the 124 lines in the shop's moments 4 have a voice file (C14.01 to C14.04);
54 of the 126 entries carry an `act` that nothing draws; 27 of the 125 events have no moment.

## Still owed on this list

`npm run parts -- --unit shop` (B441, point 4) has not been run: it waits for the joiner to write these rows.

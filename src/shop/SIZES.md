# The bought things' models against the boxes of their kinds (the lead's B693)

`src/scenes/table/kinds.ts` holds one box a kind (`size`, metres: across x, up y, along z). `src/shop/draw3d.ts` (`buildThingModel`) draws the shop's model of a bought thing at ONE scale, the one that makes the model's longest side the box's longest side, with its foot on the box's foot. The other two sides were whatever the model was made at.

## Before (MEASURED on `1aec6022`, and by Sal's scene's builder on `630ba14f`: the same nine numbers)

Sides in mm, x, y, z. The other nine kinds are within 0.7 mm on every side.

| Kind | Drawn | Box in `kinds.ts` | Drawn less box |
| --- | --- | --- | --- |
| extinguisher | 195.4, 380.0, 133.6 | 130, 380, 130 | +65.4, 0, +3.6 |
| whiskey_bottle | 117.6, 280.0, 117.6 | 92, 280, 92 | +25.6, 0, +25.6 |
| peanut_bowl | 128.0, 70.3, 126.7 | 128, 50, 128 | 0, +20.3, -1.3 |
| beer_bottle | 70.5, 230.0, 71.6 | 60, 230, 60 | +10.5, 0, +11.6 |
| lighter | 57.1, 69.4, 16.1 | 68.4, 69.4, 13 | -11.3, 0, +3.1 |
| dart | 23.1, 20.2, 140.0 | 12, 12, 140 | +11.1, +8.2, 0 |
| glass | 74.3, 85.0, 73.5 | 78, 85, 78 | -3.7, 0, -4.5 |
| quarters | 70.0, 28.7, 28.7 | 70, 24.3, 24.3 | 0, +4.4, +4.4 |
| bottle_rocket | 280.0, 37.6, 37.6 | 280, 40, 40 | 0, -2.4, -2.4 |

## Does any of them stand off the felt or sink into it

- As served, standing or lying as its kind's row says: none. The model's foot is put on the box's foot, and `tests/shop.things3d.test.ts` holds the foot within 0.01 mm of the felt for all eighteen.
- Tipped over or rolled, the box lies on the felt and the model is wider or slimmer than it by half the difference (reckoned from the table above, not drawn): the whiskey bottle 12.8 mm into the felt, the beer bottle 5.2 to 5.8 in, the extinguisher 32.7 in on its lever's side, a rolled roll of quarters up to 4.4 in; the glass 1.9 to 2.2 off it, a bottle rocket turned over 2.4 off it.
- Upward: the peanuts stood 20.3 mm and a dart's flight 8.2 mm above their boxes.

## What reads the box

All of it is the table's and the hands' code; none of it reads the shop's model.

- `src/scenes/table/bought.ts`: the height a thing is served at, the sweep that finds it a place, the rows of three darts.
- `src/scenes/table/landing.ts`: the footprint on the felt, the arc of the serve, the height of a top a thing is set on.
- `src/scenes/table/things.ts` (`halfOf`, `radiusOf`): what a thing knocks against, the rail, whether a point is inside it, how low it lies when tipped.
- `src/scenes/table/queries.ts`: the reach, a push, tipping.
- `src/scenes/table/glass.ts`, `draw.ts`: the drink's level, and the table's own plain piece for a thing that is not bought.
- `src/hands/table-port.ts` (`radiusOf`, `halfOf`): where the fingers close for the hold.
- The shop's own effects read the box too, not the model (`pointOfThing` in `src/shop/things.ts`: the flare's burning end).

## Which of the two is right against the real thing (real sizes STATED from the makers' pages, not measured)

| Kind | Real thing | Right | Done here |
| --- | --- | --- | --- |
| whiskey_bottle | 750 ml bottle: 75 to 90 across, 280 to 330 high ([Kandacork](https://www.kandacork.com/whisky-bottle-dimensions-guide-700ml-750ml-custom-specs/)) | the box (92); 117.6 is wider than any | model to the box |
| beer_bottle | longneck 12 oz: 61 across, 228.6 high ([Wine & Beer Supply](https://www.wineandbeersupply.com/collections/beer-bottles/products/12-oz-longneck-beer-bottle)) | the box (60) | model to the box |
| lighter | flip-top, closed: 38.1 wide, 57.2 high, 12.7 deep ([Zippo](https://www.zippo.com/products/classic-high-polish-brass)); the kind is one standing with its lid open | the box (13 deep; the model was 16.1) | model to the box |
| quarters | a quarter is 24.26 across; a roll of 40 is 70 long ([JM Bullion](https://www.jmbullion.com/investing-guide/numismatics/facts-about-rolled-currency/)) | the box (24.3) | model to the box |
| glass | no source read; the box is the size of the table's own glass | the box, so a bought glass is the size of the others on the table | model to the box |
| bottle_rocket | no source read | the box is what is held; 2.4 mm | model to the box |
| peanut_bowl | no source read | the box is what a thing set on top of it rests at | model to the box (the bowl lower, the shells in its mouth) |
| dart | 127 to 178 long, barrel 6 to 8 across, a standard flight about 40 across ([Dimensions.com](https://www.dimensions.com/element/darts), [Skipjack](https://www.skipjackdarts.com/steel-tip-darts-measurements-complete-guide-by-skipjack.html)) | neither whole: the box is near the barrel, the model near a small flight | NOT changed; see below |
| extinguisher | 2.5 lb ABC: 375 high, 124 wide with its lever, tank 86 across ([Buckeye](https://buckeyef.com/wp-content/uploads/2019/01/2.5-LB-ABC-13315.pdf)) | neither: the model's tank is about 132 across, and a round box of 130 cannot hold a tank and a lever and hose on one side | NOT changed; see below |

## What was changed (in `src/shop/props3d.ts` alone)

- Six kinds that are round across their long side, or a bowl, have their two shorter sides stretched to the box when the room's model is built (`FITTED_ACROSS`, `fitAcross` in `buildShopKindMesh`): whiskey_bottle, beer_bottle, glass, quarters, bottle_rocket, peanut_bowl. The stretch goes into the shapes' own corners and normals; the model's scale stays one number.
- The lighter in the room is built to its box (`buildLighter(true)`): the case 12 deep where it was 16, the lid swung open to 2.1345 where it was 1.85.
- The bowl of peanuts in the room is built to its box (`buildPeanuts(true)`): the foot and the body lower, the shells in the mouth of the bowl.
- The card's pictures are the models as they were made (`buildShopPropMesh`): held by the test for the lighter and the peanuts.
- Triangles and shapes of every model are the same as before.

After (MEASURED by `tests/shop.things3d.test.ts`, both tiers, which passed with the shop's 40 test files): sixteen kinds within 1.0 mm on every side (the largest: hairspray 0.7 in z, flare 0.6 in z, camera 0.5 in y); the seven changed here within 0.05 mm.

## The dart and the extinguisher: proposed, not done

Both need a number in `src/scenes/table/kinds.ts`, which is the table's file. The test holds both at what was measured (dart +11.1, +8.2, 0; extinguisher +65.4, 0, +3.6), so neither moves unseen.

- dart: box `[0.012, 0.012, 0.14]`. Proposed: `[0.022, 0.022, 0.14]`, the model's flights then brought to 22 by the same stretch (1.1 mm and 1.8 mm). The other way, the model to a 12 mm box, makes flights of 12 mm, less than a third of a real one. What the box change would move (reckoned from how the files above read the box, not run): three darts served in a row would stand further apart by the 10 mm, and a dart lying on the felt would lie 5 mm higher, on its flights.
- extinguisher: box `[0.13, 0.38, 0.13]`, a disc. Proposed: the model's tank made 86/375 of its height across (about 87 mm), and the box `[0.125, 0.38, 0.09]` as a box, lever and hose along x. The other way, the model squeezed into a 130 round, bends the lever and hose into the tank's outline. What the box change would move (reckoned the same way, not run): the hold and the knock would be on 125 by 90 instead of a 130 round, and tipped over it would lie 20 mm lower.

## The dart and the extinguisher: the models are built, the boxes wait for the table's commit (Dec 5, 2026)

The two models are now built to the sides proposed above, in `src/shop/props3d.ts`, and held as numbers by `tests/shop.things3d.test.ts` whichever box the kind has (MEASURED by that test, both tiers):

| Kind | Drawn now (mm) | Was | Against the old box | Against the proposed box |
| --- | --- | --- | --- | --- |
| dart | 22.0, 22.0, 140.0 | 23.1, 20.2, 140.0 | +10.0, +10.0, 0 (old `[0.012, 0.012, 0.14]`) | 0, 0, 0 (`[0.022, 0.022, 0.14]`) |
| extinguisher | 125.0, 380.0, 90.0 | 195.4, 380.0, 133.6 | -5.0, 0, -40.0 (old `[0.13, 0.38, 0.13]`, a round) | 0, 0, 0 (`[0.125, 0.38, 0.09]`, a box) |

- The dart: its two flights are 22 across and 22 up (they were 23.1 and 20.2); it lies on its flights' lower edge, its shaft 11 mm up. 132 triangles, as before.
- The extinguisher: the tank is 87.5 mm across (it was 132.9); it is taller by what its dome is lower, so the neck is where it was; the lever reaches +x, the hose and the horn hang at -x before the tank; the label is narrower by the tank's share. 698 triangles, as before. Between the old round box and the model, until the table's commit: the model stands inside the round by 2.5 mm each side across and 20 mm before and behind.
- The card's picture of the extinguisher is the model as it was made (`buildExtinguisher(false)`), held by the same test at 0.07092 x 0.13793 x 0.0485 units.
- Until `kinds.ts` holds the two boxes the earlier section's "proposed, not done" stands for the boxes; the table's builder lands them with his file of places in a commit of his own.

## The dart lies on two fins (Dec 8, 2026; the lead's B4730 (1) and B4744 (1))

The readers of the darts' sheet (m365) named the dart standing on one fin, its flights a plus, "a lie that darts put down on a table could not hold". The shop now rolls every dart an eighth of a turn about its length within its own shape (`src/shop/dartlay.ts`), so it rests on two fins. MEASURED by `tests/shop.things3d.test.ts`, both tiers:

| Kind | Drawn now (mm) | Was | Flights from tip to tip, in the dart's own frame | Against the kind's box `[0.012, 0.012, 0.14]` |
| --- | --- | --- | --- | --- |
| dart | 17.0, 17.0, 140.0 | 22.0, 22.0, 140.0 | 22.00 and 22.00 (as made) | +5.0, +5.0, 0 |

- The flights are not narrower: a plate is 22.0 mm from tip to tip as its maker made it, and 2.0 mm thick; rolled an eighth of a turn its box is 22.0 x cos 45 + 2.0 x sin 45 = 17.0 mm across and up. The shaft is 8.5 mm up (it was 11).
- The row that held the box across and up at 22 within 1.0 mm is reworded for the dart: flights 22.00 within 1.0 from tip to tip in its own frame, the box across and up no more than 22.00, the length 140 within 1.0.
- The box proposed above for the kind (`[0.022, 0.022, 0.14]`) was the plus's box; the dart as it lies is 17.0 across. The kind's box is the table's file and nothing of it is changed here.
- No turn and no slide of a dart's own is in its shape (B4744 (2)). Three darts of one order lie 20 mm from middle to middle, so the room between two tails is 3.0 mm, under a px from the seat: the three tails still read as one red shape (NOT MET, by name).

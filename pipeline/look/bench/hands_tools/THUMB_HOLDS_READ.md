# The thumb: which holds lie against it and which test rows pin it, by the files; then the bars with those rows named

hands_unit_twentyfive, Dec 10, 2026, 03:57 MT. Ruling B5791 (4): "First a read by files: which holds lay a card, a
chip or a glass against the thumb's side or pad, and which test rows pin the thumb's back or its nail's seat by
recorded numbers. Then your bars with those rows named. Then I rule on ONE scratch build." A read: nothing built,
no draw, no file of src or tests changed (read only). Scripted hands alone.

## The row that decides it (MEASURED: tests/hands.size.test.ts run on the standing files, 3 of 3 pass)

Ruling B541 (3), held by tests/hands.size.test.ts: "the thumb's breadth over the card's short side is within 10 in
100 of H5's 0.309, both hands, both tiers". H5's number is recorded in the test (0.309 of 63.5 mm: 19.62 mm); ours
is read off the files each run:

| file | thumb across, mm | of the card's short side | of H5's |
|---|---|---|---|
| left rough | 20.00 (19.20 thick) | 0.315 | 1.019 |
| left film | 20.45 (19.79 thick) | 0.322 | 1.042 |
| right rough | 20.12 (17.86 thick) | 0.317 | 1.025 |
| right film | 20.27 (19.44 thick) | 0.319 | 1.033 |

- The bar lets 17.66 to 21.58 mm. By H5 our thumb is 2 to 4 in 100 broader than the picture's, inside the bar.
- My read of H3 (HAND_SHAPE_READ.md) asks 22.2 to 22.9 mm, 1.13 to 1.17 of H5's: over the bar's top by 0.6 to
  1.3 mm. A thumb built to H3's reading breaks this row on all four files. H3 and H5 do not say the same thing
  about the thumb; H5 is the picture of the game and its measure is "a measure the lens cannot move" (the test's
  own words); H3's is over the fingers' span, with the copy's view of its thumb UNKNOWN.
- The same test holds the thumb's length (tip to end joint over the card's long side, within 10 in 100 of H5's
  0.367: ours 0.956 to 0.963 of it) and the end bone at 25.5 mm to 0.01 mm with the clay 4 to 8 mm beyond the tip
  joint. A wider thumb moves none of these three if the widening is across alone.

## Which holds lay a thing against the thumb (by src/hands/grips.ts and the tests, read only)

| hold | what lies against the thumb | where | rows that hold it |
|---|---|---|---|
| the fan (FAN_HOLD) | the top card's face against the pad; the back cards past the thumb's root | grips.ts, the rows' notes (STATED by them, not measured again): pad on the top card 0.20 to 0.23 (rough) and 0.27 to 0.30 (film); "cut: thumb root" -0.94 to -8.58, which I read as clear by that much, the sign not checked | tests/hands.fan-thumb.test.ts (the pad's patch inside the top card's outline, both tiers, read on the clay); tests/hands.fan-spots.test.ts (the four fingers' clay); tests/table.playerfan.test.ts |
| a glass, a bottle and the other wrapped things (WRAP_GRIPS) | the thing's wall against the thumb's pad, the thumb round its far side | grips.ts: SKIN = [0.011, ...], "Half the thickness of the clay's thumb ... MEASURED on the clay model at rest (right-hand.rough.glb, pass 25) ... thumb 11 mm", a recorded number | tests/hands.wrap.test.ts ("fingers and thumb on its wall, no skin in it"); tests/hands.web.test.ts (round a glass no edge over 30 mm longer) |
| a chip or a thin disc | between the thumb's pad and the first finger's pad (the pinch) | grips.ts, the pinch | tests/hands.grips.test.ts (every tick inside hands.checks) |
| the house card | the face against the pad | tests/hands.house-card.test.ts: "no point of the skin between the card's two faces, on both tiers and both hands", read on the clay | the same |
| the pull | the thumb's tip behind the card | tests/hands.pull.test.ts | the same |
| the shop's bar beside the thumb | a shade drawn a thumb's width beside it | tests/shop.thumbshade.test.ts (the shop's, not mine) | the same |

- Every hold lays its thing against the pad or the tip; the one thing that passes the thumb's side is the fan's back
  cards at the thumb's root (the wedge under the last bone, which (TH1) does not touch). The holds
  close the fingers by the skeleton and by the one recorded half thickness (11 mm for the thumb), not by the clay's
  breadth; but three tests read the clay itself against the thing (fan-thumb, fan-spots for the fingers, house-card)
  and a thumb broader across could put clay through a card's edge there. That is UNKNOWN until those rows are run
  on a build.
- The recorded 11 mm in grips.ts is src's, not mine, and is not to be measured again by me.

## Rows that pin the thumb's back or its nail's seat by recorded numbers

- tests/world.hand.skin.test.ts, "pins thumb's back within 12/255 of H5 on both tiers": recorded H5 (218.9, 156.8,
  134.2); recorded ours rough (213.7, 161.0, 132.8), film (214.6, 162.7, 134.6), "Measured on agent/b1292-skin-and-eye
  at hand.whole seed 1987, eyes view, tick 2065 (box 980,352..1015,370)". A colour, not a shape; a wider thumb
  moves the px under that box by an UNKNOWN amount; no recorded number is measured again without the lead's word
  (B5791 (5)).
- The nail's seat: 11 test files name the nails; none holds a seat's number by a search (the nails' own bars live
  on scratch with the trials). The thumb's nail rides the thumb's skin in the builder's script.

## The bars, with the rows named (mine, not in force; they take the place of (TH1) to (TH6))

- (TH1) The thumb's breadth by tests/hands.size.test.ts on all four files stays inside B541 (3)'s 10 in 100 of H5's
  0.309: no more than 21.58 mm. So the most that can be built toward H3's reading is 21.0 to 21.5 mm across (0.219
  to 0.224 of the fingers' span; the copy of H3 0.231 to 0.239; ours 0.198 to 0.213 by the mask, 20.0 to 20.45 by
  the test). H3's own 22.2 to 22.9 mm is NOT asked: it cannot be met inside B541 (3).
- (TH2) tests/hands.size.test.ts 3 of 3; the thumb's thickness (through) within 0.1 mm of what stands on each file;
  the end bone 25.5 mm to 0.01 mm; the clay 4 to 8 mm beyond the tip joint.
- (TH3) The four fingers' and the palm's numbers of HAND_SHAPE_READ.md within 0.005 of the span of what stands.
- (TH4) tests/hands.fan-thumb, hands.fan-spots, hands.house-card, hands.wrap, hands.web, hands.pull, hands.grips and
  table.playerfan as they stand, no new failure; the fan's rows' notes in grips.ts (the pad on the top card, the cut
  at the thumb's root) measured again by the same tool and within 0.05 mm of what they say, or said by name.
- (TH5) tests/world.hand.skin.test.ts 2 of 2 with its recorded numbers untouched.
- (TH6) The stills at 400 and 1500, both tiers: 0 px differing by more than 8 off the clay and 3 px round it; the
  group as it stands; each file under its cap by a sum before the build; the rest pose not moved.

## What I would say of it (STATED, mine)

By H5 the thumb is already 2 to 4 in 100 broad; by H3 it is 11 to 15 in 100 narrow. A build inside (TH1) would move
it by 0.6 to 1.5 mm at most, toward H3 and away from H5. I measure no difference here that both pictures agree on.

## Added 04:23 MT: the room the fan's rows leave a thumb's build (a read, two tests run as they stand)

`npx vitest run --project unit tests/hands.fan-thumb.test.ts tests/hands.fan-hold.test.ts` on the standing files:
2 files, 18 of 18 passed (MEASURED). Nothing was changed, no limit touched.

- tests/hands.fan-thumb.test.ts prints the pad's patch on the top card. The left hand (the bound one): rough 47
  points, its middle 21.5 mm inside the card's nearest edge; film 403 points, 21.6 mm; the same for one to five cards.
  The bar is 10 mm. A thumb 0.6 to 1.5 mm broader across cannot move the patch's middle by more than its own change:
  that row keeps 10 mm or more of room (STATED from the two numbers; not run on a build).
- tests/hands.fan-hold.test.ts holds "the thumb's pad is 0 to 0.5 mm in the face of the top card ... no card passes
  through the palm or the thumb's root". The test passes and does not print how deep the pad lies today: the room
  inside 0.5 mm is UNKNOWN. A build that broadens the thumb across alone and leaves its thickness toward the card
  leaves the pad's lowest points where they are (STATED, mine, from the shape of a round pad; not run); one that also
  thickens it by 0.6 to 1.5 mm moves the pad toward the face by half of that, 0.3 to 0.75 mm, against that row's
  whole room of 0.5 mm. Which of the source's two rows of radii (`THUMB_RX`, `THUMB_RZ`, build_hands.py lines 203 and
  204) is across and which is toward the card I have not read through the lofting tool: UNKNOWN by name.
- So if a thumb's build is ever ruled, its bar (TH1) should also say: across alone, and the thickness that
  tests/hands.size.test.ts reads today (19.20, 19.79, 17.86, 19.44 mm: left rough, left film, right rough, right
  film) the same to 0.05 mm on each file. My view stays that no build is asked while H3 and H5 disagree.

## Added 04:25 MT: the two UNKNOWNs of the part above, read

- How deep the pad lies today, by the measure that tests/hands.fan-hold.test.ts binds (`measure` of
  pipeline/look/bench/hands_tools/hold_fit.ts, the player's step 0.33, one to five cards; the tool is
  `pad_depth_read.mts` beside this page, run with tsx on the standing files, nothing changed), MEASURED: left rough
  0.20 to 0.21 mm, left film 0.29 to 0.30 mm, right rough 0.22 mm, right film 0.27 to 0.28 mm in the top card's face.
  The bar is 0 to 0.5 mm. So the room toward the card is 0.28 to 0.30 mm on rough and 0.20 to 0.23 mm on film: a pad
  that comes 0.24 mm nearer the card breaks the row on film. Half of a thickening of 0.5 mm is 0.25 mm.
- Which row of radii is which, read in the source (build_hands.py lines 1362 to 1364 and 1447, not run):
  `right_dir` is across the digit (the cross of its axis and the nail's direction `th_up`), `up_dir` runs from pad
  to nail, and a point is laid at `right_dir * rx + up_dir * z_off`. So `THUMB_RX` is the breadth across and
  `THUMB_RZ` the thickness from nail to pad, the one that bears on the card. STATED from the source.
- So the line for (TH1) stands as written above, and is now by numbers: across alone (`THUMB_RX`), `THUMB_RZ` as
  it is, the pad's depth in the top card's face inside 0 to 0.5 mm on all four files by the standing test, untouched.

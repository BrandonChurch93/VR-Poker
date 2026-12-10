# The camera's slot and the paper that leaves by it

Written 5:31 PM MT, Dec 9, 2026, by the shop's builder. Words held by the shop's builder and the first table's
builder (his mails 4:38 PM and 4:59:36 PM) and ruled by the lead (B5482 (2), B5491 (2) and (3), B5515).

## The slot's row

"The print leaves by the slot that is drawn. On the tick it is made, the middle of the print's leading short edge
is on the middle of the slot of the camera's drawn model, (0.0, -38.3, +22.3) mm in the camera's own space with
the lens toward +z, no more than 1.0 mm off. The shop draws no print of its own: the picture lies on the table's
thing, and the paper in the model's slot is the slot's own. Both read that place from one number in config.shop."
The lead's line with it: "The slot as drawn is no narrower than the print that leaves by it." "Leading" is the
short edge nearest the camera.

## The paper's row

"No paper stands in or out of the camera's slot when no print is on its way: not before the first snap, and not
after a print has left. From a snap's tick T the shop draws the paper coming out of the slot, level, along the
camera's +z, its far short edge at the slot's mouth on tick T and moving out evenly. On the tick H that the table
names, the paper is the print's whole length (107 mm) out; from H the shop draws no paper and the table's print
is in the room where the paper stood: the middle of its short edge nearest the camera on the middle of the slot,
(0.0, -38.3, +22.3) mm in the camera's own space, no more than 1.0 mm off, the print level and along the camera's
+z as the camera stood on tick H. Between T and H the table has no print thing of that snap in the room. The paper
is the print's width, 88.0 mm within 0.5 mm."

## The lead's rulings on it (B5515)

1. H less T is ONE number in config.shop; 60 ticks is its first value; it goes on the review list of the whole hand.
2. A camera away on tick H: no print is made on H; the paper stays with the camera, whole out; the table makes the
   print on the first tick the camera is no longer away, at the slot's place as the camera stands then; never, if
   the camera does not come back.
3. The table's made-place number becomes the slot's place and the camera's kind box is shortened by 44.7 mm to the
   body: the first table's builds, test first on scratch, after his keys. The shop's half of the paper's row: test
   first, after the slot's paper.

## Numbers, each with where it comes from

- MEASURED (tests/shop.slotpaper.test.ts on c9d9b0db, both tiers): the paper in the model 88.01 mm wide (70.85
  before), the body's front 120.14 mm, the slot's middle 0.00 -38.26 22.33 mm, the lens's front 0.00 14.11 26.95 mm.
- STRUCK (my error, said to the lead in mail 222, 6:25 PM MT, Dec 9): "the paper stood 44.7 mm out of the front
  face", "the kind box 89.3 mm long", the scale 1.5385, the slot at (0.0, -38.3, +44.6) mm and the lens at (0.0,
  +14.0, +49.2) mm. They were sums from the parts' sizes and left the lens out, which stands 4.6 mm past the front.
- MEASURED on the drawn model (tests/shop.slotpaper.test.ts and tests/shop.things3d.test.ts on aa0649e9): the model
  without its paper is 0.061 units long, 93.95 mm at the scale 0.134 / 0.087 = 1.5402 (the body 89.3 mm and the
  lens 4.6 mm past its front); the box as it is is 134 mm, so it is 40.05 mm too long and the model's middle lies
  20.02 mm behind the thing's middle. The lead's B5515 (3) carries my wrong 44.7 mm; his to strike.
- STATED, not cast: when the kind box is 93.95 mm the slot's middle reads about (0.0, -38.3, +42.4) mm and the
  lens's front about (0.0, +14.1, +47.0) mm. By the lead's B5521 (2) 5 both are written ONCE, in config.shop
  (cameraSlotM and cameraLensM), in the camera's own space after the box is shortened; the table's row reads them
  from there; the shop's row S3 casts them on a scratch merge of both halves before the two are named together.
  Today config.shop carries the model's numbers as it is drawn today: cameraSlotM [0, -0.0383, 0.0223],
  cameraLensM [0, 0.01411, 0.02695]. The lead's +22.3 mm to the first table is struck as the made place once the
  box moves.

## The shop's half, as it was planned (defaults said to the lead in mail 217; his B5521 (2): 1, 2 and 4 stand, 3 a TRIAL, 5 with the config's numbers)

- The camera's model in the room carries no paper; the card's picture keeps the model as it is.
- The coming paper is one shape of its own, the print's own box and colour, only the part that is out drawn.
- A dark mouth on the body's front face at the slot's middle, 90 mm by 3 mm (a new thing in the look: a still
  from the seat on both tiers and a sheet before it is named).
- The shop's half is named together with the table's half: alone it would show paper and print together.

## The shop's half as built (written 6:45 PM MT, Dec 9, 2026)

Branch agent/shop-slot-paper, named to no one: TEST 1d9cd425 (the row seen failing 11 of 12) and MEND aa0649e9,
over agent/shop-print-picture afbf2b66.
- src/shop/slotpaper.ts (printOutTicks, where the slot is, how much paper is out) and src/shop/slotpaper3d.ts (one
  shape, shop.slot.paper, the print's own box 88 by 0.5 by 107 mm and colour, only the part that is out; none when
  no print is on its way or the camera is away). config.shop.printOutTicks 60.
- The room's camera model carries no paper; a dark mouth on the front face (MEASURED 90.1 by 3.1 mm, 0.47 mm
  proud). The card's picture keeps the model with its paper.
- MEASURED on aa0649e9: tests/shop.slotpaper.test.ts 12 of 12; the shop's 76 unit files and the two page files
  of the config's keys: 78 files, 969 tests, 958 passed, 8 expected failures, 3 failed (5 m 15 s). The 3 are rows
  of tests/shop.things3d.test.ts (the camera 93.95 mm against the 134 mm box), LEFT RED with no pin: they go out
  when the first table's builder shortens the box. Three counts moved with the model's paper (onestill 8,513 and
  7,254 to 8,489 and 7,242; roughthing the camera's film shapes 7 to 6, 67 to 66 in all, triangles 7,922 and 7,294
  to 7,910 and 7,282): a default, the lead's to strike. No page row and no night run on it.
- NOT MET: alone, the paper and the table's print are both in the room from T+2 to H (the table's half is not
  built); src/core/required-keys.json lacks the three new keys of config.shop (the engine's file, not touched).

## The mouth's trial (B5521 (2) 3)

- No approved picture shows the camera (read on copies under /tmp, 5:36 PM MT): the contact sheet, the side table
  and the key of 26 things hold none.
- MEASURED (`node kit/notes/shop/scratch/slotstill.mjs <label> rough,film`, 6:32 to 6:40 PM MT): the seat's still,
  1360 by 765, night.later seed 1987, the camera bought on tick 30 and shot on tick 600, ticks 500, 630 and 700,
  on aa0649e9 and on afbf2b66. Px differing between the two builds: tick 500 rough 1,275 and film 1,278 (columns
  790 to 859, rows 590 to 610); tick 630 1,465 and 1,470; tick 700 1,275 and 1,278.
- STATED, my own look at four times, and no look is called good: the mouth cannot be told from the body from the
  seat on either tier (both near black on the shaded front): NOT IN SIGHT. The camera lies today with its lens
  toward the seat; after the half turn the lead ruled the front is turned from the seat.
- The sheet slot_mouth_07.png (sheets/shop_wire_builder de045e44, sha256 4f640f7b..., 2756 by 5802 px): tick 500,
  four groups by lot, one null group, one group laid again with its sides swapped, no question printed. The key
  is with the lead alone and is not written here. Made by kit/notes/shop/scratch/sheet7.py.

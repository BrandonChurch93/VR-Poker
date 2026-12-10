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
- STATED from src/shop/props3d.ts and src/shop/draw3d.ts: the model is drawn at 0.134 / 0.087 = 1.5402 (the kind
  box's 134 mm over the model's 87 units along z, the paper counted); the paper stood 44.7 mm out of the front face.
- STATED, not cast: when the kind box is 89.3 mm long and the model has no paper, the scale is 0.12 / 0.078 =
  1.5385, the thing's middle is the body's middle, the slot's middle reads (0.0, -38.3, +44.6) mm and the lens's
  front (0.0, +14.0, +49.2) mm. The config's number, PRINT_PICTURE.lensAt and the row S3 move in the same join as
  the box.

## The shop's half, as it will be built (defaults said to the lead in mail 217, his to strike)

- The camera's model in the room carries no paper; the card's picture keeps the model as it is.
- The coming paper is one shape of its own, the print's own box and colour, only the part that is out drawn.
- A dark mouth on the body's front face at the slot's middle, 90 mm by 3 mm (a new thing in the look: a still
  from the seat on both tiers and a sheet before it is named).
- The shop's half is named together with the table's half: alone it would show paper and print together.

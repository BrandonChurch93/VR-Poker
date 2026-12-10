# Bar 7's 11 red rows: ONE read of what each says, by files alone. 5:09 PM MT, Dec 9. No run, no build, no draw, no bar

The list's next item after the dark gap. bar7.py prints each red row of tests/faces.head.vince.test.ts with its whole failure print, from the test's
own log in hand (the tongue trial's gate at 3:12 PM MT: the scratch tree of d3a519d4 with the carried film file e681627e in the film file's place; the
rough file there is the tree's own). The earlier prints kept each row's first line, where the fields that differ are cut off. All MEASURED (bar7.out).

47 rows, 36 green, 11 red, with the carried film file and with the made film file (30fd4eeb) alike; the two logs hold the same failure prints line for
line.

| row | film | rough |
| --- | --- | --- |
| the toothpick beside F2's in its four cells | "outside" false in laugh and rest (2 of 4 cells; the other fields true) | "outside" false in laugh, rest and sideEye (3 of 4) |
| in the laugh with jawOpen 0.50 the toothpick lies on the lower lip, nowhere over 0.3 mm in it | 1.94 mm in the skin | 2.46 mm in the skin |
| at every tenth of the laugh's rise its middle line passes through no tooth that shows | upper teeth 1 at 0.3, 0.4, 0.5 and 0.6; lower teeth 0 | upper teeth 2 at 0.2; lower teeth 0 |
| at every tenth of the laugh's rise its inner end is hidden from the seat (of 13 places) | shows at 0.6: 2, 0.7: 6, 0.8: 10, 0.9: 13, 1.0: 13 | shows at 0.3: 5, 0.4: 9, 0.5 to 1.0: 13 |
| in his closed faces it comes out between the lips and past them passes through no skin | "free" false in rest, scowl, sideEye and smile; "upper" and "lower" true | the same four |
| at rest none of the mouth's light parts shows between the lips (film's row alone is red) | 38 cells with no weight at all from the proofs' eye; 0 in the other three cells (his resting face from both eyes; no weight from the front) | green |

So 10 of the 11 are the toothpick's rows (5 on each tier) and 1 is film's row on the mouth's light parts with no weight at all.

- The toothpick's 10: the stick is one of the three that B4328 (4) leaves with Vince's head's builder ("You mend none of the three; your traces go to
  him"). This file is the trace; nothing is mended here. Both the carried and the made film file hold the mouth's parts where they were (0 failure
  lines differ), so the tongue trial moves none of these rows.
- Film's row on the light parts, by the test's own printed lines in the same log (bar7.out's last lines): the 38 cells are all the upper teeth (lower
  teeth 0, gums 0, tongue 0), in 33 columns from 11.46 to 13.31 mm across (1.85 mm), the tallest 0.10 mm (two cells of 0.05 mm), with no weight at all,
  from the proofs' eye alone; from the front 0; in his resting face 0 from both eyes; rough 0 in all four. So it is a sliver of an upper tooth 0.10 mm
  high under the upper lip's rim at his left, in the file's shape with every weight at 0. Whether the page ever lays that shape (a face with no weight)
  is UNKNOWN to me; whether the upper lip's rim there or the tooth's place makes the 0.10 mm is UNKNOWN: this read does not say.

Bar 7 stays NOT MET by name: 11 rows red with either file. No test is skipped, lengthened or marked.

## B5508 (4): does the page ever draw Vince's head with every weight at 0 (rest0.py, rest0.out), 5:30 PM MT. ONE read by files; no build, no draw

**Yes for the mouth, on every tick he rests.** MEASURED and read:

- The page's own scene at its rest still (tick 1,260, idle, no line; page_weights.rest.film/rough.placed.json, written by
  pipeline/heads/vince/tripo/page_weights.mjs): of the head's 68 shapes 6 are not 0, all of the eyes (eyeBlinkLeft and Right 0.04185,
  eyeLookDownLeft and Right 0.07004, eyeLookInLeft 0.13645, eyeLookInRight 0.03442). Every mouth, jaw, cheek and brow shape and vince_toothpickBite
  stand at 0.
- Those six move no row at the mouth: on the carried film file and on the carried rough file each moves 0 rows of the mouth's five parts and 0 rows
  of the skin within 10 mm of them (the lowest row any of them moves stands at y -44.8 mm on film and -40.6 on rough; the mouth's parts reach up to y -65.7 and -66.4); laid
  together as the page lays them, the mouth's parts, the skin near them and the skin behind the lips move by 0.000000 mm. So the mouth the page
  draws at rest is the file's own rest: the test's state "no weight at all".
- By which code (read at d3a519d4, the tree the gate ran on; src/faces/rest.ts is the same text in this branch's tree): `src/faces/rest.ts`
  holds a sheet for Sal alone ("Vince and Donnie have no sheet file yet ... their resting face is the head's own rest: every shape at 0"), so
  `restOf("Vince")` is empty; `src/faces/face.ts` (`faceAt`) lays rest + what the night adds, then the eyes' looks and the lids' floor;
  `src/scenes/vince/built/man.ts` lays it with `applyFace(head, face)` on every `drawAt`.
- On which ticks: every tick on which he has no line and the night adds nothing to a mouth shape (no laugh, smile, puff, temper or listening
  face): STATED from the code; MEASURED at tick 1,260 alone.
- The test's other state, "his resting face", is pipeline/heads/vince/presets.json's faces.rest: mouthPressLeft and Right 0.3, mouthFrownLeft 0.25
  and Right 0.3, browOuterUpLeft 0.25, vince_toothpickBite 0.5, eyeLookDown 0.12. The page lays none of its mouth shapes at rest (MEASURED at tick
  1,260: all at 0). That state reads 0 cells from both eyes on both tiers; the page does not draw it.
- The eye: at the rest still the seat's eye stands 3.1 degrees off the head's front (across -2.2, up +2.1, in the head's own axes); the test's two
  eyes are the front (0 cells with no weight) and the proofs' eye, 18.9 degrees off (across -18.8, up -2.0: 38 cells). Whether the 38 cells show
  from seat 1's own eye was not counted; which other eyes the game allows is UNKNOWN to me.

**So the row stands red** (the lead's B5508 (4): "If it does: the row stands red"). **The cheapest move, in numbers, no build:**

- (a) Mine, the piece: `upperShiftMm` upward on film's recipe. The sliver's tallest is 0.10 mm in the head (two cells of 0.05 mm); the knob is in
  the piece's own mm and the fit's scale is 1.84, so 0.10 mm in the head is 0.054 in the knob; with one cell more (0.15 mm in the head) 0.082.
  It moves the whole upper row and its gum, film alone (rough reads 0 and is not touched); it is a shift, no tooth bends. STATED, not counted: that
  0.15 mm clears all 38 cells, and the knob's sign for "up". It is a change of the film piece's place, so it would ride with the next film fit the
  lead orders, its bars written first: the row's four cells 0; 0 rows worse on the 47; bar 3 no worse; bar 4 by BAR_B5518.md.
- (b) Not mine, the lip: the upper lip's rim 0.10 mm lower over the 33 columns (1.85 mm across) is rows of the head's skin, Vince's head's
  builder's.
- (c) Not mine, the page: if the page laid the presets' resting mouth between lines (the sheet of rest.ts), the page's rest would be the state that
  reads 0 from both eyes with no file changed; it changes his resting face, a look for readers, and is the faces' owner's and the lead's.

Nothing was built; no bar was moved or reworded here.

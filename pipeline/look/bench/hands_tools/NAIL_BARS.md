# The nails against H4 and H5: the read, and bars as words for ONE build (rulings B5677 (4), B5697 (4))

Written by `hands_unit_twentyfive` before any build. Mine, not in force until the lead says so. Page reads only; no
picture is kept in the repo.

## How a nail is read

A patch on the nail's middle and a patch on the lit skin of the same finger beside the nail, places set by eye; the
median colour of each; the nail's light (linear) over the skin's; the nail's saturation less the skin's; the two hues.
Patches are 11 by 11 px on the copies and 5 by 5 px on ours (the nail on our page is about 18 px wide).

## The copies (MEASURED on /tmp copies; H5 turned left for right)

| nail | nail, sRGB | skin beside, sRGB | nail's light over the skin's | saturation, nail less skin | hue, nail / skin, deg |
|---|---|---|---|---|---|
| H4, the lighter's hand, 1 | 218,158,131 | 199,133,109 | 1.37 | -0.05 | 19 / 16 |
| H4, the lighter's hand, 2 | 221,162,133 | 209,147,120 | 1.20 | -0.03 | 20 / 18 |
| H4, the lighter's hand, 3 | 217,159,133 | 201,134,107 | 1.34 | -0.08 | 19 / 17 |
| H4, the bottle's hand, 1 | 222,167,140 | 213,148,115 | 1.23 | -0.09 | 20 / 20 |
| H4, the bottle's hand, 2 | 210,147,124 | 195,132,109 | 1.24 | -0.03 | 16 / 16 |
| H4, the bottle's hand, 3 | 213,155,130 | 191,129,107 | 1.41 | -0.05 | 18 / 16 |
| H4, the money's hand, 1 | 225,171,143 | 211,160,134 | 1.17 | -0.00 | 20 / 20 |
| H4, the money's hand, 2 | 222,170,142 | 202,147,124 | 1.32 | -0.03 | 21 / 18 |
| H5, the thumb | 222,167,146 | 204,138,117 | 1.40 | -0.08 | 17 / 14 |

On the copies a nail is the hand's own clay, a little lighter and a little less red: 1.17 to 1.41 of the skin beside
it, 0.00 to 0.09 less saturated, the hue 0 to 3 degrees from the skin's. H5's fingertip under the fan is not used: the
skin beside it lies in shade.

## Ours today

MEASURED; seed 1987, the eyes' view, 2720 by 1530, frame 400, both hands at rest; the thumbs' nails are the only nails
on show at rest.

Places: right thumb's nail (1509,1025), skin below it (1512,1042), skin beside it (1496,1026); left thumb's nail
(1211,1025), skin below it (1208,1042), skin beside it (1224,1026).

| tier, nail | nail, sRGB | skin below, sRGB | light over the skin below | saturation less | hue, nail / skin | light over the skin beside (said only) |
|---|---|---|---|---|---|---|
| film, right thumb | 245,198,170 | 201,137,106 | 2.00 | -0.17 | 22 / 20 | 2.72 |
| film, left thumb | 244,196,168 | 199,136,106 | 2.00 | -0.16 | 22 / 19 | 2.93 |
| rough, right thumb | 245,199,171 | 201,137,106 | 2.02 | -0.17 | 23 / 20 | 2.76 |
| rough, left thumb | 244,197,169 | 199,135,104 | 2.04 | -0.17 | 22 / 20 | 2.89 |

Said only: at the look (film, frame 1500) two fingertips' nails are seen edge on, a few px wide: 0.82 and 1.02 of the
skin beside them.

## The cause, read in the files

- The nail's picture (MEASURED off `right-hand.film.glb`): median 210,170,154; the clay's picture 199,152,135. By a
  sum the nail's picture is 1.23 of the clay's in light and 0.05 less saturated: inside the copies' ranges.
- STATED by `src/world/lights.ts` lines 734 to 745 and 1094 to 1098 (the light's file, not mine): the page grades
  the skin's meshes alone (a mix of 0.18 toward grey, then times 0.62, 0.63, 0.68) and not the nails'. By a sum that
  makes the nail 1.23 / 0.63 = 1.95 of the skin on the page; the page reads 2.00 to 2.04.

## The ONE build

In `pipeline/blender/hands/build_hands.py` alone: the nail's three colours (lines 569 to 571) are passed through the
skin's grade as the light's file states it today, in the nail's picture alone, so the nail stands to the skin on the
page as its picture stands to the clay's. Forecast by a sum before the build: 1.22 of the skin below, 0.03 less
saturated. Said, not done: the same could be had in the light's file by adding the two nails' names to its list of
skin meshes; and if the light's grade is changed later the nail's picture has to follow it.

## Bars

- (N1) Where: the page at 2720 wide from the seat's eyes, seed 1987, frame 400, both tiers, both thumbs' nails, the
  places above, patches 5 by 5 px, the skin below the nail.
- (N2) The nail's light is 1.17 to 1.41 of the skin's below it, each thumb, each tier.
- (N3) The nail's saturation is 0.00 to 0.09 less than that skin's.
- (N4) The nail's hue is within 5 degrees of that skin's.
- (N5) Only the nail's picture changes. Film: the nail's colour picture alone; every other picture and every mesh
  byte for byte. Rough: the sheet's colour picture changes inside the nails' place alone; every other picture and
  every mesh byte for byte.
- (N6) No px of the page changes off the nails: at frame 400 on both tiers every px that differs from the still
  before by more than 8 of 255 lies within 20 px of a nail's place (the two thumbs' nails; a nail is about 18 px wide there.
  First pushed as 12 px, mended to 20 before the bars were mailed and before any build, since 12 px does not hold the
  nail's own ends).
- (N7) tsc 0; the hands' group with nothing red beyond the rows red by name; `tests/world.hand.skin.test.ts` green
  and untouched; no file over its size bar.
- (N8) Nothing else moves: no pose, no hold, no bar in force, nothing of the light's, the table's or the shop's.

Not bars, NOT MET by name until a tool reads it: on the copies a pressed line runs round each nail, darker than the
skin; ours has the picture's shaded rim alone.

## The ONE build, read against the bars (23:55 MT; MEASURED from clean commits, 0 changed)

Before: the stills at ad2d9f1ee8b7127a2991735405909344eecc3fc0. After: the stills at the trial's commit
f1ba15a34e472226b7ea2b40cd3ebe48bd0e1a5a (scratch only, named to no one). The nail's picture's median went from
222,183,167 to 175,149,144.

| tier, thumb | nail before | nail after | skin below | (N2) light, before to after | (N3) saturation less, before to after | (N4) hue, nail / skin, after |
|---|---|---|---|---|---|---|
| rough, right | 245,199,171 | 223,173,146 | 201,137,106 | 2.02 to 1.52 | 0.17 to 0.13 | 21 / 20 |
| rough, left | 244,197,169 | 222,172,144 | 199,135,104 | 2.04 to 1.54 | 0.17 to 0.13 | 22 / 20 |
| film, right | 245,198,170 | 222,172,145 | 201,137,106 | 2.00 to 1.50 | 0.17 to 0.13 | 21 / 20 |
| film, left | 244,196,168 | 221,170,143 | 199,136,106 | 2.00 to 1.50 | 0.16 to 0.11 | 21 / 19 |

- (N2) NOT MET: 1.50 to 1.54 against 1.17 to 1.41. My forecast of 1.22 was wrong by 0.28 to 0.32: the picture's light
  fell to 0.63 and the page's to 0.75, so the page answers the picture's light by about the power 0.6, not 1.
- (N3) NOT MET: 0.11 to 0.13 less against 0.00 to 0.09.
- (N4) MET: 1 to 2 degrees.
- (N5) MET: by swap_sheets.py 54 of 55, 34 of 35, 27 of 28 and 20 of 21 byte ranges as they lay; read again by parts,
  the nail's picture alone differs on film and the sheet's colour alone on rough, there in 16,384 texels, x 1104 to
  1231, y 96 to 223, the nails' place.
- (N6) NOT MET as written: rough 642 px differ by more than 8, 10 of them beyond 20 px of a thumb's nail; film 664
  and 2. The far px lie at the index finger's outline on each hand, 61 to 63 px from the thumb's nail, at mirrored
  places: by its place another nail's edge (not proven by a read of the mesh). The bar's words "the only nails on
  show" were wrong by those px. No px differs anywhere else.
- (N7) tsc 0 lines. The hands' group and world.hand.skin.test.ts were NOT run: the bars are not met, so nothing is
  laid.
- (N8) nothing else moved.
- Said only: the still at 301ceb7a against the still at ad2d9f1e at frame 400: 0 px differ on both tiers.

The trial stays on scratch, not named, not laid. Forecast by the page's own answer, not built: the nail's picture at
0.77 of the trial's light would read near 1.29. A second build is not made without the lead's word.

## The files bar, a line added by ruling B5756 (3), Dec 10, 2026, 02:09 MT

- (N5) (P5) (S4), read together, hold as they stand, and to them is added: whenever a nails' trial is laid, the
  skin's shade picture (film `clay_shade`, rough `<side>_skin_shade`) is made again by `skin_shade.py` from the
  files as the trial leaves them, and the record names it as a changed picture. This adds to the bar and weakens
  nothing: every other picture and every byte range stays as the bar has it.
- Why, MEASURED on the rim trial's film files (715dcc3f): `skin_shade.py` run on them gives a picture that differs
  from the carried one at 16,129 texels (left) and 7,270 (right) of 1,048,576, largest 25 and 21 of 255, at the five
  nail beds. How much of that is the thumb's moved plate and how much the sampler's shifted stream: NOT measured.
- The carry (B5756 (2)): `carry_norm.py` is committed beside the rim trial on its scratch branch. Before any nails'
  trial is offered, as words first, one of two: the committed build gives the nails' points in the order the swap
  tool takes, or `swap_cloth.py` takes the nails as a set (each point found by its place and its picture place, one
  to one, or the swap stops). A set by place does not serve a trial that moves a point, so for such a trial the
  order is the one that holds. Why a fresh build with the rim's edges marked orders the nails' points otherwise
  (the same 1,390 pairs, from point 1112 right and 1134 left): UNKNOWN, not read.
- No nails' build is made without the lead's word (B5756 (1)).

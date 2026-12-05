# The hands, pass 27: the rough tier's hand as one mesh (B373, B390 point 5, B399 points 4, 6 and 7)

Branch `agent/blender-hands`. Every picture here is a clean render: its `.record.json` names the full commit with
no changes. Nothing is written on a picture; which is which is in the `key.json` files and below.

Commits:

- `ef67385aeaaaf89206248ee2dfb31836592dcb44` the sleeve's long seam closed in the mesh and its normals; the small
  parts' shadows a switch.
- `a1e937b86d30b7fb771b882d979fd4fdb6071faf` the rough tier's hand as one mesh with one material, and a coarser
  hand that draws in the lamp's shadow pass only.
- `3d639befd08368e54d3ccccd5fe5fb9dc2ee4b62`, `3d544a315a7567ec4200f5a9a8b9e1556696c9b0` tools only (the pack's
  views and maker; the farthest knock's measure).
- `acc68846bf2897793c2d744ad5e7853140859e8e` `tests/page.contextlost.test.ts` as it is on the joiner's `c5a3349e`
  (the lead's note of 8:20 PM MT), nothing else.

## The rough tier's files (MEASURED from the files)

| | left | right |
|---|---|---|
| the hand's one mesh | 10,434 (clay 7,204, nails 820, cuff 1,594, button 332, strap 160, case 324) | 9,956 (clay 7,210) |
| its shadow hand | 4,596 | 4,598 |
| the watch's face, a mesh of its own | 18 | |
| file | 1,941,204 bytes | 1,899,696 bytes |

Both hands, both passes: 29,602 triangles in 5 draws (29,620 in 6 if the watch's face casts a shadow; the
bench's `run_views.ts` draws the rough tier with the small parts' shadows off, the library's own default is on).
The film tier's files are as they were: 284,208 triangles, the clay 133,298 a hand.

The same frame from the seat on this branch's room (`shadows/seat_1.png`, `_2.png`, `_3.png`, their records'
`stats.perSample`): 169 draws and 239,857 triangles with every part casting; 162 and 237,051 with the small parts'
shadows off; 152 and 75,011 with the one-mesh hand. That is 17 draws and 164,846 triangles fewer, the same
difference as 22 draws and 194,448 (the joiner's count of the hands on the join, STATED in B373) to 5 and 29,602.

## `counts/`: the clay at 0.04 beside 0.06

`beside_<view>.png`: left the clay at ratio 0.04, right at 0.06 (`beside.json`); `beside_zoom_<view>.png` the same
pixels three times larger. `counts.json` holds every number; `records/` each frame's record. The outline is
measured against the film tier's files drawn in the same frame (2720 x 1530).

| view | 0.04: mean / 99th / greatest px, greatest mm | 0.06: mean / 99th / greatest px, greatest mm |
|---|---|---|
| a grip near the eye | 0.60 / 6.0 / 6.71, 1.84 | 0.40 / 4.43 / 5.66, 1.55 |
| the open hand near the eye | 0.24 / 1.0 / 1.41, 0.39 | 0.19 / 1.0 / 1.41, 0.39 |
| both fists raised | 0.91 / 11.16 / 24.0, 6.59 | 0.70 / 11.93 / 27.0, 7.41 |
| from the seat | 0.34 / 4.95 / 10.0, 2.75 | 0.20 / 2.0 / 4.12, 1.13 |
| from the seat at three times | 0.90 / 5.0 / 6.32, 1.74 | 0.69 / 4.12 / 5.0, 1.37 |

0.04 is 24,796 triangles (clay 4,806 a hand, mean edge 5.37 mm); 0.06 is 29,602 (clay 7,210, 4.37 mm).
Where the greatest values lie is in `measures.json` (`outlineWorstPlaces`): the 27 px is the slit between the two
raised fists where their knuckles meet (the film files touch there); from the seat it is the left hand's
fingertip beside the card.

## `seam/`: the same pose before and after the sleeve's seam was closed

`<view>_1.png` before (the hand files of `2073a2e1`, the commit before `ef67385a`), `<view>_2.png` after (this
commit's files). Dark places on the sleeve, as `measures.json` counts them (patches, pixels):

| view | before | after, one mesh | after, parts apart (`sheen/<view>_1.png`) |
|---|---|---|---|
| both fists raised | 9, 6,282 | 3, 2,777 | 2, 2,550 |
| the left sleeve close | 6, 12,453 | 0, 0 | 1, 162 |
| the right sleeve close | 21, 18,381 | 22, 7,804 | 17, 5,471 |

The measure is rough: it counts the sleeve's own shadowed underside too. What it still counts on the right sleeve
after the mend lies on that underside.

## `shadows/`: the same frame with and without the small parts' shadows

`<view>_1.png` every part casts; `_2.png` the nails, the buttons and the watch's three parts cast none (the same
files); `_3.png` the one-mesh hand. `_1` against `_2`: from the seat 1 pixel differs by more than 8 of 255 and 60
by more than 2; at three times no pixel differs.

## `sheen/`: the cuff without its sheen

`<view>_1.png` the clay at 0.06 with the parts apart and their own materials (the denim's sheen kept); its pair is
the one-mesh hand of the same view (`key.json` names the file). On the denim's pixels the one-mesh hand is lighter:

| view | denim, parts apart (mean RGB) | denim, one mesh | mean difference of 255 | 99th |
|---|---|---|---|---|
| the left sleeve close | 15.5, 20.6, 28.8 | 17.2, 23.3, 31.9 | 2.70 | 9 |
| the right sleeve close | 15.0, 20.2, 28.1 | 16.9, 22.9, 31.3 | 2.63 | 8 |
| both fists raised | 15.1, 20.1, 28.1 | 16.8, 22.7, 31.2 | 2.63 | 8 |
| from the seat | 19.8, 24.6, 33.7 | 20.8, 26.6, 36.3 | 2.69 | 12 |

The skin's pixels differ by 0.09 to 0.23. Outside the hands, from the seat, 144 pixels differ by more than 8,
all at the right hand's edge in a box 80 by 71 px (the coarser shadow hand and the outline's own pixels).

## `far_knock.json`: the knock key at the farthest bare spot (B399 point 4)

Pointer at (0.10, 0.36) on the felt, 60 ticks a second. With nothing in the way: 19 ticks (0.317 s) from the
press to the strike, struck 0.93 cm from the pointer. With everything within reach covered but the corner spot
28.28 cm away: 23 ticks (0.383 s), the fist's lowest point struck 27.4 cm from the pointer.

## `pack/`: a blind pack (B399 point 7)

`1.png` to `6.png`: left a tile cut from a copy of H3 or H5, right the build at the same pixel size; `key.json`
says what each is; `records/` the frames' records. 1 to 5 are the film tier; 6 is the rough tier from the seat
beside the whole of H5. 1, 2 and 4 are drawn from the seat's own place through a lens 1.5 times longer. The disc
in 3 is the table's bottle cap (the table has no chip). The cards are the bench's plain plates.
`measures.json` (`packTiles`) holds the mean colours read off the tiles.

## What still differs

- From the film tier's files: the slit between two fists that touch; three small teeth on a fingertip's edge
  from the seat; a thin dark slit at the thumb's web near the eye (one at 0.04, two at 0.06 in
  `counts/beside_zoom_near_glass.png`).
- From the approved pictures (read off `pack/`, not scored): under the studio's light the hand and the cuff are
  far darker than H3's (palm 103, 52, 32 against 219, 162, 138); the joints' creases and the palm's lines are
  fainter; the button is dark red where H3 and H5 have brass; the denim has no pale wear and no frayed edge; the
  thumb stands beside the two cards where H5's lies across their faces.

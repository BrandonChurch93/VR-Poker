# The pressed line round each nail: bars, written before the build (00:00 MT, hands_unit_twentyfive)

Written at 00:00 MT by the hands' builder under B5677 (3) and (4) and B5697 (4): words first, pushed to scratch, then ONE
build in `pipeline/blender/hands/build_hands.py` alone, read against these bars. Nothing is placed, named or sent to the
clerk without the lead's word. No hold, no pose, no light. The nails' trial f1ba15a3 is not under this build.

## What the approved pictures show and ours does not (MEASURED, before any build)

The read is `/tmp/wp/nailline/nail_line.py` (a tool of mine, not a test). From a nail's middle, 72 rays go out. On each
ray the darkest point between 0.6 and 1.7 of the nail's half width is taken as the edge; the nail's light is the median
from the middle to half of the half width; the skin's is the median from 0.15 to 0.45 of the half width beyond the
edge, and the ray is kept only where those px are skin. The line's depth on a ray is the darkest light over the lesser
of the nail's and the skin's: 1 is a step with no line, 0.8 a line a fifth darker than both its sides.

| nail | rays kept | share of rays with a line a tenth darker or more | depth, the darkest fourth | width where there, of the nail's width |
|---|---|---|---|---|
| H4, thumb on the lighter | 72 | 0.51 | 0.40 | 0.10 |
| H4, finger on the bottle | 70 | 0.50 | 0.41 | 0.11 |
| H5, thumb on the fan (turned left for right) | 69 | 0.55 | 0.69 | 0.14 |
| ours, ad2d9f1e, film, frame 400, right thumb | 32 | 0.19 | 0.94 | 0.34 |
| ours, film, left thumb | 23 | 0.00 | 0.98 | none |
| ours, rough, right thumb | 31 | 0.23 | 0.95 | 0.38 |
| ours, rough, left thumb | 23 | 0.00 | 0.99 | none |

In the copies the nail has the skin's colour and a dark line pressed round its root and its two sides (about half of
the way round); the tip is open. Ours has a lighter plate with a soft shade and no line: on the left no ray finds one;
on the right the rays that do are 6 to 7.5 px wide, a third of the nail, on the thumb's shaded side (the thumb's own
shade, by its width; not proven further). Two more nails of H4 were read with middles I did not check by eye (0.58 and
0.55; 0.47 and 0.46; 0.14 and 0.19): said only, not used for a bar.
Ours keeps 23 to 32 of 72 rays, since the plate is two thirds of the thumb's width at that frame and most rays leave
the thumb before the skin's band. The plate's width is the mesh's and is not in this build.

## The cause (MEASURED in the code)

`build_hands.py` 572 to 579 paints the nail's picture with a soft darkening toward the root and the sides
(`ao_mix`, at most 0.75, falling off over a fifth of the nail) and no line.

## The bars

- (P1) The read is the tool above, the same on the copies and on ours, eyes, 2720x1530, seed 1987, frame 400, both
  tiers, both thumbs, middles (1509,1026) and (1211,1026), half width 10 px. At least 20 rays kept on each.
- (P2) Share of kept rays with a line a tenth darker or more: 0.40 to 0.65 (copies 0.50 to 0.55).
- (P3) Depth, the darkest fourth of the rays: 0.40 to 0.70 (copies 0.40 to 0.69).
- (P4) Width where there: 0.07 to 0.20 of the nail's width (copies 0.10 to 0.14).
- (P5) In the four hand files only the nail's place of the colour picture changes; every other byte range as it lay.
- (P6) Beyond 20 px of a thumb's nail no px differs by more than 8, other than on another nail's plate; each such
  place is named with its count.
- (P7) The nail's light over the skin below it at the places of (N2) does not move by more than 0.03 (the line does
  not darken the plate's middle).
- (P8) tsc 0 lines. The hands' group and world.hand.skin.test.ts are run before anything is laid, not before.
- (P9) Nothing else moves: no mesh, no pose, no hold, no light, no file outside build_hands.py and the four hand files
  with their two build records.

## The ONE build

In the nail's picture alone: a line of the cuticle's hue at 0.13 of the plate's light, 0.12 of the nail's width wide,
along the two sides and the root, fading out between 0.60 and 0.80 of the nail's length so the tip stays open.
FORECAST, not measured: the page answered the nails' trial by about the power 0.6 at the plate's light, and answers
nearer 1 at low light, so the line should read between 0.26 and 0.59 of the skin's light before the screen's blur of
a line 2 px wide lifts it. The forecast of the nails' trial was wrong by 0.28 to 0.32; this one may be as wrong.

## The build's read (00:07 MT), all MEASURED

The trial is f2655e9701a1baae01a8631ecb5c16f6211f37ef on `scratch/hands_unit_twentyfive-nailline`, on ad2d9f1e, named to
no one and not laid. Stills of frame 400 on both tiers from that commit, 0 changed, against the stills at ad2d9f1e.

| row | bar | film right | film left | rough right | rough left | |
|---|---|---|---|---|---|---|
| rays kept | at least 20 | 40 | 28 | 40 | 28 | MET |
| (P2) share of rays with a line | 0.40 to 0.65 | 0.35 | 0.18 | 0.45 | 0.21 | NOT MET (one of four in) |
| (P3) the darkest fourth | 0.40 to 0.70 | 0.41 | 0.98 | 0.30 | 0.97 | NOT MET (one of four in) |
| (P4) width where there | 0.07 to 0.20 | 0.11 | 0.10 | 0.12 | 0.10 | MET |

- (P5) MET: 54 of 55, 34 of 35, 27 of 28 and 20 of 21 byte ranges as they lay; nail_color alone on film (18,188
  texels), rough_sheet_colour alone on rough (6,566 texels, x 1104 to 1231, y 96 to 208, inside the nails' place).
- (P6) MET as written: film 111 px differ by more than 8, none beyond 20 px; rough 129, 7 of them beyond, at three
  places: x 1512 to 1515, y 964 to 967 (5 px) and x 1203 and 1207, y 964 and 967 (1 px each), mirrored, 59 to 62 px
  above the thumbs' nails, where (N6) found the index fingers' outline.
- (P7) MET: 2.02 to 2.02, 2.04 to 2.04 (rough), 2.00 to 2.00, 2.00 to 2.00 (film).
- (P8) tsc 0 lines. The group and the skin test NOT run: UNKNOWN; nothing is laid.
- (P9) MET: build_hands.py, the four hand files and their two build records, nothing else.

Why (P2) and (P3) fail (MEASURED on the stills; the mesh is not read yet): only 111 to 129 px of the page change.
The line shows as one short dark piece at one corner of each thumb's nail. The plate's rim lies under the clay nearly
all the way round, so the nail's outline on the page is where the clay's bed cuts the plate, not the plate's own edge,
and a line painted at the rim is hidden. On the right the share before the build was already 0.19 to 0.23 from the
thumb's shade, so the build added 0.16 to 0.22 there and 0.18 to 0.21 on the left.
The forecast of the line's light was not tested by this read: where the line shows it is 2 px wide.

The build is NOT MET by its bars and stays on scratch. No second build without a read first: which part of the plate's
picture is on show (the clay's cut, in the plate's own u and v) is to be read on the mesh before any further line.

## The read on the mesh (00:10 MT), all MEASURED, no build

The read is `/tmp/wp/nailline/shown2.py` (a tool of mine, not a test): the plate's top face is sampled 41 across by
81 along, a ray goes from each sample along the plate's mean normal (the nail seen from straight above), and the
sample is hidden where the ray meets the clay. v is the builder's: root 0, tip 1.

| thumb's plate, film file | on show | the clay's cut at u 0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0 |
|---|---|---|
| right | 0.71 of the plate | v 0.34, 0.26, 0.22, 0.21, 0.20, 0.21, 0.24, 0.27, 0.34, 0.44, 0.56 |
| left | 0.69 | v 0.59, 0.41, 0.36, 0.30, 0.25, 0.24, 0.22, 0.22, 0.25, 0.30, 0.39 |

- The thumb's plate is 16.3 mm long and 11.9 mm across; its root lies under the clay for 0.20 to 0.59 of its length
  (3.3 to 9.6 mm), up to 1.47 mm deep. The trial's root line (v under 0.12) is wholly under the clay; its side lines
  show only between the cut and their fade (0.60 to 0.80), a short piece on each side. That is the corner piece read
  on the page.
- The four fingers' plates (9.6 to 11.6 mm long) are not under the clay anywhere by this read: 0.00 hidden.
- The cut is the builder's own and not the mended clay's: a fresh build by build_hands.py gives the same eleven
  numbers on both hands, and the nails' mesh in the standing files is byte for byte the fresh build's.
- One picture serves all five nails of both hands. The two thumbs' cuts are not mirror images (0.34 against 0.39,
  0.56 against 0.59 at the rims) and the fingers have no cut, so no line in the picture can follow the thumb's cut
  on both hands and sit at the fingers' rims too. The thumb's line is the mesh's: the plate's seat in `add_nail`.

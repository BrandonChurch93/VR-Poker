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

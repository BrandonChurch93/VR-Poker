# The thumb's nail plate under the clay: bars, written before the build (00:11 MT, hands_unit_twentyfive)

Written at 00:11 MT by the hands' builder under B5677 (3) and (4): words first, pushed to scratch, then ONE build in the
hands' files alone, read against these bars. Nothing is placed, named or sent to the clerk without the lead's word.
No hold, no pose, no light, no change of the nails' colour.

## The difference (MEASURED, NAIL_LINE_BARS.md, the read on the mesh)

The thumb's plate lies under the clay for 0.20 to 0.59 of its length from the root (0.29 of the right plate, 0.31 of
the left), so the nail's outline on the page is the clay's cut and whatever the picture holds at the plate's root and
lower sides is never seen. The four fingers' plates are not under the clay. H4 and H5 show a line round the root and
sides of every nail, thumbs too.

## The ONE build

In `build_hands.py`, `add_nail`, the thumb alone: the plate's rows are drawn together onto the part that is on show.
For each column across the plate the builder finds, by a ray along the plate's mean normal against the clay it has
just built, the least v on show, and the column's rows run from there to the tip. The plate keeps its number of
points and their order and lies on the surface it lay on; it only ends where the clay begins. The picture is the
line trial's (f2655e97), so the line's bars get a read with the cause removed.
Carried into the standing files by `swap_cloth.py`, which learns the part "nails" (the film tier's
`<side>_hand_nails_mesh`, the rough tier's points whose `_PART` says 2) with the same refusals as for the cloth.

## The bars

- (S1) By `/tmp/wp/nailline/shown2.py` on the four standing files after the carry: the thumb's plate under the clay,
  share 0.00 to 0.03 (now 0.29 and 0.31 on film).
- (S2) No point of the new plate's top lies further than 0.10 mm from the old plate's top surface, and none beyond
  the old plate's outline: the plate does not grow anywhere.
- (S3) The four fingers' plates: every point as it lay (0 moved).
- (S4) In the four hand files only the nails' points and normals change; the clay, the cloth, the button, the bones,
  every picture but the nail's as they lay (the tool's own refusals).
- (S5) On the page, frame 400, both tiers: beyond 20 px of a thumb's nail no px differs from the still at ad2d9f1e
  by more than 8 other than on another nail's plate, each such place named with its count.
- (S6) The line's rows read again with the same tool and bars: (P2) 0.40 to 0.65, (P3) 0.40 to 0.70, (P4) 0.07 to
  0.20, at least 20 rays kept, (P7) the nail's light at (N2)'s places moved by no more than 0.03.
- (S7) tsc 0 lines. The hands' group and world.hand.skin.test.ts before anything is laid, not before.
- (S8) Nothing else moves: build_hands.py, swap_cloth.py, the four hand files and their two build records.

UNKNOWN before the build: whether the plate's root row, lying at the clay's own surface, shows a seam at the cut; the
read of (S6) says it in numbers.

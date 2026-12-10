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

## The build's read (00:24 MT), all MEASURED

The trial is 031745ff46fdbbd26d3ac946c0f12cfe9af967c5 on `scratch/hands_unit_twentyfive-nailseat`, on the line trial
f2655e97, named to no one and not laid. Stills of frame 400 on both tiers from that commit, 0 changed, against the
stills at ad2d9f1e. The builder's own print of where the rows start: film right 0.315, 0.24, 0.205, 0.19, 0.185,
0.195, 0.215, 0.255, 0.32, 0.425, 0.55; film left 0.57, 0.45, 0.345, 0.275, 0.235, 0.215, 0.205, 0.21, 0.23, 0.28,
0.375; rough right 0.3, 0.2, 0.17, 0.19, 0.23, 0.33, 0.54; rough left 0.56, 0.375, 0.255, 0.2, 0.195, 0.25, 0.36.

| row | bar | film right | film left | rough right | rough left | |
|---|---|---|---|---|---|---|
| (S1) thumb's plate under the clay | 0.00 to 0.03 | 0.028 | 0.027 | 0.046 | 0.069 | film MET, rough NOT MET |
| (S1) before, the same read | | 0.287 | 0.307 | 0.288 | 0.334 | |
| (S2) farthest new point from the old plate | 0.10 mm | 0.154 | 0.154 | 0.319 | 0.320 | NOT MET |
| (S2) points over 0.10 mm | 0 | 6 of 278 | 8 of 278 | 36 of 136 | 33 of 136 | NOT MET |
| (S3) fingers' points moved | 0 | 0 | 0 | 0 | 0 | MET |
| (P2) share of rays with a line | 0.40 to 0.65 | 0.88 | 0.97 | 0.81 | 0.82 | NOT MET, over |
| (P3) the darkest fourth | 0.40 to 0.70 | 0.29 | 0.37 | 0.21 | 0.38 | NOT MET, too dark |
| (P4) width where there | 0.07 to 0.20 | 0.12 | 0.12 | 0.12 | 0.10 | MET |
| rays kept | at least 20 | 40 | 31 | 43 | 33 | MET |
| (P7) the nail's light at (N2)'s places | moved by 0.03 at most | 2.00 to 2.00 | 2.00 to 2.00 | 2.02 to 2.02 | 2.04 to 2.04 | MET |

- (S4) MET by the tool's own read back: 53 of 55, 33 of 35, 26 of 28 and 19 of 21 byte ranges as they lay (the nails'
  points and normals changed); 230 points moved on film, 104 on rough, the farthest 8.95 to 9.30 mm along the plate;
  0 triangles turned; the rough shadow mesh holds no nail and lies as it lay.
- (S5) MET as written: film 240 px differ by more than 8, none beyond 20 px of a thumb's nail; rough 270, 7 beyond,
  at the three places the line trial already named (the index fingers' outline; the line's picture, not the seat).
- (S7) tsc 0 lines. The group and the skin test NOT run: UNKNOWN; nothing is laid.
- (S8) MET: build_hands.py, swap_cloth.py, the four hand files; the two build records did not change (same lengths).
- The seam feared at the cut: none read. The line's middle depth is 0.31 to 0.47 all round the kept rays.

What the numbers say. The cause named at 12:11 AM is confirmed: with the plate ending at the clay, the line shows on
0.81 to 0.97 of the kept rays where it showed on 0.18 to 0.45. It now overshoots both of the line's bars: the copies
have the line on about half of the way round at a depth of 0.40 to 0.69 in its darkest fourth; ours has it on four
fifths or more of the kept rays at 0.21 to 0.38. Two things are in that: the line's light (0.13 of the plate's; my
forecast said 0.26 to 0.59 of the skin and the middle reads 0.31 to 0.47), and the kept rays, which on our thumb are
31 to 43 of 72 and lie on the root's and the sides' part, since the plate is two thirds of the thumb's width.
(S2) fails by the plate's own faces: the new points lie on the builder's curve, the old plate was that curve cut in 8
by 10 (film) and 5 by 6 (rough) flat pieces. (S1) fails on rough by 0.016 and 0.039: the standing rough clay is the
intake's, not the fresh build's that the builder cut against.

NOT MET by its bars: the build stays on scratch. Not built, in words only: the rows taken on the old plate's own
faces (S2 then 0.00 by its making), a deeper tuck on rough or the cut read from the standing clay (S1), and the
line's light raised from 0.13 toward 0.25 with the side lines ended sooner (P2, P3).

# The skin's grain in the normal layer, not even: the rows as they stand, red on what stands, before the one build

hands_unit_twentyfive, Dec 10, 2026, 05:00 MT. Ruling B5811 (2): "ONE scratch build, film tier alone, of a grain in
the normal layer that is not even (it follows the skin as the copies' does by your tiles, and lies nowhere the
copies show none), with your grain rows pushed as they stand before the build and shown red on what stands first".
This page is those rows. Nothing here is in force. Scripted hands alone. No bar of the game is moved by it. The
build is named to no one, laid on nothing, and no sheet is made of it.

## The measure (the same as the three sizes' mail of 4:21; tools beside this file)

- Stills from the seat's eyes, seed 1987, preset hand.whole, 2720 x 1530, film tier: frame 400 (the two hands at
  rest) and frame 1500 (the fan held up to look).
- Tiles a 14th of the hand's width (16 px at rest, the hand's width 220 px; 21 px at the fan, 300 px), inside the
  boxes (950,880,1350,1160) and (1400,880,1800,1160) at rest and (1950,780,2450,1250) at the fan; a tile counts when
  all of it is the hand's clay and under 2 in 100 of its px are a dark line (a px 7 in 100 darker than the middle of
  the square a 25th of the hand's width round it).
- THE TILES ARE THOSE WHAT STANDS GIVES (ad2d9f1e: 124 at rest, 103 at the fan), and the build is read on the same
  tiles. Why it is said: the tool's own rule, run anew on a still that holds a grain, drops tiles the grain itself
  marks as dark lines (MEASURED on the earlier trial's probe stills: 18 of 103 tiles left at the fan), and what is
  left is the tiles with the least grain. The read by the tool's own rule is printed beside, not used for a row.
- The grain of a tile: each px's coded value (0 to 255, Rec. 709 luma of the coded picture) less the middle of the
  square round it, 1.2533 times the mean distance from its own middle; the square a 60th, a 25th and a 20th of the
  hand's width (5, 9, 11 px at rest; 5, 13, 15 px at the fan). A bin's number is the middle of its tiles.
- The bright bin is the tiles whose light is 0.8 to 1.2 of the brightest (the 98th in 100 of the tiles' light); the
  dimmer bin 0.6 to 0.8.
- The copies by the same measure (MEASURED, /tmp copies): bright bin, a 60th; a 25th; a 20th: H3 1.25; 1.62; 1.78,
  H4 1.24; 1.45; 1.57, H5 1.03; 1.25; 1.34. Dimmer bin, a 60th: H3 1.51, H4 1.47, H5 1.71.

## The rows (a row is MET only when its number reads inside; each is named in the mail as MET or NOT MET)

| row | what | bar | what stands (ad2d9f1e, MEASURED) | on what stands |
|---|---|---|---|---|
| (GN1a) | at rest, bright bin, a 60th | 1.03 to 1.25 | 0.14 | RED |
| (GN1b) | at rest, bright bin, a 25th | 1.25 to 1.62 | 0.44 | RED |
| (GN1c) | at rest, bright bin, a 20th | 1.34 to 1.78 | 0.63 | RED |
| (GN2a) | the fan's hand, bright bin, a 60th | 1.03 to 1.25 | 0.08 | RED |
| (GN2b) | the fan's hand, bright bin, a 25th | 1.25 to 1.62 | 0.49 | RED |
| (GN2c) | the fan's hand, bright bin, a 20th | 1.34 to 1.78 | 0.68 | RED |
| (GN3a) | at rest, dimmer bin, a 60th (the copies' grain is larger in the dim) | 1.47 to 1.71 | 0.12 | RED |
| (GN3b) | the fan's hand, dimmer bin, a 60th | 1.47 to 1.71 | 0.10 | RED |
| (GN4) | not even, in the picture itself: the depth is laid by a map of the hand's own places named in the record, and the picture's fine lean by squares of 64 texels that lie on the skin differs by 2 times or more between its least and its largest | 2.0 or more | 1.4 (the standing clay_normal, one stipple over the whole picture, tiled 1.4 times over the hand) | RED |
| (GN5) | it lies nowhere the copies show none: px of the still that differ by more than 8 off the clay the page finds and 3 px round it, at rest and at the fan; the nails' picture and every picture but clay_normal the same bytes | 0 px; the same bytes | nothing built | to be read |
| (GN6) | the px that differ from the seat, at rest and at the fan: counted on the clay, with the largest; each disc of the earlier bars: its middle light within 2 in 100 of what stands, saturation within 0.01, hue within 1 degree | counted; 2 in 100; 0.01; 1 degree | nothing built | to be read |
| (GN7) | bytes: each film file under 10,485,760, by a sum of the picture's packed bytes made BEFORE the build is carried or drawn; the cost said in bytes; inside the room of 1,897,576 (left) and 2,298,468 (right) | under the cap | 8,588,184 and 8,187,292 | to be read |
| (GN8) | the film tier alone: the two rough files the same bytes; no test edited, added or loosened; the hands' tests that read the film files as they stand | the same; as they stand | - | to be read |

## What is said before the build

- The standing rows are red on eight of eight grain rows and on (GN4): the grain that stands is 0.08 to 0.68 against
  the copies' 1.03 to 1.78.
- If the rows cannot be met without an even layer, that is said and the work stops there (B5811 (2)).
- What a tracked hand, a headset, another seed or another pose reads is UNKNOWN: the rows read two frames of one take.
- The earlier grain trial (scratch, NOT MET by name) stays as it is; this build does not stand on it.

## The build's plan and its forecast, written at 05:07 MT before anything is built (the probe's numbers, not the game's)

The tool: pipeline/blender/hands/grain_normal.py, committed with the build. It works on the two film files that
stand and touches one picture (clay_normal) and one line of one material (hand_clay's normalTexture) in each.

- The picture is laid on the hand's own layout (as clay_shade is; the 1.4 tiling of the normalTexture is taken off
  and the material's share goes from 0.20 to 1, with the standing picture's leans carried at 0.20 of themselves), so
  a place in the picture is a place on the hand. MEASURED by the tool: 0.285 mm a texel (left), 0.296 (right).
- The depth is laid by two maps from the clay mesh itself: the SIDE (the back of the hand against the palm, by the
  mesh's own normal) and the RISE (1 on the fingers and at the knuckles, 1.6 toward the wrist). The back's fine lean
  is 0.097 at the knuckles, the palm's 0.0275. The back's grain is a value noise of 1.30 mm cells, the palm's a band
  of noise near 2.0 mm. Texels no triangle covers are flat. The nails are another mesh and another picture.
- Why these numbers (STATED, mine; a fit to two frames of one take, said as that): the earlier trial's probe stills,
  read anew on the tiles what stands gives (MEASURED, grain_same_tiles_read.py), say the same lean reads about twice
  as large on the palm held up to look as on the backs at rest (bright bin, a 60th: 0.97 against 0.48; a 25th: 2.13
  against 0.74), and no larger in the dimmer tiles than in the bright (0.51 against 0.48 at rest), where the copies
  read 1.2 to 1.7 times larger. One depth over the hand therefore cannot meet the rows at both frames; a depth by
  place can. The dimmer tiles lie toward the wrist in both frames, hence the rise. What this map does in any other
  pose is UNKNOWN.
- A CORRECTION to my mail of 4:50, mine: "0.78 and 0.82 on the fan's hand" was read on 18 tiles of 103; on the same
  103 tiles the probe reads 0.97 (bright) and 1.12 (dimmer) at a 60th.
- The sum, made before the build (MEASURED by the tool's --sum on copies of the standing files): clay_normal
  530,719 to 856,124 bytes (left) and 815,905 (right); the files 8,588,184 to 8,913,589 and 8,187,292 to 8,472,478,
  a cost of 325,405 and 285,186 bytes, under the cap of 10,485,760.
- (GN4) by the tool on the built picture: largest over least 5.64 (left, 37 squares), 5.87 (right, 21 squares).
- The forecast of the grain rows, by scaling the probe's reads (not a measure): at rest, bright 1.0 to 1.2; 1.3 to
  1.5; 1.4 to 1.6; dimmer 1.5 to 1.7. The fan's hand, bright 1.1 to 1.2; 1.4 to 1.6; 1.4 to 1.6; dimmer 1.5 to 1.7.
  The windows are narrow against what a scaling can promise; each row is read and named as it reads.

# B6596: the result of the one trace draw of c3 and of the sum before it

Written after the reads, from the prints kept beside this paper (out/ and out/draw/). The words and the forecast were
pushed before any tool at 214962a5a; the second reader was pushed before its run at 978878301. This paper is pushed on
the lead's word B6631 (3) (a). It is offered to no one. No src line changed. No bar is moved or reworded here.

Every line that rests on the eye of the sum rests on a MADE eye, not one read off the page (lookAt, up 0 1 0, fov 70,
aspect 1, near 0.05, far 100; the page's far is 60). The draw's lines rest on the page's own camera.

## Misses, first

1. Forecasts (z1), (z2), (z3), (z7) and (y2) FELL (numbers below).
2. The panes were not "alone": a caption's panel ("Heh." with a portrait) and stacks of bills with a glass, low right,
   stayed drawn: 88,103 px outside the head's box (x 380 to 639, y 340 to 639). Nothing else was drawn inside the
   head's box, and the box's border is all black in both panes. The cause was NOT READ when this draw was read.
3. The first reader (read_b6596.py, out/read.out) is UNSOUND: its rule for "full white" took the panel's fill
   (4, 1, 0) for it. The second reader (read2_b6596.py, out/read2.out) is the one every number below comes from. It was
   written without the lead's word; it was pushed, with a dated line in the words, before its run.
4. Three print lines were added to the drawer beyond the words (said in the words first); node --check of the drawer
   was not in the words; two greps and one file read were made after the draw.
5. The pane A still was pushed to stills/mouth1 (09a8624f) on the house rule of a picture with each report, not on a
   word of the lead's.

## (2) By sum, before the draw (out/face6.out; MADE eye)

MEASURED: of the six nearest edges, the triangle across faces the eye in 6, faces away in 0, and the edge is an open
side in 0. (y1) HELD.

| cell | px | triangle in front | triangle across | part |
|---|---|---|---|---|
| c2_seat_r20 | (504, 545) | 3990 | 3989 | skin, skin |
| c3_seat_l20 | (497, 527) | 1535 | 3985 | skin, skin |
| c3_seat_l20 | (502, 562) | 2556 | 2496 | skin, skin |
| c3_seat_l20 | (528, 556) | 1559 | 4011 | skin, skin |
| c3_seat_l20 | (529, 526) | 2554 | 2560 | skin, skin |
| c4_draws_seat | (540, 566) | 1566 | 4040 | skin, skin |

MEASURED, added: the nearest edge of the skin's own outline (an edge whose skin triangle across faces away), in px
from the px's middle: c2 3.269; c3 (497, 527) 0.475 (one outline edge crosses the px; 7 outline edges lie within
1.21 px of its square); c3 (502, 562) 16.425; c3 (528, 556) 7.534; c3 (529, 526) 5.752; c4 10.310.
(y2) FELL: 2 of the six lie within 5.39 px of the outline and 1 within 1.21 px.

The head: 12,646 triangles, of which 6,795 are wholly skin and 451 hold corners of more than one part; the matrix's
determinant is 1.0.

## (1) The draw (out/draw/log.txt, out/draw/print.json, out/read2.out; the page's own camera)

MEASURED:
- Frame 0 was timed first: 12.55 s; the run forecast by it 676 s against a limit of 900 s. The run took 242 s and
  ended with exit 0. A line was printed every 25 frames.
- The instant: frame 46, tick 92, jaw 0.35537, the same as b6374's c3.
- The plain still's sha256 begins f36f01080fceefe5: the same bytes as b6374's c3 still. Taken again after the panes it
  holds the same bytes. The head's weights were unchanged.
- Each pane: 6,795 triangles; side 0 in pane A and 2 in pane B; alphaTest 0; transparent false; opacity 1; blending 1;
  depthWrite and depthTest true; depthFunc 3; the pane's matrixWorld differs from the head's by 0. 126 drawn things
  were switched off for each pane. A black box was made; the root is the scene and its background was the colour
  000000. The page's own 4 samples were kept.
- Pane A's sha256 begins b4cbb16af81aa223; pane B's 62c6314055df82f8 (out/draw/stills.sha256).
- Inside the head's box each pane holds five values: black, (160, 147, 147), (208, 191, 191), (228, 209, 209) and
  (239, 219, 219). (239, 219, 219) is full white through the grade: 4 of 4 samples.

| c3 cell | pane A | pane B |
|---|---|---|
| (497, 527) | (239, 219, 219) | (239, 219, 219) |
| (502, 562) | (239, 219, 219) | (239, 219, 219) |
| (528, 556) | (239, 219, 219) | (239, 219, 219) |
| (529, 526) | (239, 219, 219) | (239, 219, 219) |

- About (497, 527) the nearest px under full white lie 2 to 3 px to its lower right. About the other three every px
  of the 7 x 7 around is full white.
- Px under full white inside the skin's outline, pane A: 3,046 in the head's box = 644 on the rim + 309 beside a hole
  + 11 with no black beside + 2,082 black in holes. In the mouth's box (x 467 to 559, y 496 to 592): 945 = 64 + 103 +
  0 + 778.
- The same, pane B: 2,826 = 618 + 343 + 16 + 1,849. In the mouth's box: 581 = 65 + 88 + 2 + 426.
- Pane A against pane B: 896 px differ, 399 of them in the mouth's box, none of them one of the four cells.
- Of the 923 px that the count rule takes for parts 1 to 5 in b6374's c3 stills, pane A reads black at 852, partly
  white at 68 and full white at 3. The 3 are (497, 527), (502, 562) and (528, 556). (529, 526) lies outside the count
  rule.

The forecast against the draw: (z1) FELL (0 of the four cells under full white in pane A); (z2) FELL (0 in pane B);
(z3) FELL (3,046 and 945); (z4) HELD; (z5) HELD (242 s); (z6) HELD; (z7) FELL (3); (z8) HELD.

## What the two say together

MEASURED: the skin's own cover is whole at all four c3 cells, with one side drawn and with both. Neither the sum nor
the draw puts those px on the skin's own outline. "A mixed px is what 4 samples give" does not account for them.

UNKNOWN: why a part behind the skin is drawn there in the page's own still.

The limit of the panes: they went through a flat material's program and not the head's own. If the head's own program
places the corners otherwise, the panes cannot show it. By file (out/grep_vertex.out, out/strand.out): the hook of
lights.ts and faces/strand-tile.ts add varyings only, and the strand tile is not on Vince's material (its userData is
empty); src/core/instances.ts lines 28 to 54 swaps the projection step on copied materials. Whether the head's rough
draw goes through that swap is NOT READ.

c2's and c4's cells were not drawn here; for them only the sum stands, by a MADE eye.

## (3) By file: the skin material on the rough tier (out/grep_mat.out, out/draw/print.json)

- Side: the glb's material "clay_head" writes no doubleSided, so one side; the page printed side 0.
- Alpha test: the glb writes no alphaMode and no alphaCutoff; the page printed alphaTest 0.
- Transparency: the page printed transparent false, opacity 1, blending 1, alphaToCoverage false.
- Depth write: the page printed depthWrite true, depthTest true, depthFunc 3.

A grep of the tip's src finds no line that sets side, alphaTest, transparent or depthWrite on a head's material
(roughthing.ts lines 205, 206 and 701 only test them). This rests on a grep of those words, not on a read of every
line on the head's path.

## Beside it: the second mouth's page-own camera (B6611)

His file is not copied here: it is his, at commit 032cc9b1 of scratch/mouth_builder_second-tools, path
kit/notes/second-mouth-scratch/dec9-morning/b6549/c124r.out (sha256 begins 2eb779d88315cf0a as I read it). STATED by
him, on his draw, another head, another eye and a 1,600 x 900 still: the page's projection differs from his made one
by 0.000667556464 at the most, matrixWorld and matrixWorldInverse by 0, and his 24 points lie 0.0000 px apart through
the two eyes. Far 60 against far 100 gives that difference in the depth row alone (my sum by hand). It supports my made
eye; it does not read it. My eye stays MADE.

## Not pushed

The four stills of the draw (two of 1,554,768 B, the panes of 166,128 B and 166,150 B) stay under /dev/shm/mi/b6596/draw.
Pane A alone is on stills/mouth1 at 09a8624f as stills/mouth1/b6596_c3_skinA.png (1080 x 1080, no scale, no filter).

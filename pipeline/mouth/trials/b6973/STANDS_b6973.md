# STANDS_b6973.md: B6973 (4), what the reads rule out, and which causes of the 20.30 mm still stand

Written 5:55 AM MT, Dec 12, by file, with no start. Root 1,976 MB free. Every number is copied from a pushed print or result
paper. No cause is named. Nothing mended, placed, offered or laid. Nothing is called MET.

## The gap as it stands now

Frame 20, c1, px (472, 535), sample 4: stored 1.108955 m; the lay's nearest drawn face is skin face 1545. With the sample's
place as the readers have had it, (472.625, 535.125): the lay 1.129250 m, 20.30 mm behind the stored. With the sample's x
mirrored in the px, (472.375, 535.125), the place at which 35 of the other 35 stored depths lie within 1 mm of the lay: the
lay 1.129981 m, 21.03 mm behind the stored. Either way one stored depth of 36 stands about 21 mm before every face the lay
has there.

## Ruled out (each MEASURED; the read and its print named)

| a cause that would do it | ruled out by | where |
|---|---|---|
| another draw wrote that depth | the head's own draw set it, 4 of 4 samples; before it the sample held 1.0; no later draw changed it | b6907, out/vread.out |
| another mesh of the GLB covers the sample (eyeballs, toothpick) | 0 cover any of the four samples | b6907, out/wread.out |
| the page's head matrix, camera, weights, points, faces or shapes are not the lay's | the lay made again with all of the page's values gives the same depths | b6921, out/sread.out, (S1), (S3), (S4) |
| the vertex text takes another path than the lay's sum | getMorph's seven lines stand as the lay's sum, differences named 0; and (K7) below, the text run whole on the GPU. b6931's rows on the path fell in part ((T4), (T6)); I do not lean on them | b6936, out/gmorph.out; b6956, out/cread.out |
| the GPU holds other points or other shapes than the page's arrays | point buffer 0 of 22,317 other; shapes' texture 68 layers, 0 of 1,517,556 other | b6936, out/gread.out |
| the GPU holds another face list | 0 of 37,938 entries other | b6956, out/cread.out, (K4) |
| the vertex text, run on the GPU, puts the corners elsewhere than the lay | 0 of 7,439 corners over 0.001 px or 0.001 mm from the lay's | b6956, out/cread.out, (K7) |
| the faces laid from the GPU's own corners give another depth there | the same face 1545, the same 20.30 mm | b6956, out/cread.out, (K8) |
| the whole lay is off the depth read by one move | no move up to 4 px each way holds more than 9 of 36 within 0.2 mm | b6973, out/mread.out, (M2) |
| the whole lay is off the picture | the lay's edges lie on the still's edges at no move: r 0.6955 at (0, 0), the greatest of 1,089 moves; 0.5721 at best for a move of 1 px or more | b6973, out/eread.out, (E3) |
| the row rule (way 2 for way 1) | by way 2 no table of places holds more than 2 of 36 within 0.2 mm | b6973, out/mread.out |
| the head's material cuts px away or is drawn from both sides | USE_ALPHAHASH 0, USE_ALPHATEST 0, DOUBLE_SIDED 0; side 0 at the draw | b6832, RESULT_PX5; b6921, out/sread.out |

STATED limits on that table: "ruled out" is as far as each read went, at frame 20, c1. The corners of (K7) were taken by the
read's own program with the head's vertex text, not by the head's own program. The fill rule on a shared side is not modelled
in any lay.

## Found on the way (MEASURED, b6973 out/mread.out): the sample's place in the px

With the sample's x mirrored in the px, (1 - x, 1 - y up), the stored depths of the nine px lie within 0.1 mm of the lay at 29
of 36, within 0.2 mm at 32, within 1 mm at 35. As the readers have had the places, (x, 1 - y up): 0, 0 and 17. By sum on the
page's table (out/eread.out): (1 - x, 1 - y up) of sample k is (x, y up) of sample 5 - k, 4 of 4. So the same finding reads two
ways: the x is mirrored; or the height is not to be mirrored and the samples run in the other order. Which it is, and whether
the fault is in the page's table, the depth read's order, or the readers' use of it: NOT READ.

What it changes: the 0.5 to 2.2 mm at samples 1 to 3 of this px and at the eight px about it (b6889 (Q8), b6921 (S6)) go
with the sample's place; at the mirrored place samples 1 to 3 of px (472, 535) stand -0.02, -0.23, -0.15 mm from the lay.
What it does not change: sample 4 of px (472, 535).

## Causes that still stand (none is named as the cause; each is NOT READ)

1. The depth read's own number at that one sample. Whether 1.108955 m is what the buffer holds at sample 4 of that px has only
   ever been read one way, by the depth read's own halving; b6907's "set by the head's draw" used the same read. It came the
   same in each page start that read it (b6889 to b6956). The same read holds 35 of 36 others to 1 mm, so it is not off as a
   whole; at this one sample it has not been read a second way.
2. A face of the head that the GPU fills at that sample and the lay's cover does not. The lay names 6 faces covering the place,
   the nearest 1545; b6889 found no face within 1 px whose plane holds the stored depth within 1 mm, at the place as the
   readers then had it. At the mirrored place, and past 1 px, that search has NOT been made.
3. The depth the head's fragment text writes is not the face's own depth at the sample. STATED, by a grep of mine of a pushed
   file while writing this (b6697/out/headFragment.glsl, an older run's text, not frame 20's): gl_FragDepth is written on one
   line only, inside `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )`; that define is set on 0 lines; b6956's print has
   logarithmicDepthBuffer false. The fragment text at frame 20's own draw has NOT been read.
4. The point number the page's own draw hands the vertex text (gl_VertexID, N2). It would move faces everywhere, not at one
   sample, and (E3) and the 35 samples speak against that; but it is NOT READ, and stays so by B6973 (3).
5. Which sample of which px the number belongs to, past the mirror found. The mirror was found on 35 samples; that sample 4
   of this px follows the same rule is STATED, not read apart.

Frame 46 (N3) names no cause for frame 20 by itself; NOT READ, and stays so by B6973 (3).

## Reads that would speak to what stands (none run; each waits for the lead's word)

| | read | speaks to | how |
|---|---|---|---|
| C4 | every face of the head, any facing, whose plane holds 1.108955 m within 1 mm at the mirrored place (472.375, 535.125), with how far its outline lies from the place, out to 8 px; and the lay's fill at the 16 by 16 places of that px | 2, 5 | by file, no start, under 60 s |
| C5 | the depth of that px read a second way: the stored depth at px (472, 535) and its eight neighbours taken by a second read that does not use the halving | 1 | a page start; the way is not yet written |
| C6 | the head's fragment text at frame 20's own draw, read for gl_FragDepth, discard and the defines | 3 | one more hook in a page start, or by file from the with still's hook if a later run writes it out |

I rank C4 first: no start, and it is the search b6889 made, at the place C2 found.

## As they stand

(D6) in c2, c3, c4 and (D7) in c1 to c4: NOT MET. Frame 46's four px by sample: NOT DONE. N2, N3: NOT READ.

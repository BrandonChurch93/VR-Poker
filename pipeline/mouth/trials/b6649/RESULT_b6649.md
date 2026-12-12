# B6649 (b), (c): the result

Written at 7:00 PM MT, Dec 11 (the clock, read as this file was written). Pushed on the lead's word B6660 (1). The words and
the forecast stand in WORDS_b6649.md (commit 68c00cd99, before the run). No make, no draw, no src line, nothing offered,
no bar moved or reworded. Nothing was drawn, so there is no picture.

## Misses first

1. Forecast (g4) FELL. MEASURED by sum: a place within 2.00 px of the cell's middle where the painted part would show in
   the lay: 0 of 6 (forecast 4 of 6 or more). In five cells there is no such place in the 7 x 7 px about the cell; in
   c3 (497, 527) the nearest lies 3.19 px off (9 of 196 places, no skin facing the eye under them). The sum does not
   account for the six px. Why paint shows at them stays UNKNOWN.
2. The eye is MADE from setCamera's arguments, not read from the page. Every line of (c) rests on it.
3. STATED, not read: the 4 sample places in a px.
4. UNKNOWN: what the browser's shell really lays for DEPTH_COMPONENT24. (b) is by file alone.
5. "The close camera" is c5_draws_close, the draws' eye (0, 1.25, 0.898) at 13.313 degrees: the builder's choice,
   which the lead let stand (B6660).

## (b) By file (out/depth_file.out, out/depth_file2.out, out/sampler.ts.txt)

- src/core/sampler.ts at tip 0743e0b4, lines 185 to 222: the rough tier's 4-sample target is a WebGLRenderTarget,
  HalfFloatType, depthBuffer true, no depthTexture, no stencil.
- super-three 0.185.0, WebGLTextures.js: such a target gets DEPTH_COMPONENT24 by renderbufferStorageMultisample.
- src/capture/api.ts line 171: the renderer is made with canvas and context alone.
- src/capture/gamescene.ts lines 48, 49: NEAR 0.05, FAR 60.

16,777,215 steps. One step at depth z is z * z * (far - near) / (near * far) / 16,777,215. MEASURED by sum at the
mouth's middle [-0.7625, 1.225, 0.072]:

| eye | distance | one step | steps in 1 mm |
|---|---|---|---|
| c1, the seat (0, 1.2, 0.9) | 1.1259 m | 0.001510 mm | 662 |
| c2_seat_r20 (0.1471, 1.2, 0.7645) | 1.1435 m | 0.001557 mm | 642 |
| c3_seat_l20 (-0.1471, 1.2, 1.0355) | 1.1435 m | 0.001558 mm | 642 |
| c4 and c5 (the close camera), the draws' eye (0, 1.25, 0.898) | 1.1244 m | 0.001506 mm | 664 |

## (c) By sum (out/gap6.out, exit 0, one run), along the made eye's own axis, at the px's middle

| cell | painted part | nearest facing the eye | part behind the skin | steps | least gap in the 7 x 7 px |
|---|---|---|---|---|---|
| c2 (504, 545) | lining | skin 3990 | 29.55 mm | 18,892 | 18.69 mm (12,032 steps) |
| c3 (497, 527) | lining | skin 1535 | 72.43 mm | 45,309 | 6.57 mm (4,334 steps) |
| c3 (502, 562) | lining | skin 2556 | no lining under the middle; 59.24 and 60.51 mm at 2 of its 4 places | 37,431; 38,227 | 37.58 mm (24,348 steps) |
| c3 (528, 556) | lower teeth | skin 1559 | 19.15 mm | 13,108 | 15.21 mm (10,358 steps) |
| c3 (529, 526) | upper teeth | skin 2554 | 12.12 mm | 8,472 | 11.44 mm (7,998 steps) |
| c4 (540, 566) | lower teeth | skin 1566 | 12.28 mm | 8,591 | 12.00 mm (8,391 steps) |

## The forecast

- (g1) skin the nearest at the px's middle, 6 of 6: HELD (6).
- (g2) a triangle of the painted part facing the eye under one of the px's 4 places, 4 of 6 or more: HELD (6).
- (g3) where both lie under the middle the part is behind by 0.05 mm and 30 steps or more: HELD in 5 of 5 (least
  12.12 mm, 8,472 steps); the sixth, c3 (502, 562), holds no lining under its middle.
- (g4) a place within 2.00 px where the part would show, 4 of 6 or more: FELL (0).
- (g5) cells with a place in the 7 x 7 where the two lie under 1 step apart, 0: HELD (0).
- (g6) one step at the mouth's middle between 0.0014 and 0.0016 mm at the four eyes: HELD (0.001506 to 0.001558).

## What this says and does not

MEASURED: in the lay the skin and the painted part never come within 4,334 steps of each other at these cells.
The builder's reasoning, not measured: a 24-bit store would part them by a wide margin, so its fineness is ruled out
only if the page's store is the one the files name (miss 4). Limits: the lay misses the draw by 1.00, 1.21, 1.00 px at
the 95th in c2, c3, c4 (greatest 1.41, 5.39, 2.00); the 451 triangles of more than one part are named apart in the print.

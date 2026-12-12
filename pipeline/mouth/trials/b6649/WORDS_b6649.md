# B6649 (b), (c): the words and the forecast, before the sum is run

Written at 6:54 PM MT, Dec 11 (the clock, read as this file was written). On the lead's word B6649: "(b) YES: by file,
read-only, the rough tier's depth store and its smallest step at the mouth's distance from the seat and from the
close camera, in mm. (c) YES: by sum, no draw, the gap between the skin and the painted part at the six cells, in mm
and in depth steps by (b). No make, no draw, nothing offered." No src line. No bar is moved or reworded; what follows
is a forecast, not a bar.

## (b) By file, READ before these words (prints kept under /dev/shm/mi/b6649, to be pushed with the result)

- src/core/sampler.ts at the tip 0743e0b4, lines 185 to 222: the rough tier's 4-sample target is a WebGLRenderTarget
  with type HalfFloatType, depthBuffer true, samples from the tier. It names no depthTexture and no stencil.
- three is super-three 0.185.0 (package.json). Its WebGLTextures.js gives such a target a renderbuffer of
  DEPTH_COMPONENT24 (getInternalDepthFormat: no stencil, no depth texture), laid by renderbufferStorageMultisample.
- src/capture/api.ts line 171: the renderer is made with the canvas and the context alone, so its depth is not
  turned about and is not a logarithm (three's defaults).
- src/capture/gamescene.ts lines 48, 49: NEAR 0.05, FAR 60. A view may name its own near (line 87); the stills here
  go by setCamera, and b6537's probe and the second mouth's print both read near 0.05.
So the store holds 16,777,215 steps. One step at depth z is z * z * (far - near) / (near * far) / 16,777,215.
What the browser's own shell really lays for DEPTH_COMPONENT24 is not read: this is by file.

"The close camera" I take as c5_draws_close of my own cells: the draws' eye (0, 1.25, 0.898) at 13.313 degrees. That
is my choice, the cheapest to undo. The step does not turn on the field of view, only on the depth.

## (c) The sum: gap6_b6649.py, one run, one process, its print kept as a file

The lay is face6_b6596.py's own: the rough head's file (sha256 cf2fda54cd2315dc), the page's printed weights and
matrixWorld at frame 46, and an eye MADE from setCamera's arguments. It is made, not read from the page, and every
line of the sum's print rests on it. The lay misses the draw by 1.00, 1.21 and 1.00 px at the 95th in c2, c3 and c4
(greatest 1.41, 5.39, 2.00), so the sum looks about each cell as well as at it.

For each of the six cells, along the eye's line through the px's middle and through 4 places in the px ((0.375,
0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875): a common lay of 4 samples, STATED, not read from the page):
the nearest triangle that faces the eye, the nearest skin, the nearest triangle of the painted part (lining for c2
and two of c3's, lower teeth for (528, 556) and c4's, upper teeth for (529, 526)), and the gap between the two in mm
along the eye's own axis and in steps of (b). Then the same over the 7 x 7 px about the cell: the least gap, the
nearest place where the part would show, and whether any place holds the two under 1 step apart.
Only triangles that face the eye are counted as drawn: the head's material and b6374's paint are one-sided. The
451 triangles of more than one part are named apart. b6374's paint, by its own file: no polygon offset, depth test
on, drawn after the head.

The script was parsed (ast), not run, before these words were pushed.

## Forecast

(g1) At the px's middle the nearest thing facing the eye is skin in 6 of 6 (as face6 found).
(g2) A triangle of the painted part that faces the eye lies under one of the px's 4 places in 4 of 6 or more.
(g3) At the px's middle, where both lie under it, the part lies BEHIND the skin, by 0.05 mm or more, which is
     30 steps or more. So the 24-bit store parts them there.
(g4) In 4 of 6 or more there is a place within 2.00 px of the cell's middle where the part would show in the lay
     (the part the nearer, or no skin over it).
(g5) In 0 of 6 is there a place in the 7 x 7 where the two lie under 1 step apart.
(g6) One step at the mouth's middle is between 0.0014 and 0.0016 mm from each of the four eyes.

If (g3) and (g5) hold, the depth store's fineness is not the cause. If (g4) holds, the lay itself puts the part in
view within its own miss of the cell, and the question becomes whether the part stands through the skin there or
shows past the skin's edge. If (g4) falls, the sum does not account for the px.

## Stops

No run under root 1,640 MB; stop at 1,600 MB. One process. No make, no draw. Nothing offered.

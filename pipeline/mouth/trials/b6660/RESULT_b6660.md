# B6660 (2): the result of the one page run that read the depth store

The builder's eye is MADE from setCamera's arguments, not read from the page. This run did not read the eye's place
or aim. Every line of B6649 (c) (the gap sum at the six cells, RESULT_b6649.md) rests on that made eye, and it does
so still after this run.

Written at 7:18 PM MT, Dec 11 (the clock, read as this file was written). Pushed on the lead's word B6667. The words and
the forecast stand in WORDS_b6660.md (commit b98363db8, before the run). No make, no src line, nothing offered,
nothing laid, no bar moved or reworded. Nothing here is called MET.

## Misses first

1. No line of the forecast fell. Why paint shows at the six px stays UNKNOWN; no cause is named.
2. The eye is MADE, not read (the first lines above).
3. Beside the calls named to the lead, the read took reads of the same kind that set nothing (the depth state, the
   camera's near and far with two terms of its projection, the renderer's two depth switches, the context's
   attributes and name). Named in the words before the run; the lead's word B6667: within his word, no line struck.
4. What the read wrote to the page: the head's onAfterRender for the one still (MEASURED back after); the
   renderbuffer binding set for the read (MEASURED put back, 2 of 2); getError called before and after (0 and 0).
5. The page ran on the shell's software renderer (ANGLE, Vulkan 1.3.0, SwiftShader Device (Subzero)). What another
   machine's graphics card lays is UNKNOWN.
6. One still was drawn, since the read needs the page to draw: the plain still of c3_seat_l20. Its sha256 begins
   f36f01080fceefe5, the same bytes as b6631's plain (out/stills.sha256). It is not pushed; no new picture.

## The run (out/stage_tip.out, out/stage_draw.out, out/stage_back.out, out/draw/log.txt, out/draw/print.json)

One process, one page, rough, on the tip 0743e0b4 in the scratch clone (to the tip before, back to d3a519d4 after).
Root read before it: 2,007 MB (the bound 1,640). One step timed first: frame 0 took 13.86 s. The run: exit 0, 238 s,
7:05:53 to 7:09:52 PM MT by the chain's own clock lines; the stop at 600 s was not reached. No shell process left.
After it the root tree's status printed nothing and the scratch clone's status was as before. The instant: frame 46,
tick 92, jaw 0.35537; the aim [-0.7625, 1.225, 0.072]; the eye given to setCamera [-0.1471, 1.2, 1.0355], 70 degrees.

## MEASURED: read from the page's own WebGL2 context while it drew the head in that still

| what | read |
|---|---|
| draws of the head in the still | 1 |
| the bound framebuffer | the target's multisampled one (three's own handle, the same object) |
| DEPTH_BITS, STENCIL_BITS, SAMPLES | 24, 0, 4 |
| the depth attachment | a renderbuffer, DEPTH_COMPONENT24, depth size 24, UNSIGNED_NORMALIZED, 4 samples, 1080 x 1080; three's __webglDepthRenderbuffer of that target |
| the stencil attachment | none |
| the first colour attachment | a renderbuffer, RGBA16F, 4 samples, 1080 x 1080 |
| the target as three holds it | 1080 x 1080, samples 4, depthBuffer true, stencilBuffer false, no depthTexture |
| depth state at the draw | test on, func LEQUAL, write on, range [0, 1], clear value 1, polygon offset off (its numbers stand at -1, -1 with the switch off), alpha to coverage off |
| culling at the draw | on, back faces, front CCW |
| the camera handed to the draw | PerspectiveCamera, near 0.05, far 60, projection terms [10] -1.00166806 and [14] -0.100083403, not turned about |
| the renderer | logarithm off, turned-about off, greatest samples 4 |
| the context | WebGL 2.0; depth true, stencil false, antialias false, alpha false; drawing buffer 1080 x 1080 |

## The forecast

- (h1) frame 0 between 8 and 20 s, the run under 300 s: HELD (13.86 s, 238 s).
- (h2) the instant and the aim: HELD.
- (h3) the head drawn once into the target's multisampled framebuffer, SAMPLES 4: HELD.
- (h4) DEPTH_BITS 24; a renderbuffer of DEPTH_COMPONENT24, depth size 24, 4 samples; no stencil; 1080 x 1080: HELD.
- (h5) depth test on, func LEQUAL, write on, range [0, 1], polygon offset off: HELD.
- (h6) near 0.05, far 60, the two projection terms, both switches off: HELD.
- (h7) the still's sha256 begins f36f01080fceefe5: HELD.
- (h8) getError 0 before and after; the renderbuffer binding put back: HELD.

## What this says and does not

(b) of B6649 is READ on this shell, and the lead took it so (B6667): 24 bits, 16,777,215 steps, near 0.05, far 60. One
step at the mouth's middle is 0.001510 mm from the seat and 0.001506 mm from the close camera. The table of
B6649 (c) stands as it was summed, in the same steps, on the made eye. The read does not say why paint shows at the
six px.

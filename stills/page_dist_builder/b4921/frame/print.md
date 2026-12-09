# B4897 (4) / B4921 (5): what inside the drawer's frame takes the film frame's 60 s

Written 4:56:54 AM MT, Dec 9, 2026. Every line MEASURED unless marked. A reading, before any mend: no mend is drawn from it,
no file of the game was touched, no number or bar moved. Both reload rows stay NOT MET by name, the bar 5 s not moved.

## The page and the way of reading

One seated film page under the software drawer (ANGLE, SwiftShader Device (Subzero)), opened as tests/page.b3635-reload
opens it: 1280x720, /?tier=film&seed=7&sw=0, the frame limit on, #sit clicked, 2 s at the seat. Folder /dev/shm/dry-mend
(cc39f475's build). This machine: 4 processors. Tool outside the repo: frame.mjs, frame.page.js (beside this file under
../tool/). The page is given no frame of its own, then ONE frame at a time:

- "none": the whole frame timed, the drawer asked once at its end.
- "pass": the drawer asked at every change of target; the seconds since the last ask go to the target just drawn.
- "draw": the drawer asked after every draw call; the seconds go to that call's target and shader (three's SHADER_NAME).

An ask is one px read back from a 1x1 target of the reader's own, which the software drawer answers only when all sent
before it is drawn (finish() alone was answered at once: the first trial showed 0.16 s for a frame that takes 4 s).

Two reads, each alone: read 1, 4:18:05-4:24:40 AM MT (none, pass, draw, none); read 2, 4:51:04-4:55:38 AM MT (draw, none),
with the count of indices and the shader's switches added to the tool. The tool as it stood at read 1 is not kept; the
one beside this file is read 2's.

## The whole frame

| | read 1 | read 2 |
|---|---|---|
| the wait for the first frame after seating | 61.51 s | 61.70 s |
| a frame, nothing asked inside | 60.72 s, 59.95 s | 59.72 s (the page's own work 0.115 s of it, the drawer 59.61 s) |
| a frame asked at each target (all placed) | 61.67 s | |
| a frame asked at each draw (all placed) | 63.51 s | 65.43 s |

4,654 draw calls a frame, in 16 samples. Asking at each draw costs 5 to 10 percent over the unasked frame.

## By target (seconds, draw calls)

| target | asked at each target, read 1 | asked at each draw, read 1 | read 2 |
|---|---|---|---|
| the picture, 1280x720 (127 draws a sample) | 55.32 s, 2,032 | 56.93 s | 58.70 s |
| the 2048x2048 shadow map | 3.94 s, 1,261 | 3.89 s | 4.00 s |
| the three top lights' maps, 512x512 | 0.89 + 0.72 + 0.59 s; 496, 368, 480 | 1.17 + 0.75 + 0.67 s | 1.18 + 0.74 + 0.68 s |
| the gathering target, 1280x720 | 0.19 s, 16 | 0.08 s | 0.10 s |
| the canvas | 0.02 s, 1 | 0.02 s | 0.02 s |

So 90 percent of the frame is the picture itself; all the shadow maps together are 6.1 to 6.6 s for 2,605 draws.

## Inside the picture, by shader (asked at each draw; read 1 / read 2; draws in 16 samples)

| shader | seconds | draws |
|---|---|---|
| room.stand-in.baked (all its programs) | 27.19 / 27.61 | 192 |
| of it: ONE draw a sample, the program with W_ROOM, W_BAKED and W_BAND | 18.34 / 18.57 | 16 |
| of it: the program with W_ROOM and W_BAKED, no band | 4.06 / 4.13 | 16 |
| of it: a third program of the same name | 3.12 / 3.17 | 16 |
| prop.ashtray.ash.mat | 3.46 / 3.55 | 112 |
| donnie_cloth_rib_black, skinned | 3.32 / 3.35 | 96 |
| clay_head, morph | 2.75 / 2.81 | 32 |
| hand_clay, skinned | 2.39 / 2.54 | 32 |
| donnie.built.denim, skinned | 2.03 / 2.06 | 64 |
| vince.built.leather, skinned | 1.50 / 1.59 | 16 |
| room.stand-in.plain, instanced | 1.44 / 1.46 | 16 |
| sal.built.wool, skinned | 1.21 / 1.27 | 32 |
| vince_cloth_trousers, skinned | 1.21 / 1.22 | 48 |
| prop.cbox.mat, instanced | 1.08 / 1.15 | 112 |
| donnie_clay_hair | 1.03 / 1.11 | 16 |
| world.smoke.sheets | 0.99 / 1.01 | 32 |
| the other shaders of the picture (43 in all) | 7.3 / 8.0 | |

The largest single thing: one draw call of the stand-in room's baked material, the same one in each of the 16 samples.
It takes 1.15 to 1.16 s each time (the most for one call 1.218 s), 18.3 to 18.6 s a frame: 28 to 29 percent of the
frame as placed (63.5 and 65.4 s). That call draws 174,426 indices; its fragment shader's source is 141,869 characters (the next room program
99,949; a painted man's about 84,700), 6 samplers, 64 uniforms, shadow maps on (PCF), double sided. The room's baked
material as a whole is 42 to 43 percent of the frame as placed.

## The rough tier, the same page and tool (4:17:08-4:17:49 AM MT)

A frame nothing asked inside: 4.05 s and 3.54 s; 81 draw calls, one sample. Asked at each target: 3.64 s, of it the
picture 3.51 s for 74 draws, the 1024 shadow map 0.05 s for 6. Asked at each draw: 4.65 s; one draw of
room.stand-in.baked 1.08 s, the next two of that name 0.26 and 0.17 s.

## The same film frame on the card (job 10, one seated page, the T4)

A frame 207.6 ms (median of 20), of it the page's own work 130.9 ms and the drawer's wait 77.5 ms. Asked at each target:
the picture 124 ms, the gathering target 40 ms, the three top maps 39, 19, 19 ms, the 2048 map 27 ms. So the 60 s are
the software drawer's; on the card the page's own work is the larger part.

## What is not known from this

- Why that one call costs 1.15 s: its px on screen, its shader's length, its shadow reads, or all three. UNKNOWN; the
  print places seconds, it does not part a call.
- What any change would save. UNKNOWN until a row is red first and a trial reads it; a call drawn first pays for px
  that later calls hide, so taking seconds from one call can move them to another.
- The film reload's seconds (61.65 to 65.04 s against 5 s) are of the size of one such frame (59.7 to 61.7 s);
  that the reload is one frame's wait and nothing else is a reading, not shown by a row here.

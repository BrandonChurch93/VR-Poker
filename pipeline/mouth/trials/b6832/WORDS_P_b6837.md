# WORDS_P_b6837: the one page run of B6837 (4), words and forecast before the start

Clock read 11:51 PM MT, after the drawer and the chain were written and before any stage ran. (1) to (3) left W6, W8 and W9 standing
(RESULT_W_b6837.md), so (4) applies. This paper names no cause, moves no bar and calls nothing MET.

## The tools, pushed with this paper before any stage

- `w6draw_b6837.mjs`: ctrldraw_b6803.mjs taken by content (its lines to the cells' list, its read `hooked`, its last lines), with the control
  cells left out and the leave-out read put in. Made by one inline call that asserted each marker once; no generator file is kept.
- `chain_b6837.sh`: stages ps, check, draw; chain_b6803d.sh's guards. The scratch clone is put on the tip before and back after by the pushed
  chain_b6232.sh, as in B6803 (2).
- The reader of the stills is written after the run and pushed before it runs; no number of a still goes on a paper before that.

## What the run does

One rough page, night.first, line C6.21, seed 1987, the tip's head by route (sha cf2fda54cd2315dc). Frames 0 to 52 asked one by one (the
same scan), then frame 46 asked again; the paints are made as before and never shown. Then, 14 stills, all plain:

| frame, cell | px | stills |
|---|---|---|
| 46, c2 | (504, 545) | plain (read at the head's draw); lining left out; triangle 9462 left out; plain after |
| 46, c3 | (497, 527), (502, 562), (528, 556) | plain (read); lining left out; lower teeth left out; 8765 left out; 8772 left out; 11358 left out; plain after |
| 20, c1 | (472, 535) | plain (read); lining left out; plain after |

- W6: "left out" is one still drawn with the head's geometry given a new index that lacks those triangles; the page's own index object is not
  written to and is put back after the still (`theListIsBack`). No src line and no file is changed. If the px of the plain still changes
  when the part is left out of the head's own list, the head's own program drew the part at that px; if it does not change, it did not, and
  the paint's program alone showed it.
- W8's one read: at frame 20, c1, at the head's draw, the corners of the lay's five skin faces at the px (1545, 3988, 1553, 3995, 4055) by the
  page's own index, positions, shapes, weights and matrices, in px and metres. STATED: this is the page's skin by its own corners, not the
  page's stored depth; the stored depth at that px stays NOT READ.
- W9: the camera's matrixWorld at the head's draw at c2, c3 and c1.
- Also READ at the head's draw, nothing set: the renderer's name, SUBPIXEL_BITS, SAMPLES, depth bits, depth test, function and mask, cull,
  front face, blend, alpha to coverage, polygon offset (frame 46 and frame 20). WebGL gives no sample places; they stay NOT READ.

## Forecast

- Seconds: 285 s (band 265 to 310 s): frame 0 about 12.7 s, the scan's end about 226 s, frame 46 asked by 233 s, 3 s a still, frame 20's ask
  about 5 s. Bound: 1.25 times 285 = 356 s by the wall, ended from outside (`timeout -k 15 356`); the drawer begins no cell past 330 s.
- MB: 14 stills of about 1.5 MB, 21 MB (band 18 to 24 MB), under /dev/shm/mi/b6837/draw alone. Root before the start 1,981 MB at the last
  read; no start under 1,640 MB.
- (P1) exit 0; 14 stills; nothing left out by the clock.
- (P2) the instant is frame 46.
- (P3) the three plain stills are byte for byte the stills on hand: c2 sha f9b7afe88e933da6, c3 sha f36f01080fceefe5 (B6803's), frame 20
  c1 sha 956c76b810ee62ef (item 2's): 3 of 3.
- (P4) the plain still after is byte for byte the plain at 3 of 3; the list is back at 8 of 8.
- (P5) with the px's part left out of the head's list the px differs from the plain at 5 of 5.
- (P6) with the named triangle alone left out the px differs from the plain at 4 of 4. Held loosely: 3 or more of 4.
- (P7) with the part left out the px's luma lies inside its 8 neighbours' span at 5 of 5. Held loosely: 4 or more.
- (P8) W8: the page's corners of the five skin faces lie within 0.01 px and 0.01 mm of the lay's at 15 of 15.
- (P9) W9: the camera's place at c1 and c2 is the MADE eye to 0.0001 m at 2 of 2.
- (P10) the state at frame 20 is frame 46's: samples 4, depth test on, LEQUAL, mask true, cull BACK, blend off. SUBPIXEL_BITS 4, held loosely.

What it would say (STATED before the start): if (P5) holds, the head's own program draws the part at those px and W6 (the paint's program
alone) is not met by these numbers; what is left is the rasteriser's cover and depth against the lay's (the rest of W1). If (P5) falls at a
px, W6 stands there. If (P8) falls, W8 stands at frame 20. A cause is named only if the numbers leave one way.

## Limits

One start; no second run without the lead's word. Stills under /dev/shm only, none pushed or sent. No src line changed, no head file
changed, nothing placed, offered, laid or deleted.

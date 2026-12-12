# RESULT_P_b6837: the one page run of B6837 (4)

Clock read 11:58 PM MT, Dec 11, after the run and the reader. This paper names no cause, moves no bar and calls nothing MET. Every number is
from a print pushed as it came: `out/p/stage_p_draw.out`, `out/p/log.txt`, `out/p/print.json` (the run), `out/p/w6read.out` (the reader,
pushed at 9458a0446 before it ran). The words, forecast, drawer and chain were pushed at 5203146de before any stage. No still is pushed.

## The run

MEASURED: one start (11:53:02 PM to 11:57:42 PM by the stage's own lines), exit 0, 279 s by the chain, bound 356 s, not ended from outside.
14 stills, 21 MB, under /dev/shm/mi/b6837/draw alone. Root 1,981 MB before and after. The clone was put on the tip before and back after
(d3a519d4). No process of the shell left. The reader: one start, exit 0, 2.02 s.

## Forecast beside what came

| | forecast | came | |
|---|---|---|---|
| seconds | 285 s (band 265 to 310) | 279 s | HELD |
| MB | 21 MB (band 18 to 24) | 21 MB | HELD |
| (P1) | exit 0; 14 stills; nothing left out by the clock | exit 0; 14; none | HELD |
| (P2) | the instant is frame 46 | frame 46, jawOpen 0.35537 | HELD |
| (P3) | the three plains byte for byte the stills on hand, 3 of 3 | 3 of 3 | HELD |
| (P4) | the plain after is the plain's bytes 3 of 3; the list back 8 of 8 | 3 of 3; 8 of 8 | HELD |
| (P5) | with the px's part left out the px differs from the plain, 5 of 5 | 5 of 5 | HELD |
| (P6) | with the named triangle alone left out the px differs, 4 of 4 | 4 of 4 | HELD |
| (P7) | with the part left out the px's luma inside its neighbours' span, 5 of 5 | 5 of 5 | HELD |
| (P8) | frame 20's skin corners within 0.01 px and 0.01 mm of the lay's, 15 of 15 | 15 of 15 | HELD |
| (P9) | the camera at the MADE eye to 0.0001 m, 2 of 2 (c1, c2) | 3 of 3 (c1, c2, c3) | HELD |
| (P10) | frame 20's state is frame 46's; SUBPIXEL_BITS 4 | the same at all three reads; 4 | HELD |

## W6: the head's own draw, with the part or the one triangle left out of the head's list for one still

No paint is shown in any of these stills; each is drawn by the head's own program alone. One draw of the head in each.

| px | plain px | the px's part left out | the named triangle alone left out | px of the whole still that differ, triangle out |
|---|---|---|---|---|
| (504, 545) c2, f46 | (103, 70, 57) | (123, 86, 71) | 9462: (123, 86, 71) | 1 |
| (497, 527) c3, f46 | (70, 41, 33) | (85, 51, 42) | 8765: (85, 51, 42) | 1 |
| (502, 562) c3, f46 | (113, 80, 67) | (133, 97, 83) | 8772: (133, 97, 83) | 1 |
| (528, 556) c3, f46 | (177, 135, 104) | (129, 88, 73) | 11358: (129, 88, 73) | 1 |
| (472, 535) c1, f20 | (109, 73, 61) | (130, 90, 76) | no triangle named | |

MEASURED:
- With the named triangle alone left out, the px changes at 4 of 4, to the very bytes it has with the whole part left out, and it is the
  only px of the 1080 by 1080 still that changes (1 px, at 4 of 4). Leaving out another px's triangle leaves this px as it was (6 of 6
  such pairs read in c3).
- With the part left out, the px minus its 8 neighbours' mean is (-1.5, -1.5, -1.1), (-5.8, -5.1, -4.5), (0.2, 0.1, 0.5), (-0.5, -0.6, -0.8)
  at frame 46 and (-19.6, -16.6, -14.9) at frame 20; in the plain it was (-21.5, ...), (-20.8, ...), (-19.8, ...), (+47.5, ...), (-40.6, ...).
- None of the 8 neighbours changes in any of these stills.
- The plain still after each cell is byte for byte the first plain; the page's own list was back each time.

STATED from these numbers: the head's own program, with no paint, draws the named triangle into that px at 4 of 4, and draws lining into
(472, 535) at frame 20. W6 (the paint's program alone shows it) is not met by these numbers at 5 of 5.

## W8, W9 and the state

- W8's one read (MEASURED): at frame 20, c1, the page's corners of the lay's five skin faces at the px (1545, 1553, 3988, 3995, 4055) are the
  lay's to the five places printed (0.00000 px, 0.00000 mm), rows the file's at 15 of 15. Over all 15 triangles read in the run: 45 of 45
  corners the same way. STATED: RESULT_D_b6803.md printed 0.0006 px and 0.0005 mm for the four triangles against the lay's; why this
  reader prints less is NOT READ. The page's stored depth at (472, 535) stays NOT READ; by its corners the page's skin there is the lay's.
- W9 (MEASURED): the camera's place at the head's draw is the MADE eye at c1, c2 and c3 (0.0000 mm apart).
- The state at the head's draw, the same at frame 46 (c2, c3) and frame 20 (c1) (MEASURED): ANGLE on Vulkan 1.3.0, SwiftShader Device
  (Subzero), SwiftShader driver; WebGL 2.0; SUBPIXEL_BITS 4; samples 4, sample buffers 1; depth bits 24; depth test on, LEQUAL, mask
  true; cull on, BACK; front CCW; blend off; alpha to coverage off; polygon offset off. WebGL gives no sample places: NOT READ.

## What stands (STATED; no cause is named)

- Not met by the numbers so far: W2, W3, W4, W5 (now at frame 20 too), W6, W7, W8 by the corners, W9.
- What is left is the rest of W1: the page's rasteriser (SwiftShader, 4 subpixel bits, 4 samples) gives a face under 0.19 px thin one sample
  of the px with a depth before the skin, where the sums give that face no MADE sample place before the skin, with corners as they stand
  or moved to 1/16 px (SUBPIXEL_BITS 4 is 1/16 px). Whether the page's four sample places are the four MADE ones is NOT READ; they could
  stand mirrored top to bottom in the still (a guess, not a read).
- Since one way is left but its working is not read, no cause is named and no mend is written.
- A read that would part it, by sum, under 10 s, not run, waiting for a word: the named triangle with corners at 1/16 px, at every place of
  a fine grid of the px: where it covers, its depth against the skin there, where that depth is read A's mm, and the four MADE places
  mirrored top to bottom.

## Not done, by name

- Why the rasteriser gives that sample to the thin face: NOT READ. Row 10 (L2) stays open.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET by name. The four px stay. No still pushed or sent. No second run.
- No src line changed, no head file changed, nothing placed, offered, laid or deleted.

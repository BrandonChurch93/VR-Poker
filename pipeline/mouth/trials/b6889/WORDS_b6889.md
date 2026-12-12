# B6889 (2): the page run. Words and forecast, before any stage

Written by the first mouth's builder before the drawer runs. Pushed with `ddraw_b6889.mjs` and `chain_b6889.sh`. No time is written here.

## What the run reads

One rough page, as the run of B6837 (4) made it (frames 0 to 52, the aim made at frame 46), then frame 20, cell c1, the seat's eye.
Three stills, no paint in any, no list of the head's changed:

1. the plain, read at the head's draw by `hooked` as it stood;
2. one still more; while the page draws the head in it, `depthread` reads, in the page's own GL context:
   - the buffer the head is drawn in: what its depth is, its format, its samples, its size;
   - THE SAMPLE PLACES of that buffer at the px, by cover alone: half-planes with corners on 1/16 px, 18 by 18 pairs;
   - THE STORED DEPTH at each sample of the px (472, 535), its 8 neighbours, and the same nine px mirrored top to bottom, by halving:
     a rect holding one sample is drawn at a depth z, test LESS, and shows where z is before the stored depth;
   - a control in a small buffer of the drawer's own: four known depths written, read back the same way;
3. the plain after.

## What is set and put back

The drawer makes buffers, one program and one vertex list of its own in the page's context. It attaches the page's own depth
renderbuffer beside a colour buffer of its own. In every draw there the depth mask is false: the page's depth is tested against, never
written. It sets bindings, masks and tests for its own draws; each is read before, put back after, and read again (`stateBack`). The
read still's bytes are set beside the plain's. No src line, no head file, nothing placed, offered or laid.

The row of the still is taken as the window's row 1079 − y (the buffer's foot is the still's foot). The nine px at the window's row y
are read too, so a reader can set both beside the lay.

## Seconds and bound

Forecast 255 s (the run of B6837 (4): the scan ended at 227 s; then frame 46, frame 20, three stills, the read). Bound 319 s (1.25
times), ended from outside by the chain. The drawer begins no cell past 300 s. No start under 1,640 MB free on root. Root did not
move in the run of B6837 (4); the chain reads root before and after and has no stop of its own at 1,600 MB during the run.
By B6889 (3): a start ended by its bound alone, with no reading, may go once more at 1.5 times the bound; that would need a second
chain pushed first.

## Forecast (rows written before the run; none is reworded after)

| row | forecast |
|---|---|
| (Q1) | one start, exit 0, 255 s (band 235 to 290 s), not ended from outside |
| (Q2) | 3 stills, under 6 MB, under /dev/shm/mi/b6889/draw alone; root's free MB after within 5 MB of before |
| (Q3) | the instant is frame 46; the plain has the bytes of the still on hand (sha256 begins 956c76b810ee62ef); the read still has the plain's bytes; the still after has the plain's bytes |
| (Q4) | the head is drawn in a bound buffer whose depth is a renderbuffer of 4 samples; the state read before is the same after it is put back, every piece of it (the drawer prints how many it read and how many are the same); GL error 0 before, at the end and after |
| (Q5) | 4 sample places, one sample each, each alone in its rect; the table at the page's px is the small buffer's; in the window's terms (x right, y up) they are (0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875); that is, in a still's terms the MADE four mirrored top to bottom, 4 of 4 |
| (Q6) | the control: the depths written, 0.25, 0.375, 0.5, 0.625, are read back within 0.000001, 4 of 4 |
| (Q7) | at the px (472, 535): 3 of the 4 samples hold a depth within 1 mm of the lay's skin at the sample's place; 1 holds a depth more than 5 mm from it |
| (Q8) | at the 8 neighbours: 32 of 32 samples hold a depth within 1 mm of the lay's skin at the sample's place |

(Q7) and (Q8) are judged by a reader of the print, pushed before it runs; the lay's skin as `b6873/grid_b6873.py` makes it; the
sample places as this run finds them; metres before the eye from the stored depth d by the page's own projection p:
p[14] / (2 d − 1 + p[10]).

## Not in this start

The four px of frame 46 (c2, c3) are not read here: the word names (472, 535), frame 20, c1. Their stored depth by sample stays NOT
READ. No cause is named by this paper.

# WORDS_b6907.md: B6907 (1), (2), written before any tool of this folder runs

## Step 1: the lister, `hold_b6907.py`

By count alone, no page, no draw. It prints what the files on hand carry: the GLB's meshes, the probe's draws (frame 46), frame 20's
file, the run's own print of B6889, and which prints on hand hold a depth read by sample.

One start, one process. Forecast 1 s, bound 60 s.

| row | forecast |
|---|---|
| (H1) | the GLB carries the head's meshes alone; no mesh of a body, a hand, a table, a chair or a room |
| (H2) | the probe carries, for each draw under the head's mount at frame 46, a name, a count of points and a matrixWorld; it carries no points of any thing |
| (H3) | frame 20's file carries the head's matrixWorld and weights alone |
| (H4) | no print on hand holds a stored depth by sample at any px of frame 46: the one depth read by sample is frame 20, c1, 18 px, 4 samples |

## What follows from the lister's print

- If (H1) to (H3) hold: the files do not carry the other drawn things at frame 20 beyond what the GLB's own meshes give. The widened
  reader of B6907 (1) is then written for the GLB's meshes alone, each by its name, and B6907 (2) is said in the next mail.
- If (H4) holds: the four-sample read at the four px of frame 46 cannot be made by sum; it is said NOT DONE by name.

No bar is written after the read. No cause is named. No src line, no head file; nothing placed, offered, laid or deleted.

## Step 2: the widened reader, `wread_b6907.py` (written after the lister's print, before the reader runs)

By sum, no page. The lay as `b6889/dread_b6889.py` takes it. Widened to the GLB's other meshes, each by the name the scene carries:
`eyeball_L`, `eyeball_R`, `toothpick`. Each thing's place at frame 46 is its matrixWorld of the probe. Its place at frame 20 is NOT
held by any file; STATED rule: the thing is carried rigid with the head, matrix = head(20) x inverse head(46) x thing(46). The body, the
hands, the table, the chair, the room and whatever else the page draws are in no file on hand and are not read.

It prints, at the px (472, 535) of frame 20 in c1, for each of the four samples (place as the run found it, row rule of WORDS_b6889.md):
which thing, if any, has a face covering the place whose depth is within 1 mm of the stored depth; which thing has a face within 1 px
whose plane holds the stored depth within 1 mm; the same count over the 36 samples of the nine px; the lay's skin at each of the four
places beside each of the four stored depths (16 numbers). At the four px of frame 46: no stored depth by sample is on hand; it prints
which thing covers each of the 16 sample places and its depth against the lay's skin there.

One start, one process. Forecast 2 s, bound 60 s.

| row | forecast |
|---|---|
| (R1) | one start, exit 0, 2 s |
| (R2) | at sample 4 of (472, 535), frame 20: the toothpick has a face covering the place whose depth is within 1 mm of the stored depth |
| (R3) | at samples 1, 2, 3 of that px: no thing has a face covering the place: 0 of 3 |
| (R4) | the eyeballs have no face within 1 px of that px: 0 and 0 |
| (R5) | over the 32 samples of the 8 neighbours: a thing's covering face holds the stored depth within 1 mm at 0 of 32 |
| (R6) | at the four px of frame 46: a thing covers 0 of the 16 sample places |

## Step 3: the one page start of B6907 (2), `wdraw_b6907.mjs` by `chain_b6907.sh` (written before the maker runs)

Step 2's print: no thing of the GLB covers any of the four samples; the files carry no other drawn thing. So B6907 (2) is taken.

ONE THING TAKEN OTHERWISE THAN THE RULING NAMES IT, said here and in the mail before the start. The ruling asks each drawn thing in a
flat colour of its own. STATED: a flat colour changes each thing's material (its depth write, its alpha, its side), so the stored depth
would no longer be the page's own; and a still gives the mean of a px's four samples, not one sample. Taken instead, as the cheapest
to undo: NOTHING of the scene is changed. Every thing under the head's root that can be drawn (mesh, line, points, sprite) carries a
hook before and after its draw; at each, the stored depth at the four samples of the px (472, 535) is read with b6889's own lines
(cover table, halving, depth mask false, the page's state put back and read again). The print then names, for each sample, the draw
after which its stored depth became what it is, by the path of names the scene carries. Same frame (20), same camera (c1), one px.

The drawer and the chain are written by `mk_wdraw_b6907.py` from b6889's pushed ones by content; the maker is pushed before it runs,
what it writes is pushed before any stage. A reader, `vread_b6907.py`, is pushed before the start.

One start, one process, by the chain's stages (ps, check, draw), each stage one call, each print kept. Forecast 262 s (band 245 to
300 s); bound 327 s (1.25 times the forecast). No start under 1,640 MB free on root. 4 stills, off the repo, under /dev/shm/mi/b6907/draw.
If the start ends by its bound alone with no reading, it may go once more at 1.5 times the bound (B6907 (4)).
If a GL line of the watch fails in the page, the print with the error and the reads made up to it is a result and is mailed first.

| row | forecast |
|---|---|
| (V1) | one start, exit 0, 262 s (band 245 to 300 s), not ended from outside |
| (V2) | 4 stills, under 8 MB, under /dev/shm/mi/b6907/draw alone; root's free MB after within 5 MB of before |
| (V3) | the plain has the bytes of the still on hand (sha256 begins 956c76b810ee62ef); the read still, the watch still and the still after have the plain's bytes |
| (V4) | the watch: the hooks are back; state not put back at 0 hooks; GL errors 0; no error |
| (V5) | the head is drawn once in a buffer the watch reads; after the head's draw the watch's four stored depths are the depth read's of this same start, 4 of 4 |
| (V6) | the draw after which each sample's stored depth became what it is after the head's draw is the head's own draw: 4 of 4 samples |
| (V7) | a stored depth changes between one draw's end and the next draw's start (a draw the watch does not see) at 0 samples |
| (V8) | after the head's draw, a later draw changes a stored depth at 0 of the 4 samples |

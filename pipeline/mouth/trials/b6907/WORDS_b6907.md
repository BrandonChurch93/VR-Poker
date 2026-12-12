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

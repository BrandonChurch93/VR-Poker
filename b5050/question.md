# B5050 (3): the fourteenth card job. The question and the bars, written before the draw

Written 7:18 AM MT, Wednesday 9 December 2026, before the submit. Outside the repo; no file of the game is touched, no
size is changed in src, no bar of any row moves. ONE T4, ONE submit, never resubmitted, the function's own limit 900 s,
its seconds printed on the card.

## The question

The lead ruled gl-egl the drawer for the film proofs' jobs on the card (B5050 (3), a setting of the tool). Owed before any
picture from the card counts as a proof: one seated film frame drawn on gl-egl, set against the same frame from the
software drawer, the px that differ over 8 printed by place.

## What the job does

The game's folder built from cc39f475 (the file jobs 8 to 13 read), the browser file chromium-1255 for every load, the
launcher of the tree (tools/lib/browser.mjs of 3608ae26) started through gpu/row/chrome-card2.sh. The tool is the tenth
job's with not a line changed (b4921/tenth.mjs, tenth.page.js): a fresh film page (mode=capture, tier=film, 2720x1530,
preset hand.before-draw, seed 1987), then `window.vrPoker.still("room.v1", 33)` as a PNG, then the three top lights'
maps read (px at 0, px at far, px between).

| load | flags | stills |
|---|---|---|
| eglA | the launcher's two software flags taken out, `--use-angle=gl-egl --enable-gpu` put in | three |
| eglB | the same, a second fresh load | one |
| soft | the launcher's flags as they stand, nothing taken out, nothing put in (the software drawer) | one |

Each load prints the drawer's own name and the END of the line its browser was started with (the thirteenth job cut that
line before the flags). Brought as a file: the software still my own machine drew of the same folder at 3:56 to 4:06 AM
(sha256 f98754ff7a5c..., MEASURED then).

A px is APART OVER n when any of its three channels differs by more than n (0 to 255). Said by place: the count, the box,
the left / middle / right thirds, a 16 x 9 grid of 170 px cells (28,900 px a cell, 144 cells), how many of them the first
still has darker and how many lighter, and a picture of where (black within 8, grey over 8, white over 32, red over 64).
b5050/apart.py.

## Bars, written now

G, the gate of Phase 8 (the lead's, carried by name): on eglA and on eglB, after the first still, each of the three top
lights' maps holds at least one px that is not 0. Any map only 0, or any map not read: RED by name, and the picture of
that load counts for nothing whatever the px say.

N, the drawer's name: eglA and eglB print a drawer that is neither Vulkan nor SwiftShader, and soft prints SwiftShader.
Otherwise the job's comparison is not the one asked: NOT READ by name.

R, the same frame twice: eglA's three stills and eglB's one have ONE sha256. Otherwise RED, and the px apart between
them are printed.

D, the difference (the number is MINE, proposed; the lead rules it, and the counts are printed whole either way):
eglA's first still against soft's:
 - px apart over 8: at most 41,616 (1.0 % of 4,161,600), AND
 - px apart over 32: at most 4,162 (0.1 %), AND
 - no cell of the 144 with more than 2,890 of its px (10 %) apart over 8.
All three hold: MET. Any one does not: NOT MET by name, the cells and the box printed.
If soft does not come back inside its seconds, D is read against my machine's software still and is named so.

Where the numbers of D come from (MEASURED in the tenth job and today, the same folder, the same frame):
 - Vulkan on the card at 2048 (three maps not empty) against the software drawer at 2048: 21,492 px over 8 (0.52 %),
   1,640 over 32, the most 173.
 - Vulkan on the card at 512 with Vince's map only 0, against the software drawer at 512: 193,899 px over 8 (4.66 %),
   52,876 over 32, 178,027 of them in the left third.
 - the software drawer at 2048 against itself at 512: 1,765 px over 8 (0.04 %), 0 over 32, the worst cell 421 px (1.46 %).
So the bar sits at about twice what one card drawer with its maps whole stood from software, and far under what a lost
shadow stood.

S, a reading and no bar: soft's still against my machine's software still (0 px apart would say the software drawer
draws the same on both machines; anything else is the floor under D and is printed).

## What this job does not say

One frame, one seat, one folder: it does not say never. Whether a film of many frames holds on gl-egl: UNKNOWN. The
charge: UNKNOWN (it cannot be read; the seconds on the card are printed).

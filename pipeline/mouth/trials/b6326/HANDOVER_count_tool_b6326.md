# The counting tool of the B6320 sheet, handed to the faces' owner (B6326 (4))

Written 10:32 AM MT by the first mouth's builder. The tool is handed as it ran; nothing of it is changed here.

## Path and hash (MEASURED)

- Branch agent/mouth-inside-trials, file pipeline/mouth/trials/b6320/count_sheet_b6320.py.
- First pushed in commit 544eb1aa (before the draw); the same bytes at e7325a54.
- Git blob 7b8c8fc4c82dd9be99e1d35d20a4836e73e632db; sha256 0cb2163417ebc41f0f3bb00d577ee41cda32d632d4b56bd1859052bf2f8559d2; 52 lines.
- It ran here under Python 3.14.8 with numpy 2.5.5 and Pillow 13.0.0.

## The one command line (MEASURED: this is what gave the counts of e7325a54 on the stills of the tip 0743e0b4)

    python3 -B pipeline/mouth/trials/b6320/count_sheet_b6320.py <print.json> <a COPY of the approved F1 still> <out sheet.png> <out counts.txt>

As it ran: print.json = /dev/shm/mi/b6320/draw/print.json; the copy = /tmp/apcopy/F1.png (sha256 bb137d2b, the manifest's R4 F1; never the file under references/approved itself, the tool stops on that); the sheet and counts.txt written under /dev/shm. Two words of the environment set the sheet's heading only and do not touch the count: SHEET_TITLE, and SHEET_SUB (lines parted by "|").

## The rule (the words' rule of B6320, unchanged)

A px is the lower row's where G is over R by 40 or more and over B by 40 or more in the painted still, and not so in the plain still. Counted over the whole still. For each cell it prints: the px, the columns holding such px, the tallest column, the px's box, the px inside the sheet's crop, and the px that differ at all between the plain and the painted still.

## What the tool reads (the print's shape)

MEASURED on the print of the drawer: it reads only these fields.

    {"pages": {"<any key>": {"label": "<the row's heading>", "cells": [
        {"view": "close" or "seat", "weight": <number>, "plain": "<png path>", "paint": "<png path>"}, ...]}}}

STATED, by reading the code, not yet run so: a print written by hand in that shape, with any weights, is counted the same way; the sheet has room for 3 cells in a row beside the approved copy. A check of this with a hand-written print of two of my own cells is my next step; its result is added below.

## What the two stills must be for the counts to be compared with mine (MEASURED on my draw)

- 1080 x 1080 px, device scale 1; the tip 0743e0b4; preset night.first, line F1.03, frame 124 (tick 248 of the take, seed 1987; the take's sha256 b312dc88).
- Eye (0, 1.25, 0.898). Aim: the point (0.00103, -0.09362, 0.01467) of the head's own frame carried to the room by the head's matrix at that frame; it came to (0.0466, 1.1657, -0.7011) on all three heads.
- Views: close 13.313 degrees (the seat's 70 at 6 times), and from the seat 70 degrees.
- The plain still: the page as it draws.
- The painted still: the same frame with a second mesh over the head, made of the head's triangles whose three points all carry _PART 2 (rough 154 points, 230 triangles; film 804 points, 1,452 triangles), sharing the head's shapes and weights, in a MeshBasicMaterial of colour 0x00ff00, no light, not tone mapped, depth test on, polygon offset -1, -1. The paint reads about (156, 221, 86) on the still.
- The sheet's crops: close x 340 to 740, y 380 to 600, as drawn; seat x 490 to 590, y 485 to 540, at 4 times, nearest; the approved crop 1630,470,1900,600 at 1.48 times, Lanczos.

How the stills were drawn: pipeline/mouth/trials/b6320/sheetdraw_b6320.mjs on the same branch (sha256 563c7089), run from pipeline/mouth/ of a clone on the tip. Said plainly: that drawer HOLDS sal_laughLowerRow by a hook on the head mesh at 0, 0.5 and 1 on every draw; on a page that plays the shape itself the hook would write over the page's weight. It has no switch for that. The paint's making is its lines 70 to 95.

## My counts, to compare (MEASURED, e7325a54; px, columns, tallest)

| head | view | weight 0 | weight 0.5 | weight 1 |
|---|---|---|---|---|
| rough, the tip's own b59581fc | close | 0 | 158, 99, 3 | 2,453, 224, 16 |
| rough, the tip's own b59581fc | seat | 0 | 5, 5, 1 | 68, 34, 3 |
| film, the tip's own a461f884 | close | 0 | 932, 209, 10 | 2,807, 242, 20 |
| film, the tip's own a461f884 | seat | 0 | 31, 28, 2 | 83, 40, 3 |

Not run down: at weight 0 the plain and painted stills differ in 6 to 16 px a cell while 0 px pass the rule; cause UNKNOWN.

## Added 10:33 AM MT: the check of a print written by hand (bar H1 of WORDS_b6326.md) — MET, MEASURED

The tool, unchanged (sha256 0cb21634), given hand_print.json (beside this note: two cells, weights 0.5 and 1, of the make, close) exited 0 and gave 368 px, 155 columns, tallest 4, and 3,093 px, 236 columns, tallest 19: the same as counts.txt of e7325a54. Its sheet came to 1660 x 668 px. The print is h1.out beside this note. So a print written by hand in the shape above is counted the same way.

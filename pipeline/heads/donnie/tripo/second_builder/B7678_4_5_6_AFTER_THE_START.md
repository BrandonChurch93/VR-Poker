# B7678 4, 5, 6: after the ONE start, X1 then X2 (7:25 AM MT Dec 13)

MISSES FIRST.
- ONE FORECAST FELL: least memory in X1 was 2,120 MB; I wrote 2,140
  to 2,360. (X2 2,247. Gates and the stop rule held.)
- PATCH OVER CHEEK IS STILL SHORT: 0.707 (X1), 0.706 (X2) against
  P3's 0.89 (0.919 without the overlap). Inside each, patch to cheek
  is 8.7 and 8.8, nearly all lightness (-8.6, -8.7); P3's is 2.2.
- X1 and X2 are read from ONE seat, one tick, the film tier, at
  rest. The rough tier, the laugh, the room, the other two men, the
  eyes' glint: NOT READ. His sheen at the whole top is NOT measured
  apart; no px clipped is all I hold of it.
- The sheet's json calls the whole sheet "holds px of P3: false".
  WRONG: it holds the copy's cell (cut from my kept sheet). The
  PUSHED sheet holds none (its two places read flat, mean 25.7).
- The copy's cell on the sheet is a jpeg of a jpeg.
- lights.ts is the quality team's: this is a reading on the served
  copy. It lands nothing.

WHAT RAN. One start, two launches, one process at a time; served
src/world/lights.ts alone (kept text 5140b92f; found 1, replaced,
each; lines 137 to 139 and 774). pgrep 0 before each; memory 5,029
and 5,017 MB; root 2,088 MB. X1 111.2 s, X2 112.2 s; 223 s in all
(forecast 220 to 228: STOOD). Least memory 2,120 (FELL) and 2,247
MB; root least 2,082 MB (STOOD). Head served db9ba1f1 both. Stills
X1 8af3d657, X2 39042c67 (scratch). No file on disk under src,
config, tests or the heads changed; join's tree 0743e0b4e, status 0
lines. No retry. The copy NOT opened.

MEASURED (b7678_measure.reads.json), beside the forecast:
  F1 px outside his head's box changed against A: X1 0, X2 0
     (forecast 0; floor 0). STOOD. Inside it 20,172 and 20,179.
  F2 X1 cheek 1.005 of P3's (0.99 forecast); patch 0.796 (0.80);
     patch over cheek 0.707 (0.72). X2: 0.994; 0.786; 0.706. STOOD.
  F3 clipped: all his skin 0, cheek 0, patch 0, both. STOOD.
  F4 X1 hue 53.8, 54.6 (53, 54.5 forecast); chroma 33.7, 32.3
     (34.5, 32.7). STOOD.
  F5 X2 hue 49.3, 49.7 (49 forecast); chroma 27.9, 26.9 (28); blue
     over green 0.972, 0.972 of P3's (0.96). STOOD.
OUTCOMES BY LETTER: X1: A. X2: A. As forecast. (No bar.)

6 THE THREE-CHANNEL TABLE (P3: patch hue 53.8, chroma 24.7; cheek
49.8, 24.5). Over P3's; step = whole; lightness; colour alone.
           level red/grn blu/grn chroma hue    step to P3's
  PATCH
  A        0.38  2.06    0.70    40.0  45.8   29.9; -25.4; 15.8
  R1       0.705 1.31    0.79    34.5  53.2   13.3;  -9.0;  9.8
  X1       0.796 1.25    0.82    33.7  53.8   10.8;  -6.0;  9.0
  X2       0.786 1.16    0.97    27.9  49.3    7.3;  -6.2;  3.8
  CHEEK
  A        1.41  1.07    0.92    30.6  52.0    9.2;  +6.9;  6.2
  R1       0.984 1.13    0.83    32.7  54.5    8.6;  +0.7;  8.5
  X1       1.005 1.11    0.84    32.3  54.6    8.2;  +1.2;  8.1
  X2       0.994 1.05    0.97    26.9  49.7    2.7;  +1.1;  2.4
X2 is the nearest cell to P3 I have drawn, by the step AND by hue,
in both boxes: here the two readings agree. What is left on the
patch is lightness (-6.2).

BY MY EYE, the whole sheet viewed once: from the seat X1 and X2 keep
his jacket and collar as bright as they stand, where R1's are dim.
X1's face is R1's with a lighter patch. X2's skin is a paler pink
and its flush a soft rose, nearest the copy's skin; it does not read
yellow. All are smoother and flatter than the copy's cut. The lead's
eye and Brandon's are the reading, not mine.

6 (i) paint_tone.py (77 lines; pipeline/mouth/, NOT my file). By its
own lines it writes NO file: it reads its arguments (31), opens the
head file for reading through glbio (glbio.py 10, "rb"), opens the
pictures from those bytes in memory (34, 67) and prints one line
(74). It never calls glbio's writer (glbio.py 117 to 242). BUT
Python itself would write pipeline/mouth/__pycache__/ for the
imported glbio (git-ignored there; none lies there now) unless run
as python3 -B. NOT run.
6 (ii) THE SHADOW GATE AT REACH 5.0, RECKONED from the top's part
alone (his fill's direct part is not held apart, so each is a
ceiling): the gate is smoothstep from 0.24 down to 0.015 (lights.ts
163, 164) on the spread light; exposure 1.0 (look.json 3). Patch:
about 1.0 as it stands, 0.58 at V1, 0.36 at reach 5.0 (top's part
0.003, 0.116, 0.149). Cheek: 0, 0.38, 0.35 (0.303, 0.146, 0.150).
So at 5.0 the gate cannot tell patch from cheek: the term lifts
both alike, as at V1. The X stills do not measure it apart.
6 (iii) AFTER THE REACH, each a FORECAST:
- PAINT (I would take this). The patch's paint about 1.26 times
  lighter takes 0.706 to 0.89 and the patch to 0.99 of P3's. Whose:
  the head's colour pictures inside the two head files are MINE, and
  a make is forbidden (B6402 2); or a mask in his grade, new lines
  in lights.ts, the quality team's. It touches every light and
  camera alike. Risks: px may cross the grade's mask (it reads the
  paint); the flush pales toward P3's, which has almost none.
- THE TERM (not first). lights.ts 160, 163, 164, the quality team's.
  By 6 (ii) it cannot favour the patch at reach 5.0; more strength
  lifts the cheek out of range and adds red (3.10 before tone).
  Ratio 0.71 to 0.78 at best.
- THE FACES (no). The head files, mine; a make. At reach 5.0 the
  top already gives the patch 0.91 of what it gives the cheek;
  turning the faces gains about 0.02. The rest of the gap is in the
  light that is NOT the top's (patch 0.1325, cheek 0.2422 with the
  top off): which light that is, NOT READ.

THE SHEET. b7678_sheet.A_R1_X1_X2.jpg (pushed, 2b2925eb, 3092 by
941, no px of P3). The whole one with the copy's cell is git-ignored
(deliver/b7678/, fb26be24) and rides the mail. Each cell is named
in the picture.

Nothing is chosen, offered or laid; no setting landed. No bar MET.

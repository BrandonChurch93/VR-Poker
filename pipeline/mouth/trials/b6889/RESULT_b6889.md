# RESULT_b6889.md: the page run of B6889 (2) and its reader

Every number here is copied from a pushed print; none is made by hand. No cause is named. No mend is written.

## What was pushed, in order

| commit | what |
|---|---|
| a7b38942e | WORDS_b6889.md (the forecast), ddraw_b6889.mjs, chain_b6889.sh: before any stage |
| a908f241e | the run's prints as they came: out/stage_d_{ps,check,tip,draw,back}.out, out/log.txt, out/exit, out/print.json |
| ff8dd2f74 | dread_b6889.py, the reader: before it ran |
| d4eb48884 | the reader's print as it came: out/dread.out (sha256 begins d87b0ac49e6c1bbb), out/dread.exit |

MEASURED, out/stage_d_draw.out: one start, exit 0, 250 s by the chain (out/dread.out line 2: 249 s by the drawer), bound 319 s;
files 6, png 3, 5 MB; root 1980 MB after. MEASURED, out/dread.exit: the reader, one start, exit 0, 1 s, 72 lines.

## The forecast beside what came (rows as they stood in WORDS_b6889.md)

| row | forecast | what came | |
|---|---|---|---|
| (Q1) | one start, exit 0, 255 s (band 235 to 290 s), not ended from outside | exit 0, 250 s (out/stage_d_draw.out) | HELD |
| (Q2) | 3 stills, under 6 MB, under /dev/shm/mi/b6889/draw alone; root's free MB after within 5 MB of before | png 3, 5 MB; root 1980 MB before and after (out/stage_d_ps.out, out/stage_d_draw.out) | HELD |
| (Q3) | the instant is frame 46; the plain has the bytes of the still on hand (sha256 begins 956c76b810ee62ef); the read still has the plain's bytes; the still after has the plain's bytes | dread.out line 3: frame 46; True; True; True | HELD |
| (Q4) | the head is drawn in a bound buffer whose depth is a renderbuffer of 4 samples; the state read before is the same after it is put back, every piece of it (the drawer prints how many it read and how many are the same); GL error 0 before, at the end and after | dread.out line 4: renderbuffer, DEPTH_COMPONENT24, 4 samples, 1080 by 1080; read 27, the same 27; errors [0, 0, 0] | HELD |
| (Q5) | 4 sample places, one sample each, each alone in its rect; the table at the page's px is the small buffer's; in the window's terms (x right, y up) they are (0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875); that is, in a still's terms the MADE four mirrored top to bottom, 4 of 4 | dread.out lines 5, 6: 4; 4; 4; True; a MADE place in the window's terms 4 of 4; MADE mirrored in a still's terms 4 of 4; MADE as it stands in a still's terms 0 of 4 | HELD |
| (Q6) | the control: the depths written, 0.25, 0.375, 0.5, 0.625, are read back within 0.000001, 4 of 4 | dread.out line 7: 4 of 4 | HELD |
| (Q7) | at the px (472, 535): 3 of the 4 samples hold a depth within 1 mm of the lay's skin at the sample's place; 1 holds a depth more than 5 mm from it | dread.out line 52: within 1 mm 1 of 4; more than 5 mm 1 of 4 | **FELL** |
| (Q8) | at the 8 neighbours: 32 of 32 samples hold a depth within 1 mm of the lay's skin at the sample's place | dread.out line 53: 16 of 32; greatest difference 2.20 mm | **FELL** |

## What the reader printed at the px (472, 535), frame 20, c1 (MEASURED, dread.out)

Line 15, the paper's own row rule (window row 1079 − y), by sample: stored m, the lay's skin m, the stored before (+) or behind (−) the skin:

| sample, place in a still's terms | stored | the lay's skin | difference |
|---|---|---|---|
| 1 (0.375, 0.875) | 1.129952 | 1.130461 | +0.51 mm |
| 2 (0.875, 0.625) | 1.131229 | 1.129061 | −2.17 mm |
| 3 (0.125, 0.375) | 1.128937 | 1.130933 | +2.00 mm |
| 4 (0.625, 0.125) | 1.108955 | 1.129250 | +20.30 mm |

- Line 8: the page's camera and the lay's eye are 0.0000 mm apart; the page's projection [0] 1.428148, the lay's 1.428148.
- Line 9: metres by the reader against the drawer's own over 72 reads: greatest difference 0.000498 mm.
- Lines 29, 30 (the paper's row rule): block A, 36 samples: within 1 mm 17, more than 5 mm 1, greatest 20.30 mm; block B, 36 samples:
  within 1 mm 25, more than 5 mm 0, greatest 1.61 mm.
- Lines 50, 51 (the other row rule, the window's row taken as the still's): block A: within 1 mm 7, more than 5 mm 3, greatest 22.89 mm;
  block B: within 1 mm 6, more than 5 mm 1, greatest 5.10 mm.
- Lines 68 to 72, sample 4: the faces of the lay that cover its place are 6 (corners as the lay holds them) and 8 (corners moved to
  1/16 px); the nearest is the skin face 1545 at 1.129250 m, 20.30 mm behind the stored depth; no face covers the place before it.
  Faces within 1 px whose plane, carried to the place, is within 1 mm of the stored depth: 0 and 0.
- Lines 58 to 67, samples 2 and 3: the one face whose plane is within 1 mm of the stored depth with the lay's corners is a skin face
  that does not cover the place (1571, its outline 2.244 px off; 1546, 1.765 px off).

## STATED limits

- The fill rule on a shared side is not modelled; a place on a side counts as covered.
- The reader was written after the run; its rule was in WORDS_b6889.md before the run. It was parsed for syntax before the push, and run once.
- Frame 20, c1, the px (472, 535) alone. The four px of frame 46 were not read by sample.

## NOT DONE, by name

- No cause is named for (Q7) or (Q8). By B6889 (3) this line of work stops here and waits for the lead's word.
- No second start of the page. No src line, no head file changed; nothing placed, offered, laid or deleted. No still pushed or sent.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET.

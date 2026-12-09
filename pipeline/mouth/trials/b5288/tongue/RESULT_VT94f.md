# RESULT_VT94f.md: the trial VT94f read against BARS_u.md (written with 3:13 PM MT, Dec 9, as the last clock read)

Opened by B5370 (4) as ONE film trial on the bars as written at cfe926a4, none moved. Film alone; rough not fitted, not drawn. The made file is
not named, not offered, not laid. Every number below is MEASURED unless marked.

The key: `tongueTip` {film: fromMm 0, toMm 16, gain 0.5}, off unless a recipe names it (tool blob 0ed946db; before the patch a831966e).
Recipes pipeline/mouth/trials/vince.VT94f.json and vince.VT94fR.json. The made film file: sha256
30fd4eebb1491fc18bc04990ed8f9e101d3b8a6027cc5cdbdea63fc09ca3d75e, 8,458,108 B (carry_piece.py over VT94fR's eec93256 from VT94f's c9ccf052).

| bar | state | number |
|---|---|---|
| (c0) controls with the patched tool | MET | 271177ac byte for byte; 785e7065 byte for byte; their carry e681627e byte for byte (fit94.out) |
| (u1) same size, differs only in COLOR_0 on the tongue's rows | MET | 8,458,108 B both; 147 bytes differ, all inside COLOR_0; 49 rows (24087..24207), all inside 24087..24208; red ratio least 0.494, greatest 0.875; greatest stored red on the tongue 137 -> 84; alpha changed on 0 rows |
| (u2) widest speech: tongue px under 0.25 at most 13 | MET | 0 of 259 (the twin 127) |
| (u3) widest speech: the number's middle at most 0.55 | MET | 0.4521 (the twin 0.3293) |
| (u4) laugh: middle luma within 3.0 of the twin's; the number's middle at most 0.55 | MET | 86.6822 against 88.3148, apart 1.6326; 0.5362 (the twin 0.5357) |
| (u5) 0 px differ outside the box | MET | 0 at the widest speech, 0 at the laugh (by more than 1 level) |
| (a) gate: 0 rows worse | MET | tests/faces.head.vince.test.ts alone in /dev/shm/c79 (d3a519d4): with e681627e 47 rows, 36 green, 11 red, 47 s; with the made file 47 rows, 36 green, 11 red, 47 s; 0 rows worse, 0 better, 0 first failure lines differ |

The twin (e681627e drawn again in the same run): 0 of 921,600 px differ by more than 1 level from B5266's still, at both poses.

Printed beside, no bar:
- widest speech: the tongue's lit middle colour (164, 124, 112) -> (178, 116, 100); middle luma 134.5956 -> 128.0168; over the upper teeth's
  middle luma 0.7510 -> 0.7143. Lines y 390..396: (163..172, 139..150, 137..148) -> (184..189, 119..126, 102..112). 162 tongue px move by more
  than 1 level, 130 by more than 10, 109 by more than 20, greatest 44; the 130 lie in x 632..651, y 389..397 (rest depth 4.0..31.4 mm, middle 18.5).
  Inside the box outside the tongue's mask 11 px move by more than 1 level (greatest 19).
- B5370 (5), where the laugh's moved px lie (where94.out): 17 of the 73 tongue px move by more than 1 level, 0 by more than 10, the greatest
  8 levels a channel. They lie on the mask's three lowest lines: y 374: 3 of 21 px; y 375: 11 of 17 px; y 376: 3 of 4 px; lines y 372 and
  373: 0 of 31 px. Inside the box outside the tongue's mask 5 px move by more than 1 level (greatest 3). The sum of tip.out said 27 px on
  stored red by more than half a level and a least ratio 0.813: the lit stills give 17 px over 1 level.
- laugh: the tongue over the upper teeth's middle luma 0.4653 -> 0.4567 (F2's copy 0.42, STATED from the earlier read).
- the tongue's lit middle at the widest speech (178, 116, 100) against B2676 (3)'s (150, 80, 70): not a bar here; the number's middle 0.4521 is
  under that ruling's 0.55.

NOT MET by these bars: none. Bar 7 (the faces' tests 0 failed) stays NOT MET by name on the standing list: 11 rows red with either file.
UNKNOWN: how a reader reads either picture; rough's 7 px; the made file at any pose but these two; any seat but seat 1.

Seen in the picture stills/mouth1/b5370_vt94f.png (2aa2745a): at the widest speech the twin's tongue shows a grey block from y 389 down; in the
made still the same px show pink red, lighter than the tongue's back lines; at the laugh the two stills show no difference I can point to at 6 times.

Times: controls 2:50:44 to 2:57:50 PM, VT94f 2:57:50, VT94fR 3:01:24, carry done 3:04:56; four draws 86, 82, 85 and 83 s, 3:05:08 to 3:10:49;
gate 3:11:04 to 3:12:38. Root 414 -> 413 MB; /dev/shm 3,071 -> 3,040 MB. No second try of any step.

# B5362 (4)(a) and (b): words, a read and a sum. No build, no draw, no fit, nothing laid or named

Written 2:24 PM MT, Dec 9, 2026 (clock read first). The bars as words went first: `../BARS_o.md` at 2604bcf9, mailed 2:15 PM.

## MY SLIP, first

Report 254's note STATED (labelled so, "not read by a paint of the rows") that the lining seen at the laugh from seat1 takes its colour chiefly from
rows 6168 and 6169, the roof's front pair. MEASURED now (`who.out`, `who2.out`): those two rows carry **0.00 percent** of the lining's colour at the
laugh's peak and **0.00 percent** at the widest speech. The whole first ring of the hollow (rows 6165..6178) carries 0.04 percent at the laugh (13 sub-px
of 13,490) and 0.00 at the widest speech. The note's reasoning falls with it: "no shade parts them", the tint, and "more points in the roof's front"
all stood on that inference. B5362 (2) and (4)(a) were ruled on my wrong word; I say so here and in the mail.

## The read (MEASURED; a one-sided raster of ad91a0d7's rough file at the page's own pose, 64 sub-px a px; no draw)

Tool: the head's builder's `lip_mid_read.cull.py` (his, at scratch/vince_head_second-tools 7007b60b and d42f18f6; used from a copy and not committed,
B3104) with two lines of mine added in the copy: each sub-px's triangle rows, perspective weights and texel are kept and saved. `cells.sh`, `cells.out`.
Its shares equal B5266's masks px for px at both poses (printed in the run).

The laugh's peak, the lining's 211 px (196.0 px in area are lining sub-px). Rows by share of the weight: 6200 25.2; 6193 24.3; 6207 16.4; 6179 8.5;
6194 7.3; 6185 6.1; 6206 4.6; 6199 3.2; 6201 2.0; 6186 1.4; 6180 0.6. By end: x 604..612: 6200 57.4, 6185 25.7, 6199 11.0, 6186 5.8;
x 650..658: 6193 37.2, 6179 31.7, 6194 27.6, 6180 2.3, 6192 1.3; between (x 613..649): 6207 32.7, 6193 29.0, 6200 23.4, 6206 9.1, 6201 3.9, 6199 1.2.
The widest speech, the lining's 550 px: 6207 54.8; 6193 13.6; 6200 9.4; 6206 6.0; 6201 4.4; 6194 3.7; 6199 3.2; then the back ring's other rows
under 1 each. Every lining sub-px there is on the back: the third ring (6193..6206) and its centre (6207).

What these rows are (`../rows93.out`): 6193 and 6200 are the back ring's side rows at mid height (y -110.8, x +39.5 and -41.5, z -42 mm); 6207 is the
back's centre (y -114.5, x -1.0, z -34.8); 6179, 6180, 6185, 6186 are the second ring's side rows (x +60..64 and -62..-66). In the file: 6193 and
6200 read (24, 6, 5) on ad91a0d7, (40, 10, 9) at top 2.05 and (41, 10, 9) at top 2.5: they stand 40.5 mm across from the hollow's middle, where
hollowSides' cap (0.16, 0.04, 0.034; stored 41, 10, 9) is in full. 6207 reads 29, 43, 49 red: free, with room for 8.8 times. The second ring's side
rows read (41, 10, 9) on all three files: at the cap.

So, MEASURED: what held the lining at the laugh from top 2.05 to 2.5 (1.02 times where the top in full would give 1.09) was the corners' cap on rows
6193 and 6200, not the full value of 255. The two points whose clip made VT92r's (g1) NOT MET are painted on no px of the lining at either pose from
seat1 (the bar stands as worded; I only say where the points are).

## (a) The change I named: more points in the roof's front

- Count (STATED from the piece's make-up: the band to the lip loop 46 triangles = 32 + 14, two strips of 28, the back's fan 14: 116, the fit report's
  part 5): one point on the first ring between 6168 and 6169: +1 point, +2 triangles, 850 of 900. A whole column there through the three rings: +3
  points, +6 triangles, 854. A column each side as well (between 6167/6168 and 6169/6170): +9 points, +18 triangles, 866. All under the cap.
- Which rows would then carry the lining's colour at the laugh beside the pair: by the read, none of the new ones and not the pair. New points on the
  first ring lie on triangles no px of the lining shows at either pose.
- What the four bars would read: with the new points given their neighbours' colours, the same as the file they are added to, px for px (STATED from
  the read, not from the light sum). On ad91a0d7: (g1) 2 rows; W1's middle luma at the laugh 29.5354 against 41.4488 NOT MET; (h3) 19 against 19 MET;
  (d1) 0.7363 against 0.8682 MET. On VT93r: 2; 40.1548 NOT MET; 20 NOT MET; 0.8754 NOT MET. (g1)'s first part NOT MET by its words (`../BARS_o.md`).
- So the change as I named it does nothing for these bars. I withdraw it.

## The sum's own check: NOT MET, so the sum gives no forecast

`sum3.py`, `sum3.linear.out`: from ad91a0d7's still alone, each px's lit colour in linear light times its unlit colour with the new rows over its unlit
colour with ad91a0d7's rows. Against the drawn stills (limits said in `../BARS_o.md`: 0.5 of a level, 0 px, 0.01):
- VT93r: the laugh's middle luma 35.1056 summed, 40.1548 drawn: off by -5.0492. (h3) 20 and 20. D 0.8190 and 0.8754: off by -0.0564.
- VT92r: 35.8399 summed, 42.0774 drawn: off by -6.2375. (h3) 20 and 21: off by a px. D 0.8296 and 0.8977: off by -0.0682.
The check is NOT MET on every count but one. With the rows' stored colour taken through sRGB's curve (`sum4.srgb.out`): -3.2900 and -3.1522. With a
power fitted AFTER the miss, on these same two files, so no check at all (`sum4.p17.out`, power 1.7): +0.0361 and +0.4974, (h3) 0 and -1 px, D +0.0156
and -0.0020. By the limit I set before the run the sum's word on any changed piece is NO FORECAST for W1, (h3) and (d1). What stands without it: the
read of which rows paint which px, and (g1)'s count, which is arithmetic on the file.

MEASURED beside (`px.out`): px all lining with 0.8 or more of their weight on rows 6200 and 6193 (stored 24 -> 40, 1.67 times): the drawn still rose
2.04 times in red and 2.13 in green, in linear light by sRGB's curve (19 px, the laugh). On row 6207 (29 -> 43, 1.48 times): 1.80 in red (78 px, the
widest speech). The page's lit value rises faster than the stored colour. UNKNOWN why (a tone curve that is not sRGB's, or the rows' colour read
through a curve). This is what `sum205.py` missed too.

## What the read says of the four bars (words; no number is named, nothing is tried; the kind is closed)

STATED from the read: W1's middle luma at the laugh hangs on rows 6200 and 6193 (held by the corners' cap), on 6207 (free), and on the second ring's
side rows (at the cap). (h3)'s two ends hang on 6200, 6185, 6199, 6186 and on 6193, 6179, 6194; row 6207 carries nothing in either end and 32.7
percent between them. (d1): at the widest speech row 6207 carries 54.8 percent and is D's middle part; D's upper part is the back ring's top rows
6195..6198. So the one row that would lift the laugh's middle without the ends, and lower D, is 6207, the back's centre; hollowShade cannot reach it
alone (it goes by height, and 6193 and 6200 stand 3.7 mm above it). That would be a key not yet written. Its numbers I cannot forecast: the sum failed
its check. I start nothing.

## (b) The older list, worst first, and the one I begin

Worst first (STATED: my ordering by what a seated player would see; the list is Report 253's, with B5360's and B5362's two finds added at the end):
1. The rough fitted pair ad91a0d7 by W1 (closed by B5362 (1): it stands NOT MET by name).
2. Bar 4 at Vince's widest speech on VT90L (16 px and 5 px).
3. The film tongue pale grey at the widest speech (middle luma 134.6); on rough a pale spot on the tongue's middle.
4. VT90L's dark gap between the last lower tooth and the lip at the laugh.
5. The lining's outer side 1.48 mm in front of the skin under the lower lip at the laugh.
6. The bright red line on the fitted opening's edge (with Vince's head; B4318: not mine to mend).
7. VT90Rp's (F5), the refit's (F2), (F5), (E4), (N2).
8. Bar 7's 7 red rows on my branch; the 11 red rows of Vince's test file on d3a519d4's tree.
9. The earlier readers' finds (pale triangle, grey speck, the tongue's nick, the light rim on the lower lip, the dark line over the upper teeth, the wide
   dark gap between the rows).
10. Sal's two bytes rows and Sal's black hole (wait for Sal's head's readers); the cigar seat near 0.3 W that would ask Sal's rest lips to part and
    wrap the 27.75 mm barrel (the faces' owner's find); Vince's placed film head holding 422 shaded points where the tool makes 423 (row 5830; B5360).

ONE LINE: the worst I can move with no ruling is 3, the tongue's pale grey at the widest speech: it is the piece's own colour on the piece's own rows.
Item 1 is closed; 2 stands at the lips, where B4318 gives the edge to Vince's head, and I did not find my record of which side its px lie on
(UNKNOWN), so I do not begin there without a word.

Its rows seen first (MEASURED; reads only):
- Film (`tonguefilm.out`; the carried film file e681627e, the widest speech, against B5266's lit film still): the tongue's 259 px read middle colour
  (164, 124, 112), middle luma 134.6; 127 of them have (greatest - least channel) / greatest under 0.25. The palest third (86 px, x 634..649, y 390..396)
  read (169, 147, 146) lit; the rows under them store (128, 66, 75) (28 rows, 24087..24207, at the tongue's front middle: x -1, y -111, z +25 mm). The
  reddest third (86 px) read (102, 60, 48); their rows store (17, 9, 10) (the tongue's back, z -20 mm). The texel is 1.000 under both.
- Rough (`tongue.out`; ad91a0d7, this afternoon's still): the tongue's 228 px read (155, 91, 70), luma 102.9; 7 px at x 640..642, y 392..395 read
  (164, 137, 126). Rows 6106 (113, 56, 54) and 6118 (103, 51, 49), the tongue's middle line at its front, carry 83 percent of them; the rows under the
  other px store 42 red or under.
- So on both tiers the pale px are the tongue's front middle rows, whose stored red is 2.7 times or more the rest's on rough (113 and 103 against 42 or under) and 7.5 times its back's on film (128 against 17); on film that colour has more blue
  than green (75 over 66). No change is made; the next step would be one recipe number on the tongue's front, as a trial into /dev/shm, with its bars
  as words first.

Picture: stills/mouth1/b5362_who_paints.png (`pic.py`). Root 415 MB throughout; /dev/shm 3,182 MB before the reads, 3,099 MB after (three cell
files of 27 to 29 MB and the prints).

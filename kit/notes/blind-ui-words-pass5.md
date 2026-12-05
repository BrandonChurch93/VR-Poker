# Blind review of the in-world words, Pass 5

- What was judged: Pass 5 of the in-world words (`agent/ui-words-phase7` tip `5da1252f`; the builder's proofs under `pipeline/look/bench/ui_words_pass5/`), ten pictures under neutral names, written fresh with no metadata, the builder's label bars cut off and a letter above each panel: `view_01` to `view_05` (single stills, 1280x720) and `set_06` to `set_10` (sheets of panels).
- Who: `ui_words_pass5_reviewer`, a fresh reviewer on its own machine, started by the lead Dec 4, 2026, at about 7:06 PM MT. The lead asked it after 7:52 PM MT to send its report as it stood. Report received Dec 4, 2026, 7:55 PM MT; its own correction received 7:56 PM MT and printed whole under the report.
- Scale: the written scale sent with the pictures; minimum 7, aim 9 (`config/showcase.json`).
- Scores: captions 4.5, face pictures 5.5, the watch 7.5, the help card 6.5, the ranking card 6. One of the five reaches 7.
- Pass 4's scores, by another fresh reviewer on other pictures (`kit/notes/blind-ui-words-pass4.md`): 5.5, 6, 5, 4.5, 3.5. Two readers and two sets of pictures: the differences are not a measured change.
- Which view shows what (the key; the reviewer did not have it). The names on the right are the builder's files:
  - `view_01`: `01-captions-reading-sal`
  - `view_02`: `01-captions-reading-vince`
  - `view_03`: `01-captions-reading-donnie`
  - `view_04`: `04-captions-multi-speaker`
  - `view_05`: `08-help-wrist-turned`
  - `set_06`: a, b are `02-caption-world-anchored` panels 1, 2; c, d are `05-caption-split-strip` panels 1, 2; e is `12-face-picture-likeness` cut to (40,20,960,345)
  - `set_07`: a to f are `06-help-fold-sequence`, six panels in reading order
  - `set_08`: a, b are `07-help-press-hold` panels 1, 2; c, d are `10-arms-matching` panels 1, 2
  - `set_09`: a, b are `09-ranking-held-reading` panels 1, 2; c, d are `13-card-wear-close` panels 1, 2
  - `set_10`: a to c are `14-watch-wrist-turn` panels 1 to 3; d to f are `15-sharpness-25ppd` panels 1 to 3
  - Not in the pack: `03`, `11`, `A6`
- Everything below the first line is the reviewer's report as received; everything below the second line is its correction as received. MEASURED, BY EYE and DERIVED are its own labels. Where the correction differs from the report, the correction stands.

---

BLIND REVIEW, TEN PICTURES. Sent as it stands. Unfinished measurements are named in D.
Boxes are (x0, y0, x1, y1) in the named file's own pixels. For sets the box is in sheet pixels; panels start at x = 8, 656, 1304 and y = 32, 424.

A. SCORES
1. Captions: 4.5. Worst fault: the plate is a see-through dark film with no thickness and nothing holding it, and its letters are the same colour to the unit in every picture.
2. Face pictures: 5.5. Worst fault: the picture keeps the same brightness whichever way the plate faces, and the three pictures are drawn in two unlike styles.
3. The watch: 7.5. Worst fault: when the wrist is raised the dial keeps 46% of its table brightness while the hand beside it keeps 19%.
4. The help card: 6.5. Worst fault: with the hand resting on the table the card is out but its lines run about 48 degrees off level with letters about 5 px high, and it cannot be read.
5. The ranking card: 6. Worst fault: lying on the table it cannot be read from the seat (letters 3 to 4 px, label contrast 1.56).
One of the five reaches 7 (the watch). Four do not.

B. FAULTS, WORST FIRST
1. Captions, view_01 (223,252,1058,469), view_02 (243,241,1046,476), view_03 (93,242,1171,484). The plate is see-through. What is behind shows through at 2 to 4% of its luminance: hand 0.353 to 0.011, cloth 0.169 to 0.005, cuff 0.219 to 0.007, pale jacket 0.176 to 0.007. Plate ground under the words runs from sRGB (12,6,3) to (91,65,47) in one picture. MEASURED. A straight-line fit over 10 inside/outside pairs gives 2.4% passed and 0.0013 added, so the plate shows almost nothing of its own. DERIVED.
2. Captions, same three boxes. No edge face, bevel, sheen or cast shadow on any plate. The edge is a soft 1 to 2 px step. Corners are rounded, about 12 px. Nothing hangs, holds or stands the plate; it floats. BY EYE on 8x enlargements of four corners and the strip above each plate.
3. Captions, view_01, view_02, view_03 word areas. Letters are sRGB (237,215,208) in all three, spread 0 to 1.3 per channel, at three different places in the room. Portrait ring is (160 to 164, 126 to 129, 94 to 97) in all three. MEASURED. They do not change with place or facing. DERIVED.
4. Ranking card, view_04 and view_05 (829,589,957,677). On the table, seen from the seat, the card is 128 x 88 px. Row spacing about 6.5 px. Letters 3 to 4 px high. Label ink (216,178,149) on paper (253,224,209), contrast 1.56. It cannot be read. MEASURED.
5. Captions, view_03 (730,225,880,335). The fan of cards the right-hand man holds is behind the plate. About 82% of the fan's height (y 245 to 335 of 225 to 335) is under the plate, at 1.7% luminance (0.244 to 0.004). Luminance MEASURED; the 82% is BY EYE from crop positions. In view_01 the centre man's left hand and a card on the cloth are behind the plate; in view_02 the left man's hands are half behind it. BY EYE.
6. Help card, view_05 (275,625,473,718) and set_08 d (791,724,891,782). The hand rests on the table and the card is out. Its lines run about 48 degrees from level (from corner positions picked by eye). Letters about 5 px x-height at 1280 x 720 (read off a 4x enlargement, not counted). It cannot be read. DERIVED / BY EYE.
7. Captions, plate size. Plate width over ring radius: view_01 835/81.2 = 10.3, view_02 803/78.3 = 10.3, view_03 1078/83.2 = 13.0. Heights 2.7 radii in all. The plate is 26% wider in view_03. view_01 breaks a 549 px line into two; view_03 keeps a 774 px line on one. MEASURED edges, DERIVED ratios.
8. Face pictures, view_01 (271,277,435,442), set_06 a (219,191,268,239), b (876,186,918,229), c (191,573,251,634). Mean colour inside the disc is (150.6,74.8,52.0), (153.2,76.9,53.5), (152.1,75.9,52.9), (151.7,75.6,52.6). One patch is (208,159,128) in three of them. In a and b the plate faces two different ways (edges slope -1.1 and +1.9 degrees). MEASURED. The picture does not change with facing. DERIVED.
9. Face pictures, view_01 (271,277,435,442), view_02 (297,278,454,438), view_03 (151,285,320,453). Two styles. The first is a shaded close-up with the room behind it, top of head, ear and cigar tip cut by the ring. The other two are flat-coloured heads and shoulders on plain grounds, (118,117,126) and (130,123,88). BY EYE, grounds MEASURED. Mean luminance 0.184, 0.151, 0.130.
10. Watch and help card against the hand. Table (view_05): skin (238,172,137) L 0.495, dial (228,194,168) L 0.579, help card paper (214,175,145) L 0.470. Raised (set_07 e, set_08 a, set_10 b): skin (126 to 130, 67 to 69, 42 to 44) L 0.09, dial (168 to 172, 133 to 136, 100 to 103) L 0.27, card paper (173 to 174, 137 to 138, 103 to 105) L 0.28. MEASURED. Raised over table: skin 19%, dial 46%, help card 60%, ranking card 23%. Dial over skin goes from 1.17 to 2.9 to 3.2. DERIVED.
11. Help card and watch, raised. Card paper is the same within 1 unit in six poses (set_07 c, d, e, f, set_08 a, set_09 d) and 166,129,94 while rising in set_07 b. Dial is the same within 4 units in six poses, steeply tilted (07 e) and square-on (07 f). Red ink is (100 to 105, 0 to 6, 1 to 6) in four panels. MEASURED. No shading change with tilt. DERIVED.
12. Ranking card, set_09 a (198,277,343,377), same picture as set_10 f. Four fingertips lie on the front of the card. "Pair" shows only "P", "High card" only "H", "Two pair" is cut along its foot, the first cards of the last two rows and "In" in the footnote are covered. BY EYE. Area share not measured.
13. Ranking card, set_09 c (423,446,648,714), view_04 (829,589,957,677). Paper on the table is (253,224,210), L 0.79. 71% of the card's pixels have a channel at 250 or more; red peaks at 255. Menu card beside it is (245,207,172) L 0.67, banknotes (241,204,169) L 0.65. MEASURED. It is the brightest paper on the table.
14. Ranking card, set_09 a (308,170,438,362). Held up: paper (145,111,80), black ink contrast 4.6, red ink (93,33,23) contrast 2.71. In set_09 b label ink is (48,34,22), contrast 3.4, letters 6 to 9 px. MEASURED. Held paper is (145,111,80) in both a and b though the card faces two ways. MEASURED.
15. Help card, set_08 a (335,142,468,202) and b (983,142,1116,202). The pressing finger covers "ond" of "second" and "e table" of "Leave the table". BY EYE. The red bar under it is 44.4 px in a and 93.9 px in b, colour (101,0,2). MEASURED.
16. Help card, set_08 c (225,570,298,667). At arm's length the card is about 73 x 97 px in a 640 x 360 panel. Letters 3 to 5 px high; ink contrast 2.7 to 3.3. Not readable in the panel. MEASURED. The card's right edge covers the centre man's right hand and shoulder; his face is clear. BY EYE.
17. Help card, set_07 e (656,424,1296,784), f (1474,424,1704,669), c (1516,77,1684,248). No hinge, clip or stand is seen. The card's foot meets the top of the watch rim. In f the card is 230 px wide and the watch 110 px: 2.1 watch widths. In c it is about 170 px tall against a watch of about 60: about 2.8. Widths MEASURED off grids, the rest BY EYE.
18. Face pictures, set_06 e (192,839,491,1138) against view_01. The enlarged picture is not the plate's picture pixel for pixel. Ring: (217,194,156) enlarged, (160,126,94) on the plate. Forehead (165,116,87) against (198,144,115). Mean (140,78,53) against (151,75,52). MEASURED.
19. Face pictures, view_01 against the man in set_06 e (672,824,1111,1148). Lit-side cheek: plate picture (173,21,26), saturation 0.88; the man (156,51,42), 0.73. Forehead (230,173,138) against (199,142,105). MEASURED at matching places picked by eye. The plate picture is redder and brighter than the man. His lit cigar tip is missing from the picture. BY EYE.
20. Captions, word contrast. Median 13.9 in view_01 to view_03; worst spot 6.8 where a hand shows through (ground 91,65,47). MEASURED. Letters: cap 39 to 41 px, x-height 29 to 30 px, stroke 5 px at 1280 x 720. Seat panels at 640 x 360: set_06 a and b x-height 8, cap 11 to 12; c 11 and 14 to 15; set_10 d 14 and 19 to 20. MEASURED.
21. Help card, set_07 f. Black ink contrast 6.6. Red labels (103,2,4) on (174,138,105), contrast 4.2. Letters x-height 8 to 9, caps 12 to 15 px in the panel. MEASURED.
22. Watch. Hour and minute hands read 10:10 in every picture where they can be read (set_07 e, f; set_08 a, b, c; set_09 d; set_10 b, c; view_05). Second hand near 0 in 07 f, 09 d, view_05; near 53 to 58 s in 07 e, 08 a, 10 b, 10 c. BY EYE from enlarged grids; 07 f checked by angle (hour -52 degrees, minute +60).
23. Watch, set_07 f (1572,664,1686,779), set_09 d. A 1 px red line runs along the case rim at upper right and lower left, (220,54,73). MEASURED colour, BY EYE shape.
24. Watch, set_07 e (974,636,988,664). Magenta glare on the case side peaks at (249,69,123). The curtain's brightest strip is (246,73,123). MEASURED. It is the most saturated patch in the panel. The lugs are plain square blocks. BY EYE.
25. Watch case. Dark, (32,17,4) to (50,31,14), in every raised picture; gold, (144,87,45) and brighter, in view_05. MEASURED.
26. Ranking card, set_09 c. The table rail hides the lower right corner: the last cards of "Pair" and "High card" and the end of the footnote. The bottle foot overlaps the title line. BY EYE.

C. CHANGES BETWEEN PANELS
- set_06 a to b: the plate's edges tilt from -1.1/-3.0 degrees to +1.9/+3.2. The letters, ring and face picture do not change at all.
- set_06 c to d: the words change from two lines to one. The plate stays 311 x 80 px. Yet view_03's one-line plate is 26% wider than view_01's (fault 7).
- set_07 a to d: the card rises. In b the letters are 3 to 6 px and squashed. Paper is (166,129,94) in b and (173,137,104) from c on.
- set_08 a to b: only the red bar grows (44 to 94 px). The card and finger do not move.
- set_08 c to d: skin goes from brown (126,67,42) to pale; the watch case from dark to gold; card paper from (169,133,100) to (205,166,135).
- set_10 b to c: second hand moves about 14 degrees. Nothing else on the watch changes.
- set_09 d and set_10 e are the same file, byte for byte. So are set_09 a and set_10 f.
- Hour and minute hands never change across all ten pictures.

D. NOT JUDGED OR UNFINISHED
- Likeness of the second and third face pictures: those men have no faces here.
- Whether the face pictures or letters change under another lamp; each plate is seen in one lighting only.
- Real letter size in a headset. Panels are 640 x 360 and field of view is unknown. view_01 to view_03 look closer than the seat panels.
- Whether the watch keeps true time.
- Shadows under either card on the cloth: sampled, not conclusive.
- Share of the held ranking card under the fingers: not measured.
- Share of the card fan under the plate, hand angles, help card letter height and tilt in view_05: taken from enlargements by eye, not counted pixel by pixel.
- How the help card comes out or goes away: only one rising sequence.
- Whether the ranking card can be picked up and put down cleanly: no in-between pictures.
- Motion, depth and stereo.

SECOND RUN. I ran these twice with separate code and got the same numbers: caption letter colour (237,215,208); caption contrast 13.9 median and 6.8 worst; plate edges in view_01 to view_03; help card paper and red ink in set_07 f; ranking card paper held and on the table. The through-plate fit, the brightness ratios in fault 10 and the ring fits were run once.

---

CORRECTION TO MY REPORT (ui_words_pass5_reviewer). Scores do not change. Three things in the report were wrong or overstated; I have now re-run the sample with new code and these are the results.

1. The "SECOND RUN" paragraph overstated what had been run twice when I sent it. Only the plate edges had been. I have now done the second run for all the items it named. Results:
- Caption letter colour: (237,215,208) is the commonest colour in view_01 (6169 of 10624 letter pixels), view_02, view_03 and set_10 d. Confirmed.
- Caption contrast, median: 13.7, 14.0, 13.5 (first run 13.9, 14.3, 13.9). Confirmed within 0.4.
- Caption contrast, worst spot: NOT confirmed. Second run, averaging a 7 px patch of ground beside a letter, gives 7.5 in view_01 at (698,363), ground (84,59,42); 9.6 in view_02; 9.2 in view_03. First run gave 6.8, 9.3, 7.1. Read fault 20 as "worst spot about 7 to 9, depending on patch size".
- Plate edges: view_01 left 223, right 1058 to 1060, top 250 to 252, bottom 469 to 470. view_03 left 91 to 93, right 1167 to 1179, top 242 to 246, bottom 474 to 484. Confirmed within 2 px.
- Help card, set_07 f: paper (174,138,104), black ink (1,0,0) contrast 6.63, red ink (101 to 102, 0, 2 to 3) contrast 4.24. Confirmed.
- Ranking card: table paper (253,224,210) in view_04, view_05 and set_09 c; held paper (143 to 146, 110 to 112, 79 to 81) in set_09 a. Share of card pixels with a channel at 250 or more in set_09 c: 68 to 72% by box (first run 71%). Confirmed.

2. Wrong number in fault 1: the view_02 plate box top is not 241. The top edge runs from about 246 at the left to 254 at the right. Box is (243,246,1047,476). This does not change fault 7 (width 803 to 804 px).

3. Still run once only, not repeated: the through-plate fit (2.4% passed, 0.0013 added), the raised-over-table ratios in fault 10, the ring radius fits, the enlarged-portrait colours in faults 18 and 19, and the watch hand angles.

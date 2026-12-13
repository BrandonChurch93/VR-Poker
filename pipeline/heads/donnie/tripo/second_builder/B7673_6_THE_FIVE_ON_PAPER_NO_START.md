# B7673 6: the five asked, on paper; no start (7:08 AM MT Dec 13)

MISSES FIRST.
- BY THE NEW MEASURE R2 IS NEARER THE COPY THAN R1, AGAINST THE EYE
  (the lead's and mine). Step to P3's, whole: patch 10.7 (R2), 13.3
  (R1); cheek 6.1, 8.6. But by HUE R2 is the furthest and the
  yellowest (58.6, 58.9 degrees against P3's 53.8, 49.8) and R1 the
  nearest on the patch (53.2). The step falls at R2 because its
  colour is WEAKER (chroma 29.9 against R1's 34.5; P3's 24.7), not
  because it is truer. I do not choose between the two readings.
- BLUE IS SHORT IN EVERY CELL: blue over green is 0.78 to 0.84 of
  P3's at V1, R1, R2. R1 and R2 lifted green and blue ALIKE, so they
  could not mend it: my way of B7669 held the same blind spot as the
  aim's number.
- PATCH OVER CHEEK: NO way I reckon reaches 0.89 inside the cheek's
  range by a setting alone (6 iv). With the top OFF the patch is
  already 0.547 of the cheek: the gap is not the top's alone.
- The reach part of my first tool (b7673.measure.py) was NOT PHYSICAL
  (a floor for the patch above its top-off level; the line clamps at
  0). It is in the pushed json and is NOT used; a second tool
  (b7673_reach.reckon.py), pushed before its run, replaces it.
- P3's two boxes OVERLAP (cols 1123 to 1150, rows 291 to 352). Without
  the overlap P3's patch over cheek is 0.919, not 0.893. Not said
  before (item 322 on). P3 is another view in another light.
- My B7669 BEFORE paper called the skin-grade row a row that "holds
  what all three move". WRONG: it draws nothing (6 iii).
- Three grades I tried on V1's px with blue lifted (G1 to G4) all
  overshoot to pink (hue 39 to 42). The grade named in 6 (v) is
  between a drawn cell and a reckoned one: INTERPOLATED, the weakest
  kind of forecast here.

6 (i) THE MEASURE, MEASURED (b7673_measure.reads.json, 4e29cc3b; ONE
read of my COPY, made). Per box, from the mean of the linear px: red
over green, blue over green, and CIE Lab (lightness; chroma = how
strong the colour; hue in degrees, higher = yellower). Step = CIE76
distance to P3's same box: whole; lightness; colour alone.
           red/grn blu/grn chroma hue    step to P3's
  P3 patch  1.79    0.694   24.7  53.8   (its own)
  P3 cheek  1.82    0.731   24.5  49.8   (its own)
  PATCH, over P3's:
  A         2.06    0.70    40.0  45.8   29.9; -25.4; 15.8
  V1        1.53    0.78    39.4  49.2   17.4;  -9.2; 14.8
  R1        1.31    0.79    34.5  53.2   13.3;  -9.0;  9.8
  R2        1.13    0.80    29.9  58.6   10.7;  -9.0;  5.7
  CHEEK, over P3's:
  A         1.07    0.92    30.6  52.0    9.2;  +6.9;  6.2
  V1        1.27    0.81    37.0  51.1   12.5;  +0.4; 12.5
  R1        1.13    0.83    32.7  54.5    8.6;  +0.7;  8.5
  R2        1.00    0.84    28.8  58.9    6.1;  +0.9;  6.0
Patch to cheek inside each: P3 2.2 (lightness -1.4; without the
overlap 2.4, -0.1); A 35.1 (-33.6); V1 11.3 (-11.0); R1 11.3
(-11.1); R2 11.3 (-11.3). So P3 has almost NO step from patch to
cheek; ours is 11, all of it lightness. Every cell's colour is
stronger than P3's (chroma 29 to 39 against 24.6).

6 (ii) THE TOP'S PART ON HIS HEAD ALONE. Every direct light on his
skin passes ONE line of his head's own shader, src/world/lights.ts
1511 (the quality team's): (dot + reach) / (1 + reach)^2. Its
divisor already dims his skin and nothing else. Two ways, FORECAST:
- (a) THE REACH ITSELF, lights.ts 890, the top's call left WHOLE
  (1073 and look.json 42 untouched). No new line. RECKONED
  (b7673_reach.reckon.json, 70115fdd; fit from T, T5, Q1, V1; the
  cheek's three points fit within 0.0005): reach 5.0 gives cheek 0.99
  of P3's, patch 0.795, patch over cheek 0.72 (V1: 0.98, 0.70, 0.64).
  Reach 4.0: 1.05, 0.85, 0.72. Reach 3.0: 1.14, 0.93, 0.725.
- (b) A GAIN IN THAT LINE (the text "dotNLWrap * directLight.color",
  found 1 in the file, 1 in the kept served text): reach 1.5 with a
  gain of 0.5. A new number under src. It halves his fill's direct
  part on his skin too: cheek FORECAST 0.86 to 0.98 of P3's.
- What either touches: every px of the material donnie_clay_face (his
  skin; his hair's mask is in the same shader), both tiers, the laugh,
  every camera. NOT his jacket, hands, the felt: FORECAST 0 px changed
  outside his head. The line holds the SPREAD light only: his SHEEN
  keeps the whole top, twice V1's: clipped px may return on nose and
  brow (FORECAST 0 to 150 on all his skin; V1 0). (a) is FLATTER than
  V1: a face-on px takes 0.167 of a light, an edge-on one 0.139 (V1:
  0.40, 0.24). The term's shadow gate (163, 164) reads the spread
  light and will open as it falls: NOT reckoned. tests: no row holds
  line 1511's text or 0.05; the contract row reads the cache key
  "headSkinV3:" (a gain must be in that key or an old program is
  kept: FORECAST).

6 (iii) THE TWO SETS OF TEST ROWS AT R1.
- tests/world.skin.grade.test.ts 114 to 127 (the 12 boxes): it
  compares two WRITTEN tables (lines 14 to 21 against 24 to 41) and
  draws NOTHING. It would hold at R1 and at anything: it cannot see
  a setting. Lines 77 to 111 read shader words and the cache key, not
  the grade's numbers: they hold too. RECKONED from kept px, another
  camera and scene than the row's: my CHEEK set's drawn mean goes
  from 244.5, 181.2, 150.4 (A) to 228.1, 165.3, 131.4 (R1): 16, 16
  and 19 of 255. If the row DID read the page it would be past its 10.
  A true reading takes: a draw of hand.before-draw, seed 1987,
  room.v1 tick 33 at 1280 by 720 on both tiers (two launches), and
  the 12 boxes' places, which the row does NOT hold: NOT FOUND.
- tests/scene.donnie.mouth-tone.test.ts 29 to 50: it runs
  pipeline/mouth/paint_tone.py on both head files with his row's
  grade. Only a grade LANDED in the row moves it. RECKONED: his skin
  rises about 0.5 to 0.7 in 100 at R1 (cheek 0.3872 to 0.3899), his
  teeth do not (the mouth box is kept out), so teeth over skin falls
  by about that. Its margin over 0.96 now: NOT READ. A reading takes
  that one script twice with 1.728 2.678 2.462, no browser, seconds.
  NOT run: it is not from kept px and opens a head file.

6 (iv) PATCH OVER CHEEK, 0.64 TOWARD 0.89; each a FORECAST.
- The reach, top whole: 0.72 at reach 3 to 5, then it FALLS (0.69 at
  8). Not to 0.89: with the top off the patch is 0.1325, the cheek
  0.2422.
- The patch's paint lightened by about 1.24 over reach 5: 0.89, patch
  0.98 of P3's. The picture is MINE and a make is forbidden (B6402
  2); a mask in the grade is new lines under src. It pays for missing
  light with paint (the picture's own patch is 0.94 of its cheek).
- The term opened on the patch (strength 160 and gates 163, 164; no
  new field): at reach 6 with strength near 2.3, patch 1.10, cheek
  1.10, ratio 0.90, IF the gate stays open there (NOT measured), and
  the term's red (3.10 before tone) reddens the patch. Band 0.80 to
  0.90.
- Bounce: MEASURED the wrong way (Q2: 0.54, cheek 1.43).
- The patch's faces turned to the light (they stand past edge-on, d
  -0.21; cheek +0.28): a make; about +0.03.
- I would take the reach first (it comes free with 6 ii), and say
  plainly that 0.89 is then NOT reached.

6 (v) THE ONE START I WOULD NAME (not granted until ruled).
WHAT IT SETTLES: whether V1's and R1's cheek can be had with his
place left as it stands, by a number already in the file.
  X1: reach 5.0, the top's call WHOLE, R1's grade (1.728, 2.678,
      2.462). Served lines 137 to 139 and 774 only.
  X2: X1 with the grade G5 = 1.584, 2.728, 2.964 (V1's times 0.825,
      1.10, 1.30): between R2 as drawn and G3 as reckoned.
F LINES: F1 px outside his head's box (rows 385 to 683, cols 887 to
1105) changed by more than 2 of 255 against A: 0 (band 0 to 50).
F2 cheek 0.99 of P3's (0.92 to 1.07); patch 0.80 (0.72 to 0.87);
patch over cheek 0.72 (0.66 to 0.77). F3 clipped on all his skin 0
to 150; on the cheek 11 or under. F4 X1's hue 53, 54.5 (band 3
each way) and chroma 34.5, 32.7 (band 3): as R1's. F5 X2's hue 49
(44 to 54), chroma 28 (25 to 31), blue over green 0.96 of P3's
(0.88 to 1.04). A number outside its band: FELL.
OUTCOMES, each launch: A: F1 at 50 or under AND cheek 0.95 to 1.10
AND cheek clipped 11 or under. B: F1 holds; the cheek out of range
or over 11 clipped. C: F1 over 50: the way is NOT head-alone. I
forecast X1: A; X2: A.
BOUND: four launches ran 110.6 to 112.5 s; forecast 220 to 228 s;
the two not past 260 s; timeout 272; gates as before; R1 against R2
(kept, they differ on his head alone) counted first as F1's floor.

Not read stays not read: the room, the other two men, the eyes'
glint, the rough tier, the laugh; his hands apart.
Nothing is chosen, offered or laid; no setting landed; no file under
src, config, tests or the heads changed. No bar MET.

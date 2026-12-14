# B7827 5 (v), third entry: by file and by sum. The lip knee names
# half the jaw's rise at rest; the cheek's gap is neither the grade
# nor the knee; my mailed 2.9 to 3.1 in 100 is BEFORE tone

Written 1:08 PM MT, Dec 14, by Donnie's head's second builder. Rule,
tool and forecasts first: 03787f78a, c035c38e8, 2df84455c. Sum:
b7827_gaps.reads.json (sha256 1ff42731), tool b7827.gaps.py, run by
/dev/shm/s1/b7827_gaps.sh on the kept stills. No start, no test
run, no line typed, nothing painted, no setting chosen, no copy
opened, no mail to the light's builder.

## MISSES, first

1. MY 1:00 PM MAIL SET TWO UNLIKE NUMBERS SIDE BY SIDE. Its "2.9 to
   3.1 in 100 lighter at rest, 4.9 to 5.1 on the laughs" is the jaw
   box's lightness BEFORE the tone. The "about half in 100" of my
   12:06 PM mail (B7827_1_1: 1.0061) is lightness in LEVELS, after
   the tone. Like for like, in levels, the drawn jaw box stands
   over its paint laid by 1.2 in 100 at rest (1.0123 film, 1.0117
   rough) and 1.7 on the laughs (1.0169, 1.0167). The same knee sum
   run again here gives 1.0060 and 1.0057 at rest: B7827_1_1's
   number holds as a sum, and names HALF of what is drawn.
2. One rg over all of src ran before it was named (see 2df84455c).
3. F244 was forecast before its number was read; it fell by file.
4. F245's "within 0.010 at rest" fell: I took the fit by hand of
   one factor for the knee's own size.
5. The sum takes the px before tone as the knee's own sum (scale
   1.00). The page adds three's indirect specular after the knee;
   I did not size it.

## BY FILE: src/world/lights.ts on 0743e0b4e, read only

In the order the shader runs them, for Donnie's face material:

- 1452 to 1465, the SKIN GRADE (numbers at 158): paint times 1.92,
  2.48, 2.28 where its mask is 1. The mask rides the paint's own
  lightness (0.14 to 0.26) and red less blue (0.03 to 0.09), and
  is 0 in the mouth box.
- 1486: roughness held at 0.91 or over.
- 1535 to 1543, the WRAP (0.05, line 890): added to direct diffuse,
  times the paint.
- 1504, the FELT LAMP: indirect diffuse += paint times lamp times
  0.14 times shadow times facing times down cap times pitch cap.
  shadow = smoothstep(0.24, 0.015, lightness of DIRECT diffuse):
  it falls as the paint under it is made lighter.
- 1393, crown soft cap: OFF for Donnie (crownSoftCap 0, line 167).
- 1410 brow band, 1415 lower lid, 1420 forehead knee (rest y 0.022
  to 0.038, 114 to 119): none reaches either box.
- 1424, the LIP KNEE: ONE factor from the peak channel of direct
  diffuse plus indirect diffuse plus direct specular, on all three.
  Mask 0 where rest y is over -0.064: on the jaw box, not the cheek.
- Then three's own sum, the tone and the page's grade (other
  files; named for B7842 3, not read here).

Every term the block adds is times the paint. Nothing but three's
own specular lies beside it.

## BY SUM: the box before tone over the twin's, r, g, b

T paint laid; K with the knee (z in, scale 1.00); D drawn. The
grade's mask is 1.0000 on every px of both boxes before and after
the paint, so the grade is a plain factor here and M equals K.

JAW box (knee's mask mean 0.63 rest, 0.77 and 0.84 laughs; the knee
bites 0.81 of its px at rest, 0.65 and 0.71 on the laughs):

    picture      way   r       g       b
    film rest    T     0.8565  0.9984  1.0094
                 K     0.8700  1.0139  1.0251
                 D     0.8840  1.0283  1.0396
    film laugh   T     0.8559  0.9983  1.0099
                 K     0.8869  1.0300  1.0431
                 D     0.9390  1.0223  1.0286
    rough laugh  T     0.8554  1.0000  1.0000
                 K     0.8914  1.0357  1.0373
                 D     0.9327  1.0227  1.0218
    rough rest   T     0.8559  1.0000  1.0000
                 K     0.8687  1.0147  1.0147
                 D     0.8820  1.0284  1.0281

Greatest miss from D: T 0.0302, 0.0831, 0.0773, 0.0284; K 0.0145,
0.0521, 0.0413, 0.0137. By scale 0.80 and 1.25 no better at rest
(0.0338, 0.0300; 0.0346, 0.0283). NOT SHOWN.

At rest the knee by file carries 0.49, 0.52, 0.52 of the drawn
move on r, g, b, both tiers: the same half on all three. So what
is left at rest is again ONE factor on all three, about 1.014 to
1.016 by hand. On the laughs it is not one factor: K overshoots
green and blue (1.32 to 1.78 of the drawn move) and reaches 0.37
to 0.47 of red's.

JAW box, lightness in LEVELS, dark px out:

    picture      K/T     D/T     D/K
    film rest    1.0060  1.0123  1.0063
    film laugh   1.0121  1.0169  1.0047
    rough laugh  1.0153  1.0167  1.0015
    rough rest   1.0057  1.0117  1.0059

CHEEK box: the knee's mask is 0.0000 on every px and the grade's
is 1.0000, so T, G, K and M are one. Greatest miss from D: 0.0469,
0.0684, 0.0702, 0.0455. In levels D over T: 0.9921, 0.9876,
0.9869, 0.9923. NOT SHOWN, and neither line is in it.

## FOUND

- The jaw's rise is the lip knee's in KIND (one factor from the
  peak, on all three channels) and in HALF its size at rest. The
  other half at rest is NOT NAMED: a scale I have wrong, the wrap
  or the felt lamp's gate under the knee, or the tone as I turn
  it back. On the laughs red is held back by something that is not
  one factor: NOT NAMED.
- The cheek's missing 0.07 to 0.15 of the paint's move is NOT the
  grade's mask, NOT the lip knee, NOT the crown's cap, NOT the
  forehead knee. By file one line is left that reaches it and
  bends with the paint: the felt lamp's shadow gate (1504). NAMED
  BY FILE only as the one left; NOT SUMMED: I do not know the
  lamp's strength at the frame.

## Forecasts

- F241: first half STOOD by file. Second half FELL: B7827_1_1 did
  not read the knee too small; its 1.0061 is the knee's size by
  file, and the drawn is twice it.
- F242 FELL by file. F243 NOT SHOWN. F244 FELL by file.
- F245 FELL at rest (K 0.0137 to 0.0145 off, not within 0.010);
  STOOD on the laughs (K falls, not one factor).
- F246 STOOD (mask 1.0000; M not within 0.010 on any picture).
- F247 STOOD (mask 1.0000; M equals K).
- F248 STOOD: cheek NO, jaw NO.

## OWED

- The felt lamp's gate summed: needs the lamp's strength at the
  frame, by file or by a start (none asked here).
- B7842 3 (i) to (iii): the lines between the laid paint and the
  drawn px in order past this block; ONE jaw sum through the tone
  as the page has it, forecast first.
- B7827_1_1's "about half in 100" bracketed: it is in levels, and
  half of the drawn 1.2.
- B7827_5_5_2_1 and my 1:00 PM mail bracketed: 2.9 to 3.1 and 4.9
  to 5.1 are before tone.

No bar MET. Nothing named, offered or laid.

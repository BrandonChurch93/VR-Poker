# B7508 5: the roads to a mend at the PATCH, one short paper; no road chosen

Written 11:52 PM MT Dec 12 by Donnie's head's second builder. Zero starts;
no new draw; no approved px opened; nothing under src changed. Tool and
forecast pushed first at 0a443e15f; record b7508_roads.reads.json. Nothing
MET. Nothing is offered.

MY MISSES FIRST. (1) Seconds 2.7, under my low of 3: FELL, under the low,
the third time tonight on a short read. (2) Forecast "the PATCH's red alone
times 0.5 gives 2.0 (1.7 to 2.2)": the model gives 1.6755: FELL. (3) The
model's clipped counts are not to lean on: A made again by the model counts
374 clipped where 466 are measured. (4) My mail on B7501 gave K's, X's and
Y's pairs without saying their kind (the line of B7508 4 is below). (5) "By
paper alone": I ran one tool over my KEPT stills (eleven) to have the
numbers; no start, no draw, no copy opened.

THE LINE OF B7508 4. For K, X and Y BOTH numbers of each pair in my mail are
TIMES over P3's own (PATCH first, CHEEK second). As drawn, red over green: K
6.3342 and 3.1773; X 3.7150 and 1.9452; Y 3.6889 and 1.9360.

WORDS. PATCH and CHEEK are item 296's sets of still A (2,011 and 1,527 px).
Red over green as drawn after the tone step. P3's own: PATCH 1.7922, CHEEK
1.8205, PATCH over CHEEK 0.98. As it stands (A): 3.6954 | 1.9404 (466
clipped) | PATCH over CHEEK 1.9045. MEASURED = a kept still drawn by the
page. MODEL = still A's px carried back through the tone step's own rule
(src/core/sampler.ts 88 to 106, the look's gain), one thing changed, carried
forward; it knows no light apart, so a light's road is a LEVEL factor from
item 297's shares and its colour is not modelled.

## What the kept prints already say of which light or part carries the PATCH's red

1. Before the tone step PATCH and CHEEK read ALIKE: 2.5721 | 2.5616 (a
floor). No light and no part carries more red to the patch than to the
cheek: the head's picture 0.975 (READ), the grade alike (0.785 | 0.786,
MEASURED by K), the lights' colour 1.030 (MODEL, at most), the felt term 1.3
percent (MEASURED by X), the shadows nil (MEASURED by Y).
2. The patch is DARK: its level before the tone step is 0.1353 against
0.5597, 0.24 of the cheek's. The man-top light gives 0.567 of the cheek's
level and 0.021 of the patch's. The patch is lit by the lamp-bounce (0.762),
the fill (0.139), the felt term (0.061), man-top (0.021), man-fill (0.016).
3. On that low level the tone step lays the red: times 1.437 at the PATCH =
the gain 1.215 x the curve 1.183 (MODEL); times 0.757 at the CHEEK = the
gain 1.215 x the curve and the clip 0.623. The gain alone does not make the
difference: with gain 1, 1, 1 PATCH over CHEEK stays 1.9044 (MODEL).
4. Any place lit low reads redder, whichever light is taken: lamp-bounce at
0 (N): PATCH 5.4663; man-top at 0 (T): the CHEEK goes to 2.9363 and PATCH
over CHEEK falls to 1.2534, by a redder cheek. MEASURED.
5. One light's COLOUR is in it at both places: the lamp-bounce is warm
(#ffe6c2, red over green 1.2637). Made grey (G, MEASURED): PATCH 3.0635
(0.829 of A's), CHEEK 1.8913 (0.975), PATCH over CHEEK 1.6198. So of the
PATCH's 2.06 times P3's, the bounce's colour carries a part (to 1.71 times);
the rest is the low level under the curve.

## The roads, none chosen (PATCH | CHEEK | PATCH over CHEEK; times P3's own in brackets)

R1. THE TONE STEP (the page's: src/core/sampler.ts; whole page, every man,
every seat). MODEL. No curve, the gain kept: 3.1252 (1.74) | 2.3367 (1.28) |
1.3374, the cheek clipping harder. The curve on the luma alone, the gain
kept: 3.1275 | 2.3778 | 1.3153. Neither reaches P3's 0.98; both move the
CHEEK away from P3's. Cost: 1 start of 1 run, low 100, high 130 s, bound
162; the text replaced as served NOT TRIED for that file.

R2. THE LOOK'S FILE, gain (config/look.json; whole page). MODEL. Gain 1, 1,
1: 3.0414 (1.70) | 1.5970 (0.88) | 1.9044. Half the gain (1.065, 0.965,
0.965): 3.3566 | 1.7625 | 1.9045. The ratio does not move. Cost as R1;
whether the look's file can be replaced as served NOT TRIED.

R3. THE LOOK'S FILE, exposure (whole page). MODEL. 1.5: 3.1047 | 1.6375 |
1.8960. 2.0: 2.6983 | 1.4799 | 1.8233. 3.0: 2.2130 | 1.3222 | 1.6737, the
CHEEK all but wholly clipped. Cost as R1.

R4. A LIGHT'S NUMBER, the level of a light that stands (the look's file
strengths; lights.ts). MODEL, level only. Lamp-bounce times 1.5: 3.2263 |
1.8382 | 1.7551; times 2.0: 2.8728 (1.60) | 1.7529 (0.96) | 1.6389. Fill
times 2.0: 3.5096 | 1.9040 | 1.8433; times 4.0: 3.1884 | 1.8375 | 1.7352.
Man-fill times 10: 3.5032 | 1.8191 | 1.9258. Felt term times 3.0: 3.5306 |
1.9273 | 1.8319. Man-top times 0.5: 3.7102 | 2.2299 | 1.6638 (it moves the
CHEEK, the wrong side). No light that stands reaches the patch alone: the
lamp-bounce and the fill light the whole room; man-top and man-fill are
Donnie's own (man-top-donnie, man-fill-donnie) and give the patch 0.021 and
0.016 of its level. Cost: 1 start of 1 run each, as R1.

R5. A LIGHT'S COLOUR: the lamp-bounce made grey (lights.ts 969; the look's
file bounce.sky). MEASURED (G): 3.0635 (1.71) | 1.8913 (1.04) | 1.6198. The
whole room's warm bounce goes. A half-way colour NOT READ. Cost: 0 starts
for G; 1 start of 1 run for another colour.

R6. A LIGHT ON THE PATCH'S PLACE (a new light from his left, or Donnie's own
man-fill re-aimed; the light's file and the look's file; which numbers aim
it NOT READ). MODEL: the PATCH's level alone times 1.5: 3.1047 | 1.9404 |
1.6000; times 2.0: 2.6983, the ratio 1.3906; times 3.0: 2.2130, the ratio
1.1405; times 4.137 (the cheek's level): 1.9142 (1.07) | 1.9404 (1.07) |
0.9865. The only road here whose model reaches P3's 0.98 with both places
near P3's own. What it does to the other men, the other seats and the
shadows NOT READ. Cost: 1 start of 1 run to prove a level; a second to see
another seat.

R7. THE GRADE, Donnie's row red times k (lights.ts 157, 158). MEASURED:
times 0.8: 2.9454 (1.64) | 1.8009 (0.99) | 1.6355; times 0.67: 2.4257 (1.35)
| 1.6706 (0.92) | 1.4520. CLOSED as a road by B7431 1 (red times alone);
told here because the stills are kept. Cost: 0 starts.

R8. A PLACE STEP OVER THE PATCH'S SKIN in the light's file (a sixth beside
Donnie's five, lights.ts 1410 to 1427), red times k there. MODEL (the
PATCH's red alone): times 0.8: 2.9222 | 1.9404 | 1.5060; 0.7: 2.5138, the
ratio 1.2955; 0.6: 2.0964 (1.17), the ratio 1.0804; 0.5: 1.6755 (0.94), the
ratio 0.8635. The CHEEK stays 1.9404. Near 0.56 it would meet P3's ratio: a
patch still DARK (level unchanged), less red. It is tied to the head's
place, right only for this light and this seat. Cost: 1 start of 1 run; a
second for another seat.

R9. A HEAD FILE OF MINE: the head's colour picture painted less red on the
patch's texels. The same MODEL numbers as R8. The picture is even there now
(texel 2.5629 | 2.6289; his Tripo file as it came 2.5653 | 2.6370): the road
would paint a fault into an even picture to answer a light; under an even
light the side would then read too pale. The colour picture's road stands
closed NOT MET (B7349 5, B7328). Cost: a make (not granted; seconds NOT READ
here) and 1 start of 1 run.

R10. THE HEAD'S SHAPE (normals at the patch; a head file of mine): NOT READ
as a road. Item 297: no step or seam makes the patch's body; it faces
sideways (mean nx 0.914), so man-top misses it by its place, not by a fault
of shape.

## What the paper cannot give

- Two roads together (none modelled). A light's colour in R4 and R6. The
  wrap and the point colours apart. The CHEEK without its clip (a floor
  throughout). Any road at another seat, another man, the rough tier, or in
  motion.
- A choice. Whose it is to mend is the lead's to rule (B7508 6). I send no
  word to an owner.
- P3 is one painted, evenly lit picture; the PATCH's place on it is by my
  rule of items 301 and 302, a reading.

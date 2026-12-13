# B7638 4 and 6: the one start; F0 and F10 as drawn (5:01 AM MT Dec 13)

The ONE start of B7638 4 is SPENT. Both launches drew their still. No
line under src, config or tests moved. Step one's paper: f7f76bce3.

## Misses first

M1. F10 CLIPS THE PATCH: 120 of its 2,011 px. My forecast said 0: FELL.
M2. F10 clips 3,849 of his 19,720 fitted skin px (904 as shipped). I
laid no forecast for it (O7). At ten times the felt light whitens much
skin that is neither patch nor cheek.
M3. F10's least memory 2,358 MB against 2,150 to 2,330: FELL, high by
28. F0's 2,233 MB stood. The watch's least: 2,226 MB.
M4. The page's print back kept TWO felt lines (Sal's and Donnie's).
Vince's was not kept; why is NOT KNOWN (not looked into).
M5. The heading of step one's paper is 79 columns, and B7633's 77;
the rule is 76.
M6. Strength 1.40 is a MEASURING text, ten times the shipped; it is not
a mend and not offered.

## The start as it went

timeout 318 bash b7638_start.sh "B7638", alone. Before F0: pgrep 0,
memory 5,064 MB, root 2,110 MB. Before F10: pgrep 0, 5,046 MB, 2,110
MB. After: pgrep 0, memory 5,051 MB, root 2,110 MB. Outer exit 0.

    launch  exit  seconds  least memory  found  replaced  still
    F0      0     113.7    2,233 MB      1      yes       e2e7c8b0
    F10     0     112.6    2,358 MB      1      yes       f9e9f36d

Whole start 227 s (forecast 225 to 245: STOOD). No stop rule fired.
Stills (scratch, not committed), tick 190, held 60:
/dev/shm/s1/b7638/F0.F0.film.night.later.s3.t190.png
/dev/shm/s1/b7638/F10.F10.film.night.later.s3.t190.png
PRINT BACK, served text: status 200, found 1, replaced; 265,534 then
265,535 characters; sha256 5140b92f before, b55a4a8d (F0) and 18ab957a
(F10) after; span after ends "feltStrength: 0.00" and "feltStrength:
1.40": STOOD.
PRINT BACK, the page's own shader text:
F0:  donnie | ... (uHeadFeltLamp * 0.000) * (hfShadow * hfFelt
F10: donnie | ... (uHeadFeltLamp * 1.400) * (hfShadow * hfFelt
Sal's reads 0.190 in both. Film head answered: db9ba1f1 in both.

## F0 and F10, MEASURED (b7638_one_start.reads.json; A beside them)

    still  PATCH level  H       times P3's  clipped  CHEEK clipped  skin
    A      0.1353       3.6954  2.06        0        466            904
    F0     0.1270       3.7150  2.07        0        466            904
    F10    0.2050       2.8960  1.62        120      509          3,849

(skin = clipped px of his 19,720 fitted skin px. CHEEK level: A 0.5597,
F0 0.5553, F10 0.5941. P3's own patch level 0.3539: F0 stands at 0.36
of it, F10 at 0.58.)

## The outcome lines read

O1 (F0 PATCH at 0.134 or over): FELL. 0.1270.
O2 (under 0.134: the felt light reaches the patch): STOOD. Its share is
0.0083 of 0.1353, 6.1% (my reckoning said 10% at most: STOOD).
O3 (F0 CHEEK under 466): did not happen; 466. My gate reading STOOD at
the shipped strength.
O4 (F10 CHEEK at or under 476): FELL. 509.
O5 (over 476: the gate leaks at strength): STOOD; 509 is inside my band
(477 to 530). At ten times it is one more light that moves both.
O6 (plain adding): STOOD. A plus 9 shares is 0.2100; drawn 0.2050; off
by 0.0050, under a tenth (0.0210).
O7: 904 (F0), 3,849 (F10): said; M2.
Bands: F0 PATCH 0.122 to 0.135, H 3.69 to 3.95, CHEEK 460 to 466: all
STOOD. F10 PATCH 0.135 to 0.257, H 2.70 to 3.70, CHEEK 466 to 530:
STOOD; F10's 0 clipped on the patch: FELL (M1).

## What it reads as (a reading, not a mend, not a choice)

The felt light is 6% of the patch as shipped. At ten times it lifts
the patch to 1.62 times P3's H (from 2.06) and to 0.58 of P3's level,
clips 120 patch px, adds 43 cheek px (466 to 509; the bar named is
719) and clips four times the skin. FOUND, NOT MENDED.
The lead's reading of "drawn" (B7638 2) is RIGHT: drawn is A, the
build's own still (the join's tree 0743e0b4e, tick 190, the seat).
Caution as before: P3's two boxes are P3's own, not the seat's sets.

No bar MET. Nothing named, offered or laid. Strength 0.14, reach 0.05.

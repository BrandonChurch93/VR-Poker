# B7803 4 (vii), (viii): what the file says of the two lines so far,
# and the reads, rules and forecasts for a SUM on my kept stills,
# before any still is read

Written 10:39 AM MT, Dec 14, by Donnie's head's second builder. No start,
no line typed, no head made or placed, no test run, no copy opened.
Forecasts F108 to F111 were pushed at da963861e before the file was
read.

## MISSES, first

- Reading for the kept stills I listed /dev/shm/s1 and printed lines
  of STATE (F0, F10, L20, W, S04) before this paper: reads not named
  in B7803_0. Said here.
- "By file alone" does not carry (vii) to a number: the lamps'
  directions and colours and the head's turn (he looks at Sal at tick
  190) are set as the page runs and are in no file I hold. So a sum
  on kept stills is added; it is film at rest ONLY.

## What the file says (src/world/lights.ts at 0743e0b4e, the light's,
## READ ONLY, read line by line l.150 to 170, l.885 to 895, l.1346 to
## 1362, l.1388, l.1392 to 1530)

- l.1504, the felt fill: indirect light += paint x lamp colour x
  feltStrength (0.14, l.160) x five gates: hfShadow =
  smoothstep(shadowHi 0.24, shadowLo 0.015, the direct light's
  lightness) (l.163, l.164): full where the direct light is 0.015 or
  less, none at 0.24 or more; hfFelt = smoothstep(feltLo 0.20, feltHi
  0.64, the world normal . the way to (0, 0.72, 0)) (l.161, l.162);
  hfDownCap = 1 - downCap 0.55 x smoothstep(-0.02, -0.85, world
  normal's y) (l.165); hfPitchCap (pitchFade 0.85, l.166); hfMouthOut
  (mouthBox l.168; both my boxes lie outside it, by hand).
- l.1511, the wrap: the direct light's fall by the normal becomes
  (n . l + hw) / (1 + hw)^2, hw = HEAD_WRAP 0.05 (l.890) x the lamp's
  scale (l.1528).
- l.1424, the lip knee, takes light off where the peak is over 0.55
  inside |x| under 0.048 to 0.064, y -0.155 to -0.064: it holds the
  inner part of my jaw box (x 0.030 to 0.070, y -0.118 to -0.100) and
  none of my cheek box. It DIMS the jaw, so it is not why the cheek
  reads darker.
- By hand on the jaw box's mean normal in the head's own frame (y
  -0.136): hfDownCap reads about 0.97 on the jaw and 1.00 on the
  cheek: it too dims the jaw, a little.
- So by file the felt fill can favour either box (by hfFelt the jaw,
  by hfShadow whichever is darker in direct light), and the wrap
  lifts the box that faces the lamp less. Which, and by how much, the
  file alone does not say.

## The reads for the sum, named before they are made

1. Kept stills of my own starts of Dec 13, film, at rest, tick 190,
   the same seat and night as A: F0 and F10 (feltStrength served as
   0.00 and 1.40; /dev/shm/s1/b7638), W (wrap 0.5; b7591), L20 (wrap
   0.20 with another divisor; b7610), and beside them S04, S06, S08
   (b7577), B2, G4 (b7598), C (b7591). A itself (b7308).
2. My four pictures as it stood (the cells of B7796), fit.npz, the
   tree as b7776.boxes.py reads it; b7796_parts.reads.json (the
   paint's 0.798) and b7796_search.reads.json (the copy's ranges).
3. The tool b7803.light.py, pushed with this paper before it runs,
   run once; it writes b7803_light.reads.json only.

## The rules

(vii) The rest = px before tone, cheek box over jaw box, in lightness,
over the paint's 0.798. Read on each kept still. The felt is taken as
a straight line through F0 and F10 (the line adds; A is the check);
the wrap as a straight line through A and W (two points, WEAK). The
strength and the wrap at which the rest reads 1.00 are solved on the
box means.

(viii) The same two lines as fields: at each px of A's two boxes the
gain a unit of felt and a unit of wrap gives, carried to my other
three pictures by rest position (rough rest: the same pose; the two
laughs: another pose, WEAK). Grid: felt 0, 0.07, 0.14, 0.30, 0.50,
0.80, 1.10, 1.40; wrap 0.05, 0.10, 0.20, 0.30, 0.40, 0.50; the paint's
red factor 0.60 to 1.35 by 0.05 (the red paint's 95 in 100 is 0.723:
over 1.38 it cannot be painted), green-and-blue 0.80 to 2.40 by 0.05.
Dark px out on both; both parts; all four pictures; one light for
both tiers; the paint as one pair for both tiers, and as a pair a
tier. "Least" is read four ways: least paint change, least felt
change, least wrap change, and the least of the greatest share (each
change over its grid's span: felt over 1.26, wrap over 0.45, red over
0.40, green-and-blue over 1.40). Nothing is MET by any of it.

## Forecasts

F112. The felt hardly reaches the boxes at rest: F0's rest reads
      within 0.02 of A's 0.897 and F10's within 0.05. No strength
      from 0 to 1.40 brings the rest to 1.00.
F113. W (wrap 0.5) reads the rest at 0.93 to 0.99; the wrap at which
      it would read 1.00 lies over 0.5, outside what I hold.
F114. The felt adds as a line: A's box means lie within 1 in 100 of
      the line through F0 and F10.
F115. (viii) A setting that holds both parts on all four EXISTS
      inside the grid; it wants the wrap at 0.30 or more AND the
      green-and-blue paint raised by 1.3 to 1.7. None holds with the
      paint as it stands.
F116. With the light as it stands no paint holds all four (as
      B7796_2_1).
F117. The run takes under 120 s.

No bar MET. Nothing named, offered or laid.

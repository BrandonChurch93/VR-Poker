# B7827 1 ("your sum of 12:01 PM comes first"): the knee undone by
# sum on the kept stills. Rule and forecasts first

Written 12:05 PM MT, Dec 14, by Donnie's head's second builder. No
start, no run of the page, no line typed, no copy opened, no mail
to the light's builder. Nothing in the light's file is proposed.

WHAT IS ASKED OF THE SUM. Paper 3eaee61f7 FOUND by reading that a
knee (src/world/lights.ts 1422 to 1424; my papers and mails wrote
the file's name without its folder) presses the summed light on
my jaw box and the box under it. Whether it bites as the page
stands, and how weak it leaves my jaw-paint sums: NOT KNOWN.

MISSES, first. (1) Not blind: I know the two U (jaw 0.877, 0.962,
1.045; under 0.902, 1.027, 1.145) and the bounce's share of A's
light by box (0.455, 0.253, 0.176), read today for this tool's
loader. (2) The mask's z part is NOT READ on my px (my maps hold
rest x and y alone): the sum takes it as 1, the most it can be.
(3) The scale between the shader's sum and my px before tone is
NOT KNOWN (exposure 1.0 by config/look.json; what is added after
the knee is NOT READ): the sum is run at scales 0.50 to 2.00 by
0.05, px before tone = scale times the shader's sum.

RULE, tool b7827.knee.py, pushed and parsed before it is run.
Loader and boxes as b7809.bounce.py (stills A, B2, G4, film at
rest). Mask by file: x 1 to 0.048, 0 from 0.064; y 0 at -0.155, 1
from -0.136 to -0.074, 0 from -0.064 (smoothstep). On each px the
peak channel before the knee is found from the peak after it
(bisection on the file's own formula) and all three channels are
scaled alike. Then U from B2 and U from G4 as before, by box.
BITES means: peak over 0.550 where the mask is over 0.0001.
PAINT: on A, a paint factor laid before the knee (true) beside
the same factor laid after it (plain, as all my sums did); the
box's lightness true over plain, jaw box and the box under it,
for the jaw's two settings (0.85, 1.00) and (0.875, 0.9875) and
for 0.80 and 1.20 flat. A CAUSE IS CALLED SHOWN only if undoing
brings all six ratios of the two boxes within 0.03 of 1.00 at one
scale; else NOT SHOWN, and the paper says what is left.

FORECASTS.
F190. At scale 1 the knee BITES in A on more than half of the px
of the jaw box, and on fewer than half of the box under it.
F191. At scale 1 undoing brings the greatest miss from 1.00 down:
jaw from 0.123 to under 0.06, under the jaw from 0.145 to under
0.07.
F192. The scale with the least greatest miss lies from 0.80 to
1.25, and at it the cause is SHOWN (all six within 0.03).
F193. PAINT, at scale 1: for the jaw's two settings the jaw box's
lightness true over plain lies from 1.00 to 1.03 (the knee gives
back part of a darkening); under the jaw from 1.00 to 1.02.
CHECK, not a forecast: the cheek and outer boxes read as before
to four places at every scale (mask 0).

# B7803 4 (vii) and (viii): what the light's two lines would have to
# read, and the least change of the three together: by sum it is a
# knife edge at the paint's ceiling

Written 10:46 AM MT, Dec 14, by Donnie's head's second builder. No start,
no line typed, no head made or placed, no test run, no copy opened,
no mail to the light. NOT TYPED, NOT PAINTED. Forecasts F108 to F123
were each pushed before its read or run (da963861e, f75a9da19,
ba2fe6c76, 4f5bf8cb6). Three runs of b7803.light.py: 66.1 s, 47.7 s,
37.1 s, each exit 0.

## MISSES, first

- F108 FELL. I forecast the felt reads greater on the jaw box. By the
  kept stills a unit of felt lifts the CHEEK box's light by 1.8003 of
  A's and the jaw box's by 0.6379; a unit of wrap 1.2302 and 0.5984.
  Both lines favour the cheek; neither is "alike on both".
- F110 FELL in its first half: the felt alone CAN bring the rest to
  1.00 (F10, strength 1.40, reads the rest at 1.6328). Its second
  half stood: at strength 0 the rest reads 0.7249.
- F112 FELL (same thing). F113 FELL: W (wrap 0.5) reads the rest at
  1.0984, not 0.93 to 0.99; the line gives 1.00 at wrap 0.253, not
  over 0.5.
- F114 FELL: the felt is NOT a line in its strength. The line through
  F0 and F10 reads, at 0.14, the cheek box at 0.9671 of A and the jaw
  box at 0.9745: 3.3 and 2.6 in 100 under. Every number below that
  leans on that line is WEAK by about that much.
- F115 FELL in its first half: where a setting holds it wants the
  FELT up (0.48 to 0.52), not the wrap, and green-and-blue by 1.09,
  not 1.3 to 1.7. Its second half stood (none with the paint as it
  stands). F118 FELL (none held on the finer grid). F122 FELL (two of
  the three that hold have the wrap as it stands).
- The tool's lines "the paint as it stands" pick the grid's pair
  nearest red 1.00. The finest grid starts at red 1.25, so in
  b7803_light_finest.reads.json those lines read red 1.25, not the
  paint as it stands, and are NOT to be used. The first and finer
  grids hold red 1.00 and theirs are good.
- The tool was changed once after its push (its grid by argument,
  ba2fe6c76), pushed before the second run.
- The json names the paint pair of one of the three settings that
  hold; the other two lights' pairs are not printed. Their red is
  1.35 too, since the "least paint change" pick has red 1.35.
- STOOD: F111, F116, F117, F119, F120, F121, F123. F109: the sum
  stood (1 over 0.8974 is 1.114 by hand); "must not rise at the
  laugh" NOT JUDGED (no kept still of a laugh under another light).

## (vii) What the light's two lines would have to read for the rest
## to stand at 1.00 at rest

By file alone: NO number (F111 stood; B7803_1_0). By the kept stills
of Dec 13 (film, at rest, tick 190, A's boxes, dark px out):

    still  felt  wrap  the rest  part one  part two
    F0     0.00  0.05  0.7249    1.3770    0.6916
    A      0.14  0.05  0.8974    1.2750    0.8175
    L20    0.14  0.20  1.0733    1.1956    0.9010   (other divisor)
    W      0.14  0.50  1.0984    1.1642    0.9257
    F10    1.40  0.05  1.6328    0.9710    1.0765

- l.160, feltStrength: 0.14 would have to read about 0.25 (the line
  through F0 and F10 gives the rest 1.00 at 0.249), the wrap as it
  stands. Or
- l.890, HEAD_WRAP donnie_clay_face: 0.05 would have to read about
  0.25 (the line through A and W gives 1.00 at 0.253), the felt as it
  stands.
- Both are two-point lines, WEAK. Film at rest ONLY: rough and the
  laughs under another light are NOT HELD.
- The rest at 1.00 does NOT hold either part. W reads the rest at
  1.0984 and still part one 1.1642 (range 1.0731 to 1.1081) and part
  two 0.9257 (range 1.022 to 1.0896). With the paint as it stands NO
  light of the grid holds all four: least miss 0.0229 (felt 0.50,
  wrap 0.40), 0.0251 on the finer grid (felt 0.55, wrap 0.20).
- Beside the two lines (not searched, said because found): G4 (grey
  bounce by 4) reads part one 1.0979, inside, and part two 0.9739; C
  (cones 60) reads 1.0385 and 1.0028.

## (viii) The least change of the three together

Model: each px of my four pictures as it stood, its light scaled by
1 + (felt - 0.14) x its gain + (wrap - 0.05) x its gain, the gains
from A, F0, F10, W carried by rest position; the cheek patch's paint
by a red factor and a green-and-blue factor; dark px out; both parts
against the copy's ranges at 4 px.

    grid     lights  pairs  hold all four  least miss
    first    48      528    0              0.0002
    finer    60      255    0              0.0002
    finest   90      99     3              0

- The three that hold, of 8,910: felt 0.48 and wrap 0.05; felt 0.51
  and wrap 0.075; felt 0.52 and wrap 0.05; one paint pair each. The
  one printed: red x 1.35, green-and-blue x 1.0875. It reads film
  rest 1.0936 and 1.0225, film laugh 1.0466 and 1.0612, rough laugh
  1.0279 and 1.0799, rough rest 1.0946 and 1.0221.
- Its room: 0.0001 (rough rest's part two, 1.0221 against 1.022, by
  hand); 0.0006 on rough laugh's part one. The model's own check is
  off by 3 in 100. So by sum this is a KNIFE EDGE far inside the
  sum's error: the sum does NOT say a setting holds. It says where
  the nearest one lies.
- Red 1.35 is the grid's edge, set as the paint's ceiling (the cheek
  patch's red at 95 in 100 is 0.7231; by 1.35 that is 0.976 by hand).
  Texels over 1.0 at 1.35: NOT HELD. All four "least" readings pick
  this same setting.
- A pair a tier does not widen it: the same three lights; film has 5,
  27 and 28 pairs there, rough ONE. Rough is what binds.
- One owner alone: the light as it stands, paint free: 0; least miss
  0.0268 (red 1.35, green-and-blue 1.65). The paint as it stands,
  light free: 0; least miss 0.0229. The felt as it stands, wrap and
  paint free: 0; least miss 0.0032 (wrap 0.40, red 1.35, green-and-
  blue 1.35). The wrap as it stands: holds (two of the three).

What each owner would have to change, NOT TYPED, NOT PAINTED:

- The light: l.160 feltStrength 0.14 to about 0.48 (3.4 times, by
  hand); l.890 may stay 0.05. That lifts the cheek box's light by
  about 1.61 and the jaw box's by 1.22 (by hand, from the gains) and
  the whole face with them: the eye judges, and the side picture is
  NOT SUMMED under it.
- The head (mine): the cheek patch's red x 1.35, its green and blue
  x 1.09, on a scratch head, both tiers; the jaw's paint as it
  stands (NOT SEARCHED).
- No other owner by this sum.

## Not held

A laugh or a rough picture under another felt or wrap (the carry to
them is WEAK); the felt's true curve between 0.14 and 1.40; texels
over 1.0 at red 1.35; the side picture; the copies' boxes by a fit;
the cheek's measure of record and the repaint: NOT RULED.

No bar MET. Nothing named, offered or laid.

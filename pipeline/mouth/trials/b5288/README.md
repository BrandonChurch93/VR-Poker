# B5288 (3): the rough fitted opening's px under luma 35, by part, and what puts them there (reads only, no build)

All MEASURED on Dec 9, 1:10 to 1:18 PM MT, in /dev/shm, on B5266 (4)'s lit stills (seat1's camera, 1280 x 720) and its one-sided masks (READ A3g).
The fitted rough file is VT90L's (sha256 ad91a0d7…); the placed rough file is d3a519d4's (cf2fda54…).

**By part** (`bypart.py`, `bypart.out`; a px goes to the part with the greatest share of it):

| rough, fitted | the opening | lining | tongue | gums |
|---|---|---|---|---|
| laugh: px | 272 | 211 | 61 | 0 |
| laugh: px under 35 | 157 | 157 | 0 | 0 |
| widest speech: px | 802 | 550 | 228 | 24 |
| widest speech: px under 35 | 388 | 388 | 0 | 0 |

Every px under 35 is the lining's (the hollow, part 5). They stand at x 604..658, y 360..374 at the laugh and x 626..658, y 368..382 at the widest
speech: the upper part of the opening, under the upper teeth.

**What puts them there** (`shade.py`, `shade.out`; `paint.py`, `paint.out`):
- NOT the shadow maps. The four rough stills were drawn again with no shadow maps (`chain_ns.sh`; one line of the scratch clone's src/capture/api.ts
  changed for the measure and put back; 8,844 and 7,537 px of the stills change elsewhere, so the switch took): in the opening the counts are the same
  px for px, 157 and 157, 388 and 388, with / without 1.00 in every part, on the fitted pair and on the placed pair.
- The lining's PAINT under the lights alone. At its px under 35 the lining's unlit paint (texel times COLOR_0) has middle luma 55.5 (laugh) and 54.2
  (widest); the lights leave 0.47 and 0.51 of it: 26.7 and 27.4 lit. The fitted tongue beside it keeps 1.26 and 1.23 of a paint of 70.5 and 83.3.
- The placed pair's opening is mostly its own gums and tongue, whose paint in these stills is 112.5 to 124.6 and of which the lights leave 0.36 to
  0.38: 40.4 to 44.0 lit, over 35. (Its own lining: 62 px at the laugh, 28.9 unlit and 1.6 lit; 7 px at the widest speech, 78.3 unlit and 69.5 lit.)
  Mended 1:21 PM before any build: this line first gave the laugh's two numbers for both poses and 129.6, which is the tongue's paint by the file's
  points (`paint.out`), not by the stills.
- Which lamp leaves the lining half and the tongue more is UNKNOWN (not read lamp by lamp). STATED from fit_mouth.py's own note: the paint of the
  hollow's upper part is made dark on purpose by `hollowShade` (top 1.0, bottom 3.6 on VT90L's recipe: "the shade under the upper teeth is drawn in
  colour").

**A sum, not a draw** (`lift_sum.py`, `topfactor.py`): if the lining's lit colour were times 2.0 in linear light, READ A3g on the same stills would read
12 and 18 px under 35 (now 157 and 388) and a middle luma of 43.8 and 51.6 (the placed pair: 41.4 and 42.7); times 2.5: 0 and 1 px, 48.9 and 57.1.
`hollowShade`'s top alone at 2.5 gives the hollow's own 43 points a factor from 1.00 to 2.50, middle 1.95, and 2.28 over their darker half. The sum
leaves out hollowSides' cap at the corners, clipping, and the lip loop's copies.

**The lining's outer side in front of the skin** (B5288 (4)): `placesOutBefore` does NOT already count it. That field counts places of the hollow's wall
outside the skin on the fit's own faces before the wall is stepped in (flesh.py); on VT90L's film report the fit's three laughing faces end at 0 places
out (20, 12 and 44 before) and the rough report names no face with a place out, while the band stands at the page's laugh (C6.21, tick 60): MEASURED on
the film file by `../b5266/band.py`; on the rough file READ A takes in 144 px more than the one-sided read at the laugh (416 against 272), not read
further. Why the two reads differ is UNKNOWN.

Bars for the ONE trial that follows: `BARS_m.md`, pushed with this file before any build.

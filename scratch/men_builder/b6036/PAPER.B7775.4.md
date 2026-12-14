# PAPER.B7775.4 — B7775 (4): what makes the lit hand 36 under the neck on green and 33 on blue. ON PAPER; no start; nothing typed; no file written but papers.
The men's builder, 9:27 AM MT, Dec 14. Forecasts first, each pushed and read back before its reads: FORECAST.B7775.1 (988084af), .2 (e0340399), .3 (d1dc4a50). Rough only. The stills are the pair of Dec 13 on scratch fc90fc8d (seat, seed 1987, tick 68,404), software GL: not a headset. Nothing named, offered, laid; nothing MET; no choice made.

## Misses, mine, first
- I told you on Dec 13 that no line under src acts on donnie_clay_face but the wrap (0.05). WRONG. src/world/lights.ts l.1337 to 1516 hooks every head's material; MEN_SKIN_GRADE.donnie (l.157 to 169) multiplies the head's skin colour by 1.92, 2.48, 2.28 (l.1465) and lifts its roughness to at least 0.91 (l.1486). My rg of Dec 13 was for "sheen" and "clay_face" and I drew the wider line from it. P4's last part FELL.
- I told you on Dec 13 that the hands' roughness is 0.4 against the head's 1.0 with a picture, "a second difference no sheen setting closes". As DRAWN that is wrong: on the skin mask the hands are lifted to 0.94 (l.1677) and the head to 0.91 (l.1486). The files' numbers were right; what I made of them was not.
- P3 FELL in part: the hands carry two stored colours, not one.
- Not forecast and found: l.1652, a multiplier 2.08, 1.26, 1.58 on the light of Donnie's hands near the felt.
- Two widenings, each pushed before its reads. S2 (the lines around the loader) NOT MADE; the hit itself answers (v).
- C83, one correction line for PAPER.B7770.8 (not rewritten): in its section 2 the table's three files, 38, 73 and 8, are lines CHANGED, not added; reach.ts is 281 changed lines by git's count where my 257 added and 23 taken miss one blank line.

## (i) The head's pictures over the neck (BY FILE, read in place, decoded in memory)
- How the place was found: on mesh "head" (the only wearer of donnie_clay_face beside the teeth), the front profile at x near 0 steps back from z +0.022 at y −0.16 (the chin) to z −0.022 at y −0.18; so the neck's front is the faces wholly under y −0.170 with a normal's z over 0.3 and z over −0.09: 89 faces, 73.5 cm², x −0.064 to 0.070. Sampled at four points a face, weighted by area. That this is the place box N sees is BY THE MESH and SEEN on the still, not proven by a draw.
- Colour picture (1,024 px, sRGB) there: stored mean 202.4, 135.7, 128.9; in linear light 0.594, 0.247, 0.221; green over red 0.416, blue over red 0.372. His right half 0.610, 0.258, 0.231; his left 0.566, 0.224, 0.200.
- The mesh's stored corner colour there: 1, 1, 1.
- Roughness picture (256 px, named "roughness.trial", two values only, 0.722 and 0.859): 0.722 all over the neck. Times the factor 1.0: 0.722 by file; 0.91 as drawn.

## (ii) The hands (BY FILE)
- donnie_painted: factor 1, 1, 1, 1; roughness 0.4 by file, 0.94 as drawn on the skin mask; sheen 1, 1, 1 at 0.28.
- Stored corner colours, each hand (591 and 590 corners by bone, y 0.711 to 0.784): 0.640, 0.307, 0.211 on 438 corners and 0.680, 0.395, 0.275 on 153 (152). Mean 0.650, 0.330, 0.228; green over red 0.507, blue over red 0.350.
- So by stored colour the hand is the GREENER of the two (0.507 against the neck's 0.416) and a little less blue.

## (iii) The grade (BY FILE; src/world/lights.ts is one blob, 100e9233, 1,816 lines, on fc90fc8d, 617c1049, 0743e0b4 and de06a74e; the light's 798fa416 is not in my store)
- Hands: l.215 grade 0.65, 0.72, 0.76; l.1639 multiplies it by a mix from 1.16, 1.02, 1.02 (world y under 0.94) to 0.88, 0.86, 0.82 (over 1.02). The light's paper stands: on the hands the colour is multiplied by 0.754, 0.734, 0.775. The mask (l.1634) is 1 on both stored colours.
- Hands again, l.1652: the direct and indirect light is multiplied by a mix from 1 to 2.08, 1.26, 1.58, by (1 − bsUp) near the felt, where bsUp falls from 1 to 0 as world z goes from 0.04 to 0.24. Where his hands stand in z on this tick: NOT READ.
- Head: yes, a grade acts on donnie_clay_face. l.1465: colour times 1.92, 2.48, 2.28 where the colour is light enough and red enough (the neck's is: mask 1) and outside the mouth's box. l.1486: roughness at least 0.91. l.1504: a felt bounce in shade. l.1511: the wrap 0.05.
- As drawn, colour times grade: neck 1.141, 0.613, 0.504; hand 0.490, 0.242, 0.177, and with the whole lift 1.019, 0.305, 0.279.

## (iv) Shares of the gap: a SUM, WEAK
Seen in the boxes, px decoded to linear: hand 0.855, 0.242, 0.139; neck 0.800, 0.402, 0.249. Green over red, hand against neck: times 0.563. Blue over red: times 0.522.
| part | green over red | share of green | blue over red | share of blue |
|---|---|---|---|---|
| colour as stored | times 1.221 | −35 % (it works the other way) | times 0.943 | 9 % |
| the two base grades (0.754, 0.734, 0.775 against 1.92, 2.48, 2.28) | times 0.754 | 49 % | times 0.866 | 22 % |
| the hands' lift 2.08, 1.26, 1.58, if whole | times 0.606 | 87 % | times 0.760 | 42 % |
| roughness (0.94 against 0.91 as drawn) | about 1 | about 0 | about 1 | about 0 |
| not accounted | times 1.010 | −2 % | times 0.842 | 26 % |
- Shares are of the logarithm, so they add to 100 %.
- Forecast for lit hand minus neck under each single change (as drawn it is +6.4, −36.1, −33.3; these sums start from the box's mean in linear light and read about 1 high):
  - Colour: the hands' stored colour made the neck's picture mean: −2, −52, −34. The green gap WIDENS by 16.
  - Roughness: the hands made the head's: no change over 1.
  - Grade, the lift's tint made even (2.08 on all three): +7, 0, −18.
  - Grade, the hands' base grade given the head's hue at its own red: +7, −16, −25.
  - Grade, both: +7, +23, −10 (past the neck on green).
  - Grade, the lift taken off whole: −59, −49, −53: the hand goes dark; the hue comes near, the light does not.
- WEAK, by name: (a) config/look.json's tone curve is "aces": px decoded to linear are not light, least so near 238 on red; (b) the lift is taken as whole on the lit hand because the green sum then closes to 1 %; his hands' z is NOT READ, and a sum that closes can close by chance; (c) the lamp is taken as falling alike on hand and neck; (d) sheen and the shine are left out; (e) one tick, one seat, boxes of mine.
- Said plain: the gap is the grade's, not the colour's and not the roughness's. Two grades made apart pull the same skin two ways: the head's makes it paler (green 2.48 against red 1.92), the hands' lift makes it redder (red 2.08 against green 1.26).

## (v) D3: the line that loads the head's file (BY FILE, fc90fc8d)
- src/faces/head.ts l.190: `const gltf = await loadGlb(headFile(options.url, options.tier));`, the name made at l.65: `${url}.${headSetOf(tier)}.glb`.
- Called for Donnie from src/scenes/donnie/built/load.ts l.35: `loadHead({ man: "Donnie", tier: o.tier, url: headUrl })`. src/core/prefetch.ts l.38 only fetches ahead.

## Forecasts
P1 STOOD. P2 STOOD. P3 FELL in part. P4: its last part FELL; "may be another vec3" FELL (it is 1.16, 1.02, 1.02). P5 STOOD (the grade over half; colour and roughness under a quarter each). P6 STOOD. Q1, Q2, Q3 STOOD. T1, T2 STOOD.

## NOT DONE, by name
His hands' world z on the tick; the lift proven by a draw; the sum in light under the tone curve; the head's normal picture; the cheek against the hand; whether wearWorld runs over the head's meshes; the far hand's shares; film (next paper); a headset.

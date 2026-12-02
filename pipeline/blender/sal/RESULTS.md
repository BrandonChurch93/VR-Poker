# Sal's body: what was measured

Written by `results.py` from the records of the last build, Dec 2, 2026, 7:17 AM MT. Labels: MEASURED (the build ran it and read the
number), STATED (a file or a person says so), UNKNOWN. Nothing here says a body or a pose is good or finished:
the sheets go to fresh reviewers.

## 1. The body

| Level | Points | Triangles | Meshes | Material slots | Bones | File bytes | Animations in the file |
| --- | --- | --- | --- | --- | --- | --- | --- |
| film | 15168 | 29476 | 10 | 8 | 51 | 2224236 | 42 |
| rough | 5313 | 10068 | 10 | 8 | 51 | 1452744 | 42 |

All MEASURED. The two levels come from one recipe: `density` in `body.json` (film 1.0, rough 0.5).

| Mesh | Slot | Points (film) | Triangles (film) |
| --- | --- | --- | --- |
| `sal_jacket` | `sal_cloth_pinstripe` | 7256 | 14088 |
| `sal_pocket_square` | `sal_cloth_square` | 54 | 104 |
| `sal_waistcoat` | `sal_cloth_pinstripe` | 1700 | 3392 |
| `sal_shirt` | `sal_cloth_shirt` | 1376 | 2732 |
| `sal_tie` | `sal_cloth_tie` | 98 | 192 |
| `sal_trousers` | `sal_cloth_pinstripe` | 1942 | 3768 |
| `sal_buttons` | `sal_button` | 434 | 700 |
| `sal_shoes` | `sal_leather_shoe` | 654 | 1260 |
| `sal_body` | `sal_clay_skin` | 1518 | 2984 |
| `sal_ring` | `sal_metal_ring` | 136 | 256 |

## 2. Sizes, in metres

| What | Number | Label and source |
| --- | --- | --- |
| Standing height | 1.494 | MEASURED on the build. Asked: config `seat.heightsRelativeToVince.Sal` 0.83 x 1.8 (config `seat.vinceStandingM`) = 1.494 |
| Eyes, standing | 1.389 | MEASURED |
| Across the jacket's sleeves | 0.8451 | MEASURED |
| Across the hands, arms hanging | 0.8056 | MEASURED |
| Trunk depth, standing | 0.421 | MEASURED |
| Hand, wrist to the tip of the middle finger | 0.2191 | MEASURED |
| Eyes, seated | 1.302 | MEASURED, with `hipAboveSeatM` 0.023 (this file's own number; see section 4) |
| Top of head, seated | 1.407 | MEASURED |
| Lowest point, seated (soles) | 0.1739 | MEASURED: his soles hang this far above the floor on a seat 0.45 high (config `seat.seatHeightM`) |
| Collar over the head's neck cut | 0.0234 | MEASURED on the head's file at build time |

## 3. The outline against P1

`outline.py`: the width of the silhouette as a share of the height at each twentieth of the height, on a copy of P1
and on the standing stills. All MEASURED. Twentieths 1 to 4 are the head (the head builder's).

```
front P1    0.17 0.18 0.17 0.19 0.37 0.41 0.44 0.48 0.50 0.52 0.53 0.52 0.52 0.47 0.28 0.28 0.27 0.27 0.27 0.33
front build 0.10 0.14 0.12 0.16 0.39 0.45 0.52 0.56 0.56 0.56 0.53 0.54 0.53 0.29 0.29 0.29 0.29 0.29 0.29 0.34
      body's largest gap -0.174 of the height at twentieth 14; mean 0.040
side  P1    0.20 0.22 0.22 0.20 0.20 0.25 0.26 0.28 0.28 0.29 0.29 0.29 0.19 0.16 0.15 0.13 0.13 0.12 0.26 0.25
side  build 0.12 0.16 0.17 0.14 0.19 0.24 0.26 0.28 0.29 0.29 0.29 0.28 0.24 0.15 0.14 0.14 0.13 0.13 0.13 0.23
      body's largest gap -0.137 of the height at twentieth 19; mean 0.018
side, back edge from the skull's upright line, P1    -0.05 -0.07 -0.06 -0.09 -0.13 -0.14 -0.14 -0.14 -0.14 -0.14 -0.14 -0.14 -0.10 -0.09 -0.08 -0.08 -0.09 -0.09 -0.12 -0.13
side, back edge from the skull's upright line, build -0.06 -0.07 -0.05 -0.05 -0.11 -0.13 -0.14 -0.14 -0.15 -0.15 -0.15 -0.14 -0.13 -0.10 -0.10 -0.09 -0.09 -0.09 -0.09 -0.09
      twentieths 5 to 14: largest gap -0.028 at twentieth 13; mean 0.009
side, front edge from the skull's upright line, P1    +0.05 +0.10 +0.12 +0.11 +0.05 +0.10 +0.12 +0.14 +0.15 +0.15 +0.15 +0.14 +0.09 +0.07 +0.06 +0.05 +0.04 +0.04 +0.11 +0.12
side, front edge from the skull's upright line, build +0.06 +0.09 +0.10 +0.08 +0.08 +0.10 +0.12 +0.14 +0.14 +0.14 +0.14 +0.13 +0.11 +0.04 +0.04 +0.04 +0.04 +0.04 +0.04 +0.14
      twentieths 5 to 14: largest gap +0.033 at twentieth 5; mean 0.012
```

The upright line is through the middle of the skull's top twentieth; it stands in for the ear's line.
The side gap at twentieth 19 is P1's shoe and its shadow on the floor. The roundness of the back in the light is
not in this measure: UNKNOWN by number.

## 4. The seated eyes in the view room.v1

Shares of the frame's height from the top. Camera: from config `seat.eyeHeightM` over `layout.ts` `SEATS.You.at`,
straight ahead, 10.1 degrees down (`fit.ts` `FITTED.V1.pitch`), upright angle config `formats.seatFovDegrees`.

| | Top of head | Eye line | Chin | Seated eyes (m) | Label |
| --- | --- | --- | --- | --- | --- |
| hipAboveSeatM 0.1 | 0.247 | 0.287 | 0.361 | 1.379 | MEASURED (worked out with the camera; the top checked on the render) |
| hipAboveSeatM 0.023 | 0.282 | 0.324 | 0.397 | 1.302 | MEASURED (worked out with the camera; the top checked on the render) |
| the copy of V1 | 0.262 | 0.338 | 0.432 | | READ by eye off a grid of fiftieths, about 0.005 either way |

V1's head is 0.170 of the frame from top to chin; the build's is 0.115. The head's size is the head builder's and the
distance is the table's. `body.json` holds `hipAboveSeatM` 0.023 (the lead's ruling B72; STATED). Nothing is scaled; see section 4b.

### 4b. How big he and the table stand in V1 and in the build (frame_v1.py)

Asked by the lead to tell apart: the whole man small in the frame, only his head, or the camera (then the table is
off too). Nothing is scaled. A width is a share of the frame's width, a height or a row a share of its height.
V1 is READ by eye off a grid of hundredths over a copy, about 0.005 either way. The build is at `hipAboveSeatM` 0.023.

| | What | V1 (READ) | Build | V1 over build | How the build's number was got |
| --- | --- | --- | --- | --- | --- |
| a | the jacket's outer edges, at its widest (the sleeves) | 0.255 | 0.1949 | 1.308 | MEASURED on the still: widest row of the man between his chin and the rail, row 0.524, 0.401 to 0.596 |
| a2 | the jacket's outer edges at the shoulder line (row 0.45) | 0.187 | not measured | none | not measured apart: the build is widest at the sleeves too |
| b | head, top to chin | 0.17 | 0.1162 | 1.463 | top MEASURED on the still (0.281), chin WORKED OUT (0.397) |
| c | the head's greatest width (ear to ear) | 0.078 | 0.0544 | 1.434 | MEASURED on the still: widest row of the head above the mouth, row 0.332, 0.473 to 0.527 |
| d_row | the top of the table's rail where it passes in front of him (row) | 0.647 | 0.582 | row: V1 lower by 0.065 | WORKED OUT: the rail's top nearest him (y -0.259, z 0.752) on the centre line; the highest table row that shows beside him on the still is 0.573 |
| d_wide | the table's width in the frame at its widest (the frame's bottom edge cuts the table before its widest row: this is the widest row that shows, so the true number is larger) | 0.865 | 0.6338 | 1.365 | MEASURED on the still: widest row of the table, row 0.899, 0.183 to 0.817 (all of it inside the frame) |
| e_card | one card in his hand, its long edge | 0.086 | 0.0419 | 2.053 | WORKED OUT: a card 0.087 m long, upright at the hold point of his left hand, 1.483 m from the camera |
| e_fan | the fan of cards in his hand, top to bottom | 0.105 | not measured | none | not measured: the stand-in fan of the stills is not the table's cards |
| e_hand | his flat hand on the rail, cuff to the tip of the middle finger (the hand lies towards the camera, so it shows shorter than it is) | 0.102 | 0.1055 | 0.967 | WORKED OUT: his hand 0.2191 m long, flat to the camera at the same distance (so the longest it can show) |
| f_h | his whiskey glass, height | 0.084 | 0.0456 | 1.842 | WORKED OUT: the table's glass (0.085 m high, kinds.ts) at layout.ts glass.Sal, 1.331 m from the camera; the glass is not in the body's still |
| f_w | his whiskey glass, width at the rim | 0.038 | 0.0235 | 1.617 | WORKED OUT: the same glass, 0.078 m across |

What the table says, as numbers only: every thing that is in both stands larger in V1 than in the build, the table
included. The man by 1.308 to 1.463, the table by 1.365 or more, his glass by 1.617 to 1.842, a card by 2.053.
The hand row is not like for like (see its notes).

## 5. The actions

MEASURED on the exported film file, read back: 42 animations, 1722 samplers, 0 not STEP,
0 keys off the grid of 1/15 s (config `clock.puppetStepHz`), 0 channels on `neck` or `head`,
longest 4.733 s, 818 keys. Keys are written only where a pose changes.

| Performance | What he does | Steps | Seconds | Layer gap (m) | Through: points, deepest (m) | In the table stand-in: points, deepest (m) | Reach short (m) | Wrist moved off its asked place by the trunk rule (m) | Hand in the trunk: points, deepest (m) | Lower sleeve or cuff in the trunk: points, deepest (m) | Upper sleeve deeper in the trunk than at rest: points, deepest (m) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sal.action.idle-at-the-table.1` | idle: a puff on the cigar | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 42, 0.0581 |
| `sal.action.idle-at-the-table.2` | idle: takes the cigar out, leans across, taps the ash twice towards the ashtray, puts it back | 68 | 4.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 42, 0.0581 |
| `sal.action.idle-at-the-table.3` | idle: shifts his weight and drums his fingers | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0110 |
| `sal.action.look-at-his-cards.1` | lifts the fan and reads it | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0171 |
| `sal.action.look-at-his-cards.2` | cards flat on the table: cups them and lifts their edge | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 70, 0.0324 |
| `sal.action.look-at-his-cards.3` | leans back with the fan, a second glance | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 35, 0.0183 |
| `sal.action.push-a-bet.1` | takes a stack and pushes it over the line | 39 | 2.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0123 |
| `sal.action.push-a-bet.2` | lifts the chips and tosses them in | 35 | 2.333 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0127 |
| `sal.action.push-a-bet.3` | pushes two stacks, one after the other | 52 | 3.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0180 |
| `sal.action.call.1` | sets the chips down short of the line and taps them | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0112 |
| `sal.action.call.2` | raps the table twice with his knuckles, then pays | 42 | 2.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0161 |
| `sal.action.call.3` | tosses the chips in without leaning | 39 | 2.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0158 | 0, 0.0000 | 0, 0.0000 | 49, 0.0269 |
| `sal.action.raise.1` | pushes a stack far over the line and points at it | 46 | 3.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0180 |
| `sal.action.raise.2` | calls, holds, then pushes more | 55 | 3.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0180 |
| `sal.action.raise.3` | tosses chips in, then a second handful | 48 | 3.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0127 |
| `sal.action.fold.1` | flicks the fan onto the discards | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 41, 0.0352 |
| `sal.action.fold.2` | lays the cards down and shoves them away | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0016 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 52, 0.0548 |
| `sal.action.fold.3` | drops the cards and opens both palms | 38 | 2.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 50, 0.0375 |
| `sal.action.ask-for-cards.1` | holds up two fingers | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0156 |
| `sal.action.ask-for-cards.2` | taps the table by his cards twice | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 43, 0.0458 |
| `sal.action.ask-for-cards.3` | beckons with an open palm | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 38, 0.0195 |
| `sal.action.pull-in-the-pot.1` | both arms out, rakes it home | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 36, 0.0143 |
| `sal.action.pull-in-the-pot.2` | one arm, two pulls | 43 | 2.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 29, 0.0209 |
| `sal.action.pull-in-the-pot.3` | both arms, rakes it home and pats the pile | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 34, 0.0143 |
| `sal.action.sip.1` | lays his cards down, takes the glass and takes the cigar out, a sip, puts both back, takes his cards | 55 | 3.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0143 | 0, 0.0008 | 2, 0.0041 | 38, 0.0670 |
| `sal.action.sip.2` | cigar out, swirls the glass, then a long sip | 72 | 4.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0143 | 0, 0.0008 | 2, 0.0041 | 38, 0.0670 |
| `sal.action.sip.3` | cigar out, a quick sip | 41 | 2.733 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0106 | 0, 0.0008 | 2, 0.0041 | 38, 0.0670 |
| `sal.action.lean-back.1` | leans back, hands at the table's edge | 42 | 2.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0053 | 0, 0.0000 | 0, 0.0000 | 47, 0.0221 |
| `sal.action.lean-back.2` | leans back, hands on his belly | 49 | 3.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0008 | 0, 0.0000 | 48, 0.0158 |
| `sal.action.lean-back.3` | leans back, his right hand at his lapel | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0053 | 0, 0.0000 | 0, 0.0000 | 44, 0.0203 |
| `sal.action.laugh.1` | throws himself back, shoulders bounce, slaps the table | 43 | 2.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0309 | 0, 0.0000 | 0, 0.0000 | 66, 0.0213 |
| `sal.action.laugh.2` | doubles over the table, shoulders bounce, two slaps | 49 | 3.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 29, 0.0148 |
| `sal.action.laugh.3` | rocks from side to side with his right hand on his belly | 39 | 2.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0370 | 0, 0.0000 | 0, 0.0015 | 69, 0.0211 |
| `sal.action.look-at-the-player.1` | leans in across the table (the body's part; the head is aimed live) | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0107 |
| `sal.action.look-at-the-player.2` | sits back and opens a palm to the player | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 44, 0.0224 |
| `sal.action.look-at-the-player.3` | leans in and taps the table | 37 | 2.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 40, 0.0323 |
| `sal.action.look-at-another-man.1` | turns his chest to the man on his left | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0219 |
| `sal.action.look-at-another-man.2` | turns his chest to the man on his right | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 40, 0.0384 |
| `sal.action.look-at-another-man.3` | leans on his right forearm towards the man on his right | 38 | 2.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 37, 0.0295 |
| `sal.action.deal.1` | Sal's deal: picks up the deck, one round of four cards (left man, player, right man, himself). The round is played five times for five cards each. | 63 | 4.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0078 | 0, 0.0000 | 0, 0.0000 | 61, 0.0586 |
| `sal.action.deal.2` | Sal's deal, slow: he lays each card down flat in front of each man, then squares the deck | 68 | 4.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0078 | 0, 0.0000 | 0, 0.0000 | 58, 0.0573 |
| `sal.action.deal.3` | Sal's deal, fast: the deck hand turns to each man and the card is flicked off the top | 57 | 3.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0078 | 0, 0.0000 | 0, 0.0000 | 67, 0.0570 |

Counts, MEASURED, of 42 performances: 0 with a layer fault; 0 with a point 0.002 m or deeper in the table stand-in; 0 with a reach that stops short; 11 where the rule that keeps the sleeves out of the trunk moved a wrist off the place the pose asks (most 0.0370 m); 0 with a hand point deeper than 0.002 m in the trunk; 3 with a lower-sleeve point deeper than 0.002 m in the trunk; 0 with a hand or sleeve point in a thigh.

### The full list (every Sal row of `parts/PARTS.json` that asks his body to do something)

`parts/PARTS.json` was read, not written; every row there is still `stand-in` (the built files are not committed
before the Look lock). Asked: at least 3 performances (config `acting.actionVariantsMin`) for the rows that say so.

| Id | What | Performances built | State here |
| --- | --- | --- | --- |
| `sal.action.look-at-his-cards` | Sal: look at his cards (at least 3 performances) | 3 | BUILT |
| `sal.action.push-a-bet` | Sal: push a bet (at least 3 performances) | 3 | BUILT |
| `sal.action.call` | Sal: call (at least 3 performances) | 3 | BUILT |
| `sal.action.raise` | Sal: raise (at least 3 performances) | 3 | BUILT |
| `sal.action.fold` | Sal: fold (at least 3 performances) | 3 | BUILT |
| `sal.action.ask-for-cards` | Sal: ask for cards (at least 3 performances) | 3 | BUILT |
| `sal.action.pull-in-the-pot` | Sal: pull in the pot (at least 3 performances) | 3 | BUILT |
| `sal.action.sip` | Sal: sip (at least 3 performances) | 3 | BUILT |
| `sal.action.lean-back` | Sal: lean back (at least 3 performances) | 3 | BUILT |
| `sal.action.laugh` | Sal: laugh (at least 3 performances) | 3 | BUILT |
| `sal.action.look-at-the-player` | Sal: look at the player (at least 3 performances) | 3 | BUILT |
| `sal.action.look-at-another-man` | Sal: look at another man (at least 3 performances) | 3 | BUILT |
| `sal.action.shuffle` | Sal: shuffle (at least 3 performances) | 0 | NOT BUILT |
| `sal.action.deal` | Sal: deal (at least 3 performances) | 3 | BUILT |
| `sal.action.deal-the-draw` | Sal: deal the draw (at least 3 performances) | 0 | NOT BUILT |
| `sal.action.call-the-ante` | Sal: call the ante (at least 3 performances) | 0 | NOT BUILT |
| `sal.action.push-the-pot` | Sal: push the pot (at least 3 performances) | 0 | NOT BUILT |
| `sal.action.idle-at-the-table` | Sal: idle at the table | 3 | BUILT |
| `sal.action.top-up-his-money` | Sal: top up his money | 0 | NOT BUILT |
| `sal.action.show-his-cards` | Sal: show his cards | 0 | NOT BUILT |
| `sal.action.swap-cards` | Sal: swap cards | 0 | NOT BUILT |
| `sal.action.check` | Sal: check | 0 | NOT BUILT |
| `sal.action.his-tell` | Sal: his tell | 0 | NOT BUILT |
| `sal.act.A9.13` | Sal, with A9.13: laying them down | 0 | NOT BUILT |
| `sal.act.A11.07` | Sal, with A11.07: to the man who called | 0 | NOT BUILT |
| `sal.act.B5.01` | Sal, with B5.01: before the draw; he slides the extra back | 0 | NOT BUILT |
| `sal.act.C2.09` | Sal, with C2.09: while you pour | 0 | NOT BUILT |
| `sal.act.C6.02` | Sal, with C6.02: also works as the answer to C6.01 | 0 | NOT BUILT |
| `sal.act.C6.20` | Sal, with C6.20: studying the glass | 0 | NOT BUILT |
| `sal.act.C8.02` | Sal, with C8.02: in the dark | 0 | NOT BUILT |
| `sal.act.C8.04` | Sal, with C8.04: Donnie is frozen with a hand over the pot | 0 | NOT BUILT |
| `sal.act.C9.03` | Sal, with C9.03: he leans in | 0 | NOT BUILT |
| `sal.act.C11.01` | Sal, with C11.01: after 5 seconds | 0 | NOT BUILT |
| `sal.act.C11.04` | Sal, with C11.04: 2nd time; he stares back | 0 | NOT BUILT |
| `sal.act.C11.05` | Sal, with C11.05: he blinks first | 0 | NOT BUILT |
| `sal.act.D1.20` | Sal, with D1.20: Sal and Vince trade a look first | 0 | NOT BUILT |
| `sal.act.D1.58` | Sal, with D1.58: mouth full of peanuts | 0 | NOT BUILT |
| `sal.act.D2.10` | Sal, with D2.10: a big laugh first | 0 | NOT BUILT |
| `sal.act.D2.34` | Sal, with D2.34: leaning in | 0 | NOT BUILT |
| `sal.act.D2.38` | Sal, with D2.38: laughing | 0 | NOT BUILT |
| `sal.act.E2.01` | Sal, with E2.01: he points at the line | 0 | NOT BUILT |
| `sal.act.E5.04` | Sal, with E5.04: he covers the pot with both arms | 0 | NOT BUILT |
| `sal.act.E8.06` | Sal, with E8.06: he puffs | 0 | NOT BUILT |
| `sal.act.G3.04` | Sal, with G3.04: he catches it | 0 | NOT BUILT |
| `sal.act.G3.14` | Sal, with G3.14: he turns his head the other way | 0 | NOT BUILT |
| `sal.act.G4.08` | Sal, with G4.08: sooty, his cigar burning brighter | 0 | NOT BUILT |
| `sal.act.G4.22` | Sal, with G4.22: frosted white, his cigar is out | 0 | NOT BUILT |
| `sal.act.G5.04` | Sal, with G5.04: wiping his eyes | 0 | NOT BUILT |
| `sal.act.G5.07` | Sal, with G5.07: a hand goes to the side of his head | 0 | NOT BUILT |
| `sal.act.G5.13` | Sal, with G5.13: both hands go up to it | 0 | NOT BUILT |
| `sal.act.G5.15` | Sal, with G5.15: he tosses his hair back first | 0 | NOT BUILT |
| `sal.act.H1.04` | Sal, with H1.04: he leans back out of reach | 0 | NOT BUILT |
| `sal.act.H1.10` | Sal, with H1.10: dripping, he has not moved | 0 | NOT BUILT |
| `sal.act.H1.15` | Sal, with H1.15: both hands shielding it | 0 | NOT BUILT |
| `sal.act.H1.16` | Sal, with H1.16: he pulls his head back, the cigar in his teeth | 0 | NOT BUILT |
| `sal.act.H2.02` | Sal, with H2.02: 1st time; he takes the money himself | 0 | NOT BUILT |
| `sal.act.H2.03` | Sal, with H2.03: 2nd time; he takes the money himself | 0 | NOT BUILT |
| `sal.answer.use.lighter.flame.sal` | Sal answers: The player holds the lighter's flame out to Sal's cigar | 0 | NOT BUILT |
| `sal.answer.use.darts.hit.sal` | Sal answers: A dart the player threw reaches Sal | 0 | NOT BUILT |
| `sal.answer.use.ball.head.sal` | Sal answers: The ball bounces off Sal's head | 0 | NOT BUILT |
| `sal.answer.use.ball.hit.sal` | Sal answers: The ball bounces off Sal and he does not catch it (off Sal's head it is use.ball.head.sal) | 0 | NOT BUILT |
| `sal.answer.use.quarters.hit.sal` | Sal answers: Quarters the player threw reach Sal | 0 | NOT BUILT |
| `sal.answer.use.camera.shot.sal` | Sal answers: The camera flashes with Sal nearest the middle of the picture | 0 | NOT BUILT |
| `sal.answer.use.hairspray.spray.sal` | Sal answers: Hairspray lands on Sal | 0 | NOT BUILT |
| `sal.answer.use.hairspray.fire.sal` | Sal answers: The ball of fire reaches Sal. Raised after use.hairspray.fire | 0 | NOT BUILT |
| `sal.answer.use.firecrackers.single.sal` | Sal answers: A single firecracker the player threw goes off at Sal | 0 | NOT BUILT |
| `sal.answer.use.extinguisher.blast.sal` | Sal answers: The extinguisher's blast reaches Sal | 0 | NOT BUILT |
| `sal.answer.use.clippers.sides.sal` | Sal answers: The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair | 0 | NOT BUILT |
| `sal.answer.use.clippers.bald.sal` | Sal answers: The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair | 0 | NOT BUILT |
| `sal.answer.use.clippers.newhair.sal` | Sal answers: The clippers cut a strip of the hair the tonic grew on Sal | 0 | NOT BUILT |
| `sal.answer.use.clippers.skin.sal` | Sal answers: The running clippers touch Sal where he has no hair to cut, and slide off (the bald top of Sal's head is use.clippers.bald.sal) | 0 | NOT BUILT |
| `sal.answer.use.tonic.grow.sal` | Sal answers: The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, and after that whatever the clippers have cut from it | 0 | NOT BUILT |
| `sal.answer.use.tonic.nothing.sal` | Sal answers: The tonic lands on Sal's head while his new hair is whole | 0 | NOT BUILT |
| `sal.answer.hands.slap.sal` | Sal answers: The player's open hand slaps Sal's cheek | 0 | NOT BUILT |
| `sal.answer.hands.fist.sal` | Sal answers: The player swings a fast closed fist at Sal. It does not land | 0 | NOT BUILT |
| `sal.answer.hands.pat.sal` | Sal answers: The player pokes or pats Sal's shoulder, chest or arm | 0 | NOT BUILT |
| `sal.answer.hands.drink.sal` | Sal answers: A drink the player poured or threw lands in Sal's face | 0 | NOT BUILT |
| `sal.answer.hands.hair.sal` | Sal answers: The player's hand touches the hair the tonic grew on Sal | 0 | NOT BUILT |
| `sal.answer.hands.head.sal` | Sal answers: The player's hand pats or rubs Sal's bald head, before the tonic has grown his new hair | 0 | NOT BUILT |
| `sal.answer.hands.peanut.sal` | Sal answers: A peanut the player threw hits Sal | 0 | NOT BUILT |
| `sal.answer.hands.cards.sal` | Sal answers: Cards the player threw hit Sal, and the throw is not a fold | 0 | NOT BUILT |
| `sal.answer.hands.cash.sal` | Sal answers: Money the player threw reaches Sal | 0 | NOT BUILT |
| `sal.answer.hands.throw.sal` | Sal answers: Any other thing the player threw reaches Sal | 0 | NOT BUILT |
| `sal.answer.hands.cutter.sal` | Sal answers: The player holds the cigar cutter to Sal's finger, cigar or toothpick | 0 | NOT BUILT |
| `sal.answer.hands.grab.cigar.sal` | Sal answers: The player takes hold of Sal's cigar | 0 | NOT BUILT |
| `sal.answer.hands.grab.glass.sal` | Sal answers: The player takes hold of Sal's glass | 0 | NOT BUILT |
| `sal.answer.hands.grab.cards.sal` | Sal answers: The player takes hold of Sal's cards | 0 | NOT BUILT |
| `sal.answer.hands.grab.money.sal` | Sal answers: The player takes hold of money in Sal's pile | 0 | NOT BUILT |
| `sal.answer.temper.sal.2` | Sal answers: Sal ends on step 2 of his temper, and the act that took him there got no line of its own | 0 | NOT BUILT |
| `sal.answer.temper.sal.3` | Sal answers: Sal, at the last step, has taken his fine from the money in front of the player | 0 | NOT BUILT |

Count, MEASURED: 14 of 90 rows built with the performances they ask; 76 not.
- `sal.action.shuffle`: not built in this session
- `sal.action.deal-the-draw`: not built in this session
- `sal.action.deal`: one round of four cards is built; the five rounds and the cards themselves are the table's

## 6. The checks of kit/14-FACES.md, section 9, that are about the body

| Check | Number | Label |
| --- | --- | --- |
| Every action of `acting.frequentActions` has at least `acting.actionVariantsMin` performances | 12 of 12 | MEASURED |
| Every action of section 4 exists for Sal | see the full list above: not all | MEASURED: DOES NOT PASS |
| No hand passes through what it holds | | UNKNOWN: the held things are the table's and are not in this file; the hold nodes are |
| Bodies step at `clock.puppetStepHz` | 0 samplers not STEP, 0 keys off the grid | MEASURED |
| Where he looks is not baked in | 0 channels on `neck` or `head` | MEASURED |
| The same input gives the same file | see the two hashes below | MEASURED |

### No clothing through the body, over every step of every action (job 2)

Two measures, both MEASURED on the film level. Every pair reads 0 points through and no gap under -0.001 m in every step of every performance built.

Measure 1, the layer gap: at rest, each point of an inner layer is paired with the point of the outer layer straight
out over it (within 3 cm, the outermost face). In every pose the gap of the pair is read; negative means the inner
point has passed the outer one.

Measure 2, through: in every pose, a watched inner point counts when no face of the outer layer lies over it any more
(5 cm) and a face of the outer layer lies behind it (3 cm).

| Pair | Points watched | Measure 1: worst gap (m), most points past 1 mm, where | Measure 2: deepest (m), most points, where, the point at rest |
| --- | --- | --- | --- |
| sal_body under sal_shirt | 67 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_body under sal_jacket | 40 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_shirt under sal_waistcoat | 264 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_shirt under sal_jacket | 380 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_waistcoat under sal_jacket | 601 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_tie under sal_waistcoat | 7 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_trousers under sal_waistcoat | 84 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_trousers under sal_jacket | 327 | 0.0000, 0, none | 0.0000, 0, none,  |

What these two measures do not see: a finger against a finger; the head and the neck against a hand.
There is no clay under the clothes (only the hands, the wrists and the neck are clay), so a body cannot show
through the trunk's cloth. The waistcoat and the shirt front are cut away round the sleeve's set-in top
(`trunk.bones.armholeClearM`), and the wrist bends past the cuff (`arm.wristBendFromToM`): both mends are in `body.json`.

### A hand or a sleeve inside the trunk or a thigh (a third measure, added Dec 2)

The trunk is taken as a solid from its own outline numbers (`body.json` `trunk.profile`, the outside of the jacket, hem to
top), turned with the spine bones; each thigh as a round bar from hip to knee. The shoulders' own move is not in the solid.
The line of 0.002 m is this file's own (the same as the table's); the kit gives none. All MEASURED.

| Points of | Watched | Deepest in the trunk (m), most points past 2 mm, where | Deepest in a thigh (m), most points, where | Deepest at rest, set in by the build (m) |
| --- | --- | --- | --- | --- |
| the clay hands and the ring | 1580 | 0.0008, 0, sal.action.lean-back.2 | 0.0000, 0, none | 0.0000 |
| the cuffs and the sleeves below the elbow | 996 | 0.0041, 2, sal.action.sip.3 | 0.0000, 0, none | 0.0000 |
| the sleeves above the elbow (deeper than at rest) | 508 | 0.0670, 70, sal.action.sip.3 | 0.0000, 0, none | 0.0978 |

The sleeves are set into the trunk at rest by the build (the last column): his arms hang against his sides and the
sleeve passes into the jacket there. So the lower-sleeve number is not zero even before he moves.

### Against the table (a plain stand-in: a disc of the table's size with the rail; the real table is the table owner's)

| Mesh | Deepest point inside (m) | Most points deeper than 2 mm | Where |
| --- | --- | --- | --- |
| `sal_body` | 0.0000 | 0 | none |
| `sal_jacket` | 0.0016 | 0 | sal.action.fold.2 |
| `sal_shirt` | 0.0000 | 0 | none |
| `sal_waistcoat` | 0.0000 | 0 | none |
| `sal_ring` | 0.0000 | 0 | none |
| `sal_buttons` | 0.0000 | 0 | none |
| `sal_trousers` | 0.0000 | 0 | none |

- The ashtray: its place is `PLACES.ashtray` in `layout.ts`; at his furthest reach the hold point of his right hand stops 0.348 m short of it (MEASURED). He taps the ash towards it, not into it.
- The wrist solve against Blender's own bone places: 0.0 m (MEASURED).

## 7. The cost against budgets.rough

Config `budgets.rough`: 200000 triangles, 100 draw calls, 256 MB of textures (STATED starting numbers).
The kit asks two levels; both are measured. A draw call is counted as one mesh with one material slot.

| File | Triangles | Draw calls | Textures | Share of the triangle budget | Share of the draw calls |
| --- | --- | --- | --- | --- | --- |
| body, film | 29476 | 10 | 0 images, 0 MB | 0.147 | 0.10 |
| head (the head builder's), film | 35568 | 10 | 0 images, 0 MB | 0.178 | 0.10 |
| body, rough | 10068 | 10 | 0 images, 0 MB | 0.050 | 0.10 |
| head (the head builder's), rough | 16587 | 10 | 0 images, 0 MB | 0.083 | 0.10 |
| Sal whole, film | 65044 | 20 | 0 MB | 0.325 | 0.20 |
| Sal whole, rough | 26655 | 20 | 0 MB | 0.133 | 0.20 |

All MEASURED on the files. The files hold plain colours and no texture: the look's materials are put on by name in
the browser, and their texture memory is not in this count (UNKNOWN here). The budget is for the whole scene: the
other two men, the table and the room share it.

## 8. The same input gives the same file

MEASURED: the film file built twice from the same text: sha256 `e24b0b0e64903b3d3d8ec874d80a413d0541cf2494d4b0a6ac750a9a424b4c1f` and `e24b0b0e64903b3d3d8ec874d80a413d0541cf2494d4b0a6ac750a9a424b4c1f`: the same.


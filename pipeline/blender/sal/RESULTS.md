# Sal's body: what was measured

Written by `results.py` from the records of the last build, Dec 2, 2026, 9:44 PM MT. Labels: MEASURED (the build ran it and read the
number), STATED (a file or a person says so), UNKNOWN. Nothing here says a body or a pose is good or finished:
the sheets go to fresh reviewers.

## 1. The body

| Level | Points | Triangles | Meshes | Material slots | Bones | File bytes | Animations in the file |
| --- | --- | --- | --- | --- | --- | --- | --- |
| film | 16400 | 31936 | 10 | 8 | 51 | 4332844 | 143 |
| rough | 5873 | 11184 | 10 | 8 | 51 | 3510052 | 143 |

All MEASURED. The two levels come from one recipe: `density` in `body.json` (film 1.0, rough 0.5).

| Mesh | Slot | Points (film) | Triangles (film) |
| --- | --- | --- | --- |
| `sal_jacket` | `sal_cloth_pinstripe` | 7608 | 14792 |
| `sal_pocket_square` | `sal_cloth_square` | 54 | 104 |
| `sal_waistcoat` | `sal_cloth_pinstripe` | 1700 | 3392 |
| `sal_shirt` | `sal_cloth_shirt` | 2256 | 4488 |
| `sal_tie` | `sal_cloth_tie` | 98 | 192 |
| `sal_trousers` | `sal_cloth_pinstripe` | 1942 | 3768 |
| `sal_buttons` | `sal_button` | 434 | 700 |
| `sal_shoes` | `sal_leather_shoe` | 654 | 1260 |
| `sal_body` | `sal_clay_skin` | 1518 | 2984 |
| `sal_ring` | `sal_metal_ring` | 136 | 256 |

## 2. Sizes, in metres

| What | Number | Label and source |
| --- | --- | --- |
| Standing height | 1.5129 | MEASURED on the build. Asked: config `seat.heightsRelativeToVince.Sal` 0.83 x 1.8 (config `seat.vinceStandingM`) = 1.494 |
| Eyes, standing | 1.389 | MEASURED |
| Across the jacket's sleeves | 0.7858 | MEASURED |
| Across the hands, arms hanging | 0.7892 | MEASURED |
| Trunk depth, standing | 0.4147 | MEASURED |
| Hand, wrist to the tip of the middle finger | 0.2191 | MEASURED |
| Eyes, seated | 1.302 | MEASURED, with `hipAboveSeatM` 0.023 (this file's own number; see section 4) |
| Top of head, seated | 1.4259 | MEASURED |
| Lowest point, seated (soles) | 0.1739 | MEASURED: his soles hang this far above the floor on a seat 0.45 high (config `seat.seatHeightM`) |
| Collar over the head's neck cut | 0.0157 | MEASURED on the head's file at build time |

## 3. The outline against P1

`outline.py`: the width of the silhouette as a share of the height at each twentieth of the height, on a copy of P1
and on the standing stills. All MEASURED. Twentieths 1 to 4 are the head (the head builder's).

```
front P1    0.17 0.18 0.17 0.19 0.37 0.41 0.44 0.48 0.50 0.52 0.53 0.52 0.52 0.47 0.28 0.28 0.27 0.27 0.27 0.33
front build 0.11 0.15 0.15 0.14 0.34 0.41 0.45 0.49 0.51 0.51 0.52 0.50 0.51 0.52 0.29 0.29 0.29 0.29 0.29 0.34
      body's largest gap +0.048 of the height at twentieth 14; mean 0.015
side  P1    0.20 0.22 0.22 0.20 0.20 0.25 0.26 0.28 0.28 0.29 0.29 0.29 0.19 0.16 0.15 0.13 0.13 0.12 0.26 0.25
side  build 0.14 0.18 0.20 0.16 0.18 0.23 0.26 0.27 0.28 0.28 0.28 0.27 0.25 0.16 0.14 0.14 0.13 0.13 0.12 0.23
      body's largest gap -0.138 of the height at twentieth 19; mean 0.021
side, back edge from the skull's upright line, P1    -0.05 -0.07 -0.06 -0.09 -0.13 -0.14 -0.14 -0.14 -0.14 -0.14 -0.14 -0.14 -0.10 -0.09 -0.08 -0.08 -0.09 -0.09 -0.12 -0.13
side, back edge from the skull's upright line, build -0.07 -0.09 -0.06 -0.05 -0.09 -0.12 -0.13 -0.13 -0.13 -0.13 -0.13 -0.13 -0.12 -0.09 -0.08 -0.08 -0.08 -0.08 -0.08 -0.08
      twentieths 5 to 14: largest gap +0.035 at twentieth 5; mean 0.014
side, front edge from the skull's upright line, P1    +0.05 +0.10 +0.12 +0.11 +0.05 +0.10 +0.12 +0.14 +0.15 +0.15 +0.15 +0.14 +0.09 +0.07 +0.06 +0.05 +0.04 +0.04 +0.11 +0.12
side, front edge from the skull's upright line, build +0.07 +0.10 +0.13 +0.11 +0.09 +0.11 +0.13 +0.14 +0.15 +0.15 +0.15 +0.14 +0.13 +0.08 +0.05 +0.05 +0.05 +0.05 +0.05 +0.15
      twentieths 5 to 14: largest gap +0.040 at twentieth 13; mean 0.011
```

The upright line is through the middle of the skull's top twentieth; it stands in for the ear's line.
The side gap at twentieth 19 is P1's shoe and its shadow on the floor. The roundness of the back in the light is
not in this measure: UNKNOWN by number.

### 3b. His proportions as shares, like for like (shares.py): the copy of P1's front figure against the standing front still

Nothing of Sal is scaled to V1 (the ruling B79); his proportions are held against P1, his own sheet. The rules that
read both pictures are at the top of `shares.py`. The neck row is the narrowest row between 0.10 and 0.30 of the height;
the head's width is the widest row above it (mended Dec 2, 7:38 AM MT: the first rule read P1's collar line as the head's
width; found by the head's builder; the ruling B104: the head stays built to F1 and nothing is widened to meet P1).

| Share | P1 | Build | Build minus P1 | Label |
| --- | --- | --- | --- | --- |
| headHeight/standingHeight | 0.1592 | 0.1834 | +0.0242 | MEASURED |
| headWidth/shoulderWidth | 0.5122 | 0.4422 | -0.0700 | MEASURED: MORE THAN 0.05 OFF |
| hand/headHeight | 0.9749 | 0.8453 | -0.1296 | MEASURED: MORE THAN 0.05 OFF |
| hand/standingHeight | 0.1552 | 0.1550 | -0.0002 | MEASURED |
| shoulderWidth/standingHeight | 0.3837 | 0.3879 | +0.0042 | MEASURED |
| headWidth/standingHeight | 0.1965 | 0.1715 | -0.0250 | MEASURED |
| headWidth/headHeight | 1.2343 | 0.9353 | -0.2990 | MEASURED: MORE THAN 0.05 OFF |
| shoulderUnderNeck/standingHeight | 0.3678 | 0.3892 | +0.0214 | MEASURED |
| neckRowShare | 0.1586 | 0.1821 | +0.0235 | MEASURED |
| headWidestRowShare | 0.0886 | 0.0871 | -0.0015 | MEASURED |

Which part sets the shares that are more than 0.05 off: every one of them has the head's width or the head's height in
it, and the head's size is the head builder's (`sal.json`, built to F1): nothing in `body.json` is changed for them. The
shares that are the body's alone, shoulder width and hand over the standing height, are within 0.05. `shoulderUnderNeck`
tells that on the build the neck shows under the head, where on P1 the shoulders start at once: the collar and the
shoulders' slope are `body.json` `collar` and `trunk.profile` (rows 1.13 and up); NOT MENDED here, and the head's height
is in that number too.

## 4. The seated eyes in the view room.v1

Shares of the frame's height from the top. Camera: from config `seat.eyeHeightM` over `layout.ts` `SEATS.You.at`,
straight ahead, 10.1 degrees down (`fit.ts` `FITTED.V1.pitch`), upright angle config `formats.seatFovDegrees`.

| | Top of head | Eye line | Chin | Seated eyes (m) | Label |
| --- | --- | --- | --- | --- | --- |
| hipAboveSeatM 0.1 | 0.239 | 0.287 | 0.361 | 1.379 | MEASURED (worked out with the camera; the top checked on the render) |
| hipAboveSeatM 0.023 | 0.274 | 0.324 | 0.397 | 1.302 | MEASURED (worked out with the camera; the top checked on the render) |
| the copy of V1 | 0.262 | 0.338 | 0.432 | | READ by eye off a grid of fiftieths, about 0.005 either way |

V1's head is 0.170 of the frame from top to chin; the build's is 0.122. The head's size is the head builder's and the
distance is the table's. `body.json` holds `hipAboveSeatM` 0.023 (the lead's ruling B72; STATED). Nothing is scaled; see section 4b.

### 4b. How big he and the table stand in V1 and in the build (frame_v1.py)

Asked by the lead to tell apart: the whole man small in the frame, only his head, or the camera (then the table is
off too). Nothing is scaled. A width is a share of the frame's width, a height or a row a share of its height.
V1 is READ by eye off a grid of hundredths over a copy, about 0.005 either way. The build is at `hipAboveSeatM` 0.023.

| | What | V1 (READ) | Build | V1 over build | How the build's number was got |
| --- | --- | --- | --- | --- | --- |
| a | the jacket's outer edges, at its widest (the sleeves) | 0.255 | 0.2044 | 1.248 | MEASURED on the still: widest row of the man between his chin and the rail, row 0.599, 0.398 to 0.602 |
| a2 | the jacket's outer edges at the shoulder line (row 0.45) | 0.187 | not measured | none | not measured apart: the build is widest at the sleeves too |
| b | head, top to chin | 0.17 | 0.1253 | 1.357 | top MEASURED on the still (0.272), chin WORKED OUT (0.397) |
| c | the head's greatest width (ear to ear) | 0.078 | 0.0632 | 1.234 | MEASURED on the still: widest row of the head above the mouth, row 0.331, 0.468 to 0.532 |
| d_row | the top of the table's rail where it passes in front of him (row) | 0.647 | 0.582 | row: V1 lower by 0.065 | WORKED OUT: the rail's top nearest him (y -0.259, z 0.752) on the centre line; the highest table row that shows beside him on the still is 0.580 |
| d_wide | the table's width in the frame at its widest (the frame's bottom edge cuts the table before its widest row: this is the widest row that shows, so the true number is larger) | 0.865 | 0.6338 | 1.365 | MEASURED on the still: widest row of the table, row 0.899, 0.183 to 0.817 (all of it inside the frame) |
| e_card | one card in his hand, its long edge | 0.086 | 0.0419 | 2.053 | WORKED OUT: a card 0.087 m long, upright at the hold point of his left hand, 1.483 m from the camera |
| e_fan | the fan of cards in his hand, top to bottom | 0.105 | not measured | none | not measured: the stand-in fan of the stills is not the table's cards |
| e_hand | his flat hand on the rail, cuff to the tip of the middle finger (the hand lies towards the camera, so it shows shorter than it is) | 0.102 | 0.1055 | 0.967 | WORKED OUT: his hand 0.2191 m long, flat to the camera at the same distance (so the longest it can show) |
| f_h | his whiskey glass, height | 0.084 | 0.0456 | 1.842 | WORKED OUT: the table's glass (0.085 m high, kinds.ts) at layout.ts glass.Sal, 1.331 m from the camera; the glass is not in the body's still |
| f_w | his whiskey glass, width at the rim | 0.038 | 0.0235 | 1.617 | WORKED OUT: the same glass, 0.078 m across |

What the table says, as numbers only: every thing that is in both stands larger in V1 than in the build, the table
included. The man by 1.234 to 1.357, the table by 1.365 or more, his glass by 1.617 to 1.842, a card by 2.053.
The hand row is not like for like (see its notes).

## 5. The actions

MEASURED on the exported film file, read back: 143 animations, 5863 samplers, 0 not STEP,
0 keys off the grid of 1/15 s (config `clock.puppetStepHz`), 0 channels on `neck` or `head`,
longest 4.867 s, 2436 keys. Keys are written only where a pose changes.

| Performance | What he does | Steps | Seconds | Layer gap (m) | Through: points, deepest (m) | In the table stand-in: points, deepest (m) | Reach short (m) | Wrist moved off its asked place by the trunk rule (m) | Hand in the trunk: points, deepest (m) | Lower sleeve or cuff in the trunk: points, deepest (m) | Upper sleeve deeper in the trunk than at rest: points, deepest (m) | A hand over his chin's line before his face, from the player's eye: left m, steps; right m, steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sal.action.idle-at-the-table.1` | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0173 | 0.0000, 0; 0.0000, 0 |
| `sal.action.idle-at-the-table.2` | idle: takes the cigar out from under it, his palm up at the corner of his mouth, leans across, taps the ash twice towards the ashtray, puts it back, his hand comes away to his right and down | 71 | 4.733 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 52, 0.0709 | 0.0000, 0; 0.1674, 29 |
| `sal.action.idle-at-the-table.3` | idle: shifts his weight and drums his fingers | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0171 | 0.0000, 0; 0.0000, 0 |
| `sal.action.idle-at-the-table.4` | idle: a long deep puff on the cigar (kit/14-FACES.md: "puffs are a face and chest action"): he sits up as he draws, his chest and both shoulders rise high and hold, then he lets it out forward and low; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Slower than his tell (kit/02-SUBJECT.md: "He puffs faster when he is bluffing") | 54 | 3.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 29, 0.0231 | 0.0000, 0; 0.0000, 0 |
| `sal.action.idle-at-the-table.5` | idle: two slow puffs with a turn (kit/14-FACES.md: "puffs are a face and chest action"; "One cigar in the corner of his mouth"): his trunk turns a little and his right shoulder rises with each draw, a long one and a shorter one; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Each draw is held 8 steps or more; in his tell a draw is held 2 (kit/02-SUBJECT.md: "He puffs faster when he is bluffing") | 46 | 3.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0241 | 0.0000, 0; 0.0000, 0 |
| `sal.action.idle-at-the-table.6` | idle: squares the deck (kit/02-SUBJECT.md, His own things: "The cigar, the ashtray, the deck"): lays his cards down, takes the deck from the felt into his left hand, his right hand closes over it and squares it twice, sets it back, takes his cards | 58 | 3.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 61, 0.0723 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-his-cards.1` | lifts the fan and reads it | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0273 | 0.0473, 27; 0.0000, 0 |
| `sal.action.look-at-his-cards.2` | cards flat on the table: cups them and lifts their edge | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 24, 0.0243 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-his-cards.3` | leans back with the fan, a second glance | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 24, 0.0292 | 0.0516, 23; 0.0000, 0 |
| `sal.action.push-a-bet.1` | takes a stack and pushes it over the line | 39 | 2.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0161 | 0.0000, 0; 0.0000, 0 |
| `sal.action.push-a-bet.2` | lifts the chips and tosses them in | 35 | 2.333 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0199 | 0.0000, 0; 0.0000, 0 |
| `sal.action.push-a-bet.3` | pushes two stacks, one after the other | 52 | 3.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0276 | 0.0000, 0; 0.0000, 0 |
| `sal.action.call.1` | sets the chips down short of the line and taps them | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0201 | 0.0000, 0; 0.0000, 0 |
| `sal.action.call.2` | raps the table twice with his knuckles, then pays | 42 | 2.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0235 | 0.0000, 0; 0.0000, 0 |
| `sal.action.call.3` | tosses the chips in without leaning | 39 | 2.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0199 | 0.0000, 0; 0.0000, 0 |
| `sal.action.raise.1` | pushes a stack far over the line and points at it | 46 | 3.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0276 | 0.0000, 0; 0.0000, 0 |
| `sal.action.raise.2` | calls, holds, then pushes more | 55 | 3.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0276 | 0.0000, 0; 0.0000, 0 |
| `sal.action.raise.3` | tosses chips in, then a second handful | 48 | 3.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0199 | 0.0000, 0; 0.0000, 0 |
| `sal.action.fold.1` | flicks the fan onto the discards | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 30, 0.0417 | 0.0000, 0; 0.0000, 0 |
| `sal.action.fold.2` | lays the cards down and shoves them away | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 36, 0.0535 | 0.0000, 0; 0.0000, 0 |
| `sal.action.fold.3` | drops the cards and opens both palms | 38 | 2.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 32, 0.0387 | 0.0000, 0; 0.0000, 0 |
| `sal.action.ask-for-cards.1` | holds up two fingers | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0223 | 0.0000, 0; 0.0735, 16 |
| `sal.action.ask-for-cards.2` | taps the table by his cards twice | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 38, 0.0561 | 0.0000, 0; 0.0000, 0 |
| `sal.action.ask-for-cards.3` | beckons with an open palm | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0276 | 0.0000, 0; 0.0000, 0 |
| `sal.action.pull-in-the-pot.1` | both arms out, rakes it home | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0201 | 0.0000, 0; 0.0000, 0 |
| `sal.action.pull-in-the-pot.2` | one arm, two pulls | 43 | 2.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0311 | 0.0000, 0; 0.0000, 0 |
| `sal.action.pull-in-the-pot.3` | both arms, rakes it home and pats the pile | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0201 | 0.0000, 0; 0.0000, 0 |
| `sal.action.sip.1` | lays his cards down, takes the glass and takes the cigar out, a sip, holds the glass before his chest a moment, puts both back, takes his cards | 60 | 4.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 45, 0.0710 | 0.1380, 17; 0.1374, 14 |
| `sal.action.sip.2` | cigar out, swirls the glass, then a long sip | 72 | 4.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 45, 0.0709 | 0.1380, 25; 0.1374, 13 |
| `sal.action.sip.3` | cigar out, a quick one: the glass up and he throws it back, his trunk going back with it | 42 | 2.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 45, 0.0706 | 0.1388, 10; 0.1374, 11 |
| `sal.action.lean-back.1` | leans back, hands at the table's edge | 42 | 2.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0160 | 0.0000, 0; 0.0000, 0 |
| `sal.action.lean-back.2` | leans back, hands on his belly | 49 | 3.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 20, 0.0187 | 0.0000, 0; 0.0000, 0 |
| `sal.action.lean-back.3` | leans back, his right hand at his lapel | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0219 | 0.0000, 0; 0.0000, 0 |
| `sal.action.laugh.1` | throws himself back and rocks, slaps the table (no shoulder pulse of its own: the scene adds one beat for each pulse of the face, body.json laughBeat; the lead's ruling of Dec 2, 3:04 PM MT) | 43 | 2.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0253 | 0.0000, 0; 0.0000, 0 |
| `sal.action.laugh.2` | doubles over the table and rocks, two slaps (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | 49 | 3.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0247 | 0.0000, 0; 0.0000, 0 |
| `sal.action.laugh.3` | rocks from side to side with his right hand on his belly (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | 39 | 2.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0215 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-the-player.1` | leans in across the table (the body's part; the head is aimed live) | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0163 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-the-player.2` | sits back, his shoulders down, and lays his right hand flat on the felt, palm down, and holds so | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0157 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-the-player.3` | leans in and taps the table | 37 | 2.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 30, 0.0426 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-another-man.1` | turns his chest to the man on his left | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0309 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-another-man.2` | turns his chest to the man on his right | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0369 | 0.0000, 0; 0.0000, 0 |
| `sal.action.look-at-another-man.3` | leans on his right forearm towards the man on his right | 38 | 2.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0393 | 0.0000, 0; 0.0000, 0 |
| `sal.action.deal.1` | Sal's deal: picks up the deck, one round of four cards (left man, player, right man, himself). The round is played five times for five cards each. | 63 | 4.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 50, 0.0733 | 0.0000, 0; 0.0000, 0 |
| `sal.action.deal.2` | Sal's deal, slow: he lays each card down flat in front of each man, then squares the deck | 73 | 4.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 60, 0.0740 | 0.0000, 0; 0.0000, 0 |
| `sal.action.deal.3` | Sal's deal, fast: the deck hand turns to each man and the card is flicked off the top | 57 | 3.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 61, 0.0723 | 0.0000, 0; 0.0000, 0 |
| `sal.action.shuffle.1` | overhand: the deck in his left hand, the right lifts packets off and drops them back, four times, then squares it | 60 | 4.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 60, 0.0729 | 0.0000, 0; 0.0000, 0 |
| `sal.action.shuffle.2` | riffle on the felt, then squared in his hands: two halves under his hands, thumbs lift and let go, he pushes the halves together, takes the deck up into his left hand, his right hand closes over it and squares it twice, and he sets it back | 74 | 4.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 61, 0.0723 | 0.0000, 0; 0.0000, 0 |
| `sal.action.shuffle.3` | a riffle and a cut: he riffles once, lifts the top half out to his right, sets it down and puts the rest on it | 53 | 3.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 36, 0.0404 | 0.0000, 0; 0.0000, 0 |
| `sal.action.deal-the-draw.1` | the draw, flicked: two cards to the man on his left, one to the player, then his own | 62 | 4.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 50, 0.0733 | 0.0000, 0; 0.0000, 0 |
| `sal.action.deal-the-draw.2` | the draw, laid down: one card to the player, two to the man on his right, then his own | 66 | 4.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 50, 0.0740 | 0.0000, 0; 0.0000, 0 |
| `sal.action.deal-the-draw.3` | the draw, off the deck hand: one card each to the left man, the player and the right man, then two of his own | 63 | 4.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 54, 0.0723 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.take-the-deck-up.1` | TRIAL, a piece of the draw (the lead's M83, way B: the draw as a chain of pieces, not one row): his hand takes the deck from the felt up into his left hand. It ends held in deck_hold; the next piece joins it with no step between | 12 | 0.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 50, 0.0723 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.one-card-to-you.1` | TRIAL, a piece of the draw (M83, way B): one card flicked to the player. It begins and ends in deck_hold and draws no step of its start pose | 7 | 0.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 47, 0.0733 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.one-card-to-donnie.1` | TRIAL, a piece of the draw (M83, way B): one card flicked to the man on his left. It begins and ends in deck_hold and draws no step of its start pose | 7 | 0.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 46, 0.0724 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.one-card-to-vince.1` | TRIAL, a piece of the draw (M83, way B): one card flicked to the man on his right (Vince). It begins and ends in deck_hold and draws no step of its start pose | 7 | 0.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 46, 0.0726 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.one-card-to-sal.1` | TRIAL, a piece of the draw (M83, way B): one card flicked to himself (Sal). It begins and ends in deck_hold and draws no step of its start pose | 7 | 0.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 47, 0.0711 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.put-the-deck-down.1` | TRIAL, a piece of the draw (M83, way B): sets the deck back on the felt from deck_hold to table with no lead step. Also used in Sal's row when Sal draws 0 | 12 | 0.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 42, 0.0592 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.sweep-donnie.1` | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps Donnie's old cards to the discard pile, from table to table with no lead step | 15 | 1.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0367 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.sweep-you.1` | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps the player's old cards from the near side of the pot to the discard pile, from table to table with no lead step | 15 | 1.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0364 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.sweep-vince.1` | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps Vince's old cards toward the discard pile, from table to table with no lead step | 15 | 1.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 34, 0.0390 | 0.0000, 0; 0.0000, 0 |
| `sal.trial.draw.sweep-sal.1` | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps Sal's own old cards to the discard pile, from table to table with no lead step | 15 | 1.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0337 | 0.0000, 0; 0.0000, 0 |
| `sal.action.call-the-ante.1` | leans in and pats the felt toward the middle twice with his flat right hand, where the antes go, and holds it there | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0424 | 0.0000, 0; 0.0000, 0 |
| `sal.action.call-the-ante.2` | raps the table twice with his knuckles and opens a palm to the table | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0259 | 0.0000, 0; 0.0000, 0 |
| `sal.action.call-the-ante.3` | his finger goes round the table, from the man on his left to the man on his right | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0261 | 0.0000, 0; 0.0000, 0 |
| `sal.action.ante.1` | pays his own ante (src/game/game.ts `ante_paid`; config game.anteStacks: one stack): pushes one stack over the line with two fingers and taps it once | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0309 | 0.0000, 0; 0.0000, 0 |
| `sal.action.ante.2` | pays his own ante: lifts one stack between thumb and fingers, holds it over the line and lets it fall | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0477 | 0.0000, 0; 0.0000, 0 |
| `sal.action.ante.3` | pays his own ante: takes one stack, sits back and flips it in from where he sits | 31 | 2.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0330 | 0.0000, 0; 0.0000, 0 |
| `sal.action.match-the-keys.1` | matches the keys (kit/02-SUBJECT.md: "each man puts `game.keysMatchStacks` stacks in the middle against the keys"; the config says 5): lays his cards down, takes his stacks in both hands, pushes them over the line together, opens his hands and leaves the stacks there, takes his cards | 42 | 2.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 32, 0.0440 | 0.0000, 0; 0.0000, 0 |
| `sal.action.top-up-his-money.1` | his right hand goes into his jacket, comes out with the notes and lays them on his money | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0209 | 0.0000, 0; 0.0000, 0 |
| `sal.action.show-his-cards.1` | lifts the fan, turns its faces to the table and lays it down | 45 | 3.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0374 | 0.0473, 5; 0.0000, 0 |
| `sal.action.swap-cards.1` | picks cards out of his fan with his right hand and lays them face down on the felt | 47 | 3.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0439 | 0.0473, 8; 0.0092, 2 |
| `sal.action.check.1` | raps the table twice with his knuckles | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0235 | 0.0000, 0; 0.0000, 0 |
| `sal.action.his-tell.1` | his tell (he puffs faster when he is bluffing): the body's share is the small rise of his shoulders with each of four quick puffs; the puff itself is the face's | 37 | 2.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0168 | 0.0000, 0; 0.0000, 0 |
| `sal.action.push-the-pot.1` | to the player: both hands come down at the pile's near edge (0.1675 m from the pot's middle, Sal's side) and press it away from him | 37 | 2.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0189 | 0.0000, 0; 0.0000, 0 |
| `sal.action.push-the-pot.2` | to the man on his left: his right hand stands at the pile's edge on the side away from that man and sweeps it to his left | 38 | 2.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 21, 0.0392 | 0.0000, 0; 0.0000, 0 |
| `sal.action.push-the-pot.3` | to the man on his right: his left hand stands at the pile's edge on the side away from that man and sweeps it to his right | 38 | 2.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 21, 0.0392 | 0.0000, 0; 0.0000, 0 |
| `sal.act.A9.13.1` | laying them down: lifts the fan and lays it on the felt | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0384 | 0.0473, 5; 0.0000, 0 |
| `sal.act.A11.07.1` | he sits back, slow, and holds (the body's part only: which man called is the game's, and where he looks is aimed live) | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0159 | 0.0000, 0; 0.0000, 0 |
| `sal.act.B5.01.1` | he slides the extra back: his right hand, flat on the felt, slides a card away from him | 28 | 1.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0298 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C2.09.1` | while you pour: his right hand beckons twice, palm up, then goes flat, palm down, at his last word | 43 | 2.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0294 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C6.02.1` | he sits up, his shoulders rise and his right hand opens palm up over the table, held (the row names no move of the body; this is the smallest that carries its how: defensive) | 26 | 1.733 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0259 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C6.20.1` | studying the glass: his left hand lifts the glass and turns it, sets it down; his right hand stays on the table (the row asks no hand at his face) | 57 | 3.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 21, 0.0199 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C8.02.1` | in the dark: he leans over the table and his right hand shoots out to the near edge of the pot and stays there (his hand does not reach over the pile, as in E5.04; the pile is not moved by it) | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0311 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C8.04.1` | Donnie is frozen with a hand over the pot: his trunk turns to the man on his right and holds | 28 | 1.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0369 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C9.03.1` | he leans in | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0181 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C11.01.1` | after 5 seconds: a short lean toward the player, held (where he looks is aimed live) | 24 | 1.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0163 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C11.04.1` | he stares back: he leans in over the table and holds, long (the stare is the face's) | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0181 | 0.0000, 0; 0.0000, 0 |
| `sal.act.C11.05.1` | he blinks first: he drops back in his chair and holds (the blink is the face's) | 28 | 1.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0159 | 0.0000, 0; 0.0000, 0 |
| `sal.act.D1.20.1` | Sal and Vince trade a look first: his trunk turns to the man on his left, holds, comes back | 23 | 1.533 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0309 | 0.0000, 0; 0.0000, 0 |
| `sal.act.D1.58.1` | to the man on his right, mouth full: his chest turns to him and his right hand opens palm up over the table (the chewing is the face's) | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0369 | 0.0000, 0; 0.0000, 0 |
| `sal.act.D2.10.1` | a big laugh first: thrown back and rocking, then over the table and a slap (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | 44 | 2.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 26, 0.0249 | 0.0000, 0; 0.0000, 0 |
| `sal.act.D2.34.1` | leaning in: a quick lean over the table, held long | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0181 | 0.0000, 0; 0.0000, 0 |
| `sal.act.D2.38.1` | laughing: rocks over the table four times (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0181 | 0.0000, 0; 0.0000, 0 |
| `sal.act.E2.01.1` | he points at the line: his right forefinger out towards the bet line, two jabs | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0265 | 0.0000, 0; 0.0000, 0 |
| `sal.act.E5.04.1` | he covers the pot with both arms: both arms out, the hands at the near side of the pot, held (his hands do not reach past the pile) | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0189 | 0.0000, 0; 0.0000, 0 |
| `sal.act.E8.06.1` | he puffs: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md; the row asks no hand at his face) | 32 | 2.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0173 | 0.0000, 0; 0.0000, 0 |
| `sal.act.G3.04.1` | he catches it: his right hand goes up open in front of his chest, under his chin's line, closes and comes down in front of him | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 24, 0.0284 | 0.0000, 0; 0.0050, 1 |
| `sal.act.G3.14.1` | he turns the other way: his chest turns to his left, then to his right and holds (the head's own turn is the head builder's) | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0404 | 0.0000, 0; 0.0000, 0 |
| `sal.act.G4.08.1` | sooty: he does not move (the soot and the cigar's glow are the skin's and the room's; a hold in the home pose) | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0152 | 0.0000, 0; 0.0000, 0 |
| `sal.act.G4.22.1` | frosted white: he does not move (the frost and the cigar gone out are the skin's and the room's; a hold in the home pose) | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0152 | 0.0000, 0; 0.0000, 0 |
| `sal.act.G5.04.1` | wiping his eyes: the flat of his right hand goes across in front of his eyes and back | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 42, 0.0743 | 0.0000, 0; 0.3029, 17 |
| `sal.act.G5.07.1` | a hand goes to the side of his head: his right hand goes up round the outside and stands flat beside his head, held | 26 | 1.733 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0243 | 0.0000, 0; 0.3017, 9 |
| `sal.act.G5.13.1` | both hands go up to it: both hands go up round the outside of his head and stand open at the two sides of its top | 32 | 2.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 34, 0.0357 | 0.3015, 9; 0.3015, 9 |
| `sal.act.G5.15.1` | he tosses his hair back first: the body's share is a quick small lean back with the shoulders up; the toss of the head is the face player's | 21 | 1.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0197 | 0.0000, 0; 0.0000, 0 |
| `sal.act.H1.04.1` | he leans back out of reach, and holds: back and to his own left, turned from the fist, shoulders up, his right hand off the table and open | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 35, 0.0405 | 0.0000, 0; 0.0000, 0 |
| `sal.act.H1.10.1` | dripping, he has not moved: a hold in the home pose | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0152 | 0.0000, 0; 0.0000, 0 |
| `sal.act.H1.15.1` | both hands shielding it (the hair, by the row's when and text): both hands go up round the outside of his head and stand open at the two sides of its top, he pulls back a little | 31 | 2.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 26, 0.0291 | 0.2946, 8; 0.2946, 8 |
| `sal.act.H1.16.1` | he pulls his head back, the cigar in his teeth: a quick lean back, held; the head and the cigar are the face player's | 24 | 1.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0159 | 0.0000, 0; 0.0000, 0 |
| `sal.act.H2.02.1` | STAND-IN (the lead, B108): he takes the money himself: his right hand goes out toward the player's money as far as the near edge of the pile, closes and comes back to him; the player's money is 0.443 m beyond his right hand (MEASURED, REACH.md) | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0311 | 0.0000, 0; 0.0000, 0 |
| `sal.act.H2.03.1` | STAND-IN (the lead, B108): 2nd time, he takes the money himself: the same reach, then his hand sets it on his own money and lifts and sets it once more, counting | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0311 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.lighter.flame.sal.1` | he leans in to the flame (the act of line C9.03, 'he leans in': the same move) | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 19, 0.0181 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.darts.hit.sal.1` | he catches the dart in front of his chest (the act of line G3.04, 'he catches it': the same move) | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 24, 0.0284 | 0.0000, 0; 0.0050, 1 |
| `sal.answer.use.ball.head.sal.1` | the ball off his head: he ducks at once, shoulders up, then his right hand goes up round the outside to the top of his head, holds there, and comes back (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G3.09 that follows names no move) | 28 | 1.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0351 | 0.0000, 0; 0.3014, 8 |
| `sal.answer.use.ball.hit.sal.1` | the ball off him, not caught: he jerks back at once and his right hand comes up open before his chest, too late; then he turns after the ball (kit/13-SHOP.md, section 6: 'The man flinches at once') | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 32, 0.0374 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.quarters.hit.sal.1` | quarters reach him: he turns away to his left at once, his right shoulder to them, shoulders up, his cards lifted; he shakes them off, and looks down at the felt (kit/13-SHOP.md, section 6: 'The man flinches at once') | 31 | 2.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 35, 0.0412 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.camera.shot.sal.1` | the flash: he turns one way, then the other (the act of line G3.14, 'he turns his head the other way': the same move) | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 25, 0.0404 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.hairspray.spray.sal.1` | hairspray lands on him: he leans away to his right at once, his face turned from it, his left shoulder up; then his right hand waves the mist off before his chest, twice (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G4.04 that follows is 'outraged, baffled'). the engine names no hand and no side yet (engine_owner_five, Dec 2, 10:44 AM MT), so it is built from the player's seat: the player's right hand, which reaches Sal's own left | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 44, 0.0471 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.hairspray.fire.sal.1` | the ball of fire reaches him: he throws himself back at once, far, shoulders up, his right hand up open before his chest; he comes back slowly (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G4.08 that follows is a hold) | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0266 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.firecrackers.single.sal.1` | a firecracker goes off at him: he jolts at once, shoulders high, both hands off the table; then he bends over the table to look where it went off (kit/13-SHOP.md, section 6: 'The man flinches at once') | 26 | 1.733 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 27, 0.0247 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.extinguisher.blast.sal.1` | the blast reaches him: he turns away to his left at once, his right shoulder into it, hunched, his right arm up before his chest, and holds so while it lasts; he comes back slowly (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G4.22 that follows is a hold) | 34 | 2.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 34, 0.0408 | 0.0000, 0; 0.0137, 1 |
| `sal.answer.use.clippers.sides.sal.1` | a hand goes to the side of his head, round the outside (the act of line G5.07: the same move) | 26 | 1.733 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0243 | 0.0000, 0; 0.3017, 9 |
| `sal.answer.use.clippers.bald.sal.1` | the clippers on his bald top: he jerks down and to his right at once, shoulders up, then sits up with both palms open (kit/13-SHOP.md, section 6: 'The man flinches at once'; section 6: 'they buzz, slide off and leave no mark'; the line G5.08 that follows is 'baffled, loud') | 32 | 2.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 34, 0.0242 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.clippers.newhair.sal.1` | the clippers cut a strip of his new hair: he ducks at once, then both hands go up over the hair, round the outside, and he stays bent over it (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G5.09 that follows is 'real anguish, pleading') | 36 | 2.4 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 26, 0.0280 | 0.3040, 10; 0.3040, 10 |
| `sal.answer.use.clippers.skin.sal.1` | the clippers slide off him: he pulls away to his right at once, his left shoulder up and his cards hand lifted between; then he turns to his left to look at them (kit/13-SHOP.md, section 6: 'The man flinches at once'; 'they buzz, slide off and leave no mark'). the engine names no hand and no side yet (engine_owner_five, Dec 2, 10:44 AM MT), so it is built from the player's seat: the player's right hand, which reaches Sal's own left | 28 | 1.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 18, 0.0252 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.use.tonic.grow.sal.1` | both hands go up to the hair, round the outside (the act of line G5.13: the same move) | 32 | 2.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 34, 0.0357 | 0.3015, 9; 0.3015, 9 |
| `sal.answer.use.tonic.nothing.sal.1` | the tonic on his whole new hair: he hunches under the drops at once, then sits back with his right palm turned up to the player (kit/13-SHOP.md, section 5: 'nothing grows; the man still answers') | 28 | 1.867 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0268 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.slap.sal.1` | a slap on his cheek, built for his own LEFT cheek (the player's right hand): his trunk goes with it at once, to his own right; he holds there, then turns back to the player slowly and a little forward (kit/13-SHOP.md, section 6: 'The man flinches at once'; section 6: 'Light, more insult than injury'; the line H1.01 that follows is 'low, slow, very calm'). the engine names no hand and no side yet (engine_owner_five, Dec 2, 10:44 AM MT), so it is built from the player's seat: the player's right hand, which reaches Sal's own left | 33 | 2.2 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 30, 0.0433 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.fist.sal.1` | a fast fist: he leans back out of reach, back and to his own left, turned from the fist, his right hand off the table and open (the act of line H1.04: the same move; section 6: 'dodged or blocked') | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 35, 0.0405 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.pat.sal.1` | a poke or a pat: he looks to the player, then his right hand comes up off the table and waves it off, twice, and goes back (kit/13-SHOP.md, section 6: 'The gentlest; often only a look'; the line H1.07 that follows is 'gruff, waving it off') | 32 | 2.133 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 28, 0.0452 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.drink.sal.1` | a drink in his face: he holds still (the act of line H1.10, 'dripping, he has not moved': a hold at home) | 19 | 1.267 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0152 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.hair.sal.1` | both hands shield the hair, round the outside (the act of line H1.15: the same move) | 31 | 2.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 26, 0.0291 | 0.2946, 8; 0.2946, 8 |
| `sal.answer.hands.head.sal.1` | a pat or a rub on his bald head: he sinks under the hand at once, then draws back and to his right, out from under it, slowly, and holds there (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line C14.01 that follows is 'very quiet, very slow') | 30 | 2.0 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0311 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.peanut.sal.1` | a peanut hits him: a small start at once, then he hunts: he turns to his left, to his right, and leans in to the player (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line C6.03 that follows is 'outraged, hunting, then finds you') | 37 | 2.467 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 31, 0.0400 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.cards.sal.1` | thrown cards hit him: he jerks back at once, his own cards pulled up to his chest and his right hand up open before it; then he leans in with the right palm turned up over the table (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line C10.07 that follows is 'dry, loud') | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 33, 0.0304 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.cash.sal.1` | thrown money reaches him: a small flinch, then his right hand goes out flat over it, draws it in to his own money, and he sits back with it (kit/13-SHOP.md, section 6: 'Money the player throws at a man is the man's to keep'; the line C10.01 that follows is 'dry, pleased') | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 44, 0.0491 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.throw.sal.1` | any other thrown thing reaches him: he turns his right shoulder back from it at once, his left shoulder up and his cards lifted; then he leans in and looks at the player (kit/13-SHOP.md, section 6: 'The man flinches at once') | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 32, 0.0374 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.cutter.sal.1` | the cutter held to his finger or cigar: he pulls back at once, his right hand closed and drawn up to his chest; then that hand goes out flat and pushes it away (kit/13-SHOP.md, section 6: 'held to a man's finger, cigar or toothpick it stays open, and he pulls back or pushes it away') | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 32, 0.0416 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.grab.cigar.sal.1` | he pulls his head back, the cigar in his teeth (the act of line H1.16: the same move) | 24 | 1.6 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0159 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.grab.glass.sal.1` | the player takes hold of his glass: his left hand closes on the glass and holds on (kit/13-SHOP.md, section 6: 'He holds on, pulls back or covers them') | 31 | 2.067 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0001 | 0, 0.0000 | 21, 0.0199 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.grab.cards.sal.1` | the player takes hold of his cards: he pulls back at once, then turns to his own left with the cards drawn up against his chest, away from the player, and holds on (kit/13-SHOP.md, section 6: 'He holds on, pulls back or covers them') | 27 | 1.8 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0272 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.hands.grab.money.sal.1` | the player takes hold of his money: his right hand comes down on his own money and holds on (kit/13-SHOP.md, section 6: 'He holds on, pulls back or covers them') | 25 | 1.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 17, 0.0156 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.temper.sal.2.1` | he warns: he leans in to the player slowly, shoulders set, raises one finger of his right hand over the table toward the player and marks the warning with it twice, holds, and sits back (kit/13-SHOP.md, section 6: 'Then he warns'; the line H2.01 that follows is 'low, even, a warning') | 40 | 2.667 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 23, 0.0278 | 0.0000, 0; 0.0000, 0 |
| `sal.answer.temper.sal.3.1` | STAND-IN (the lead, B108): he has taken his fine: the reach toward the player's money as far as he can from his chair, and the hand drawn back (the same move as the stand-in of H2.02) | 29 | 1.933 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 0.0000 | 0.0000 | 0, 0.0000 | 0, 0.0000 | 20, 0.0311 | 0.0000, 0; 0.0000, 0 |

Counts, MEASURED, of 143 performances: 0 with a layer fault; 0 with a point 0.002 m or deeper in the table stand-in; 0 with a reach that stops short; 0 where the rule that keeps the sleeves out of the trunk moved a wrist off the place the pose asks (most 0.0000 m); 0 with a hand point deeper than 0.002 m in the trunk; 0 with a lower-sleeve point deeper than 0.002 m in the trunk; 0 with a hand or sleeve point in a thigh.

The last column, MEASURED: from the player's eye (room.v1), the points of a hand that stand before his face: within the
head's half width of his middle line, higher than his chin's line by more than 0.002 m and under the line of the top of
his head (a hand held over his head is not before his face). The number is how far over the chin's line the highest such
point stands, and for how many steps. The chin, the top and the width are read on the head's file at build time.
The line of the top of his head stays in the measure (the lead, B143, Dec 2, 2026, 9:24 AM MT): a hand over his hair is not
before his face. The count by the measure's first form, without that line, is not printed here: it needs a change of the
measure and a build, more than ten minutes (NOT DONE).
22 of 143 performances have such a step: `sal.action.idle-at-the-table.2`, `sal.action.look-at-his-cards.1`, `sal.action.look-at-his-cards.3`, `sal.action.ask-for-cards.1`, `sal.action.sip.1`, `sal.action.sip.2`, `sal.action.sip.3`, `sal.action.show-his-cards.1`, `sal.action.swap-cards.1`, `sal.act.A9.13.1`, `sal.act.G3.04.1`, `sal.act.G5.04.1`, `sal.act.G5.07.1`, `sal.act.G5.13.1`, `sal.act.H1.15.1`, `sal.answer.use.darts.hit.sal.1`, `sal.answer.use.ball.head.sal.1`, `sal.answer.use.extinguisher.blast.sal.1`, `sal.answer.use.clippers.sides.sal.1`, `sal.answer.use.clippers.newhair.sal.1`, `sal.answer.use.tonic.grow.sal.1`, `sal.answer.hands.hair.sal.1`.

### A hand inside his head, in depth (the hand-over's step 5, built Dec 2, 2026)

MEASURED at every step: each point of the clay hands and the ring against the mesh `head` of the head's file (a point is
inside when a line from it crosses the skin an odd number of times; two of three lines decide; the depth is its distance
to the nearest skin). The head stands as the chest carries it, looking straight ahead: where he looks is aimed live by the
game and is not in this measure. The cigar and the eyeballs are not in it. This count is not part of the Counts line above.
The measure tried on two points whose answer is known: {"aPointInTheSkullIsInside": true, "aPointOverTheHeadIsOutside": true, "aPointInTheOpenAir20mmUnderTheChinIsOutside": true}.
0 of 143 performances have a step with a hand point deeper than 0.002 m inside his head.

### One part in another, in depth (the lead's rulings of Dec 2, 2026, 11:00 and 11:12 AM MT)

MEASURED at every step of every performance: the points of one hand in the other hand; the points of the shirt (its
collar), the tie, the waistcoat and the jacket in the mesh `head` of the head's file; the points of the trunk's cloth
(pocket square, lapels, jacket, waistcoat, tie, shirt) in a hand; the stand-in cards of his left hand in the trunk and
across the cloth. A point is inside as in the measure above; the depth is its distance to the nearest face. Crossing
faces are pairs of faces of the two parts that cut each other, counted also where no point is inside. The limit the lead
set is 0.002 m of depth. This count is not part of the Counts line above.
The measure tried on cases whose answer is known (the build stops if one fails): {"aPointInThePalmIsInsideTheHand": true, "aPointOffThePalmIsOutside": true, "aCardLaidThroughThePocketSquareCrossesIt": true, "aCardOverThePocketSquareDoesNot": true, "aPointBehindAFaceOfThePocketSquareCounts": true, "aPointBeforeThatFaceDoesNot": true}.

| What in what | Deepest (m) | Most points deeper than 0.002 m at one step | Most crossing face pairs at one step | Performances over 0.002 m | Deepest in |
| --- | --- | --- | --- | --- | --- |
| hand R in hand L | 0.0008 | 0 | 0 | 0 of 143 | `sal.action.shuffle.1` |
| hand L in hand R | 0.0006 | 0 | 16 | 0 of 143 | `sal.action.shuffle.1` |

The wrist (no number is ruled; the lead, 11:12 AM MT): the record keeps for every performance `wristBendDeg` (the most the
hand bends off the forearm's line) and `forearmTurnDeg` (the least and the most turn of the hand round that line, from the build pose).
MEASURED: the largest bend is 81.8 degrees (`sal.action.deal.1`), the largest turn 166.1 degrees (`sal.answer.use.ball.head.sal.1`).

### A hand before his face: the rows' own words (the lead, B134, Dec 2, 2026, 9:01 AM MT)

The ruling: a row whose own words ask a hand or a thing at his face keeps it; where the words do not ask it, the hand
passes outside the head's half width or under the chin's line, same step count, every other check kept. The words below
are read from `script/lines.json` by this script, word for word. Before: MEASURED Dec 2, 9:04 AM MT, the pushed commit
3348f73's `actions.json` run through this same measure. After: this build.

| Row | Its own words | Do the words ask a hand at his face | Before: left m, steps; right m, steps | Now | What was done |
| --- | --- | --- | --- | --- | --- |
| `sal.action.idle-at-the-table.1` | "idle: a puff on the cigar" (`what` in actions.json; the row in parts/PARTS.json says "Sal: idle at the table"; kit/14-FACES.md: "each man's idle business (Sal with his cigar and ashtray" and "puffs are a face and chest action") | No | 0.0000, 0; 0.2044, 26 (of 44) | 0.0000, 0; 0.0000, 0 (of 44 steps) | the chest and shoulders rise and fall, both hands at home; same 44 steps |
| `sal.action.idle-at-the-table.2` | "idle: takes the cigar out, leans across, taps the ash twice towards the ashtray, puts it back" (`what` in actions.json; the row in parts/PARTS.json says "Sal: idle at the table"; kit/14-FACES.md: "each man's idle business (Sal with his cigar and ashtray" and "puffs are a face and chest action") | Yes: "takes the cigar out", "puts it back" | 0.0000, 0; 0.2044, 16 (of 68) | 0.0000, 0; 0.1674, 29 (of 71 steps) | kept until Dec 2, 2026, 1:07 PM MT; then, at the reviewers' finding A6, the right hand takes the cigar from under it, palm up, at the corner of his mouth, and comes away to his right (71 steps) |
| `sal.act.G5.04.1` | when "You cut Donnie's mullet"; text "Kid, you're gonna want a hat."; act "wiping his eyes"; how "still laughing, short of breath"; to "Donnie" | Yes: "wiping his eyes" | 0.0000, 0; 0.2612, 17 (of 30) | 0.0000, 0; 0.3029, 17 (of 30 steps) | kept as it was |
| `sal.act.G5.07.1` | when "You cut the grey at the sides of Sal's head"; text "That's all I had! That was the whole collection!"; act "a hand goes to the side of his head"; how "outraged, voice climbing"; to "you" | No: "the side of his head" | 0.0000, 0; 0.2603, 12 (of 26) | 0.0000, 0; 0.3017, 9 (of 26 steps) | the hand goes up round the outside (pose act_head_side_out) and stands 0.03 m farther out; same 26 steps; the trunk rule moves no wrist now (was 0.0662 m) |
| `sal.act.G5.13.1` | when "The tonic grows hair on Sal's head"; text "What is that? What's... is that hair? That's hair!"; act "both hands go up to it"; how "a whisper, then a shout"; to "himself" | No: "up to it" is the hair on the top of his head | 0.2608, 3; 0.2608, 3 (of 32) | 0.3015, 9; 0.3015, 9 (of 32 steps) | the hands go up and come down round the outside (pose act_hands_out); same 32 steps; the trunk rule moves no wrist now (was 0.0191 m) |
| `sal.act.H1.15.1` | when "You touch Sal's new hair"; text "New rule. Nobody touches the hair."; act "both hands shielding it"; how "low, slow, dead serious"; to "you" | No: "it" is the hair (when and text) | 0.2554, 12; 0.2554, 12 (of 31) | 0.2946, 8; 0.2946, 8 (of 31 steps) | both hands go up round the outside and stand at the two sides of the top of his head (pose act_shield_hair), not before his mouth; same 31 steps |
| `sal.act.G3.04.1` | when "A dart thrown at Sal"; text "What did I say? I said I'm not the board!"; act "he catches it"; how "loud, vindicated"; to "you" | No | 0.0000, 0; 0.1553, 4 (of 27) | 0.0000, 0; 0.0050, 1 (of 27 steps) | the catch is made in front of his chest, under the chin's line; same 27 steps |
| `sal.act.C6.20.1` | when "It lands in Sal's glass"; text "That is now a three-dollar whiskey with a free peanut."; act "studying the glass"; how "slow, dignified, an appraisal"; to "the table" | No | 0.0000, 0; 0.1822, 13 (of 57) | 0.0000, 0; 0.0000, 0 (of 57 steps) | job 1, 8:43 AM MT: the left hand lifts and turns the glass, the right stays on the table; same 57 steps |
| `sal.act.E8.06.1` | when "Vince calls Sal's bluff out loud"; text "I am not puffing!"; act "he puffs"; how "loud, indignant"; to "Vince" | No | 0.0000, 0; 0.2016, 18 (of 32) | 0.0000, 0; 0.0000, 0 (of 32 steps) | job 1, 8:43 AM MT: the chest and shoulders rise and fall, both hands at home; same 32 steps |

Kept by the ruling's part (a), their numbers in the column above: the three sips (the glass at his mouth is the act; changed Dec 2, 2026, 1:07 PM MT, see the table of the face's share below) and the
card rows whose finger tips stand 0.013 to 0.044 m over the chin's line (look-at-his-cards 1 and 3, ask-for-cards 1,
show-his-cards 1, swap-cards 1, A9.13). The frames of job 1 before and after are in `job1/sal-job1-before-after.jpg`.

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
| `sal.action.shuffle` | Sal: shuffle (at least 3 performances) | 3 | BUILT |
| `sal.action.deal` | Sal: deal (at least 3 performances) | 3 | BUILT |
| `sal.action.deal-the-draw` | Sal: deal the draw (at least 3 performances) | 3 | BUILT |
| `sal.action.call-the-ante` | Sal: call the ante (at least 3 performances) | 3 | BUILT |
| `sal.action.push-the-pot` | Sal: push the pot (at least 3 performances) | 3 | BUILT |
| `sal.action.idle-at-the-table` | Sal: idle at the table | 6 | BUILT |
| `sal.action.top-up-his-money` | Sal: top up his money | 1 | BUILT |
| `sal.action.show-his-cards` | Sal: show his cards | 1 | BUILT |
| `sal.action.swap-cards` | Sal: swap cards | 1 | BUILT |
| `sal.action.check` | Sal: check | 1 | BUILT |
| `sal.action.his-tell` | Sal: his tell | 1 | BUILT |
| `sal.act.A9.13` | Sal, with A9.13: laying them down | 1 | BUILT |
| `sal.act.A11.07` | Sal, with A11.07: to the man who called | 1 | BUILT |
| `sal.act.B5.01` | Sal, with B5.01: before the draw; he slides the extra back | 1 | BUILT |
| `sal.act.C2.09` | Sal, with C2.09: while you pour | 1 | BUILT |
| `sal.act.C6.02` | Sal, with C6.02: also works as the answer to C6.01 | 1 | BUILT |
| `sal.act.C6.20` | Sal, with C6.20: studying the glass | 1 | BUILT |
| `sal.act.C8.02` | Sal, with C8.02: in the dark | 1 | BUILT |
| `sal.act.C8.04` | Sal, with C8.04: Donnie is frozen with a hand over the pot | 1 | BUILT |
| `sal.act.C9.03` | Sal, with C9.03: he leans in | 1 | BUILT |
| `sal.act.C11.01` | Sal, with C11.01: after 5 seconds | 1 | BUILT |
| `sal.act.C11.04` | Sal, with C11.04: 2nd time; he stares back | 1 | BUILT |
| `sal.act.C11.05` | Sal, with C11.05: he blinks first | 1 | BUILT |
| `sal.act.D1.20` | Sal, with D1.20: Sal and Vince trade a look first | 1 | BUILT |
| `sal.act.D1.58` | Sal, with D1.58: mouth full of peanuts | 1 | BUILT |
| `sal.act.D2.10` | Sal, with D2.10: a big laugh first | 1 | BUILT |
| `sal.act.D2.34` | Sal, with D2.34: leaning in | 1 | BUILT |
| `sal.act.D2.38` | Sal, with D2.38: laughing | 1 | BUILT |
| `sal.act.E2.01` | Sal, with E2.01: he points at the line | 1 | BUILT |
| `sal.act.E5.04` | Sal, with E5.04: he covers the pot with both arms | 1 | STAND-IN, not the performance of the act |
| `sal.act.E8.06` | Sal, with E8.06: he puffs | 1 | BUILT |
| `sal.act.G3.04` | Sal, with G3.04: he catches it | 1 | BUILT |
| `sal.act.G3.14` | Sal, with G3.14: he turns his head the other way | 1 | BUILT |
| `sal.act.G4.08` | Sal, with G4.08: sooty, his cigar burning brighter | 1 | HOLD: he holds the home pose and nothing moves. The row's words: when "The fire reaches Sal"; text "I already had a light."; act "sooty, his cigar burning brighter"; how "very quiet, very slow" |
| `sal.act.G4.22` | Sal, with G4.22: frosted white, his cigar is out | 1 | HOLD: he holds the home pose and nothing moves. The row's words: when "The fire extinguisher hits Sal"; text "That was lit."; act "frosted white, his cigar is out"; how "very quiet, very slow" |
| `sal.act.G5.04` | Sal, with G5.04: wiping his eyes | 1 | BUILT |
| `sal.act.G5.07` | Sal, with G5.07: a hand goes to the side of his head | 1 | BUILT |
| `sal.act.G5.13` | Sal, with G5.13: both hands go up to it | 1 | BUILT |
| `sal.act.G5.15` | Sal, with G5.15: he tosses his hair back first | 1 | BUILT |
| `sal.act.H1.04` | Sal, with H1.04: he leans back out of reach | 1 | BUILT |
| `sal.act.H1.10` | Sal, with H1.10: dripping, he has not moved | 1 | HOLD: he holds the home pose and nothing moves. The row's words: when "A drink in Sal's face"; text "Kid, get me a towel... a clean one... forget it."; act "dripping, he has not moved"; how "very quiet, very slow" |
| `sal.act.H1.15` | Sal, with H1.15: both hands shielding it | 1 | BUILT |
| `sal.act.H1.16` | Sal, with H1.16: he pulls his head back, the cigar in his teeth | 1 | BUILT |
| `sal.act.H2.02` | Sal, with H2.02: 1st time; he takes the money himself | 1 | STAND-IN, not the performance of the act |
| `sal.act.H2.03` | Sal, with H2.03: 2nd time; he takes the money himself | 1 | STAND-IN, not the performance of the act |
| `sal.answer.use.lighter.flame.sal` | Sal answers: The player holds the lighter's flame out to Sal's cigar | 1 | BUILT |
| `sal.answer.use.darts.hit.sal` | Sal answers: A dart the player threw reaches Sal | 1 | BUILT |
| `sal.answer.use.ball.head.sal` | Sal answers: The ball bounces off Sal's head | 1 | BUILT |
| `sal.answer.use.ball.hit.sal` | Sal answers: The ball bounces off Sal and he does not catch it (off Sal's head it is use.ball.head.sal) | 1 | BUILT |
| `sal.answer.use.quarters.hit.sal` | Sal answers: Quarters the player threw reach Sal | 1 | BUILT |
| `sal.answer.use.camera.shot.sal` | Sal answers: The camera flashes with Sal nearest the middle of the picture | 1 | BUILT |
| `sal.answer.use.hairspray.spray.sal` | Sal answers: Hairspray lands on Sal | 1 | BUILT |
| `sal.answer.use.hairspray.fire.sal` | Sal answers: The ball of fire reaches Sal. Raised after use.hairspray.fire | 1 | BUILT |
| `sal.answer.use.firecrackers.single.sal` | Sal answers: A single firecracker the player threw goes off at Sal | 1 | BUILT |
| `sal.answer.use.extinguisher.blast.sal` | Sal answers: The extinguisher's blast reaches Sal | 1 | BUILT |
| `sal.answer.use.clippers.sides.sal` | Sal answers: The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair | 1 | BUILT |
| `sal.answer.use.clippers.bald.sal` | Sal answers: The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair | 1 | BUILT |
| `sal.answer.use.clippers.newhair.sal` | Sal answers: The clippers cut a strip of the hair the tonic grew on Sal | 1 | BUILT |
| `sal.answer.use.clippers.skin.sal` | Sal answers: The running clippers touch Sal where he has no hair to cut, and slide off (the bald top of Sal's head is use.clippers.bald.sal) | 1 | BUILT |
| `sal.answer.use.tonic.grow.sal` | Sal answers: The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, and after that whatever the clippers have cut from it | 1 | BUILT |
| `sal.answer.use.tonic.nothing.sal` | Sal answers: The tonic lands on Sal's head while his new hair is whole | 1 | BUILT |
| `sal.answer.hands.slap.sal` | Sal answers: The player's open hand slaps Sal's cheek | 1 | BUILT |
| `sal.answer.hands.fist.sal` | Sal answers: The player swings a fast closed fist at Sal. It does not land | 1 | BUILT |
| `sal.answer.hands.pat.sal` | Sal answers: The player pokes or pats Sal's shoulder, chest or arm | 1 | BUILT |
| `sal.answer.hands.drink.sal` | Sal answers: A drink the player poured or threw lands in Sal's face | 1 | HOLD: he holds the home pose and nothing moves. The row's words: a drink in his face: he holds still (the act of line H1.10, 'dripping, he has not moved': a hold at home) |
| `sal.answer.hands.hair.sal` | Sal answers: The player's hand touches the hair the tonic grew on Sal | 1 | BUILT |
| `sal.answer.hands.head.sal` | Sal answers: The player's hand pats or rubs Sal's bald head, before the tonic has grown his new hair | 1 | BUILT |
| `sal.answer.hands.peanut.sal` | Sal answers: A peanut the player threw hits Sal | 1 | BUILT |
| `sal.answer.hands.cards.sal` | Sal answers: Cards the player threw hit Sal, and the throw is not a fold | 1 | BUILT |
| `sal.answer.hands.cash.sal` | Sal answers: Money the player threw reaches Sal | 1 | BUILT |
| `sal.answer.hands.throw.sal` | Sal answers: Any other thing the player threw reaches Sal | 1 | BUILT |
| `sal.answer.hands.cutter.sal` | Sal answers: The player holds the cigar cutter to Sal's finger, cigar or toothpick | 1 | BUILT |
| `sal.answer.hands.grab.cigar.sal` | Sal answers: The player takes hold of Sal's cigar | 1 | BUILT |
| `sal.answer.hands.grab.glass.sal` | Sal answers: The player takes hold of Sal's glass | 1 | BUILT |
| `sal.answer.hands.grab.cards.sal` | Sal answers: The player takes hold of Sal's cards | 1 | BUILT |
| `sal.answer.hands.grab.money.sal` | Sal answers: The player takes hold of money in Sal's pile | 1 | BUILT |
| `sal.answer.temper.sal.2` | Sal answers: Sal ends on step 2 of his temper, and the act that took him there got no line of its own | 1 | BUILT |
| `sal.answer.temper.sal.3` | Sal answers: Sal, at the last step, has taken his fine from the money in front of the player | 1 | STAND-IN, not the performance of the act |

Count, MEASURED: 86 of 90 rows built with the performances they ask; 4 not, of which 4 are built as a stand-in.
A hold at home counts as built and is counted and named apart (the lead, B143, Dec 2, 2026, 9:24 AM MT):
- actions and acts, 57 rows: 54 built: 51 with a move, 3 holds; 3 stand-ins; 0 not built.
- answers, 33 rows: 32 built: 31 with a move, 1 hold; 1 stand-in; 0 not built.
What a hold is in the file: `HANDOVER.md`, section 5.

THE 33 ANSWERS WERE MADE IN ONE PASS (Dec 2, 2026, 9:21 AM MT) AND NO REVIEWER HAS SEEN THEM. The lead, 9:27 AM MT: they
stay in. Before them the count was 54 of 90 (51 with a move, 3 holds), with 3 stand-ins and 33 not built.
- 10 take the move of their line's act: lighter.flame (C9.03), darts.hit (G3.04), camera.shot (G3.14), clippers.sides
  (G5.07), tonic.grow (G5.13), hands.fist (H1.04), hands.drink (H1.10, a hold), hands.hair (H1.15), grab.cigar (H1.16),
  temper.sal.3 (H2.02, a stand-in).
- 16 share four moves: the flinch back (ball.hit, quarters.hit, hands.peanut, hands.cards, hands.throw); the duck
  (ball.head, clippers.bald, clippers.newhair, tonic.nothing, hands.head); the larger flinch (hairspray.fire,
  firecrackers.single, extinguisher.blast); the flinch to one side (hairspray.spray, clippers.skin, hands.slap).
- 7 have beats of their own: hands.pat, hands.cash, hands.cutter, grab.glass, grab.cards, grab.money, temper.sal.2. Of
  these, hands.cutter and grab.cards hold the pose of grab.cigar (`lean_back`) for other lengths, and hands.pat and
  temper.sal.2 hold one pose (`toward_player`) for other lengths. So the poses that differ are fewer than the beats.
CHANGED Dec 2, 2026, 1:07 PM MT, at the findings of four reviewers (the three lines above say how the answers were
first made): hands.fist (with act H1.04, one move) has a pose of its own, `ans_fist_dodge`; hands.head ends 9 degrees
to the side; hands.cash reaches for the money and draws it in (three poses of its own); temper.sal.2 has its own two
poses, a raised finger and a finger pointed down; hairspray.fire and extinguisher.blast are held 14 steps and come back in 7.
MEASURED on `actions.json`: 33 answers, 33 different lists of beats among them.

- `sal.act.E5.04`: STAND-IN, not the act's performance (the lead, B108): the words are 'he covers the pot with both arms'; built is both hands at the pile's near edge, because his hands do not reach over the pile. One cause with the ashtray, Sal's winning draw, H2.02 and H2.03: his reach
- `sal.act (12 rows that name no move of the body)`: A11.07, C2.09, C6.02, C8.02, C11.01, C11.04, C11.05, D1.58, G3.14, G4.08, G4.22 and H1.10: their words in script/lines.json name a look, a blink, the head, the mouth, a state of the room or of his skin. Built for each on Dec 2, 2026 is the smallest move of the body that carries the row (its own words say which); G4.08, G4.22 and H1.10 are holds in the home pose. The look, the blink, the head and the skin are not this folder's
- `sal.act.H2.02 and sal.act.H2.03`: STAND-INS, not the act's performance (the lead, B108): 'he takes the money himself'; built is a reach of his right hand to the pile's near edge and back, because the player's money is 0.443 m beyond his right hand (MEASURED, REACH.md). One cause with E5.04: his reach
- `sal.answer (33 rows)`: built on Dec 2, 2026, 9:21 AM MT, one performance each, in the order of script/shop_events.json; read this before counting them. 10 take the move of the act of their moment's line of Sal's (kit/13-SHOP.md, section 6: 'An act that both name is done once'): lighter.flame C9.03, darts.hit G3.04, camera.shot G3.14, clippers.sides G5.07, tonic.grow G5.13, hands.fist H1.04, hands.drink H1.10 (a hold), hands.hair H1.15, grab.cigar H1.16, temper.sal.3 H2.02. 23 have no act in words: built is what kit/13-SHOP.md, section 6, says of the man ('The man flinches at once'; 'often only a look'; 'He holds on, pulls back or covers them'; 'he pulls back or pushes it away'), in one pass at first, from four small poses (ans_flinch, ans_flinch_big, ans_flinch_side, ans_duck) and poses already in use, so that 16 rows shared four moves. Since Dec 2, 2026, 10:54 AM MT each of those 16 has a move of its own (the poses ans_duck_deep to ans_slap_back, 33 of them): the first beat is the flinch 'at once', the beats after it lead to the `how` of the line that follows, where the row has one; so the 33 rows are 33 different moves (MEASURED: moveSha in the record). The three rows where the thing comes from a side (hairspray.spray, clippers.skin, hands.slap) are built from the player's seat, the player's right hand, which reaches Sal's own left: the engine names no hand and no side yet (engine_owner_five, 10:44 AM MT). ans_flinch_big and ans_flinch_side are in no performance now. No hand goes to his face in any (0 face steps, MEASURED). No fresh reviewer has seen the 16 new moves. sal.answer.temper.sal.3 is a STAND-IN (the lead, B108): the same move as the stand-in of H2.02. Which performance the game plays for an event, and whether an answer and its line's act are one animation or two, is not built here
- `sal.action.push-the-pot`: to the player, to the left man and to the right man are built; the draw-in when Sal wins, hands beyond the pile, is not: his hand is 0.112 m short at the pile's side and 0.281 m short straight beyond it (MEASURED, lean 22, twist 12, shoulder forward 32), and the pot does not move for his reach
- `sal.action.deal`: one round of four cards is built; the five rounds and the cards themselves are the table's
- `sal.action.deal-the-draw`: three ways of handing cards round are built; how many cards go to whom is the game's

### His hands at the pile (the lead, B108)

When Sal wins, `sal.action.pull-in-the-pot` plays, with his hands at the pile's near edge (0.1675 m from the pot's
middle, on his side). The record gives the step at which the hands meet the edge (`handsMeetThePile`); from there the
pile's own move is the engine's. The same for `sal.action.push-the-pot` and for the stand-in of `sal.act.E5.04`.

| Animation in the file | Step | Seconds | Nodes | Pose |
| --- | --- | --- | --- | --- |
| `sal.action.pull-in-the-pot.1` | 6 | 0.4 | `sal_hold_L`, `sal_hold_R` | `pot_reach` |
| `sal.action.pull-in-the-pot.2` | 6 | 0.4 | `sal_hold_R` | `pot_reach_one` |
| `sal.action.pull-in-the-pot.2` | 19 | 1.2667 | `sal_hold_R` | `pot_reach_one` |
| `sal.action.pull-in-the-pot.3` | 6 | 0.4 | `sal_hold_L`, `sal_hold_R` | `pot_reach` |
| `sal.action.push-the-pot.1` | 11 | 0.7333 | `sal_hold_L`, `sal_hold_R` | `potpush_you_set` |
| `sal.action.push-the-pot.2` | 11 | 0.7333 | `sal_hold_R` | `potpush_left_set` |
| `sal.action.push-the-pot.3` | 11 | 0.7333 | `sal_hold_L` | `potpush_right_set` |
| `sal.act.E5.04.1` | 5 | 0.3333 | `sal_hold_L`, `sal_hold_R` | `pot_reach` |

### The cigar in his hand (the key `cigar` of a performance)

A performance in which his right hand takes the cigar from his mouth has the key `cigar`. `actions.py` writes it from
the beats: the held poses whose right hand holds at `@cigar`. `close`: the fingers close on the cigar; it is the SECOND
step of that held pose, so his trunk and head stand still from the step before (the scene's owner, Dec 2, 2026). `away`: the first
step the hand is away with it. `back`: the hand is back at the mouth (the second step of that pose). `leaves`: the hand leaves again, the cigar stays.
Between `close` and `back` the browser hangs the cigar on `node`. No other performance has the key.

| Animation in the file | Node | close (step, seconds, pose) | away | back | leaves |
| --- | --- | --- | --- | --- | --- |
| `sal.action.idle-at-the-table.2` | `sal_hold_R` | 6, 0.4, `puff_reach` | 12, 0.8, `cigar_out` | 50, 3.3333, `puff_reach` | 57, 3.8, `puff_away` |
| `sal.action.sip.1` | `sal_hold_R` | 10, 0.6667, `glass_grab` | 16, 1.0667, `glass_up` | 43, 2.8667, `glass_grab` | 49, 3.2667, `table` |
| `sal.action.sip.2` | `sal_hold_R` | 10, 0.6667, `glass_grab` | 14, 0.9333, `glass_swirl_a` | 55, 3.6667, `glass_grab` | 61, 4.0667, `table` |
| `sal.action.sip.3` | `sal_hold_R` | 10, 0.6667, `glass_grab` | 14, 0.9333, `glass_up` | 26, 1.7333, `glass_grab` | 31, 2.0667, `table` |

### A hand before his face: the share of its box, and how far over the line of his mouth

MEASURED at every step, from the player's eye (the reviewers' A1 and A6, Dec 2, 2026). `handCoversFaceShare`: the share of the
face's box (the head's width by chin to top) that lies inside the outline round ALL the hand's points, so it is the most it
can be. `handOverMouthLineM`: how far the hand's highest point before his face stands over the line of his mouth (the middle
of the cigar); his cheeks and eyes are over that line. Both are also given at the first step of each held pose
(`handCoversFaceAtHeld`, `handOverMouthLineAtHeld`). The rows where a hand covers more than 0.02 of the box, the most first:

| Animation in the file | Share: left, right | Over the mouth line, m: left, right | Share at each held pose: left; right |
| --- | --- | --- | --- |
| `sal.act.G5.04.1` | 0.0, 0.419 | 0.0, 0.2141 | [0.0, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.388, 0.407, 0.388, 0.0] |
| `sal.action.sip.3` | 0.29, 0.161 | 0.041, 0.0763 | [0.0, 0.0, 0.0, 0.222, 0.279, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.131, 0.0, 0.0, 0.131, 0.0, 0.0] |
| `sal.action.sip.1` | 0.27, 0.173 | 0.041, 0.0763 | [0.0, 0.0, 0.0, 0.222, 0.267, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.131, 0.0, 0.0, 0.0, 0.131, 0.0, 0.0] |
| `sal.action.sip.2` | 0.27, 0.177 | 0.0373, 0.0763 | [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.222, 0.267, 0.222, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.131, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.131, 0.0, 0.0] |
| `sal.action.idle-at-the-table.2` | 0.0, 0.255 | 0.0, 0.0815 | [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.162, 0.008, 0.0, 0.0, 0.0, 0.0, 0.0, 0.008, 0.162, 0.0, 0.0] |
| `sal.act.G5.07.1` | 0.0, 0.055 | 0.0, 0.2098 | [0.0, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.036, 0.0, 0.0] |
| `sal.answer.use.clippers.sides.sal.1` | 0.0, 0.055 | 0.0, 0.2098 | [0.0, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.036, 0.0, 0.0] |
| `sal.action.look-at-his-cards.3` | 0.051, 0.0 | 0.0, 0.0 | [0.0, 0.0, 0.029, 0.0, 0.03, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] |
| `sal.action.look-at-his-cards.1` | 0.042, 0.0 | 0.0, 0.0 | [0.0, 0.0, 0.026, 0.03, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] |
| `sal.action.show-his-cards.1` | 0.042, 0.0 | 0.0, 0.0 | [0.0, 0.026, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.0, 0.0] |
| `sal.action.swap-cards.1` | 0.042, 0.003 | 0.0, 0.0 | [0.0, 0.026, 0.001, 0.0, 0.001, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] |
| `sal.act.A9.13.1` | 0.042, 0.0 | 0.0, 0.0 | [0.0, 0.026, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.0] |
| `sal.answer.use.ball.head.sal.1` | 0.0, 0.04 | 0.0, 0.2095 | [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.04, 0.0, 0.0] |
| `sal.act.G5.13.1` | 0.031, 0.03 | 0.2096, 0.2096 | [0.0, 0.0, 0.0, 0.031, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.03, 0.0, 0.0, 0.0] |
| `sal.answer.use.tonic.grow.sal.1` | 0.031, 0.03 | 0.2096, 0.2096 | [0.0, 0.0, 0.0, 0.031, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.03, 0.0, 0.0, 0.0] |
| `sal.answer.use.clippers.newhair.sal.1` | 0.029, 0.028 | 0.2218, 0.2218 | [0.0, 0.0, 0.0, 0.0, 0.029, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.0, 0.0, 0.028, 0.0, 0.0, 0.0] |
| `sal.action.ask-for-cards.1` | 0.0, 0.027 | 0.0, 0.0 | [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]; [0.0, 0.0, 0.015, 0.027, 0.0, 0.0] |

### Which asked action a performance shows (the key `shows`)

Every performance has the key `shows`: the words of the game's own lists (`src/scenes/sal/character.ts`, `business`; and the puppet's actions "ante" and "match the keys", asked at `ante_paid` and `keys_matched`) that it
shows, or `[]`. The scene picks by the word, never by a number. The rows that show one:

| Animation in the file | shows | Steps | Seconds | moveSha |
| --- | --- | --- | --- | --- |
| `sal.action.idle-at-the-table.1` | puff his cigar | 44 | 2.933 | `65393c6b7e92` |
| `sal.action.idle-at-the-table.4` | puff his cigar | 54 | 3.6 | `be3d6252080f` |
| `sal.action.idle-at-the-table.5` | puff his cigar | 46 | 3.067 | `48506ecc1a3d` |
| `sal.action.idle-at-the-table.6` | square the deck | 58 | 3.867 | `b66b04801d3a` |
| `sal.action.sip.1` | sip | 60 | 4.0 | `53eebeb35315` |
| `sal.action.sip.2` | sip | 72 | 4.8 | `a08a4c2cd65c` |
| `sal.action.sip.3` | sip | 42 | 2.8 | `50e43ce644cf` |
| `sal.action.lean-back.1` | lean back | 42 | 2.8 | `191a3e6828e5` |
| `sal.action.lean-back.2` | lean back | 49 | 3.267 | `b13af6e531d1` |
| `sal.action.lean-back.3` | lean back | 44 | 2.933 | `626ff0eb1b34` |
| `sal.action.ante.1` | ante | 33 | 2.2 | `4e287e128c88` |
| `sal.action.ante.2` | ante | 33 | 2.2 | `017e22671285` |
| `sal.action.ante.3` | ante | 31 | 2.067 | `d53b90f4e070` |
| `sal.action.match-the-keys.1` | match the keys | 42 | 2.8 | `314f9200042e` |
MEASURED: 14 of 143 rows show an asked action; the others have `[]`.

### SEEN on the action sheets, with the frames (no judgement)

- Seen on the sheets of the second builder (8:09 AM MT): in `sal.act.C6.20.1` and `sal.act.E8.06.1` the right hand stood
  before his mouth, his nose and the lower half of his glasses. Both rows are mended and measured now (the table above).
- `sal.action.idle-at-the-table.2`, `sal.act.G5.04.1` and the three sips: a hand stands before his face for the steps the
  table above gives; kept, because the rows' own words ask it (B134).
- `sal.act.G5.07.1`, step 7 (`act_head_side`), sheet 8: the hand stands beside and over the side of his head, with a gap
  between hand and head on the picture. `sal.act.G5.13.1` and `sal.act.H1.15.1`, step 10: both hands stand over the top of
  his head, palms in.
- `sal.act.H2.02.1` and `sal.act.H2.03.1` (stand-ins), step 5 (`fine_reach`): his right hand flat on the felt on his own
  side, short of the player's money.
- `sal.act.E5.04.1`, step 5 (`pot_reach`): both hands at the pile's near edge, not over the pile.

### The cards that leave his hand (Decision B97)

The deal stands as built: a card leaves his right hand over his own side of the felt and the game moves it to the
seat. For the scene to start the card's way there, the record of the build (`record.seated.film.json`, key
`actions.performances[].cardLeaves`) gives for each card the step on the grid at which the hand reaches the pose
that lets it go, and the node it leaves from. No place is written: the place is the node's, at that step.
A step is 4 ticks of the engine's 60 a second. Cards count from 0 in the order dealt. Seats carry the engine's names.

| Animation in the file | Seats dealt | Card | Step | Seconds | Node | To | Pose |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `sal.action.deal.1` | 4 | 0 | 17 | 1.1333 | `sal_hold_R` | Donnie | `deal_to_left` |
| `sal.action.deal.1` | 4 | 1 | 24 | 1.6 | `sal_hold_R` | You | `deal_to_player` |
| `sal.action.deal.1` | 4 | 2 | 31 | 2.0667 | `sal_hold_R` | Vince | `deal_to_right` |
| `sal.action.deal.1` | 4 | 3 | 38 | 2.5333 | `sal_hold_R` | Sal | `deal_to_self` |
| `sal.action.deal.2` | 4 | 0 | 16 | 1.0667 | `sal_hold_R` | Donnie | `deal_lay_left` |
| `sal.action.deal.2` | 4 | 1 | 24 | 1.6 | `sal_hold_R` | You | `deal_lay_player` |
| `sal.action.deal.2` | 4 | 2 | 32 | 2.1333 | `sal_hold_R` | Vince | `deal_lay_right` |
| `sal.action.deal.2` | 4 | 3 | 40 | 2.6667 | `sal_hold_R` | Sal | `deal_lay_self` |
| `sal.action.deal.3` | 4 | 0 | 13 | 0.8667 | `sal_hold_R` | Donnie | `deal_spin_left` |
| `sal.action.deal.3` | 4 | 1 | 18 | 1.2 | `sal_hold_R` | You | `deal_spin_player` |
| `sal.action.deal.3` | 4 | 2 | 23 | 1.5333 | `sal_hold_R` | Vince | `deal_spin_right` |
| `sal.action.deal.3` | 4 | 3 | 28 | 1.8667 | `sal_hold_R` | Sal | `deal_spin_self` |
| `sal.action.deal-the-draw.1` | 3 | 0 | 15 | 1.0 | `sal_hold_R` | Donnie | `deal_to_left` |
| `sal.action.deal-the-draw.1` | 3 | 1 | 22 | 1.4667 | `sal_hold_R` | Donnie | `deal_to_left` |
| `sal.action.deal-the-draw.1` | 3 | 2 | 30 | 2.0 | `sal_hold_R` | You | `deal_to_player` |
| `sal.action.deal-the-draw.1` | 3 | 3 | 38 | 2.5333 | `sal_hold_R` | Sal | `deal_to_self` |
| `sal.action.deal-the-draw.2` | 3 | 0 | 15 | 1.0 | `sal_hold_R` | You | `deal_lay_player` |
| `sal.action.deal-the-draw.2` | 3 | 1 | 24 | 1.6 | `sal_hold_R` | Vince | `deal_lay_right` |
| `sal.action.deal-the-draw.2` | 3 | 2 | 32 | 2.1333 | `sal_hold_R` | Vince | `deal_lay_right` |
| `sal.action.deal-the-draw.2` | 3 | 3 | 41 | 2.7333 | `sal_hold_R` | Sal | `deal_lay_self` |
| `sal.action.deal-the-draw.3` | 4 | 0 | 14 | 0.9333 | `sal_hold_R` | Donnie | `deal_spin_left` |
| `sal.action.deal-the-draw.3` | 4 | 1 | 21 | 1.4 | `sal_hold_R` | You | `deal_spin_player` |
| `sal.action.deal-the-draw.3` | 4 | 2 | 28 | 1.8667 | `sal_hold_R` | Vince | `deal_spin_right` |
| `sal.action.deal-the-draw.3` | 4 | 3 | 35 | 2.3333 | `sal_hold_R` | Sal | `deal_spin_self` |
| `sal.action.deal-the-draw.3` | 4 | 4 | 40 | 2.6667 | `sal_hold_R` | Sal | `deal_spin_self` |
| `sal.trial.draw.one-card-to-you.1` | 1 | 0 | 1 | 0.0667 | `sal_hold_R` | You | `deal_to_player` |
| `sal.trial.draw.one-card-to-donnie.1` | 1 | 0 | 1 | 0.0667 | `sal_hold_R` | Donnie | `deal_to_left` |
| `sal.trial.draw.one-card-to-vince.1` | 1 | 0 | 1 | 0.0667 | `sal_hold_R` | Vince | `deal_to_right` |
| `sal.trial.draw.one-card-to-sal.1` | 1 | 0 | 1 | 0.0667 | `sal_hold_R` | Sal | `deal_to_self` |

MEASURED from the beats of `actions.json` at build time. A man who is out gets no card: the list is then shorter and
the performance still plays his card's beat; cutting that beat is not built (STATED).

### The deal's round (the lead, B112 and B133, Dec 2, 2026, 8:57 and 9:01 AM MT)

A full deal is five rounds of one card to each man. Each `sal.action.deal` performance in the file is one round of four
cards with its way in and its way out. For the game to play the round five times and the ways once, the record carries,
beside `cardLeaves` (whose shape is not changed), the key `round`. The steps `firstStep` to `endStep` less one are the
round; the pose at `endStep` is the pose at `firstStep` (the build stops if it is not), so the round can be played again
from `firstStep`. No performance in the file loops by itself: the looping is the game's to do, and it is not built here.

| Animation in the file | Whole length: steps, seconds | Round: first step, end step, steps, seconds | Five rounds with the ways in and out once: steps, seconds |
| --- | --- | --- | --- |
| `sal.action.deal.1` | 63, 4.2 | 12, 42, 30, 2.0 | 183, 12.2 |
| `sal.action.deal.2` | 73, 4.867 | 12, 53, 41, 2.7333 | 237, 15.8 |
| `sal.action.deal.3` | 57, 3.8 | 10, 31, 21, 1.4 | 141, 9.4 |

MEASURED from the beats at build time. The three `sal.action.deal-the-draw` performances have their `cardLeaves` rows and no
`round`: a draw is dealt once.

### The pot and the dealt card: the engine's owner's answer

From `/root/engine_owner_three`, Dec 2, 2026, 7:30 AM MT, read by it in the code on `agent/core`, so STATED here:

- The pot: room x 0, z 0, on the felt (felt top y 0.74). The pale disc under it has radius 0.125 m; the ring of the line 0.16 m.
- A banded stack is 0.134 by 0.006 by 0.063 m; a roll is 0.054 m across and 0.066 m high.
- The pot is a loose heap. Smallest (one stack): farthest corner 0.0740 m from the middle. After the four antes: 0.1052 m.
  Largest: no corner farther than 0.1675 m from the middle. Its height in a real hand: UNKNOWN.
- Money of the player's that lies past the line becomes the pot's where it lies, so a pot thing can lie anywhere inside radius 0.16 m.
- A dealt card's way today starts at the deck's place on the felt (room x -0.027, z -0.367), not at his hand: card n starts
  10 ticks after card n - 1, from the tick of the game's event `deal_done`. Draw cards: card n starts (n + 2) * 6 ticks after it is asked.
- No code reads a list of leaving steps today. The card starting at the node of his hand is a change in the folder of the table,
  which is the engine's owner's (the lead's ruling B100).

What is built to it, MEASURED: in the three performances of `sal.action.push-the-pot` the hands stand 0.1675 m from the
pot's middle, on the side away from the man the pot goes to. To the player both hands press from 0.1675 m to 0.16 m
(0.0075 m of way; at 0.15 m they are 0.006 m short). To a side man one hand stands at the point of that edge 50 degrees
round towards Sal (at 30 degrees it is 0.031 m short, straight to the side 0.114 m short) and sweeps 0.088 m across.
The three limits of these reaches are this folder's own numbers, not the kit's or the config's (STATED: no key for a
lean, a twist of the trunk or a shoulder's reach was found in `config/showcase.json` or `kit/`; `faces.live.shoulderMaxDegrees`
20 is the face player's turn of the shoulders to a look, another thing): lean 22 degrees is the most at which no point
lies 0.002 m in the table stand-in under the rail rule (MEASURED when it was set, commit 4672fbb); twist 12 and shoulder
forward 32 degrees are the largest numbers used in a pose, with no check that limits them.
How far short he is of the pile's far edge, of its middle from above and of the player's money, and what a move of the
hips or more lean would give: `REACH.md`, written by `reach_measure.py` (the lead, B108). No target is moved.
When Sal himself wins, hands beyond the pile: NOT BUILT. One hand, lean 22, twist 12, shoulder forward 32 degrees: 0.112 m
short at the pile's side, 0.225 m short half way round, 0.281 m short straight beyond. Both hands: 0.157, 0.238 and 0.282 m.
The pot does not move for his reach; the lead rules.

### What the faces' owner asked of the body (src/faces/CONTRACT.md on `agent/faces`, section 10, request 10)

| Asked | What the file gives | Label |
| --- | --- | --- |
| (a) `sal_head_mount` under the bone `head`, at the head file's origin, with the head file's axes | under `head`, at [0.0, 1.302, 0.125] in the file at rest; its axes differ from the file's (+x his left, +y up, +z the way he faces) by at most 0.0; ITS SCALE in the file is [1.18, 1.18, 1.18] (`body.json` `headMount.scale`, the lead's B258: the head hangs under it at scale 1 and is drawn that much larger; the head's files keep their bytes). The body is built round the head file's origin: the head's top, cut and collar are measured from it | MEASURED |
| (b) `sal_hold_L` under the hand | under `hand_L`, at [0.3106, 0.4947, 0.0495] at rest | MEASURED |
| (b) `sal_hold_R` under the hand | under `hand_R`, at [-0.3106, 0.4947, 0.0495] at rest | MEASURED |
| (b) which point of a held thing sits at the hold node | the middle of the grip: 0.07 m from the wrist along the fingers, 0.03 m off the palm (`actions.json` `rules.holdPointM`). For the cigar, at the frame the fingers close (pose `puff_reach`), the node stands 0.1125 m from its mouth end and 0.062 m from its middle; both places are read from the head file at build time (MEASURED on the head file at build time). So the cigar must keep its place and turn when the hand takes it (the contract's first way); with `atTheHold` its mouth end would jump 0.1125 m | MEASURED |
| (c) the action writes `neck` and `head` every drawn frame | it cannot: the file has 0 channels on `neck` or `head` (kit/14-FACES.md section 9 and the lead's word of 7:28); `applyBody` keeps the pose it is given | MEASURED |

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
| sal_body under sal_shirt | 55 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_body under sal_jacket | 45 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_shirt under sal_waistcoat | 261 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_shirt under sal_jacket | 612 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_waistcoat under sal_jacket | 542 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_tie under sal_waistcoat | 9 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_trousers under sal_waistcoat | 84 | 0.0000, 0, none | 0.0000, 0, none,  |
| sal_trousers under sal_jacket | 297 | 0.0000, 0, none | 0.0000, 0, none,  |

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
| the clay hands and the ring | 1580 | 0.0001, 0, sal.answer.hands.grab.glass.sal.1 | 0.0000, 0, none | 0.0000 |
| the cuffs and the sleeves below the elbow | 1052 | 0.0000, 0, none | 0.0000, 0, none | 0.0000 |
| the sleeves above the elbow (deeper than at rest) | 564 | 0.0743, 61, sal.act.G5.04.1 | 0.0000, 0, none | 0.0666 |

The sleeves are set into the trunk at rest by the build (the last column): his arms hang against his sides and the
sleeve passes into the jacket there. So the lower-sleeve number is not zero even before he moves.

### Against the table (a plain stand-in: a disc of the table's size with the rail; the real table is the table owner's)

| Mesh | Deepest point inside (m) | Most points deeper than 2 mm | Where |
| --- | --- | --- | --- |
| `sal_body` | 0.0000 | 0 | none |
| `sal_jacket` | 0.0000 | 0 | none |
| `sal_shirt` | 0.0000 | 0 | none |
| `sal_waistcoat` | 0.0000 | 0 | none |
| `sal_ring` | 0.0000 | 0 | none |
| `sal_buttons` | 0.0000 | 0 | none |
| `sal_trousers` | 0.0000 | 0 | none |

- The ashtray: its place is `PLACES.ashtray` in `layout.ts`; at his furthest reach the hold point of his right hand stops 0.348 m short of it (MEASURED). He taps the ash towards it, not into it.
- The wrist solve against Blender's own bone places: 1e-06 m (MEASURED).

## 7. The cost against budgets.rough

Config `budgets.rough`: 200000 triangles, 100 draw calls, 256 MB of textures (STATED starting numbers).
The kit asks two levels; both are measured. A draw call is counted as one mesh with one material slot.

| File | Triangles | Draw calls | Textures | Share of the triangle budget | Share of the draw calls |
| --- | --- | --- | --- | --- | --- |
| body, film | 31936 | 10 | 0 images, 0 MB | 0.160 | 0.10 |
| head (the head builder's), film | 35568 | 10 | 0 images, 0 MB | 0.178 | 0.10 |
| body, rough | 11184 | 10 | 0 images, 0 MB | 0.056 | 0.10 |
| head (the head builder's), rough | 16589 | 10 | 0 images, 0 MB | 0.083 | 0.10 |
| Sal whole, film | 67504 | 20 | 0 MB | 0.338 | 0.20 |
| Sal whole, rough | 27773 | 20 | 0 MB | 0.139 | 0.20 |

All MEASURED on the files. The files hold plain colours and no texture: the look's materials are put on by name in
the browser, and their texture memory is not in this count (UNKNOWN here). The budget is for the whole scene: the
other two men, the table and the room share it.

## 8. The same input gives the same file

MEASURED: the film file built twice from the same text: sha256 `79f1d73be81c8e85945fd4bd71ebb308d5e3db464467944d538ccb423f4c2579` and `79f1d73be81c8e85945fd4bd71ebb308d5e3db464467944d538ccb423f4c2579`: the same.


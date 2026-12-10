# The fan's hand at the look, against H5 turned left for right: bars as words, then the read

Written by `hands_unit_twentyfive`. Mine, not in force: no bar here is a bar of the build until the lead says so.
Scripted hands alone. Page reads and reads of the model only. No picture is kept in the repo (the stills show the men).

## What was read

- Ours: take `hand.whole`, seed 1987, the eyes' view, 2720 by 1530, film tier, frame 1500 (the right hand holds the fan
  up to look; the cuff's read is steady over frames 1500 to 1900). Crop (1700,560), 1020 by 770.
- The approved picture: a copy of H5 in `/tmp`, turned left for right (H5's fan is in the left hand, the script's is in
  the right, and picture T, not H5, says where things are: kit/00-README.md line 52). Crop (1700,760), 1020 by 770.
- The front card is the card that lies on top of the fan. Its length on the page is reckoned from its two corner marks
  (they stand 0.40 of the length from the middle): H5 281 px, ours 198 px. The cuff's across: H5 248 px, ours 302 px.
- Boxes are set by eye. The lower edge of H5's thumb lies on shaded skin, so it is set by the fall of the light, by eye.

## The bars, as words

- (FH1) The thumb's tip rests on the front card's face at half or more of the card's length from its lower end.
- (FH2) The thumb comes onto the front card over the card's long side, not over its short lower end.
- (FH3) Below the fan at most one fingertip shows a nail.
- (FH4) The hand's skin on show is no more than 1.5 of the front card's length squared.
- (FH5) The thumb's thickness is 0.25 to 0.38 of the front card's length.
- (FH6) The lit skin's hue is within 5 degrees of H5's and its saturation within 0.10.
- (FH7) The lit skin's light, the 90th of 100, is 0.70 to 1.10 of the cards' white.
- (FH8) The lit skin's middle is 4 times or more the shaded skin's middle.
- (FH9) The cuff's and the sleeve's middle light are each 0.15 to 0.25 of the cards' white, and the cloth's saturation
  is 0.30 or less.
- (FH10) Nothing else moves: the rest pose, every hold of a mouse, a controller and a tracked hand, every bar in force.

## The read (MEASURED on the two pages unless said)

| row | H5 turned | ours, film, frame 1500 | bar | whose |
|---|---|---|---|---|
| (FH1) thumb's tip up the front card | 0.74 | 0.33 | NOT MET | the fan's hold (`src/hands/grips.ts`, FAN_HOLD) |
| (FH1) thumb's tip across the front card | 0.83 | 0.58 | said only | the same |
| (FH2) the side the thumb comes over | the long side | the short lower end | NOT MET | the same |
| (FH3) fingertips with a nail below the fan | 1 | 3 | NOT MET | the same (already named: three tips in the air) |
| (FH4) skin on show over the card's length squared | 0.93 (73,828 px) | 2.74 (107,513 px) | NOT MET | the same, and the field (below) |
| skin on show over the cuff's across squared | 1.20 | 1.18 | said only | |
| (FH5) thumb's thickness over the card's length | 0.28 to 0.35 (80 to 97 px) | 0.29 to 0.31 (57.0 to 61.5 px) | MET | the model |
| thumb's thickness over the cuff's across | 0.32 to 0.39 | 0.19 to 0.20 | said only | the field (below) |
| the front card's length over the cuff's across | 1.13 | 0.66 | said only | the table's card, the camera's field |
| (FH6) lit skin, hue and saturation | 16 deg, 0.41 | 18 deg, 0.47 | MET | |
| (FH7) lit skin, the 90th over the cards' white | 0.919 | 0.516 | NOT MET | the light, `config/look.json` (not mine) |
| lit skin, the middle over the cards' white | 0.645 | 0.448 | said only | the same |
| (FH8) lit middle over shaded middle | 10.1 (0.645 over 0.064) | 1.37 (0.448 over 0.326) | NOT MET | the hold (no card stands over the palm) and the light |
| (FH9) cuff's middle over the cards' white | 0.200 | 0.078 | NOT MET | the cloth's colour in `config/look.json` and the light (not mine) |
| (FH9) sleeve's middle over the cards' white | 0.198 | 0.055 | NOT MET | the same |
| (FH9) cloth's saturation, cuff and sleeve | 0.24, 0.24 | 0.38, 0.37 | NOT MET | the same |
| cloth's hue, cuff and sleeve | 224, 227 deg | 223, 224 deg | said only | |
| the cards' white, linear | 0.545 | 0.607 | said only | |

The model (MEASURED off `public/models/hands/right-hand.film.glb`): the cuff is 88.2 to 91.2 mm across by 63.7 to
66.9 mm over its first 52 mm. STATED by `pipeline/blender/hands/build_hands.py` line 203: the thumb's radii run 14.8,
13.2, 11.0, 9.6 mm across. By a sum from a card 88.9 mm long: H5's thumb is 25 to 31 mm thick, ours 25.6 to 27.6 mm.

The field (a sum, STATED by the code: the eyes' field is 70 degrees upright by Decision B29, `src/capture/views.ts`
lines 43 to 48): the fan stands 30 degrees off the sight line and the cuff 44 degrees off it, both 0.50 m from the eye. A
flat picture draws a thing at 44 degrees 1.2 times larger across and 1.46 times larger along the line from the middle
than the same thing at 30 degrees. H5's field is UNKNOWN. The camera's field is not mine.

## What follows

- The model's thickness meets its bar; no build of the model follows.
- (FH1), (FH2), (FH3), (FH4) and the hold's half of (FH8) are one cause: where the fan lies in the hand (FAN_HOLD) and
  how the last three fingers curl in that hold. In H5 the fan covers the fingers and the palm and the thumb lies over
  the cards' long side; in ours the fan stands above the hand, the palm is bare and three fingers curl in the air below
  it. A mend is a build of a hold. B5649 stops it ("You build no hold"), and the look's pose is shared with the mouse
  (`src/hands/sources/mouse.ts` line 449; B5378 (4)). So no build is made. The rows go on the NOT MET list by name.
- (FH7), (FH9) and the light's half of (FH8) are numbers in `config/look.json` and the light. They are said here and
  not edited (rule 9).

# Where the model hand's size came from, and what a headset gives as joints: the READ. 07:06 MT Dec 11
The lead's B6238 (3). Paper only; no size changed, no src line changed. Forecast: MODEL_HAND_SIZE_FORECAST.md,
pushed before this read. BY FILE is not MEASURED.

## 1. Where the size is kept (BY FILE)
- src/hands/skeleton.ts lines 12 to 58, HAND: the hand's lengths as numbers, "One marked place for them".
  Knuckle row 72 mm from the wrist (knuckleZ); finger bones index 28, 18, 16 mm (62); middle 34, 21, 18 (73);
  ring 28, 18, 15.5; little 19, 12, 9.5; thumb 30, 24, 25.5; the fingertip's round 9.5 mm.
  BY SUM, flat: wrist joint to the middle finger's end joint 145.6 mm (my earlier 145.3 was read in a pose);
  with the round 155 mm. Across the knuckles' joints, index to little: 72.5 mm; the clay's knuckle row 92 mm
  (pipeline/blender/hands/README.md line 55, STATED there).
- pipeline/blender/hands/build_hands.py line 138 on: the same numbers written a second time for the built files
  ("Exact HAND constants from src/hands/skeleton.ts"). The built files are held to them by standing tests
  (tests/hands.clearance-and-parity.test.ts line 467; tests/hands.size.test.ts line 92 for the thumb's end bone).

## 2. Where the numbers came from (BY FILE AND RECORD)
- First model, commit 7c6cb3bb, Dec 2: knuckle row 90 mm; index 42, 25, 22 (89); middle 46, 28, 23 (97);
  thumb 42, 33, 27. BY SUM wrist joint to the middle's end joint 187.1 mm. No record of where those came from: UNKNOWN.
- Commit f8946b9b1b9e9ac204f8f9ae8bf94fec96b027d0, Dec 3, "Hands Pass 5 (M142): H3 proportions within 10%":
  the lengths were made smaller to today's finger numbers (index 62, middle 73, knuckle row 72). Today's hand is
  0.78 of the first by the middle finger's line, 0.70 by the index's bones.
- What they were fitted to: the approved picture H3, read by an outline ruler, with the picture's scale taken from
  a card in it: pipeline/look/bench/hands_pass5/make_sheet.py line 33, "63.5 mm standard poker card width /
  218.5 px measured in H3 = 0.2906 mm/px (M142 pt 2)". On that scale the record
  (hands_pass5/metrics.json, STATED) reads H3's hand 154.3 mm from the cuff to the middle's tip and 96.8 mm across
  the finger row; the build then 151.8 and 96.6. 19 of 19 lines within 6.9 in 100.
- Later: ring and little shortened (commit dfbefff2, pass 6); the thumb's bones set by the lead's B541 (3) to the
  thumb on the card in H5 (tests/hands.size.test.ts lines 1 to 10: tip to end joint 0.367 of the card's long side
  on H5, 0.352 to 0.354 on the build).
- So the size is the DRAWN hand's in the approved pictures, by the card as a ruler. No file holds a hand's length
  against people's sizes; system.ts line 164 says of itself "A real hand's sizes on a headset: UNKNOWN."
- What the card's ruler assumes: that H3's hand lies at the card's distance and flat to the lens. If the drawn
  hand leans away from the lens its drawn length is shorter than its own. Whether it does: UNKNOWN, not read
  (no read of the copies without the lead's word).

## 3. The model against people's sizes (STATED survey, sums mine)
Survey (ANSUR II, 1,986 women and 4,082 men, https://madegooddesigns.com/tools/hand-size-chart/): hand length, wrist
crease to the middle's tip, women 165 / 180 / 199 mm, men 177 / 193 / 210 at the 5th / middle / 95th; breadth
across the knuckles women 72 / 78 / 85, men 81 / 88 / 96.
- Length: the model's 155 mm (to the tip's round) is under the women's 5th (165).
- Breadth: the model's 92 mm clay row is between the men's middle (88) and 95th (96).
- Length over breadth: model 1.68; women's middle 2.31; men's middle 2.19.
- Index bones (STATED mean 83.0 mm, https://pmc.ncbi.nlm.nih.gov/articles/PMC11511744/): the model's 62.0 is 0.75.
So the model is not a small hand all over: it is a broad hand with short fingers. A MISS OF MINE follows: the
row's grown hands multiply EVERY bone by one number (x 1.17 to x 1.33), which makes a hand broader than the survey's
(92 mm x 1.24 = 114 mm against 78 to 88). By the survey a grown hand differs from the model in its fingers and
length (about x 1.2 to x 1.35) and little or not at all in breadth (x 0.85 to x 0.96). The row has one such hand
(L3: thumb x 0.90, fingers x 1.10, palm x 1) and none at x 1.2 to x 1.35 of fingers on the model's palm. Not run.

## 4. What a headset gives as joints (STATED, each with its source)
- 25 joints per hand, by name, each a place and a turn in metres and a radius ("the radius of a sphere placed at its
  center so that it roughly touches the skin on both sides of the hand"); a hand is given whole or not at all; a tip
  joint's origin MAY be set back so its ball has a radius. W3C, WebXR Hand Input Module Level 1, sections 3.2 to 4.2:
  https://www.w3.org/TR/webxr-hand-input-1/
- The size is NOT promised to be the wearer's. The same text, section 5: "Data returned from this API, MUST NOT be so
  specific that one can detect individual users"; "the correct way to round is to map each hand to a static
  hand-model."
- Chromium's own source does that by default where the runtime allows: it asks the runtime for the hand at scale 1.0,
  "the size of the 'standard' hand mesh" (device/vr/openxr/openxr_hand_tracker.cc:
  https://chromium.googlesource.com/chromium/src/+/HEAD/device/vr/openxr/openxr_hand_tracker.cc).
  How large that standard hand is: UNKNOWN, not found in a source I could read.
- Meta's help page for its own browser: "your hand pose data and your estimated hand size may be shared with the
  website" (https://www.meta.com/en-gb/help/quest/1406582186767703/). Natively Meta gives a hand scale "relative to
  the default hand model scale of 1.0", which "may change at any time"
  (https://developers.meta.com/vr/documentation/native/android/mobile-hand-tracking/).
- So by the sources a page may be given EITHER a standard hand of one size for every wearer OR the wearer's own
  estimated size, by browser. Which one Brandon's headset and browser give, and either one's lengths: UNKNOWN.

## 5. What of the hands' source reads a size (BY FILE)
- src/hands/sources/tracked.ts line 42: the pinch is read from the gap of thumb tip and index tip in METRES
  (open 0.066, closed 0.02, line 18): it moves with the hand's size.
- line 44: the curls are read from bone ANGLES: they do not move with size.
- system.ts line 166, PINCH_INDEX_OUT_M 0.0417: the index tip's distance from the palm's middle in METRES, with the
  palm's middle a fixed place in the wrist's frame (skeleton.ts line 297): it moves with size. MEASURED on a made
  hand in the third build: this is the line the x 1.17 fist passes ((TF7)).

## Forecast against the read
1. Lengths are numbers in skeleton.ts: HELD.
2. "The record names the made model": FELL. It names the approved picture H3 and a card's width as the ruler.
   "No file names a hand length against people's sizes": held.
3. Files and skeleton agree by a test or a build step: HELD (both).
4. 25 joints with place, turn and radius: HELD. "The WebXR text says at the wearer's own sizes": FELL, it says the
   data must not tell wearers apart and may be mapped to a static hand. "A Meta page says scaled to the wearer": held.

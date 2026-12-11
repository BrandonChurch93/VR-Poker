# One new row: a tracked hand that is NOT the model's hand. WORDS, BARS, FORECAST. 06:19 MT Dec 11, before any build (B6208 (5))

Why: every row that names the tracked source today feeds it joints made by the hands' own jointsOf (the model's hand
said again as 25 joints, no noise: BY FILE, 11 of 98 test files). This row feeds trackedHand a MADE hand. It is a
made hand, not a headset: what a tracked hand in a headset does stays UNKNOWN by name after it, whatever it reads.
No line of the hands' source is changed. A red is a found fault by name and is not mended in place.

## The made hand
The model's 25 joints (jointsOf, right hand) are laid again from the wrist outward, bone by bone, each bone keeping
its direction and each joint its turn, the bone's LENGTH multiplied:
- (L0) the model's lengths (the control);
- (L1) every bone x 0.88 (wrist to each metacarpal joint, the palm's bones, every finger and thumb bone);
- (L2) every bone x 1.12;
- (L3) uneven: the thumb's bones x 0.90, the four fingers' bones past the knuckle x 1.10, the palm's as the model's.
The scales are my choice. Where the model's hand stands among people's hands is not read: UNKNOWN.
The made hand closes as a player's would: its OWN finger ends come to the thing (the thing is laid at the made
hand's own thumb-and-index middle, or on its own palm), not at the model's grip point.

## The noise, tick to tick
Each tick, each of the 25 joints (the wrist among them) is moved by its own draw and turned by its own draw, drawn
again every tick, joint by joint apart (white; seeded, so a run is the same twice):
- (N0) none; (N1) mean 1 mm and 1 degree; (N2) mean 3 mm and 3 degrees; (N3) mean 11 mm and 9.6 degrees.
"mean 1 mm" is the mean length of the move (three even axes, sd = mean / 1.596); "1 degree" the mean angle of the
turn about a drawn axis. (N3) are the figures STATED for a Quest 2: average fingertip place error 1.1 cm, average
finger joint angle error 9.6 degrees (Abdlkarim et al., Behavior Research Methods,
https://link.springer.com/article/10.3758/s13428-022-02051-8); STATED beside it for Quest Pro and Quest 3: place
error 1.22 and 1.73 cm, jitter 1.77 and 1.11 cm (https://ui.adsabs.harvard.edu/abs/2025ITVCG..31.3025G/abstract).
Those are errors against the true hand, not all of them new each tick: laid on WHITE they are harder than a
tracker whose error drifts, and how much of a headset's error is new each tick is UNKNOWN. No drift, no lost
tick and no delay is laid on in this row. Four seeds for each cell with noise: 1987, 2, 5, 9.

## The grips and holds that are read
The hand stands in the air over the felt (the place of tests/hands.fan-pinch.test.ts), the other hand at rest.
- (G1) a PINCH: the card out of the fan the other hand holds (where "hand"), thumb and index pinched, the rest
  loose. It is the one take that asks both the source's pinch and the index's distance from the palm.
- (G2) a WHOLE FIST: a glass (radius 34 mm, half height 50 mm) on the made hand's palm, CURLS.fist.
One run: 40 ticks open to settle; the thing is laid; 90 ticks open at the thing; the hand shuts over 6 ticks and
stays shut 240 ticks; it opens over 6 ticks and stays open 60 ticks. The hand is not carried: a carry is not read.

## What counts as a fall
- (F1) NOT TAKEN: the thing is not held by 12 ticks after the hand is whole shut.
- (F2) DROPPED: once taken, any tick of the 240 on which the thing is not held, the made hand asked shut.
- (F3) TAKEN OPEN: any tick on which the thing is held with the made hand asked open (the 90 ticks before, and from
  12 ticks after it is whole open).
- (F4) NOT LET GO: the thing is still held 12 ticks after the hand is whole open.

## Bars
- (TM1) the control, (L0)(N0): 0 falls on (G1) and (G2). Red here is the row's own fault, and nothing else is read.
- (TM2) lengths alone, (L1) (L2) (L3) at (N0): 0 falls, 6 runs.
- (TM3) noise alone on the model's lengths, (N1) and (N2): 0 falls, 16 runs.
- (TM4) lengths with noise, (L1) (L2) (L3) at (N1) and (N2): 0 falls, 48 runs.
- (TM5) the STATED headset figures laid on white, (N3), all four lengths: 0 falls, 32 runs. A red here is a found
  fault only so far as a tracker's error is white, and that is UNKNOWN; it is named apart.
Printed with no bar: the source's pinch and the last three fingers' curl, open and shut, least and most; the index
end's distance from the palm's middle at the shut hand; the tick of the take and of the let-go.

## Forecast (BY FILE, before the build)
- (TM1) holds.
- (TM2) RED on (L1)(G1), (F1): the small hand's pinching index end lies nearer the model's palm point than the
  41.7 mm that tells a fist (system.ts PINCH_INDEX_OUT_M; the model's pinch stands at 48.9 mm, x 0.88 is about 43),
  so it may be read as a fist and take no card. I give it as likelier red than not. The other five runs hold.
- (TM3), (TM4) at (N1): hold. At (N2): (G1) holds; (G2) red (F1) in 1 or more of its 16 runs, by the two lines
  that refuse a fist that moves (system.ts "striking" at 0.3 m/s and "carried"): 3 mm a tick is 0.18 m/s and more.
- (TM5): (G2) red in more than half of its 16 runs; (G1) red in 0 to 4 of its 16.
- No (F2) and no (F3) anywhere under (N3): the bars to let go (pinch 0.4, fist 0.45) and to take stand far from
  the shut and the open hand.

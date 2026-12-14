# B7827 5 (ii): the side picture's boxes by a fit. A flat fit holds by
# my rule and I do NOT stand on it; part two reads 0.97 by every way;
# parts one and three turn on where the boxes lie

Written 12:36 PM MT, Dec 14, by Donnie's head's second builder. No start,
no line typed, no head made or placed, no test run, nothing painted,
no setting chosen. Rule, ways, forecasts F213 to F220 and the tool
b7827.sidefit.py were pushed first at df66c604e. The trial ran once
(19.2 s, exit 0), then the tool on the copy once (17.0 s, exit 0).
Sums: b7827_sidefit.reads.json (sha f6153faa), the trial's
b7827_sidefit_trial.reads.json (dc7d028f). Nothing MET by any of it.

## MISSES, first

- The rule I wrote before the numbers is TOO WEAK. It asks E and T to
  agree. Both are flat maps of still A (a 2D stretch); neither can
  turn the head. They agree with each other and that tests nothing
  about a picture seen from another side. FOUND, NOT MENDED.
- D, the one way that can turn the head, FAILED its trial by the rule
  as written: 2.55 and 2.67 px off on the jaw box and the box under
  it, against 2. Its boxes are every px of the box and the others'
  are a rect of 2 to 98 in 100, so part of that miss is the form, not
  the fit: NOT PARTED. By the rule its read of the copy holds nothing.
- B7796_2_1 (iv) set the side picture against the front picture AT
  REST and found they share no number. By my one look at the copy the
  side picture's mouth is OPEN and its teeth are seen. That paper did
  not say which face the side has. NOT MENDED there; said here.
- D's own floor: still A's camera as 8 numbers misses the head's px
  by 0.89 px at the median and 9.64 at the most.
- The crops for my look are 3 times the copy's size; a px of the look
  is a third of a px of the copy.

## The copy and the check

- 15 OK of 15 by sha256sum -c of the manifest BEFORE the cp and 15 OK
  of 15 AFTER the run. No picture inside references/approved viewed.
- ONE cp to /tmp/b7827_P3.side.copy.png, read-only, 6,262,977 bytes,
  sha256 begins c88eacf0a391, the same as my kept copy of B7412. It
  stays there; it is in no commit. git status showed the sums' json
  alone.

## The trial (my still SR moved by the marks' own map, darkened)

Each way's boxes' centres apart from the KNOWN answer, px (cheek,
jaw, under):

    M  marks      1.12  0.71  1.12
    F  features   0.50  0.00  0.00   (119 of 160 moving as one)
    E  ECC        0.00  0.50  0.50
    T  search     0.00  1.12  1.12
    D  camera     1.28  2.55  2.67   FAILS (over 2)

## On the copy: where each way lays the boxes

    way  score   cheek  jaw    under   (px from the marks' boxes)
    M    0.518   0      0      0
    F    0.529   35.96  53.31  54.34   7 of 27 moving as one
    E    0.576   10.14  15.90  18.24
    T    0.563    9.19  14.77  17.27
    D    0.716   14.55   9.35   9.30

- F does NOT qualify (7 moving as one; 12 wanted). By my look its
  boxes lie off the face, before the mouth. Its read holds nothing.
- E and T lie 1.24, 3.87, 3.48 px apart; E2, from a start pushed off
  by 9 to 12 px, comes back to E at 0.00 px. So BY THE RULE AS
  WRITTEN the fit is HELD and the boxes of record are E's. I do not
  stand on it, for the miss above.
- D's score is 0.716 against E's 0.576. D says the side picture
  looks from 34.18 degrees off the seat's look: the seat's is turned
  47.56 degrees about the head's upright, the copy's 81.78. By my
  look the copy is a full profile. D's boxes lie 22.76, 18.78, 15.84
  px from E's. D hides 0 of each box (0.034 of the head's px).
- So a flat fit and a turned fit disagree by 16 to 23 px, on boxes
  37 px wide and 15 high on the copy (by hand from M's 540 px). NO
  FIT IS HELD by me. The side picture's boxes are still not known to
  better than about 20 px.

## What the boxes read, by way (dark px out; 13 readings at 4 px)

No box is BURNT: burnt share 0 in every box by every way. Burnt px
out reads the same as in.

    part one     as placed  least   most
    M            1.0577     1.0458  1.0650
    E            1.0381     1.0253  1.0527
    T            1.0450     1.0313  1.0605
    D            1.0802     1.0564  1.1009

    part two     as placed  least   most
    M            0.9707     0.9562  0.9925
    E            0.9793     0.9662  0.9919
    T            0.9682     0.9549  0.9818
    D            0.9687     0.9434  1.0013

    three, lightness         three, red over green
    M  0.9782 0.9697 0.9903  1.0185 1.0128 1.0273
    E  1.0729 1.0452 1.1117  0.9906 0.9803 0.9991
    T  1.0754 1.0462 1.1137  0.9894 0.9799 0.9973
    D  1.0013 0.9850 1.0234  1.0177 1.0073 1.0254

- CHECK: M gives again 1.0577 and 0.9707 as placed, and the ranges
  of B7796_2_1 (1.0458 to 1.065; 0.9562 to 0.9925).
- PART TWO does not turn on the boxes: 0.968 to 0.979 as placed by
  all four, under 1 at every reading by M, E and T; D's most of 13
  is 1.0013 (how many of D's 13 are over 1 was NOT PRINTED). On the
  side picture the cheek box is darker than the jaw box as placed,
  however the boxes are laid. The front at rest reads 1.022 to 1.0896. That
  disagreement is NOT the boxes'.
- PART ONE turns on the boxes: 1.038 (E) to 1.080 (D) as placed. By
  E it lies wholly under the front rest's 1.0731 to 1.1081; by D it
  shares 1.0731 to 1.1009 with it. Its disagreement with the front
  at rest MAY be the boxes'.
- PART THREE turns on the boxes most: lightness 0.978 (M) to 1.075
  (T) as placed. E's and T's box under the jaw is darker (201, 156,
  132 against 214, 168, 142 for their jaw box); M's and D's is not.
- Against the front picture's LAUGH (1.0273 to 1.0934; 0.9624 to
  1.1951; 0.8934 to 1.0659; 1.0145 to 1.0466), as placed: M inside
  all four; D inside all four; E and T inside parts one and two and
  outside both of part three. If the side's face is a laugh, as my
  look has it, the side by marks does NOT disagree with the front.
  [B7863 3, added 2:11 PM MT Dec 14: every LAUGH range here stands on
  boxes laid by MY LOOK (four marks by my look on the copy; W3 of
  B7847_4_2), so said beside each.]

## My one look (a check of the fit; not the eye that judges)

- The copy: a full profile, facing left, mouth open, teeth seen.
- M: the cheek box on clear cheek behind the nose's wing; the jaw box
  against the mouth's corner (0.051 of it left out as dark); the box
  under on the chin's side.
- E and T: the cheek box further back on clear cheek; the jaw box
  under the mouth's corner; the box under on the jaw's lower edge
  where the skin darkens.
- D: the cheek box nearest the nose's wing; the jaw box's edge at
  the mouth's corner (0.013 dark).
- On still A the jaw box lies under the mouth's corner and clear of
  it. By that, E's and T's jaw box sits as A's does and M's sits too
  high. I cannot choose between the ways on the cheek by look.

## Forecasts

- F213 STOOD: c88eacf0; 15 OK before and after.
- F214 STOOD: 7 move as one.
- F215 FELL: D missed by 2.55 and 2.67 px. The other four within
  1.12.
- F216 STOOD by the rule as written. I do not stand on the rule.
- F217 FELL: E's boxes 10.14, 15.90, 18.24 px from the marks'.
- F218 FELL in part: E's part one as placed is 1.0381, under the
  marks' 1.046. STOOD in part: part two under 1 at all 13 (0.9919).
- F219 FELL on lightness (1.0729, over 0.9984); STOOD on red over
  green (0.9906, not inside).
- F220 STOOD on burnt (0 in each, none BURNT) and on hidden (0);
  FELL on the look: 34.18 degrees, not under 25.

## What is not held

The bar (the lead's). The eye's judgment (the lead's and Brandon's).
Whether the side's face is a laugh, but by my look. The side
picture's boxes to better than about 20 px. A fit that can turn the
head AND passes a trial: the head's own outline against the plain
ground of the profile is the way I would try next, by sum, no start.
Which face's ranges the side is to be read against (the lead's).

No bar MET. Nothing named, offered or laid.

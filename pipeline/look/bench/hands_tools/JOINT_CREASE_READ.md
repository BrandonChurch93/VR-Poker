# The creases across the joints: a read against copies of H3 and H4, then bars as words

hands_unit_twentyfive, Dec 10, 2026, 03:53 MT. Rulings B5746 (the read of the hands at rest and at the look against
copies, for the worst difference that lies in the hands' files alone and is not a hold; bars in words after it). A
read: nothing built, nothing in force. Scripted hands alone. Copies under /tmp alone; no picture kept, pushed or
sent. All numbers MEASURED by me unless said; tools beside this file (joint_crease_read.py).

## The measure

A walk along a finger or the thumb, down its middle: at each step the mean light of a strip across it (a quarter
of the finger's width each way for H3's fingers; 0.04 of the hand's width each way for the thumbs) over the middle
light of the walk round it (41 rows for the fingers; 0.11 of the hand's width for the thumbs). A dip: a stretch
4 in 100 or more under that.

## The copies

- H3, the open palm, the four fingers upright (lengths 138 to 223 px). Each finger holds two deep dips and one at
  its foot: the first finger 47 in 100 at 0.43 of its length from the tip and 20 at 0.74 (foot 15 at 1.01); the
  middle 51 at 0.40 and 56 at 0.71 (foot 12); the ring 28 at 0.45 and 20 at 0.70 (foot 11); the little 26 at 0.53
  and 26 at 0.83 (foot 9). The deep ones are 5 to 18 rows long.
- H3, the open palm's thumb (hand's width 360 px): one dip of 38 in 100, 16 px long (0.044 of the hand's width).
- H4, the first hand's back (hand's width 360 px), by another measure (px a 14th darker than the square a 25th of
  the hand's width round them, joined into lines a 20th of the hand's width or longer): 8 lines. By their places:
  the gap between two fingers (0.48 of the hand's width), three nails' grooves (0.09 to 0.11 long, 0.16 to 0.28
  darker), and short ones at the joints and the thumb (0.05 to 0.06 long, 0.08 to 0.19 darker). The back itself
  holds none.

## Ours as it stands (ad2d9f1e)

- Frame 1500, the fan's hand's thumb, seen from the palm's side (hand's width 300 px), the same walk: film, one dip
  of 15 in 100, 7 px long (0.023 of the hand's width), at the joint; rough, none (the walk's least 2.0 in 100 under
  the light round it).
- Frame 400, the two hands at rest, the measure used on H4: film 4 and 2 lines, rough 4 and 2, all at the far edge
  between the knuckles (the gaps between the fingers), none on the back, as in H4. At rest the fingers' joints lie
  past the knuckles and are not open to the eyes.
- By the file: `build_hands.py` draws no crease; `clay_normal` is a stipple laid 1.4 times across and cannot hold a
  line at a place. The film's `clay_shade` holds 16 (left) and 23 (right) lines of 3 mm or longer at 0.09 to 0.18
  darker; the rough's skin shade picture (320 by 192, a texel 0.911 mm) holds 35 by the same count. Where each lies
  on the hand is not read.
- The four fingers' joints on the palm's side: no still of mine shows our fingers open to the eyes (at rest they
  curl under; at the look they close on the cards, a hold). UNKNOWN on the page.

## What differs, worst first

1. Rough tier, the thumb's joint from the palm's side: no dip (2.0 in 100) where the copy holds 38 in 100.
2. Film tier, the same: 15 in 100 over 0.023 of the hand's width where the copy holds 38 over 0.044.
3. The fingers' joints on the palm's side: the copy holds two dips of 20 to 56 in 100 on each finger; ours UNKNOWN
   on the page, and nothing in the builder's script draws them.
4. The backs: no difference found by this measure (lines at the fingers' gaps alone, in both).

## Bars as words (mine, not in force; no build without the lead's word)

Each is a drawn line in the occlusion picture, named so in every record, never a shape (the words of B5756 for the
palm's lines); the same road as the palm's trial 25fa613e, which stays on scratch NOT MET by name.

- (JC1) The fan's hand's thumb, frame 1500, by the walk, each tier: one dip at the joint of 25 to 45 in 100, 0.03 to
  0.06 of the hand's width long; no second dip of 10 in 100 or more on the walk.
- (JC2) The four fingers' joints on the palm's side, read on a frame where they lie open to the eyes (which frame:
  UNKNOWN, to be found and named before any build): two dips on each finger of 20 to 56 in 100 at 0.40 to 0.53 and
  0.70 to 0.83 of its length from the tip.
- (JC3) The backs at rest, frame 400, each tier: no line more on the back than stands (film 4 and 2, rough 4 and 2).
- (JC4) Away from the joints nothing moves: each disc of the grain's and the palm's bars within 2 in 100 of its
  middle light as it stands; 0 px differing by more than 8 off the clay the page finds and 3 px round it.
- (JC5) Bytes by a sum before any draw, each file under its cap; the weave's 700,000 untouched; the hands' tests and
  the group as they stand, no new failure, no limit touched. No hold touched; the rest pose not moved.
- (JC6) If the rough's picture cannot hold (JC1) at its texel of 0.911 mm, that is said with the number and no bar
  moves.

## Added 03:54 MT: where the film's dip at the thumb's joint comes from (MEASURED in the standing right files)

The occlusion picture read at the skin's own points along the thumb's palm side (within 4 mm of its middle line,
36 to 82 mm from its first joint; the joint lies at 54 mm), by each file's own picture places:

| | points | the picture's value there, by stretches of 4 mm |
|---|---|---|
| film, `clay_shade` (the skin's mesh 70,858 points) | 686 | the middle 255 in every stretch; the least 222 and 223 at 50 and 54 mm, 205 at 38 mm, 255 in the rest |
| rough, `right_skin_shade` (the hand's mesh 6,505 points) | 27 | 255 at every point |

- The film's occlusion picture is blank at the thumb's joint (255, a few points at 222). So the film's dip of 15 in
  100 on the page is not a drawn line: it is the film mesh's own shape at the joint under the page's light
  (`build_hands.py`, the thumb's loft: "a clear waist at its IP joint"). The rough mesh, a 10th of the points, holds
  no such shape, and its picture is blank there too: hence no dip.
- Both pictures are free at that place: a line drawn there darkens nothing that is drawn now. The rough's texel is
  0.911 mm; the copy's dip is 0.044 of the hand's width long, some 4 mm on our hand: 4 texels.
- For (JC1): the bar is a drawn line in the occlusion picture on both tiers; the film mesh's shape stays as it is
  and is not the line.

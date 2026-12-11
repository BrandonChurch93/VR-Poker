# The glass and the hand's flat (B6219 (5)): on paper, no build, no run

Dec 11, 2026, table_builder_twenty. By file on src of 3370f4c6 / d1710d18 (the same lines stand on 0743e0b4)
and by sum. Nothing is mended, built or run. The shop's builder's numbers (58 of 58 starts on 1c6baf8b, grip
point 16.7 to 25.0 mm over the glass's top, 50.2 to 79.0 mm flat from its axis) are STATED: his notes, his
base and his trial are NOT READ by me. Tracked hand: UNKNOWN by name. Headset: UNKNOWN.

## A. What the 25 mm is, by file

- `HAND_FLAT = { radiusM: 0.045, belowM: 0.025 }`, things.ts line 1990, read as HAND.pushRadiusM and
  HAND.palmBelowM (queries.ts 30, 31). The same number stands a second time in the hands' file:
  `PUSH.belowM 0.025`, src/hands/sources/mouse.ts line 169, and tests/hands.mouse-reach-two.test.ts line 627
  holds the two equal. The table's number changed alone turns that row red; the hands' file is not mine.
- The push (queries.ts `pushWith`, 829 to 870): a thing is pushed when its top is not under
  (grip point - 25 mm) and its foot is not over (grip point + 25 mm), it lies within 45 mm + its own radius,
  flat, and it is ahead of the hand on the hand's way. The same band says "was the hand at it a tick ago".
- The hand's own solid (src/hands/skeleton.ts 47 to 52): the grip point is 20 mm under the wrist; the
  wrist ball (r 26 mm) reaches 6 mm under the grip point, the palm ball (r 12 mm) 4 mm. On a level hand the
  flat reaches 19 mm lower than the lowest ball.
- By sum from his STATED heights: grip point 16.7 to 25.0 mm over the top is the lowest ball 10.7 to 19.0 mm
  over the top. The push with no ball touching is the band's 19 mm, as he read.

## B. What a player's own hand loses at 15 mm or less (by sum, NOT RUN)

1. The push from over a thing. Now a level hand pushes a thing whose top is up to 19 mm under its lowest
   ball; at 15 mm, up to 9 mm; at 6 mm, only on touch; under 6 mm the solid is in the thing before it is
   pushed. A push from the side (grip point lower than the thing's top) loses nothing at any number.
2. Thin things on the felt. Card 0.3 mm high, ranking card 0.8, house card 1, banded stack 6. Now the grip
   point may ride up to 25.3 mm over the felt and still push a card; at 15 mm, up to 15.3 mm.
3. Rows that hold a hand with its grip point 20 mm over the felt: tests/table.rideover.test.ts line 337
   ("shoving the house card as well", `shoves: true`) and tests/table.cards.test.ts line 359 (the flat of
   the left hand pushing a stack). At 15 mm that hand's flat is 5 mm over the felt: the stack (6 mm) is still
   pushed, by 1 mm of band; the house card (1 mm) is not, and line 337 goes red by sum. Under 14 mm the
   stack is not pushed either. tests/table.rideover line 336 (felt + the number + 2 mm) follows the number.
4. The upper side. The one number is also the reach OVER the grip point (queries.ts 844, 854). Made
   smaller, a hand that dips under a thing's foot by more than the number stops pushing it, unless a second
   number is made.
5. The hand as a stander for a thing slipping off a card (things.ts 2011) is as tall as the number: lower
   number, lower stander. Not reckoned further.
6. The mouse hand (the hands' file, STATED by file only): it rises over a standing thing to top + 25 + 12
   = 37 mm (mouse.ts 650, 807, 808, 831, 1227); 27 mm if its number follows. Where the mouse hand rides when
   it pushes is NOT READ, so how many of a player's pushes on the flat screen fall in the 15 to 25 mm band
   is UNKNOWN.
7. On his 58: at 15 mm, 0 of 58 are in the band by height (16.7 mm is the lowest). By sum from STATED
   numbers only.

## C. Could the ease guard the second tick as it guards the first

By file, how it guards the first: `wasAtIt` (queries.ts 852 to 854) is reckoned afresh each tick from where
the hand and the thing were one tick ago. Not at it a tick ago: the push is no faster than 1 m/s and no
faster than (depth within reach) x 60 / 6 a second; a tip needs over 1.2 m/s (HAND.tipPushSpeed), so the
first tick never tips. At it a tick ago: the push is the hand's speed (capped 3 m/s), and a glass tips.

1. It could, but not from what the function is given. It gets the hand a tick ago and now; nothing is kept.
   A second eased tick needs a count kept across ticks: on the thing (beside `data.pushed`, `byX`, `byZ`,
   queries.ts 861 to 865) or on the hand. On the thing it is the table's own lines; no line in src/hands.
2. What it would cure, by sum. A thing is pushed only while it is ahead of the hand, so a pass at flat
   distance d from the axis has sqrt(84^2 - d^2) of way with the glass in reach and ahead (84 mm = 45 + 39):
   67.3 mm at d 50.2, 28.5 mm at d 79.0. A tipping hand steps over 20.0 mm a tick. With two eased ticks no
   tip can fall where that way is 40 mm or less, d of 73.9 mm or more: at 79.0 every pass is cured. At 50.2 a
   hand stepping 20.0 to 33.7 mm a tick (1.2 to 2.0 m/s) can still have a third tick with the glass ahead
   and tips there; over 33.7 mm a tick it cannot. The eased glass itself runs ahead by at most
   (84 - d) / 6 a tick (5.6 mm at 50.2, 0.8 mm at 79.0), which lengthens the way a little: the sums are a
   lower bound on ticks.
3. How many of his 58 that is: UNKNOWN. The scripted hand's speed on those passes is NOT READ.
4. What a player's hand loses by it, by sum, dead on the axis (84 mm of way): now a hand tips the glass
   surely up to 42 mm a tick (2.5 m/s) and never from 84 mm a tick; with two eased ticks, surely up to 28 mm
   a tick (1.7 m/s) and never from 42 mm a tick (2.5 m/s). A meant knock tips one tick later; the fastest
   swipes pass and leave the glass standing, moved by the eased push only.

## D. One line of mine, not asked

The tip reads the hand's whole speed, not its share toward the glass's axis: at d 79.0 that share is at most
0.34 of the speed, at d 50.2 at most 0.80. A grazing pass tips as a square one does.

Not read: his notes, his base, his trial; the scripted hand's speed; where the mouse hand rides when it
pushes; any of this run. Nothing here calls a bar MET.

## E. Where the mouse hand's flat rides in the idle hover: forecast before one read under ten seconds

By file (src/hands/sources/mouse.ts 492 to 496, read only): a hand that follows the pointer and holds nothing
has its pinch point 80 mm over the felt, turned by `reachTurn` (fingers tipped up 0.15 rad). The read: the
grip point's height over the felt in that pose, both hands, by the hands' own functions, no line changed, no
file laid in the repo.
FORECAST: the grip point rides 60 to 110 mm over the felt on both hands, so the flat's under side rides 35
to 85 mm over the felt at 25 mm and 45 to 95 mm at 15 mm; no thing under 35 mm tall on the felt is in the
band from the hover at either number. If so, a player with the mouse loses nothing on thin things in the
hover, and the loss in B falls on a hand in a line of its own, on the tracked hand (UNKNOWN by name) and on
standing things between the two heights.

### E, the read (1 s, src of e6404835, 0 changes before and after, no file laid in the repo)

MEASURED, by the hands' own `pinchPointLocal`, `reachTurn`, `wristFor` and `PUSH.grip`, five aims on each
hand, the same on all ten: wrist 109.6 mm over the felt, grip point 101.8 mm; the flat's under side 76.8 mm
over the felt at 25 mm and 86.8 mm at 15 mm. Inside the forecast (60 to 110). Second road, by sum: the pinch
point is (29.6, -42.7, -84.6) mm in the hand's frame; tipped 0.15 rad it lies 42.7 x 0.9888 - 84.6 x 0.1494
= 29.6 mm under the wrist, so the wrist is 80 + 29.6 = 109.6 mm up; the grip point lies 20 x 0.9888 - 80 x
0.1494 = 7.8 mm under the wrist: 101.8 mm. The two agree to 0.1 mm.

What follows, by sum:
- In the hover no thing under 76.8 mm tall on the felt is in the band at 25 mm, none under 86.8 mm at 15 mm.
  A player with the mouse loses nothing on cards, money or the house card in the hover at either number.
- The glass is 85 mm tall. At 25 mm the hover's flat is 8.2 mm UNDER its top: the hover pushes it unless the
  hand rises (which is what `hoverOver` is for). At 15 mm the flat is 1.8 mm OVER its top: the hover at its
  own height passes over the glass with no rise at all.
- His lowest pass, 16.7 mm over the top (STATED), is 101.7 mm over the felt for a glass standing on the
  felt: the hover's own height, 101.8 mm, to 0.1 mm. `hoverOver` asks the flat 12 mm over the top, the grip
  point 37 mm over it, once the hand is within 104 mm of the axis (39 + 45 + 20), easing in over 120 mm
  more. His passes at 50.2 to 79.0 mm from the axis are inside the 104 mm and read 16.7 to 25.0 mm, not 37.
  Whether his hand was in the idle hover, whether that glass stands on the felt, and why the rise was not
  whole there: NOT READ (his notes and base are not read by me). I do not chase it.
- Not read still: a hand in a line of its own (a reach, a press) and the scripted hand.

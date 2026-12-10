# B5833 (3), (4): the point at age 5, the keys' box against the cards, two more nights

Written 5:43 AM MT, Dec 10. Base of every read: bb5e36024265414c79ca1606e2dabb90c6fb9b3f (the keys trial's line), preset night.first.
No file of the repo changed; nothing built; nothing named. All numbers MEASURED unless marked.
Probes: kit/notes/sal2/scratch/b5833.zz.keysmore.test.ts.txt (modes point, cards; the real keys part, nothing wrapped), run by b5833.more.sh;
the two more nights by the B5825 probe (b5825.zz.keysarm.test.ts.txt, mode mix), now with a cap on its lead-in.
"The two places": A = the hand as it stands, the landing place 54 mm toward +x; B = the form (turn 45 / bow 48 / beside 16) and 20 mm toward +x.

## One: the point at age 5 (prints/b5833/print.point.rough.txt, print.point.film.txt)

- WHICH PART: one skin point of the body's mesh (sal_body; rough point 178, film point 551), weight hand_R 1.00: the palm's outer edge on the LITTLE FINGER'S side, about two thirds of the way from the wrist to the little finger's first knuckle. In hand_R's own frame it is at (-58.9, 77.0, 21.2); little_1_R there is (-50.1, 111.5, 0.0), thumb_1_R (55.0, 38.5, 8.8). (The frame's lengths carry the bone's scale: ratios hold, mm UNKNOWN.)
- OVER WHAT: stack.You.5, the TOP piece of his money's pile at (-230.7, -256.9) on night 7: box 134 x 6 x 63 mm, its top at 806.0 mm = the top of all his money that night (22 pieces; felt 740.0). The point is at (-195.1, 805.6, -283.6): 0.4 mm under that top face, 26.3 mm in from the piece's end, 13.6 mm in from its side.
- WHEN: the one tick, age 5 (tick 72,521). 0 points at ages 0 to 4 and 6 to 29, 0 on the tick before the action. Rough and film alike.
- WHAT THE HAND DOES THERE (night 7): his action before is "idle"; the right hold rests at (-151.8, 862.4, -326.4), which is 34 mm from straight over the place the keys will land at ((-151.9, -360.5)), beside his money. By age: hold's height 871.7, 868.4, 859.7, 848.4, 837.6, 831.4 (age 5), 831.5, 839.1, 852.1, 864.6, 869.6 (age 10). The hold DIPS 40.3 mm in six ticks and is back by age 10.
- BY FILES: the way itself rises (keys.ts keysHoldAt: way(rest, over the keys, age / 29, KEYS_WAY_RISE_M 40 mm); at age 5 the way's target is 7.9 % along and 9.8 mm UP). The dip is in the coming in: keys.ts keysPlanAt, armWeight = smooth(age / KEYS_BLEND_TICKS), 0.5 at age 5, by which man.ts turns the arm from the clip's pose to the rig's. Half of each is a third pose with the hold lower than either. It is of a piece with the elbow's red rows: the elbow's largest step on night 7 is 210.0 mm at age 3.
- ON OTHER NIGHTS (rough, ages 0 to 29, the part as it stands): night 3: 0 points (the hold rests at (-282.5, 894.4, -506.1), far from his money; its height 894.4 to 897.0 over ages 0 to 6, no dip). Night 11: 0. Night 13: 0. Night 7 alone has it.
- So it is not the landing place's and not the carry's: no shift and no form of the carry moves it. What would: UNKNOWN, not read (the coming in's blend, or where his idle hand rests).

## Two: the keys' box against the cards, their turns read (prints/b5833/print.cards.txt)

How: the table's own outlines and its own gap (landing.ts shapeAt, footprintOf, gapBetween), every tick from keys_lost for about 1,465 ticks, the keys' outline (90 x 90, yaw 84.6) moved toward +x by the shift times how far along their way they are. gapBetween reads 0.0 where two outlines touch or lie over each other: that is "meet". How deep they lie over each other was not read.

| night | today's place | 20 mm: ticks meeting a card | least gap to a card | 54 mm: ticks meeting a card | meets |
|---|---|---|---|---|---|
| 7 | (-151.9, -360.5) | 0 of 1,469 | 20.5 mm | 1,441 of 1,469 | card.2 (yaw 0.0) |
| 3 | (-153.6, -363.0) | 0 of 1,468 | 23.4 mm | 1,438 of 1,468 | card.1 (yaw 0.0) |
| 11 | (-221.7, -410.6) | 0 of 1,461 | 94.4 mm | 0 of 1,461 (least 63.0 mm) | his own roll, roll.Sal.0: 1,409 ticks |
| 13 | (-230.8, -406.1) | 0 of 1,461 | 94.4 mm | 0 of 1,461 (least 72.2 mm) | nothing (least gap 16.5 mm) |

- At 20 mm the keys meet NOTHING on any of the four nights; at rest the nearest thing is a piece of his money at 19.4 / 18.9 / 6.5 / 8.3 mm.
- At 54 mm the keys lie against or over a card on nights 7 and 3 for all but the first 28 to 30 ticks, and against his own roll on night 11.
- THE TABLE'S OWN SEARCH (queries.ts freePlaceNear, as keysend.ts keysLost runs it, 3 mm clear): asked for today's place + 20 mm it answers (20.0, 0.0), (20.0, 0.0), (18.1, -0.5), (20.0, 0.0) off today's on nights 7, 3, 11, 13. Asked for today's + 54 it answers (39.2, 2.5), (40.9, 4.9), (47.1, -13.3), (54.0, 0.0): the 54 mm place is taken on three nights of four, and the search lays the keys 39 to 47 mm off instead. By B5825's read 40 mm reads (g) 12 and 15 with the hand as it stands (rough), and 50 mm 3 on night 3 (film).
- Asked instead for a point moved from HIS MONEY'S place ((-245, -300)) toward +x, the search answers today's place for +0 to +54 mm on nights 7 and 3 (within 1.7 mm), then jumps: +80 gives (34.4, 41.9) and (36.8, 43.5) off today's. On night 13 +10 already jumps (77.2, 48.0); on night 11 +40 jumps (117.4, 140.1). A moved wanted point does not give either place.
- Today's place itself differs by night: about (-152, -361) on nights 7 and 3, about (-222 to -231, -406 to -411) on nights 11 and 13: 80 to 90 mm apart.

## Three: both places on two more nights (prints/b5833/print.morenights.txt)

Named before the read (5:32 AM mail): 11 and 5; spares 13, then 2. Night 5 FELL OUT: no keys_lost (its keys are won: STATED by keysend.ts's own note; my run of it stood 60 s in the lead-in and was killed). Spare 13 took its place. Night 2: no keys_lost in 200,000 ticks.
(f) bone-ticks under his money's top, (g) skin points inside his money; rough / film.

| | night 11 (f) | night 11 (g) | night 13 (f) | night 13 (g) |
|---|---|---|---|---|
| as it stands | 97 | 3,024 / 7,676 | 0 | 8 / 21 |
| A: hand as it stands + 54 mm | 66 | 1,532 / 3,965 | 0 | 14 / 34 |
| B: form + 20 mm | 34 | 1,068 / 2,795 | 0 | 1 / 15 |
| (form + 54 mm) | 25 | 850 / 2,136 | 0 | 0 / 0 |
| (hand as it stands + 20 mm) | 94 | 2,358 / 6,063 | 0 | 15 / 33 |

- NEITHER place reads 0 on night 11 or night 13. On night 13 place A reads MORE than the hand as it stands (14 against 8 rough, 34 against 21 film).
- Night 11 is another night altogether: keys_lost at tick 39,781, the action from 39,824, his action before it "pull in the pot"; his money 26 to 27 pieces, its top 818.0 mm (78 mm over the felt); the elbow's largest step 458.9 mm at age 12 and the hold's 56.5 mm at age 4 (210.0 / 19.9 on night 7); elbow under the felt inside the edge 7 ticks; the forearm under his money's top on 3 ticks (0 on nights 7, 3, 13).
- Night 13: keys_lost at 52,749, the action from 52,752, before it "idle"; his money 2 pieces, top 746.0; elbow under the felt 10 ticks (5 with B, 4 with A); elbow's largest step 175.5 mm at age 15.
- Wrist 45.0 / 15.0 / 32.5, 0 ticks over, in every set on both nights.

## (4) Which of the two
Of the two, B (the form and 20 mm), for three reasons that are numbers: the 20 mm place is free on all four nights and the 54 mm place is taken on three; B reads no more than A on every night of the four (11: 34 and 2,795 against 66 and 3,965; 13: 0 and 15 against 0 and 34; 7 and 3: the same); A moves nothing of mine but its place is not one the table's search gives.
But I stand behind NEITHER as a mend of the row: both were fitted on nights 7 and 3 and neither reads 0 on 11 or 13; the keys' rows are written on nights 7 and 3 alone, and today's place itself moves 80 to 90 mm by night.
In the table's files, by files alone: both are the same lines of src/scenes/table/keysend.ts, keysLost: after `to` is found, a second ask of freePlaceNear at [to[0] + N, to[1]] (N one new constant; a moved wanted point does not do it). tests/table.keysend.test.ts K3 ("nearer his money's place than the middle or any other seat's money"): by sum the 20 mm place is 128.0 to 128.3 mm from his money's place on nights 7 and 3 and about 384 mm from the middle: holds; "on the dealer's side of his betting line": UNKNOWN. src/scenes/table/handsteps.ts and index.ts: nothing I can see. B moves besides, in MY files: keys.ts and its call in man.ts (the turn, the bow, the hold beside the keys) and the keys-part rows; N4 (17.9 mm) with beside 16 and the hold's miss 6.6 mm: UNKNOWN.

## What weakens these numbers
- Four nights in all (7, 3, 11, 13); nights 5 and 2 have no lost keys. Film at the sets named; the point on nights 3, 11, 13 rough only.
- The shift went to the hand's way (three) and to the keys' outline (two), each alone; the table's keys were moved in no read. With a true move the keys ride the hand and the search runs once on the tick of keys_lost: UNKNOWN.
- Two reads about 1,465 ticks from keys_lost, not to the night's end. "Meet" is the table's gap 0.0; the depth was not read.
- The first cards print (KB cards, the take place NaN) was a probe's fault (read a tick early); it is not in the prints.

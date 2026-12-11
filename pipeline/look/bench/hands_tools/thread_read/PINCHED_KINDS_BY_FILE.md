# The kinds that are not flat and pinched, by files alone (B6143 (3)). Written 03:39 MT Dec 11

Read on the standing commit ad2d9f1ee8b7127a2991735405909344eecc3fc0. BY FILE throughout: my own reading of the files' lines
and arithmetic on the sizes written there. Nothing was run; none of it is MEASURED. The table's files were read only (B1829).

## The rules, with their lines
- The kinds: src/scenes/table/kinds.ts lines 35 to 96, 37 rows, each with its size x, y, z in metres as it rests. Nine are flat
  (card, stack, bill, ranking_card, house_card, matchbook, cap, quarter, print); 28 are not.
- What a hand is told of a thing: src/hands/table-port.ts line 183. radius = half the lesser of x and z (kinds.ts line 111);
  half height = half of y for a thing that is not flat and not tipped (things.ts lines 155 to 158; tipped, half of x).
- The grip's name is the hands' own, not the table's grip column: src/hands/grips.ts lines 163 to 164 and 221 to 222, 422 to 427.
  "fist" for a wrapped kind (roll, glass, whiskey_glass, whiskey_bottle, beer_bottle), for a kind named in FIST_KINDS (those five
  and keys, lighter, bottle_opener, can), and for any thing not flat with radius over 0.024 m. Every other thing: "pinch".
- The scripted hand: src/hands/sources/scripted.ts lines 396 to 397. From straight over, then straight down, only for a thing
  not flat, not the roll, not the keys, with the grip "fist". Every other take is one reach (line 472).
- The mouse: src/hands/sources/mouse.ts lines 701, 706 and 783 to 786 (its note 773 to 782). A press comes down from over on a thing not flat with
  half height 0.03 m or more, or on the table with half height FROM_OVER_M = 0.02 m or more. Two more cases bring it over a
  lower thing: a standing thing beside it inside the push's reach (lines 794 to 806, note 787 to 793), and a thing still sliding in (809 to 812).
- The table's push: src/scenes/table/queries.ts lines 787 to 826. Reach 0.045 m plus the radius, from the table's grip point.
- The hold: src/hands/system.ts lines 463 to 465. Within 0.042 m of the stand-in (the greater of radius and half height),
  from the hands' pinch point. How far the table's grip point lies from the hands' pinch point I did not read: UNKNOWN.

## The nine kinds that are not flat and pinched
| kinds.ts line | kind | size x, y, z, m | radius, mm | half height, mm | the table's grip column | scripted hand | mouse comes over it by its 0.02 m limit? | push reach, mm | hold reach from the middle, mm |
|---|---|---|---|---|---|---|---|---|---|
| 50 | die | 0.016, 0.016, 0.016 | 8.0 | 8.0 | dice | one reach | NO, 12.0 mm under | 53.0 | 50.0 |
| 55 | cigar | 0.018, 0.018, 0.13 | 9.0 | 9.0 | cigar | one reach | NO, 11.0 under | 54.0 | 51.0 |
| 56 | cigar_cutter | 0.06, 0.006, 0.03 | 15.0 | 3.0 | cigar cutter | one reach | NO, 17.0 under | 60.0 | 57.0 |
| 59 | peanut | 0.016, 0.012, 0.016 | 8.0 | 6.0 | peanut | one reach | NO, 14.0 under | 53.0 | 50.0 |
| 64 | dart | 0.012, 0.012, 0.14 | 6.0 | 6.0 | pinch | one reach | NO, 14.0 under | 51.0 | 48.0 |
| 72 | quarters (the paper roll) | 0.07, 0.0243, 0.0243 | 12.15 | 12.15 | roll | one reach | NO, 7.85 under | 57.15 | 54.15 |
| 84 | flare | 0.2, 0.038, 0.038 | 19.0 | 19.0 | fist | one reach | NO, 1.0 under | 64.0 | 61.0 |
| 87 | firecracker (one) | 0.008, 0.008, 0.04 | 4.0 | 4.0 | pinch | one reach | NO, 16.0 under | 49.0 | 46.0 |
| 89 | bottle_rocket | 0.28, 0.04, 0.04 | 20.0 | 20.0 | pinch | one reach | YES, by 0.0 mm (0.04 / 2 >= 0.02 holds exactly) | 65.0 | 62.0 |

So by file the mouse comes over ONE of the nine by its limit, the rocket, with no margin, and over none of the other eight
unless a standing thing lies beside it or it is still sliding in. For all nine the push's reach is 3.0 mm more than the hold's.

## Two more that get the one reach though the whole hand takes them
| kinds.ts line | kind | size, m | radius, mm | half height, mm | scripted hand | mouse by its 0.02 m limit |
|---|---|---|---|---|---|---|
| 43 | roll | 0.066, 0.054, 0.054 | 27.0 | 27.0 | one reach: left out of the from-over way by name (scripted.ts line 397; the note at 391 to 392 says why) | YES, 7.0 mm over |
| 51 | keys | 0.09, 0.008, 0.09 | 45.0 | 4.0 | one reach: left out by name | NO, 16.0 under |

## Where the hands' rule and the table's grip column differ, by file
- flare: the table's column says "fist"; by grips.ts line 164 its radius 19.0 mm is not over 24, so the hands pinch it.
- quarters: the column says "roll"; the hands pinch it (12.15 mm; it is not among the wrapped kinds).
- firecrackers (the string, line 86, 0.089 x 0.0143 x 0.15): the column says "pinch"; its radius 44.5 mm is over 24, so the hands
  take it by the fist and the scripted hand comes from over it. Half height 7.15 mm: the mouse does not come over it by its limit.
The other 17 kinds not flat are fist-held and come to from over by the scripted hand: glass, whiskey_bottle, beer_bottle,
ashtray, lighter, cigar_box, peanut_bowl, beer_case, bottle_opener, ball, camera, boombox, hairspray, firecrackers, extinguisher,
clippers, tonic (9 + 2 + 17 = 28).

## STATED and UNKNOWN
- STATED (the shop's, by the lead's B6143 (2), not run by me): never held of 180, rocket 35, darts 12, flare 5. All three are
  among the nine above.
- UNKNOWN: whether any of the other six of the nine is ever missed, and how often; whether a thing of these kinds is ever tipped
  when taken (a tipped thing's half height is half of x); what a tracked hand in a headset does; whether the mouse in fact
  comes over the rocket (read by file only, at the limit exactly).
- Nothing is mended, built or run on this page.

# B5801 (2), (3): the one scratch build of the tip from the ember's ring, read under E1 to E8; and the px sum

sal2, Dec 10 2026, 4:25 AM MT. Build 247dc546aeff4946554926efe29cd738c6f6362e on agent/sal2-ember-tip-trial (base ff16c96a; measure.ts and
places.json alone). Bars: BARS.b5794.md (ac353e02); the one clause of the words: WORDS.b5801.md (d65f537c), taken by B5807.
THE BUILD IS CLOSED BY NAME ON E5 AND E6 (the cards). No second build. E9 and E10 are not read.

| bar | read on the build (rough = film to 0.001 mm unless said) | ff16c96a, same probe | reads |
|---|---|---|---|
| E1 | tip 0.000 mm outside the ember points' box; 0.301 mm from the ember's far end along the cigar's own long line | 31.519 mm outside; 23.76 mm | holds |
| E2 | film against rough at home 0.000 mm (tip [147.432, 1113.863, -499.076] mm on both) | 0.000 | holds |
| E3 | 143 clips, 5,190 steps a tier: tip to the ring taken anew from live points, most 0.0000 mm; 0 not finite. Thread 0's start: by the rows (all-clips row 1, smoke-track rows 1 and 2 passed), not by this probe | 49.9073 mm on every step | holds |
| E4 | places.json by npm run sal:places alone; cigarTip alone moves, [0.1558, 1.1323, -0.5447] to [0.1474, 1.1139, -0.4991]; the rows that hold the three rest pins passed (all-clips row 1; actions-props row 2; smoke-track rows 1, 2) | passed | holds |
| E5 | tests/scene.sal.actions-props.test.ts: 5 rows, 4 passed, 1 failed: "sal.action.look-at-his-cards.1@11 card-cigar: expected 0.09649 to be greater than 0.1" (line 447). The row stops at its first red; the limits after it in that row are not read by the row | 5 passed | RED by name |
| E6 tap-ash | tip's x 4.559 mm from the ashtray's x at step 20 (bar 12); the fit's turn of the right upper arm 9.948 degrees | 5.417 mm; 6.815 degrees (the ring itself 22.46 mm off) | holds |
| E6 cards | fan to tip, least over steps 2 to steps-3: look-at-his-cards.1 76.146 mm (step 12), .3 73.639 mm (step 33), .2 (laid down, no fit) 167.374 mm; bar 106. The fit's turn of the left upper arm 20.054 degrees on .1 and .3: the top of its search (0.35 rad) | 113.511, 113.534, 215.218 mm to the old tip; 18.017, 18.487 degrees. The ring itself stood 68.322 and 67.774 mm from the fan | RED by name |
| E7 | most growth of a step: hold R +4.458 mm (idle-at-the-table.2 step 9, 9.694 to 14.152), hold L +3.692 mm (look-at-his-cards.1 step 4), +2.839 mm (.3 step 48), .2 0.000; bar 5.0. Sip-cut probe 0 of 4,620 on rough and on film | 0 of 4,620 | holds, 0.54 mm under |
| E8 | 0 of 4,368 cuts not after "look at his cards" with a place over 0.001 mm apart, rough and film (most 0.0000 mm). After "look at his cards": 168 of 252 apart, most 11.64 mm | - | holds |

Read beside E4, not asked: tests/scene.sal.all-clips.test.ts 3 rows, 2 passed, 1 failed: "sal.action.pull-in-the-pot.2@6 card-cigar:
expected 0.10872 to be greater than 0.11" (line 415). tests/scene.sal.smoke-track.test.ts 3 rows, 3 passed. tsc 0.

What the reds say in numbers: on ff16c96a the 114 mm the cards fit holds is held to a point 49.91 mm beside the ember; the ember's
ring itself stands 68.3 and 67.8 mm from the nearest card corner there. With the tip on the ring the fit turns to its top and reaches
76.1 and 73.6 mm.

What weakens the reads: the probe's face is still (no turn of head or shoulders, no breath); the rows use their own setup, so the
row's 96.49 mm at step 11 and the probe's 76.15 mm at step 12 are not the same pose read twice. The probe's card measure is the fit's
own (five cards, middle and four corners). The fit's turn is read by a wrapper round makeHeadFit in the probe's file alone: the
largest turn of the upper arm's world quaternion across apply() on any step.

## (3) The smoke's foot against the ember's ring from the seat at rest, by a sum, no draw

Camera by files: eye [0, 1.2, 0.9] m, aim straight ahead 10.1 degrees down, upright field 70 degrees (src/core/world.ts 1034,
src/scenes/room/fit.ts 93, config formats.seatFovDegrees). Foot = the measure's tip [155.81, 1132.31, -544.69] mm; ring
[147.43, 1113.86, -499.08] mm. Film and rough: the same points to 0.001 mm and the same camera, so the same px.

| picture | foot px | ring px | foot from ring | thread's width at its foot (8 mm) |
|---|---|---|---|---|
| 1280x960 (the strip's size) | 714.5, 390.8 | 712.6, 401.0 | 10.4 px: 1.9 right, 10.2 up | 3.8 px |
| 1920x1080 | 1043.8, 439.6 | 1041.7, 451.1 | 11.7 px: 2.1 right, 11.5 up | 4.3 px |
| 2720x1530 (formats.seatStill) | 1478.7, 622.8 | 1475.7, 639.0 | 16.5 px: 3.0 right, 16.3 up | 6.1 px |

Of the 49.91 mm, 45.02 mm lie along the line of sight (the foot is farther from the seat than the ember) and 21.53 mm across it:
0.9 degrees at the seat, whatever the picture's size. px grow with the picture's height. A check of the sum: places.json's mount
falls at (639.4, 324.2) at 1280x960; the strip's log gave the head at (639, 321). UNKNOWN: what a headset's eyes show (two eyes,
a head that moves); the sum is the still camera at rest alone.

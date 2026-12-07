# The plate and the take-off: what was measured (Dec 5, 2026)

Every line is MEASURED by the shop's builder on its own machine unless it says STATED.

## The plate (B907, 3; B930, 3)

Stills: `a07c8dc2/plates/`, rendered from a07c8dc2bc442a44f062fec8a3b94cbbe52c06f5 with zero changes, rough tier,
1280x720, the house card at 3x from the seat's eye place, JPEG 90.

| file | tick | ticks after the ninth's press | the take's row of the shop |
|---|---|---|---|
| a_c418.jpg | 3,028 | 418 | orders [camera, pressed 2,610]; full []; card dollars 60 |
| b_c700.jpg | 3,310 | 700 | orders [camera 2,610, camera 3,110]; full []; card dollars 20 |
| a_c1830.jpg | 4,440 | 1,830 | orders []; full [camera, tick 4,410]; card dollars 100 |
| a_c2100.jpg | 4,710 | 2,100 | orders []; full []; card dollars 100 |

Read from the JPEGs (near, not exact): the plate's ground reads mean RGB 87,65,47 with one or two orders waiting
and 99,66,49 on tick 4,440. Drawn into the card's canvas: #1e1712 (30,23,18) and #2a1814 (42,24,20).

## Where a ninth order would come, the night of eight of the tests

The night of tests/shop.cap.test.ts and tests/shop.takeoff.test.ts: lighter, glass, whiskey bottle, peanuts,
hairspray, beer, ball, quarters bought one after another through the shop's engine and the table's own serve.
They stand: five on the felt (bought.1, 2, 5, 6, 7), three by the floor (bought.3, 4, 8).

Asked of the table's own `orderChoice(list, item)` for each of the menu's 18 things:

| the list | come on the felt | come by the floor |
|---|---|---|
| all eight standing | 2: lighter, dice | 16 |
| less bought.1 (the lighter) | 8: lighter, dice, glass, beer, ball, quarters, hairspray, tonic | 10 |
| less bought.2 (the glass) | 2: lighter, dice | 16 |
| less bought.5 (the hairspray) | 2: lighter, dice | 16 |
| less bought.6 (the beer) | 6: lighter, dice, beer, ball, hairspray, tonic | 12 |
| less bought.7 (the ball) | 7: lighter, dice, beer, ball, quarters, hairspray, tonic | 11 |

Three orders lie by the floor, the most the cap lets lie there. So for 16 of the 18 things the cap's answer on
that night is "waits, and the missing room is the floor's"; for the lighter and the dice it is "waits" for the
whole count.

## The ten nights counted before the take-off and with it (B930, 5; B951, 3)

From commit 54f14d944cb454cfe9f8631f9294d6876c09cd9c, tree clean, the list read (411 items) in every run. Files: `54f14d94/nights/<run>-<none|standin>/`. `none` is the engine as built (no mayTakeOff: nothing can be named). `standin` is a stand-in for the table in the tool alone: mayTakeOff yes for every thing, the named thing away 196 ticks after its naming, no arm drawn. In view = within 61 degrees of straight ahead of the head on the tick the thing was named to go (the cap itself names nothing within 70).

| run | take-off | orders | served | dropped by the guard | served that waited | longest wait of a served order (s) | things named to go by the cap | of them within 61 degrees | within 70 degrees | nearest (degrees) | came of an order not served | take-offs named | taken off | most standing |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| nine-3600 | none | 68 | 68 | 0 | 0 | 0 | 13 | 0 | 0 | 74 | 0 | 0 | 0 | 8 |
| nine-3600 | standin | 68 | 68 | 0 | 0 | 0 | 13 | 0 | 0 | 74 | 0 | 0 | 0 | 8 |
| nine-end | none | 68 | 68 | 0 | 0 | 0 | 13 | 0 | 0 | 74 | 0 | 0 | 0 | 8 |
| nine-end | standin | 68 | 68 | 0 | 0 | 0 | 13 | 0 | 0 | 74 | 0 | 0 | 0 | 8 |
| all-end | none | 184 | 102 | 82 | 0 | 0 | 47 | 0 | 0 | 71.3 | 0 | 0 | 0 | 8 |
| all-end | standin | 118 | 113 | 5 | 3 | 22.25 | 56 | 0 | 0 | 71.3 | 0 | 4 | 4 | 8 |
| all-end-lookround | none | 121 | 111 | 8 | 44 | 28.43 | 65 | 0 | 0 | 72.8 | 0 | 0 | 0 | 8 |
| all-end-lookround | standin | 118 | 109 | 7 | 44 | 15.7 | 57 | 0 | 0 | 72.1 | 0 | 4 | 4 | 8 |

The take-offs of the stand-in, each: all-end, seed 1: bought.1 named on tick 12,631 (the field null again on 12,859), bought.2 on 23,984, bought.3 on 24,213, bought.4 on 26,730. all-end-lookround: seed 1 bought.1 on tick 2,972; seed 3 bought.2 on 5,177; seed 4 bought.1 on 2,320 and bought.1.2 on 5,001. Each was done 228 ticks after its naming; none was taken by the player, given up or ended by its order leaving.

A night with a take-off is not the same night after it: all-end seed 1 ends on tick 59,061 with none (98 orders, 16 served, 82 dropped by the guard) and on tick 35,144 with the stand-in (32 orders, 27 served, 5 dropped by the guard). The other nine nights of all-end have the same length in ticks and the same count of orders and of dropped orders with and without (nothing was named on them).

## The OWNED badge (B980, 2a), from 74ef2676

Stills: `74ef2676/owned/o_c418.jpg` and `o_c1830.jpg`, one take on rough (seed 1987, preset shop.lighter, the ninth order a second bottle of whiskey), the house card at 3x from the seat, 418 and 1,830 ticks after the ninth's press. Read from the JPEG of `o_c418.jpg` (a box's size in pixels, not a colour): the badge's dark box is 22 px wide and 10 px tall in the 1,280 x 720 still at 3x; its word is about 4 px tall and its letters are not apart in the picture. On the card's 512 px canvas of rough the badge's type is 10 px (20 px on the 1,024 px canvas of film).

## The OWNED badge in pairs, and the card's face as a trial (B993, 6; B980, 2b): rough tier

All MEASURED from stills drawn from clean commits by `pipeline/look/bench/shop_tools/capstrip.mjs --things lighter,glass,whiskey_bottle,peanuts,hairspray,beer,ball,whiskey_bottle --ninth whiskey_bottle --plates 418,1830 --times 1,3 --ground [--lamp off]`
(the free camera at the seat's eye aimed at the card's middle; the page is the bottle's, owned twice). Each pair is the middle half of the
width of two stills side by side, pixel for pixel, JPEG at quality 90, nothing drawn on it; its record names both commits and both
stills' sha256. "Lamp off" is not a pulled chain: the tool sets lamp.on false and lamp.level 0 in every row of the take's room.
The film tier's stills are not here yet (a take of this length on film ran over 9 minutes on this machine and was stopped; it runs again).

Commits: `9e1383b3` the badge as it was before 74ef2676 (74ef2676 undone whole, for the left halves alone); `e43bdec6` the badge as built
(74ef2676 back whole; its tree is the tree of `6f88bb6f`); `eef6d38b` the trial of the card's face (roughness 1.0, metalness 0.0,
envMapIntensity 0.0 against 0.72, 0.0, not set).

**The badge** (`e43bdec6/owned/`: `p_rough_<on|off>_x<1|3>.jpg`, left `9e1383b3`, right `e43bdec6`; `<commit>_rough_<on|off>_badge.png` is the
badge's part of the 3x still, 43 by 29 px, and its record's numbers are read from that file):

| lamp | commit | pixels darker than 0.8 of the paper | their box, px | their mean RGB | the darkest RGB |
|---|---|---|---|---|---|
| on | 9e1383b3 | 272 | 35 x 10 | 105.3, 121.6, 72.4 | 90, 113, 64 |
| on | e43bdec6 | 324 | 35 x 11 | 119.2, 88.1, 61.8 | 87, 64, 46 |
| off | 9e1383b3 | 364 | 37 x 11 | 5.1, 3.9, 1.0 | 0, 1, 0 |
| off | e43bdec6 | 423 | 37 x 12 | 8.1, 3.6, 1.1 | 0, 0, 0 |

The mean takes in the border and the letters' edges with the ground. At 1x on rough the whole card is about 110 px wide in the 1280 px frame.
With the lamp off the paper itself is dark, so the rule "darker than 0.8 of the paper" counts other pixels than with it on.

**The card's face** (`eef6d38b/material/`: `m_rough_<on|off>_c<418|1830>.jpg`, left `e43bdec6`, right `eef6d38b`; c418 is the plate saying ORDERED,
c1830 TABLE'S FULL; `<commit>_rough_<on|off>_c<n>_plate.png` is the plate's part of the 3x still, 192 by 50 px, and the ground's RGB is the mean
of a patch of 16 by 15 px of the plate's ground left of its word, read from that file):

| lamp | plate | drawn | e43bdec6: mean (least to most) | eef6d38b: mean (least to most) |
|---|---|---|---|---|
| on | ORDERED | 30, 23, 18 | 87.9, 64.4, 47.0 (87, 64, 47 to 89, 65, 47) | 42.0, 25.9, 15.0 (42, 25, 15 to 42, 26, 15) |
| on | TABLE'S FULL | 42, 24, 20 | 98.4, 65.2, 48.0 (98, 65, 48 to 99, 66, 48) | 56.3, 26.8, 17.0 (56, 26, 17 to 57, 27, 17) |
| off | ORDERED | 30, 23, 18 | 0, 0, 0 | 0, 0, 0 |
| off | TABLE'S FULL | 42, 24, 20 | 0, 0, 0 | 0, 0, 0 |

The paper beside the plate, lamp on (the brightest pixel of the same files' x 2 to 13, y 1 to 6): 243, 207, 171 on `e43bdec6`, 241, 204, 164 on `eef6d38b`.

Film tier, the time of a take (MEASURED on this machine, 4 cores, software drawing): two takes of 4,452 ticks side by side
(`--tier film`, 2720 by 1530) had not ended after 9 min 10 s on the first try (stopped by me) and had run over 17 min on
the second try at 1:31 PM MT, Dec 5, not ended. On rough the same two takes side by side end in 55 to 59 s.
The second try was stopped by me at 1:35:01 PM MT after 1,264 s (21 min 4 s), not ended (B1007, 4). No film still of
the card exists from this pass so far; the next film takes are at 3x with the lamp on only, two of them.

The take-off and an order of three things (MEASURED in tests/shop.takeoff.test.ts, Dec 5): at a night of eight single
things, five stand on the felt and three orders lie by the floor (so in every list of eight single things tried: four
lists). An order of three darts pressed there finds no place on the felt with one thing off it and would come by the
floor, which is full; the take-off names nothing when the missing room is the floor's (B930, point i), so none of the
three take-offs it needs begins and the guard drops it. At a night of eight things with one order by the floor (five
single things and two dice on the felt, the quarters by the floor) the same order is served after three take-offs.

The take-off's rule (i), restated (the lead's ruling B1029, 3; in the code's comment in src/shop/takeoff.ts). Before: no
thing was named when the missing room was the floor's, and none when with that one thing gone the order would wait for the
floor instead. Now: the cap is asked with the things the table says yes for gone, the oldest first, one more each time. A
thing is named when some number of them makes the cap stop waiting; that number is what the order needs. Nothing is named
when even with every one of them gone it still waits, for the floor's room or for the count. Things are named one at a
time, the oldest first, the next on the tick after the one before is done; the cap is asked anew on every tick. On the
tick a thing is named, the last of the things still needed must be away before the guard's limit (since + (needed - 1)
x 229 + 196 ticks).

MEASURED in tests/shop.takeoff.test.ts on that rule, at the night of eight single things (five on the felt, three orders
by the floor), the table's part a stand-in that says yes for every thing:
- Three darts behind two dice: bought.1 and bought.2 go for the dice, bought.5, 6 and 7 for the darts; both served.
- A camera as the ninth order: with one, two, three or four things off the felt it would still come by the floor. All
  five things on the felt are taken off for it (named 601, 830, 1,059, 1,288 and 1,517 ticks after its press, the fifth
  done at 1,745); it is then served on the felt. Four things stand: the three by the floor and the camera.
- A boombox as the ninth order: it stands by the floor whatever leaves the felt; nothing is named, dropped at 1,800.

## The ten nights three ways: before the guard's clock, with it, and with the take-off for several things (B993, 3; B1029, 2 and 3)

MEASURED Dec 5 by `capnights.ts` of `db4a4681` on three commits: `b82544c2` (before the clock) and `0cd74f2b` (the clock) with that tool copied over theirs in a scratch tree (their records say "+1 changes": the tool alone), and `db4a4681` (the clock and the rule for several things) from the clean commit. List read. Files: `<commit8>/nights/<run>/`. "stand-in" is the tool's own yes for every thing; the table's `mayTakeOff` is not on the join's branch yet (read at 87bd052b).

The nine things once each (`nine-3600`, `nine-end`), with and without the stand-in: the same on all three commits: 68 orders, 68 served, 0 dropped, the longest line 2, the longest press-to-end 490 ticks.

The whole menu round and round, each night to its end:

| commit | head | take-off | orders | served | dropped | by the guard | things taken off (named, done) | most in line, a night | longest press-to-end, ticks, a night | orders over 5,400 ticks | presses that made no order while a line stood, a night | of them with the player's dollars at or over the price | most dollars held by unpaid orders, a night | ticks with a line | of them with no plate | taken off for an unserved order |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `b82544c2` | the night's own | none | 184 | 102 | 82 | 82 | 0, 0 | 6, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 1799, 442, 283, 718, 638, 462, 328, 338, 463, 342 | 0 | 59, 1, 0, 1, 2, 1, 1, 0, 2, 1 | 52, 0, 0, 1, 1, 0, 0, 0, 0, 0 | 150, 50, 50, 70, 50, 50, 50, 50, 50, 50 | 68402 | 0 | 0 |
| `b82544c2` | the night's own | stand-in | 118 | 113 | 5 | 5 | 4, 4 | 5, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 1799, 442, 283, 718, 638, 462, 328, 338, 463, 342 | 0 | 13, 1, 0, 1, 2, 1, 1, 0, 2, 1 | 9, 0, 0, 1, 1, 0, 0, 0, 0, 0 | 130, 50, 50, 70, 50, 50, 50, 50, 50, 50 | 34448 | 0 | 0 |
| `b82544c2` | looking round | none | 121 | 111 | 10 | 8 | 0, 0 | 4, 5, 3, 4, 2, 2, 1, 2, 2, 2 | 1833, 1909, 1935, 1949, 1519, 462, 411, 1165, 710, 758 | 0 | 18, 18, 12, 8, 5, 1, 1, 3, 10, 2 | 14, 13, 8, 7, 1, 0, 0, 2, 4, 1 | 110, 110, 110, 130, 50, 50, 50, 50, 50, 50 | 52912 | 0 | 0 |
| `b82544c2` | looking round | stand-in | 118 | 109 | 9 | 7 | 4, 4 | 5, 5, 3, 4, 2, 2, 1, 2, 2, 2 | 1983, 1909, 1923, 1923, 1519, 462, 411, 1165, 710, 758 | 0 | 14, 18, 9, 11, 5, 1, 1, 3, 10, 2 | 12, 13, 5, 9, 1, 0, 0, 2, 4, 1 | 110, 110, 110, 130, 50, 50, 50, 50, 50, 50 | 50770 | 0 | 0 |
| `0cd74f2b` | the night's own | none | 128 | 102 | 26 | 26 | 0, 0 | 6, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 10799, 442, 283, 718, 638, 462, 328, 338, 463, 342 | 22 | 131, 1, 0, 1, 2, 1, 1, 0, 2, 1 | 108, 0, 0, 1, 1, 0, 0, 0, 0, 0 | 160, 50, 50, 70, 50, 50, 50, 50, 50, 50 | 73202 | 0 | 0 |
| `0cd74f2b` | the night's own | stand-in | 114 | 114 | 0 | 0 | 8, 8 | 5, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 4137, 442, 283, 718, 638, 462, 328, 338, 463, 342 | 0 | 22, 1, 0, 1, 2, 1, 1, 0, 2, 1 | 14, 0, 0, 1, 1, 0, 0, 0, 0, 0 | 120, 50, 50, 70, 50, 50, 50, 50, 50, 50 | 36069 | 0 | 0 |
| `0cd74f2b` | looking round | none | 112 | 109 | 3 | 1 | 0, 0 | 5, 5, 3, 4, 2, 2, 1, 2, 2, 2 | 2389, 3287, 1935, 2249, 1519, 462, 411, 1165, 710, 758 | 0 | 15, 19, 12, 7, 5, 1, 1, 3, 10, 2 | 14, 13, 8, 6, 1, 0, 0, 2, 4, 1 | 110, 110, 110, 130, 50, 50, 50, 50, 50, 50 | 49503 | 0 | 0 |
| `0cd74f2b` | looking round | stand-in | 116 | 113 | 3 | 0 | 4, 4 | 5, 5, 3, 4, 2, 2, 1, 2, 2, 2 | 3094, 3287, 1923, 2626, 1519, 462, 411, 1165, 710, 758 | 0 | 19, 19, 9, 8, 5, 1, 1, 3, 10, 2 | 15, 13, 5, 7, 1, 0, 0, 2, 4, 1 | 110, 110, 110, 130, 50, 50, 50, 50, 50, 50 | 50884 | 0 | 0 |
| `db4a4681` | the night's own | none | 128 | 102 | 26 | 26 | 0, 0 | 6, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 10799, 442, 283, 718, 638, 462, 328, 338, 463, 342 | 22 | 131, 1, 0, 1, 2, 1, 1, 0, 2, 1 | 108, 0, 0, 1, 1, 0, 0, 0, 0, 0 | 160, 50, 50, 70, 50, 50, 50, 50, 50, 50 | 73202 | 0 | 0 |
| `db4a4681` | the night's own | stand-in | 114 | 114 | 0 | 0 | 8, 8 | 5, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 4137, 442, 283, 718, 638, 462, 328, 338, 463, 342 | 0 | 22, 1, 0, 1, 2, 1, 1, 0, 2, 1 | 14, 0, 0, 1, 1, 0, 0, 0, 0, 0 | 120, 50, 50, 70, 50, 50, 50, 50, 50, 50 | 36069 | 0 | 0 |
| `db4a4681` | looking round | none | 112 | 109 | 3 | 1 | 0, 0 | 5, 5, 3, 4, 2, 2, 1, 2, 2, 2 | 2389, 3287, 1935, 2249, 1519, 462, 411, 1165, 710, 758 | 0 | 15, 19, 12, 7, 5, 1, 1, 3, 10, 2 | 14, 13, 8, 6, 1, 0, 0, 2, 4, 1 | 110, 110, 110, 130, 50, 50, 50, 50, 50, 50 | 49503 | 0 | 0 |
| `db4a4681` | looking round | stand-in | 116 | 113 | 3 | 0 | 7, 7 | 5, 5, 3, 4, 2, 2, 1, 2, 2, 2 | 3094, 3287, 1923, 2626, 1519, 462, 411, 1165, 710, 758 | 0 | 19, 18, 9, 8, 5, 1, 1, 3, 10, 2 | 15, 13, 5, 7, 2, 0, 0, 2, 4, 1 | 110, 110, 110, 130, 50, 50, 50, 50, 50, 50 | 50691 | 0 | 1 |

Orders over 5,400 ticks from the press to the end: only with no take-off and the night's own head, all on seed 1: 22 on `0cd74f2b` and 22 on `db4a4681` (the same ones); the longest 10799 ticks (seed 1 hairspray: in the queue from tick 24631, dropped by the guard on tick 35430). Each: seed 1 quarters: in the queue from tick 12931, dropped by the guard on tick 19230, 6299 ticks; seed 1 clippers: in the queue from tick 15331, dropped by the guard on tick 21030, 5699 ticks; seed 1 tonic: in the queue from tick 15631, dropped by the guard on tick 22830, 7199 ticks; seed 1 lighter: in the queue from tick 15931, dropped by the guard on tick 24630, 8699 ticks; seed 1 peanuts: in the queue from tick 17431, dropped by the guard on tick 26430, 8999 ticks; seed 1 tonic: in the queue from tick 21031, dropped by the guard on tick 28230, 7199 ticks; seed 1 peanuts: in the queue from tick 22831, dropped by the guard on tick 30030, 7199 ticks; seed 1 camera: in the queue from tick 24031, dropped by the guard on tick 31830, 7799 ticks; seed 1 boombox: in the queue from tick 24331, dropped by the guard on tick 33630, 9299 ticks; seed 1 hairspray: in the queue from tick 24631, dropped by the guard on tick 35430, 10799 ticks; seed 1 peanuts: in the queue from tick 28231, dropped by the guard on tick 37230, 8999 ticks; seed 1 darts: in the queue from tick 33931, dropped by the guard on tick 40830, 6899 ticks; seed 1 ball: in the queue from tick 34231, dropped by the guard on tick 42630, 8399 ticks; seed 1 quarters: in the queue from tick 34531, dropped by the guard on tick 44430, 9899 ticks; seed 1 lighter: in the queue from tick 37531, dropped by the guard on tick 46230, 8699 ticks; seed 1 glass: in the queue from tick 38131, dropped by the guard on tick 48030, 9899 ticks; seed 1 peanuts: in the queue from tick 39031, dropped by the guard on tick 49830, 10799 ticks; seed 1 lighter: in the queue from tick 42931, dropped by the guard on tick 51630, 8699 ticks; seed 1 glass: in the queue from tick 43531, dropped by the guard on tick 53430, 9899 ticks; seed 1 peanuts: in the queue from tick 44431, dropped by the guard on tick 55230, 10799 ticks; seed 1 lighter: in the queue from tick 48331, dropped by the guard on tick 57030, 8699 ticks; seed 1 peanuts: in the queue from tick 49831, dropped by the guard on tick 58830, 8999 ticks.

The one thing taken off for an order that was then not served (`db4a4681`, the head looking round, the stand-in): seed 2 bought.13 taken off by tick 17176 for lighter (in the queue from tick 15631): gone from "waiting" on tick 17308. That order (a lighter, $10) was first in line from tick 16,347, its thing was named on tick 16,948 and done on 17,176; it then waited 131 ticks more and left the queue on tick 17,308 with `buy.short`, the player's dollars 0. Why its reach did not begin in those 131 ticks: UNKNOWN (the gate's state is not in the tool's rows).

Things that left with no hand on them within 61 or 70 degrees on the naming's tick, and things that came with no serve, in the twelve runs of the table above: 0, 0, 0.


## One film take alone (the lead's B1029, 4)

MEASURED on this machine (4 cores, software drawing), Dec 5, 2:22 PM MT, from `9b6be548`, nothing changed, no other render and no test beside it:
`capstrip.mjs --tier film --plates 418,1830 --times 3 --ground`, lamp on, 2720 by 1530. The tool's own stage times, in seconds from its start:

| stage | at |
|---|---|
| the page is open | 12.6 |
| the take is made and loaded (4,452 ticks; the world stepped, nothing asked to be drawn by the tool) | 16.5 |
| the first still is drawn (the one asked for to find the card) | 226.1 |
| the still at 418 ticks after the ninth's press is drawn and read | 401.7 |
| the still at 1,830 ticks is drawn and read | 578.1 |

The whole take: 580 s, exit 0. The take itself costs 4 s; each still drawn at this tier costs 176 to 210 s. Three stills are drawn, two are kept.
The two takes side by side that had not ended after 21 min 4 s drew five stills each (the first, then two plates at 1x and 3x), one take
with the lamp on and one with it off. (A line of this section as first pushed in `95a0e7ac` said nine stills each: that was wrong.)

## The card's face on film (the lead's B1007, 3 and B1029, 4)

`9b6be548/film/`: `m_film_on_c<418|1830>.jpg`, the house card at 3x from the seat, lamp on, 2720 by 1530, the middle half of the width of
each still side by side. Left `48b7c1f1` (the face of roughness 0.72, metalness 0.0, envMapIntensity not set), right `9b6be548` (roughness
1.0, metalness 0.0, envMapIntensity 0.0, as in `2fce10b1`). c418 is the plate saying ORDERED, c1830 TABLE'S FULL.
`<commit>_film_on_c<n>_plate.png` is the plate's part of the still, 408 by 106 px; the ground's RGB is the mean of a patch of 34 by 32 px of
the plate's ground left of its word, read from that file.

The left half is drawn from `48b7c1f1` with `pipeline/look/bench/shop_tools/capstrip.mjs` of `9b6be548` copied over that commit's own (the
lead's B1007, 2), so its records name `48b7c1f1...+changes`: that one file is the change, nothing under `src/`. The right half is from
`9b6be548` with nothing changed. Both takes have the same sha256 (`bb357ea6...`) and the same shop rows on the two ticks. One take at a time,
582 s and 580 s.

| plate | drawn | 48b7c1f1: mean (least to most) | 9b6be548: mean (least to most) |
|---|---|---|---|
| ORDERED | 30, 23, 18 | 87.8, 64.3, 46.9 (87, 64, 46 to 88, 65, 47) | 42.0, 25.9, 15.0 (42, 25, 15 to 42, 26, 15) |
| TABLE'S FULL | 42, 24, 20 | 98.3, 65.0, 47.9 (98, 64, 47 to 99, 66, 48) | 56.2, 26.7, 17.0 (56, 26, 17 to 57, 27, 17) |

The paper beside the plate (the brightest pixel of the same files' x 4 to 28, y 2 to 13, the rough tier's patch scaled by 2720 / 1280):
243, 207, 171 on `48b7c1f1`, 241, 204, 164 on `9b6be548`, on both plates.

Beside the rough tier's numbers above (`e43bdec6` and `eef6d38b`): ORDERED 87.9, 64.4, 47.0 and 42.0, 25.9, 15.0; TABLE'S FULL 98.4, 65.2, 48.0
and 56.3, 26.8, 17.0; the paper 243, 207, 171 and 241, 204, 164. No number of the film tier is more than 0.2 from the rough tier's.
What still differs from the drawn colour on film with the new face: ORDERED +12.0, +2.9, -3.0; TABLE'S FULL +14.2, +2.7, -3.0.
Lamp off and 1x were not drawn on film (the lead's B1029, 4: 3x, lamp on only).

## The ten nights three ways on the merged game (B1094, 1)

MEASURED Dec 5 by `capnights.ts`, without `--allow-changes`, on a scratch merge of this branch's commit with the join's tip, committed in a scratch tree (never pushed) so the tree is clean before and after the eight runs; `tsc` 0 on each merge. A count on this branch alone is a reading, not a proof: its nights are not the merged game's nights.

### `ddab8c53` merged with the join's `4cbb5116`

Merge `a981e328b2661c5928195b6eaf554cb182e5a727` = this branch's `ddab8c53c0331d5f75da2cf1a162790cc4e81aec` + the join's `4cbb511696a2bbddc16dcab6fe5566094e5f137a`. The eight runs took 16, 17, 46, 49, 54, 61, 103, 104 s.

The nine things once each: `nine-3600`, take-off none: 68 orders, 68 served, 0 dropped; `nine-3600`, take-off stand-in: 68 orders, 68 served, 0 dropped; `nine-end`, take-off none: 68 orders, 68 served, 0 dropped; `nine-end`, take-off stand-in: 68 orders, 68 served, 0 dropped.

The whole menu round and round, each night to its end:

| head | take-off | orders | served | dropped | by the guard | things taken off (named, done) | most in line, a night | longest press-to-end, ticks, a night | orders over 5,400 ticks | things taken off for an order then unserved | left with no hand within 61 deg, 70 deg; came with no serve |
|---|---|---|---|---|---|---|---|---|---|---|---|
| the night's own | none | 128 | 102 | 26 | 26 | 0, 0 | 7, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 12599, 442, 300, 749, 638, 462, 328, 338, 463, 342 | 23 | 0 | 0, 0; 0 |
| the night's own | stand-in | 114 | 114 | 0 | 0 | 8, 8 | 5, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 4204, 442, 300, 749, 638, 462, 328, 338, 463, 342 | 0 | 0 | 0, 0; 0 |
| looking round | none | 112 | 108 | 4 | 1 | 0, 0 | 5, 6, 3, 4, 2, 2, 1, 2, 2, 2 | 2389, 4096, 1922, 2249, 1519, 462, 411, 1115, 2215, 758 | 0 | 0 | 0, 0; 0 |
| looking round | stand-in | 116 | 113 | 3 | 0 | 7, 7 | 5, 6, 3, 4, 2, 2, 1, 2, 2, 2 | 3094, 4095, 1922, 2626, 1519, 462, 411, 1115, 1325, 758 | 0 | 0 | 0, 0; 0 |

Records: `ddab8c53/nights_merge/<run>/capnights.{json,md}.record.json`, each naming the merge and its two parents.

### `493b9124` merged with the join's `49c2772d`

Merge `6050785c8e7a33b6f88ec1d976aefe6b53013c51` = this branch's `493b9124279f2dcda14a8d05766c85e37a9da118` + the join's `49c2772dea443dce9be005cf2bc04a01104582d7`. The eight runs took 17, 17, 43, 46, 53, 60, 99, 99 s.

The nine things once each: `nine-3600`, take-off none: 68 orders, 68 served, 0 dropped; `nine-3600`, take-off stand-in: 68 orders, 68 served, 0 dropped; `nine-end`, take-off none: 68 orders, 68 served, 0 dropped; `nine-end`, take-off stand-in: 68 orders, 68 served, 0 dropped.

The whole menu round and round, each night to its end:

| head | take-off | orders | served | dropped | by the guard | things taken off (named, done) | most in line, a night | longest press-to-end, ticks, a night | orders over 5,400 ticks | things taken off for an order then unserved | left with no hand within 61 deg, 70 deg; came with no serve |
|---|---|---|---|---|---|---|---|---|---|---|---|
| the night's own | none | 128 | 102 | 26 | 26 | 0, 0 | 7, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 12599, 442, 300, 749, 638, 462, 328, 338, 463, 342 | 23 | 0 | 0, 0; 0 |
| the night's own | stand-in | 114 | 114 | 0 | 0 | 8, 8 | 5, 2, 1, 3, 2, 2, 1, 2, 1, 2 | 4204, 442, 300, 749, 638, 462, 328, 338, 463, 342 | 0 | 0 | 0, 0; 0 |
| looking round | none | 112 | 108 | 4 | 1 | 0, 0 | 5, 6, 3, 4, 2, 2, 1, 2, 2, 2 | 2389, 4096, 1922, 2249, 1519, 462, 411, 1115, 2215, 758 | 0 | 0 | 0, 0; 0 |
| looking round | stand-in | 116 | 113 | 3 | 0 | 7, 7 | 5, 6, 3, 4, 2, 2, 1, 2, 2, 2 | 3094, 4095, 1922, 2626, 1519, 462, 411, 1115, 1325, 758 | 0 | 0 | 0, 0; 0 |

Records: `493b9124/nights_merge/<run>/capnights.{json,md}.record.json`, each naming the merge and its two parents.


### The order that left with no event, and the take-off that takes fewer (B1094, 2 and 3)

MEASURED by `tests/shop.takeoff-night.test.ts` of `9552afea` on the scratch merge with the join's `49c2772d` (the ten nights, the head looking round, a stand-in table; the file with `tests/shop.takeoff.test.ts` and `tests/shop.edge-cases.test.ts`: 43 of 43, 50.84 s): 116 orders; 3 left unserved, each with `buy.short` raised on its tick (seed 1 a lighter in line from 15,931, left on 16,326 from queued; seed 2 a lighter from 15,631, left on 17,501 from waiting; seed 9 darts from 15,331, left on 16,094 from waiting); by the guard 0; as the night ended 0; with no event 0. Things taken off by hand 7, for 6 orders. At the first naming of each order: the rule's sets 7 things, oldest first 7, the fewest by trying every set 7 (seed 2's dice on tick 12,912: 2, 2, 2, with 3 asks of the cap; the other five 1, 1, 1, with 1 ask).

On this branch alone (a reading; its nights are not the merged game's): 116 orders, 3 with `buy.short`, 0, 0, 0; things taken off by hand 6; the rule's sets 7, oldest first 8, the fewest 7 (seed 2's peanuts on tick 13,614: the rule 2, `bought.7` and `bought.13`; oldest first 3; the fewest 2; 5 asks).

Before the mend (`ddab8c53`): seed 2's lighter left on tick 17,501 of the merge (17,502 on this branch alone) with no event. The serve in `src/shop/buying.ts` dropped it for $0 against $10 when the cap stopped saying "waits" as the head turned away, and pushed `buy.short`; `recordShopEvent` in `src/shop/engine.ts` did not raise it, because a tap on a struck Buy had raised `buy.short` 72 ticks before and the gap between two was 90 ticks (`talk.betweenCausesSeconds`). What the talk says for two `buy.short` inside 90 ticks: UNKNOWN here.

### The siren's chain and the new event (B1136, 2; B1150): read from the shop's side

MEASURED Dec 5, 3:41 to 4:00 PM MT, in a scratch tree, nothing pushed from it.

- `tests/talk.siren.test.ts`, the file alone: 11 of 13 on `a981e328` (`ddab8c53` + the join's `4cbb5116`, before the mend), 11 of 13 on the join's `49c2772d` ALONE (nothing of this branch), 11 of 13 on the merge of `493b9124` with `49c2772d`. The same two tests each time, the same line: seed 2's chain `ef3ac5353cd495b4` against the pinned `3908ea50de4f0f16`.
- The three chains of the night with no siren, by a throwaway test calling `sirenNight(seed, [])`: on `49c2772d` alone and on `6050785c` (`493b9124` + `49c2772d`) the same: seed 2 last tick 67,059 `ef3ac5353cd495b4`; seed 3 96,524 `f94a8bc23542f4bf`; seed 1987 113,921 `717e881280732330`; lines said 385, 524, 658 on both. So this branch moves none of the three.
- What the mend does move, on the shop's own ten nights (a buy pressed every 300 ticks, the head looking round, a stand-in table; `a981e328` against `6050785c`, `world.game` and `world.talk` hashed apart on every tick): seeds 1 and 3 to 10: nothing, on any tick. Seed 2: one event more, `buy.short` on tick 17,501; `world.game` differs from tick 17,502 to the night's end (6,794 of 24,295 ticks) by one row and its count: `world.game.happenings` holds `{kind: "thing_done", name: "buy.short", man: null, happenedTick: 17500, tick: 17501, hand: 4}` on tick 17,502 where it was empty, `happeningsBefore` is 1 more from tick 17,503 on, and `view.tick` reads 17,501 for 17,439 on ticks 17,502 and 17,503; nothing else in `world.game` at ticks 17,502, 17,503, 17,600 and 24,295. `world.talk`: the same on every tick of the night. Lines said: 132 and 132, the same ids, speakers and ticks; round the event Sal's `A5.01` 17,541 to 17,630, Donnie's `A5.14` 17,712 to 17,747, Sal's `A5.05` 17,802 to 17,891 on both. No line added, none moved, no man speaking twice inside 90 ticks.

## The one still shape (B930, 7): what is built and not yet pushed, 23:11 UTC

Not pushed as code: on the rough tier the joined shape of each resting bought thing with no label is hidden and its
corners are drawn in one mesh, `shop.things.still`, with one material, rebuilt only when the set changes
(`src/shop/roughthing.ts`, `src/shop/draw3d.ts`, `tests/shop.onestill.test.ts`; page switch `?shopOneStill=off|on`).

- MEASURED: tsc 0 with it. The shop's 46 files with it on and before its own test file was there: 43 files pass,
  537 of 540 tests, 180.72 s. The three that fail, by name:
  - `tests/shop.vr-and-culling.test.ts` "[rough] passes 72-heading 360-degree VR frustum-culling audit ...": it
    counts visible meshes, 7 where it asks 22 or more.
  - `tests/shop.vr-and-perf.test.ts` "[rough] guarantees valid finite bounding boxes/spheres and zero false frustum
    culls ...": 11 where it asks 22 or more.
  - `tests/shop.tier-switch.test.ts` "produces identical ?lamp=0 and lampLevel ...": the material of
    `shop.things.still` is in the rough tier's list of materials that are not a bought thing's.
- UNKNOWN: whether a picture differs by a pixel with it on. Nothing drawn yet.
- Free space 856 MB.

## The one still shape: the first pixel and draw counts on the page (B1173, 2a and 2b), not yet proofs

MEASURED 23:25 to 23:28 UTC from clean trees, 1280x720, the rough tier, `manybought.mjs`; the pictures are in scratch
and are drawn again before they are committed (the tool is being mended: it counted the one shape as a thing with
no name, and the picture from above is drawn after the tool's own counting has switched shadows off and on).

| Picture | `26f54d59` against `d0af8b5e` (the one shape on) | `26f54d59` against `d0af8b5e` with `--one-still off` |
| --- | --- | --- |
| 21 things, from the seat | 10 of 921,600 pixels; nine by 1 of 255 in one channel, one by 7 | 1 pixel, (254, 677), by 16 |
| nine ordered, from the seat | 1 pixel, (771, 544), by 1 | 0 |
| nine ordered, from above | 6 pixels, the largest step 42 | 0 |

- The bar of 0 pixels from the seat is NOT met: 10 and 1.
- Where, read on the pictures: the seat's ten are on the boombox (eight), on the camera's striped front (one) and on
  the boombox seen through the bottle that stands before it (one). From above: four on the lower outline of the
  camera, two on the felt's ring of beads (beside the lighter, beside the ashtray), which is no shape of the shop;
  what moves those two is UNKNOWN and is read again with the tool mended.
- Draws on the page: 21 things: the whole frame 130 without it, 117 with it; the shop alone 24 and 11; shapes of
  bought things 22 and 9; 14 things in the one shape (5,998 corners, 4,932 triangles). Nine ordered (six had come):
  the whole frame 109 and 107; 224 triangles more sent with it.

## The one still shape: the pixels and the page's draws, as proofs (B1173, 2a and 2b)

Pictures: `26f54d59/still/` (before: the commit before the one shape, the tool run as an ignored copy at
`out/work/x/y/manybought.mjs` of a clean tree, B1007) and `53919cfa/still/` (after: the code of `456b3291`, the
tests and the mended bench tools; a clean tree). 1280x720, the rough tier, PNG because pixels are counted.
`each21`: one buy of each of the eighteen, 21 things at rest in the seat's view, 20 of them stood on the felt by
the tool (`--things camera --one-of-each`). `nine`: nine things ordered 60 ticks apart, drawn 3,600 ticks after
the last (`--gap 60 --rest 3600 --aim-at 0.2,0,0.85 --from 0.2,2.4,1.3 --fov 60`); six had come; `_seat` is the
seat's view, `_aimed` the same frame from above. `_off` is the after commit with `--one-still off`. `*_where.png`:
the part of the before, the same part of the after, and white where the two differ (`wherediff.py`); each
`.record.json` beside it lists every pixel. `53919cfa/still/pairs.json` is `pairdiff.py`'s count of all six pairs.

| Picture | Before against after, the one shape on | Before against after with `--one-still off` |
| --- | --- | --- |
| 21 things, from the seat | 10 of 921,600 pixels; nine by 1 of 255 in one channel, one by 7; box (672, 376) to (858, 544) | 1 pixel, (254, 677), by 16 |
| nine ordered, from the seat | 1 pixel, (771, 544), by 1 | 1 pixel, (254, 677), by 16 |
| nine ordered, from above | 4 pixels in row 81 (x 623, 624, 656, 659), steps 39, 42, 8, 8 | 0 |

- The bar of 0 pixels from the seat is NOT met with the one shape on: 10 and 1.
- Where, read on the pictures: from the seat, seven on the boombox, one at (843, 495) where a see-through bottle
  stands before the boombox (reasoned, not read: the bottle's own shape is not changed, so it is the boombox
  behind it), one on the camera's striped front (the same pixel in both of the seat's pictures; the camera is the
  take's own thing in both), and one at (672, 468) on the boombox's left side; from above, on the lower outline of
  the camera. The boombox and the camera are both in the one shape.
- The pixel at (254, 677) is the one `src/shop/ROUGH-THINGS.md` writes of ("The one pixel at (254, 677)"): it
  differs between two drawings of the same code and is not the one shape's.
- The first drawing (the section above) read 6 pixels from above, two on the felt's ring of beads. The picture
  from above was then drawn after the tool's counting; drawn before it (the tool mended in `53919cfa`), 4, none
  on the ring.
- Cause: likeliest the last bit of 32-bit numbers (a corner moved to its place when the shape is made, then by the
  card, where before it was moved once); not proven. A way to 0 that is NOT built: the one shape keeps each
  thing's own corners and reads each thing's own matrix from a table written every frame for every eye, in a
  shader of the shop's own. It costs a shader of the shop's on the rough tier and a write per frame.

The page's draws (`*_rough.json`, the renderer's own count for one sample, the joiner's way):

| | Without the one shape (`26f54d59`, and `53919cfa` with `--one-still off`: the same) | With it |
| --- | --- | --- |
| 21 things: the whole frame | 130 draws, 211,760 triangles | 117 draws, 211,760 triangles |
| 21 things: the shop alone | 24 (1 in the lamp's shadow pass) | 11 (1 in the lamp's shadow pass) |
| 21 things: shapes of bought things | 22 | 9 |
| 21 things: in the one shape | none | 14 things, 5,998 corners, 4,932 triangles, made once |
| nine ordered: the whole frame | 109 draws, 200,442 triangles | 107 draws, 200,666 triangles |
| nine ordered: the shop alone | 4 | 2 |
| nine ordered: in the one shape | none | 4 things, 1,651 corners, 1,244 triangles, made once |

- With nine ordered, 224 triangles more are sent with it: the quarters by the floor, outside the seat's view, were
  culled alone before and are now sent with the three on the felt.
- `tests/shop.onestill.test.ts` holds the 21 things' numbers (22 to 9, 14 things, 5,998 corners, 4,932 triangles)
  and the names.

## Old heads in this pass's pictures (B1181)

- Every `*_seat_*` picture in `26f54d59/still/` and `53919cfa/still/`, and every seat picture of this pass before
  them, was drawn from a tree that carries the men's old heads: OLD HEAD. The three men's heads are in the frame.
  The pictures from above (`*_aimed_*`) show no head (read on `53919cfa/still/nine_aimed_rough.png`: arms, bodies
  and the felt; no head in the frame), but the tree they were drawn from carries the old heads all the same.
- Numbers of the section above that read a head: the whole frame's draws and triangles (130, 117, 109, 107;
  211,760, 200,442, 200,666): OLD HEAD. The shop's own draws (24 to 11, 4 to 2), the shapes of bought things (22
  to 9) and what is in the one shape read no head.
- The pixel counts are of bought things, but the pictures they are counted on show heads: they are drawn again.
- Being drawn again now: the same six takes on scratch merges, never pushed, of `26f54d59` and of `9f00c282` onto
  origin agent/tripo-heads-in-game at `9969ad3d0397af56b2a0dd2e630be93eae7037af`.

## The same six takes drawn again with the new heads in (B1181)

Drawn from two scratch merges, never pushed, each committed in a temp worktree so the tree is clean, onto origin
agent/tripo-heads-in-game at `9969ad3d0397af56b2a0dd2e630be93eae7037af`:
`bb8391063bcdd5bdb982225614f9f74e4f18cffe` (that tip with `26f54d59`, before the one shape; today's tool as an
ignored copy) in `bb839106/still/`, and `858e0318eaae2207149507b49ed299f2fd5c1aa5` (that tip with `9f00c282`) in
`858e0318/still/`. `merge.json` in each names the two parents. `tsc` 0 on the second merge. Same takes, same
arguments, 1280x720, the rough tier, PNG.

| | Old head (the section above) | New heads |
| --- | --- | --- |
| 21 things from the seat, the one shape on, pixels that differ from before | 10 | 10, the same ten places |
| nine ordered from the seat, on | 1 | 1, the same place |
| nine ordered from above, on | 4 | 4, the same four |
| the three with `--one-still off` | 1, 1, 0 | 0, 0, 0 (each file the same as before's, byte for byte) |
| 21 things: the whole frame, off to on | 130 to 117 draws; 211,760 triangles | 114 to 101 draws; 221,161 triangles |
| nine ordered: the whole frame, off to on | 109 to 107 draws; 200,442 to 200,666 triangles | 93 to 91 draws; 209,843 to 210,067 triangles |
| the shop alone, 21 things and nine | 24 to 11; 4 to 2 | 24 to 11; 4 to 2 |
| in the one shape | 14 things, 5,998 corners, 4,932 triangles; 4 things | the same |

- The bar of 0 pixels from the seat is not met with the new heads either: 10 and 1.
- With the new heads the whole frame is 16 draws fewer and 9,401 triangles more than with the old, with the one
  shape and without it alike. That is the heads' and not the shop's.
- Where-pictures: `858e0318/still/each21_seat_where.png`, `nine_seat_where.png`, `nine_aimed_where.png`.

A way that reads 0, tried on a scratch commit that is not on this branch (`1b6ab3c07e17c000d4dad4cd4987aa3addbfe9da`,
on top of the second merge; `?shopOneStill=own`): the one shape is sent each thing's own corners and, at every draw
and for that draw's camera, each thing's own three matrices in a small table the vertex shader reads. Against the
same before pictures: 21 things from the seat 0 pixels, nine from the seat 0, nine from above 0; the whole frame
101 draws and 91, as with the one shape today. So the last bit of the corners kept where the things stand is the
cause of the 10, the 1 and the 4. Its pictures are not committed here; they are to be drawn from a commit of this
branch once the way is on it with its tests.

## "own" is the setting; "on" is taken out (B1191)

Code `f4c4d1a8f9a991b981f870a14e2eeaba35192389` (`ROUGH_THINGS_ONE_STILL_SHAPE = "own"`; the words of
`?shopOneStill=` are `off` and `own`; `makeStillShape` draws the own way always). No test needed "on".
Tools `9450656602054a0bb54434ca3f99b3ebbdd992b0` (`manybought.mjs --two-eyes`, `--stale-right-eye`, `--time`;
`pairdiff.py --halves`; `drawtime.ts`): bench tools only.

MEASURED on `f4c4d1a8`, 00:19 to 00:30 UTC Dec 6:

- The shop's files: 47 files, 558 of 558, 180.30 s. The count stays 558; `tests/shop.onestill.test.ts` stays 18,
  with these names moved: the second woken-thing test (asked own) is folded into the first, whose name now ends
  "and every corner the frame draws from its own numbers stands where the kept corner stands"; the test that
  compared "own" with "on" is now "the shape holds each thing's own corners and normals as they are in the thing's
  joined shape, to the bit, a row's number at every corner, and a table of a row a thing"; "the page's word: ..."
  is now 'the page's words are "off" and "own"; any other word, "on" among them, is the setting as it stands';
  one test is new: 'THE LIMIT of "own": ...' (fails if a file the page is built from names three.js's
  both-eyes-in-one-draw while the setting is "own"; seen to fail once with such a file put in `src/shop/`).
- Scratch merge `176aea2f1affc5a86dee22129d8c40ae3ec4360c` (`f4c4d1a8` with `fd6285a43d3bc3f9c0536b1be5f0667ab40278a9`,
  never pushed, the tree clean): `tsc` 0; the three whole-night files 22 of 22, 128.85 s; the nine `tests/talk*`
  files 160 of 160, 339.97 s.
- origin has no branch `agent/whole-game-scratch-fd6285a4` any more (`git ls-remote`, 00:21 UTC); the commit is in
  this clone and was merged by its hash.

### Drawn on the heads' merge (B1181; B1191, 1 and 4)

The heads' branch drawn from: origin agent/tripo-heads-in-game at `bfece1cb1b495a4251294e5c9fce2776265a4a9b` (newer
than the section above's; since `ac647ab8` it changed `src/scenes/men/holds.measured.json` and added pictures).
Two scratch merges onto it, never pushed, each committed in a temp worktree so the tree is clean:
`9023d432a2439e09ee10581e6eba005fea9c3bfa` (with `26f54d59`, before the one shape; today's tool as an ignored
copy) in `9023d432/still/`, and `c1dbdceccd8dfe7eed2f6719d2fe3ecd731316c8` (with `94506566`) in `c1dbdcec/still/`.
1280x720, the rough tier, PNG. Every picture here has the new heads; none is from an old head.

On `c1dbdcec` itself, MEASURED 01:12 to 01:23 UTC: `tsc` 0; the three whole-night files 22 of 22, 129.16 s; the
nine `tests/talk*` files 160 of 160, 342.49 s; the shop's 47 files 558 of 558, 182.68 s.

**Two eyes** (`manybought.mjs --two-eyes`; the 21 things; the seat's frame handed to three.js as an `ArrayCamera`
of two cameras, 32 mm to the left and to the right of the seat's camera, each with its own projection and its own
half of the picture, 640x720; the page's own draw of the still otherwise). The pair is made by the tool; it is not
a headset's session and not the WebXR emulator's. `c1dbdcec/still/pairs_two_eyes.json`:

| against before (`9023d432`, the things drawn by their own shapes) | left eye, of 460,800 | right eye, of 460,800 |
| --- | --- | --- |
| "own" (the setting) | 0 | 0 |
| `--one-still off` | 0 | 0 |
| "own" with the right eye's write of the table held back by the tool (`--stale-right-eye`) | 0 | 35,028 (largest step 246; box (706, 345) to (1227, 574) of the whole picture) |

- The three first files are the same file, byte for byte.
- The table is written for each eye's draw: the one still shape's `onBeforeRender` was called twice in the still,
  once with the left eye's camera (at x -0.032) and once with the right's (at x 0.032); each call raised the
  table's version by 1 (so it is sent again), 14 rows of 11 texels; and after each call every number of the table
  was the 32-bit number of that eye's own sum (the eye's inverse matrix times the thing's matrix, done again by
  the tool, and the thing's matrix): farthest 0. In `each21_eyes_twoeyes_rough.png.record.json`.
- The third row is the check that the measure sees a table written once for both eyes: it does.

**From the seat, one camera** (`c1dbdcec/still/pairs.json`; against `9023d432`):

| | "own" | `--one-still off` |
| --- | --- | --- |
| 21 things from the seat | 0 pixels (the same file) | 0 (the same file) |
| nine ordered from the seat, four runs each | 2, 1, 0, 0 | 0, 0, 1, 1 |
| the same nine from above, four runs each | 2, 2, 0, 0 | 2, 0, 0, 0 |

- The nine's pictures are NOT the same in every run of one commit. Four pixels move between runs, with the one
  shape and with it off alike: from the seat (254, 677) by 16 and (782, 450) by 8; from above (520, 35) and
  (536, 71) by 35, always the two together. Two of the four "own" runs and two of the four "off" runs gave both
  pictures the same as before's, byte for byte. The four runs of before gave the same two files each time.
- Read on crops at 6x: (254, 677) is on a man's white sleeve (the pixel ROUGH-THINGS.md already writes of);
  (782, 450) is on the edge of the felt at the rail, 15 pixels left of the glass; the two from above are on the
  felt's ring of beads. None is on a thing that stands in the one shape.
- (782, 450) came in one run, an "own" run; in no "off" run of four. UNKNOWN whether it can come with "off": four
  runs are too few to say. What moves these pixels between runs is UNKNOWN and is not looked for here.
- So: the 10, 1 and 4 pixels of "on" are gone (0 in the 21 things twice, 0 in each eye, 0 in two runs of the
  nine); what is left is these run-to-run pixels, which before's four runs did not show and "off" on the same
  commit does.

**Draws, old head and new side by side** (the whole frame reads the heads; one sample):

| | Old head (`26f54d59` / `53919cfa`, the section "as proofs") | New heads, `9969ad3d` | New heads, `bfece1cb` (here) |
| --- | --- | --- | --- |
| 21 things: the whole frame, off to the one shape | 130 to 117 draws; 211,760 triangles | 114 to 101; 221,161 | 114 to 101; 221,161 |
| nine ordered: the whole frame | 109 to 107; 200,442 to 200,666 | 93 to 91; 209,843 to 210,067 | 93 to 91; 209,843 to 210,067 |
| the shop alone (reads no head) | 24 to 11; 4 to 2 | the same | the same |
| in the one shape | 14 things, 5,998 corners, 4,932 triangles; nine: 4 things, 1,651 corners | the same | the same |

### The cost (B1191, 2)

All of it on this bench's machine (4 cores of a Xeon at 2.9 GHz, Chrome for Testing 159, no graphics card: the
browser draws in software, "SwiftShader"). What a Quest 3 does is UNKNOWN.

**In the page** (`manybought.mjs --time 900` on `c1dbdcec`, the 21 things, the rough tier): ms of the page's main
thread for one `renderer.render` of the scene into the still's own target, with the picture and the lamp's shadow
picture cut to one pixel so the software card's filling of pixels is not waited for. 900 draws a way in 9 rounds
of 100, the three ways in turn; the middle round's mean, and (the least round's). Two runs of each, a fresh page each.

| ms a draw of the scene | "own", run 1 | "own", run 2 | off, run 1 | off, run 2 |
| --- | --- | --- | --- | --- |
| the shop's shapes alone | 0.473 (0.336) | 0.530 (0.420) | 1.050 (0.692) | 1.031 (0.544) |
| no shape | 0.117 (0.107) | 0.110 (0.102) | 0.198 (0.104) | 0.103 (0.098) |
| the shop's part: alone less none | 0.356 (0.229) | 0.420 (0.318) | 0.852 (0.588) | 0.928 (0.446) |
| every shape of the game | 3.897 (2.121) | 3.723 (2.558) | 3.621 (2.912) | 3.632 (3.056) |
| the one shape's write of its table, 14 things, a call (20,000 calls) | 0.00165 | 0.00131 | none | none |

- The shop's part of a draw is 0.36 to 0.42 ms with "own" and 0.85 to 0.93 ms with off: less with "own", by the
  13 draws it does not make. For two eyes the table is written twice: 0.003 ms.
- In the whole frame's time the two cannot be told apart here: the middle is 3.7 to 3.9 ms with "own" and 3.6
  with off, the least 2.1 to 2.6 against 2.9 to 3.1, and single rounds ran to 240 ms (the card's work catching
  up). The whole frame's numbers are given, not claimed.
- Not timed here: the sending of the table to a real card, and the vertex shader's five reads of a texture a
  corner (5,998 corners). UNKNOWN on a Quest.

**The shop's own draw** (`drawtime.ts`, node 20, no picture; `drawer.draw()` with 21 things at rest, 22,000 draws
a way in 11 rounds; three runs on `7f6d9d83`, `7f6d9d83/drawtime_1.json` to `_3`): off 0.0137 to 0.0140 ms a draw,
"own" 0.0145 to 0.0153 ms: 0.001 ms more.

## The tip read again on the merge with fd6285a4 (B1173 (3), B1191 (4))

MEASURED, 01:24 to 01:35 UTC on Dec 6, nothing else running: commit `dc5ee288ecae43d8c0175f352db178af9f5a7b58`
merged with `fd6285a43d3bc3f9c0536b1be5f0667ab40278a9` in a scratch tree (merge `41fe900d7ee993c1520752610a555e8ede3509c0`,
never pushed, tree clean: 0 lines of `git status --short`): tsc 0; the three whole-night files 3 files, 22 of 22,
125.22 s; the nine `tests/talk*` files 160 of 160, 339.81 s; the shop's 47 files 558 of 558, 178.41 s.

The heads' branch moved after the pictures of this pass were drawn (from `bfece1cb`): at 01:24 UTC its tip is
`668fee15db3ff74cd136360c2109b944ad2d0ba3`. Scratch merges on it, never pushed: `22d2c4035dbf865649f5f0905b1564bb17f798c7`
(with `26f54d59`, the before) and `2e10136bd44e368348638c6abc30b39564e6d7af` (with `dc5ee288`); tsc 0 on the second.

## Drawn and read again on the heads' newest tip, 668fee15 (B1181 (1), B1191 (4))

All MEASURED on Dec 6, 01:36 to 01:41 UTC (pictures) and 01:41 to 01:52 UTC (tests), nothing else running beside either.
Scratch merges, never pushed, tree clean: `22d2c4035dbf865649f5f0905b1564bb17f798c7` (heads `668fee15` with
`26f54d59`, the before; today's tool copied in beside it) and `2e10136bd44e368348638c6abc30b39564e6d7af` (heads
`668fee15` with `dc5ee288`). Rough tier, 1280x720, software GL, not a headset.

- Two eyes, 21 things, own against the before: left eye 0 of 460,800 pixels differing, right eye 0; the two files
  are the same bytes. The page asked for off: the same bytes again. The table is written once for each eye's draw
  (14 rows, 11 texels a row, farthest from the tool's own sums 0). `2e10136b/still/pairs_two_eyes.json`.
- One camera against the before: 21 things from the seat 0 pixels; nine ordered from the seat 0, from above 0
  (one run each; the run-to-run pixels of the section above are not gone: the before's own seat picture drawn in
  its two-eyes run differs from its one-camera run in 1 pixel, step 16).
- Draws of the whole frame, off to own: 21 things 111 to 98 (201,903 triangles both); nine 90 to 88 (190,585 to
  190,809). The shop's own part as before: 24 to 11, and 4 to 2. The heads' branch itself moved the frame between
  its two tips (on `bfece1cb`: 114 to 101 with 221,161 triangles, 93 to 91): 3 draws and 19,258 triangles fewer,
  none of them the shop's.
- Tests on `2e10136b`: tsc 0; the three whole-night files 3 files, 22 of 22, 124.43 s; the nine
  `tests/talk*` files 160 of 160, 344.12 s; the shop's 47 files 558 of 558, 177.90 s.

## The house card's grid: the page builder's diff for the view v16, read before it is applied (B1202, B1239)

The diff as sent (the tabs' type 0.025 to 0.034 of the canvas's width; the struck price's line level and thin; the
picture at 0.36 of the tile's height and 0.56 of its shorter side; each thing's name on the price's row, held to
0.56 of the tile, the price held to 0.42) was put into the tree and read by `tests/shop.card-layout.test.ts` and
by sums over the layout (`src/shop/card.ts`), widths by a typewriter face's advance of 0.6 em. Not from a picture.

- MEASURED, the test's existing line "badge collides with icon", with the test's two numbers set to the diff's: on
  the film canvas (1024x674) the lighter's badge ends at 188.716 and the picture starts at 187.603; the picture's
  top is 1.1 px inside the SHORT and OWNED badges.
- MEASURED by the sums: on the price's row the name lies over the price on four tiles: Bottle of whiskey, Instant
  camera and Boombox with Donnie's tape by 9.9 px of the card's 1024, Fire extinguisher by 12.5 px. "Boombox with
  Donnie's tape" is drawn at 0.49 of its own width, "String of firecrackers" at 0.51.
- MEASURED by the sums and by a line added to the test: held to 0.42 of the tile, the struck pair's type falls
  from 32 px to 28.2 px in the tabs of three columns and to 20.0 px in the tab of four (the test reads the two
  prices' sizes as 25 and 30 where they were 28 and 33).
- STATED, kit/13-SHOP.md section 3: a tile carries "a small picture of the thing and its price"; the name is on
  the thing's big view; "There is no other text on it". The lead's B1239 (7:01 PM MT): the kit stands, the name's
  block is taken out; the tabs' type and the level thin strike are kept, the price keeps its row and its size,
  the picture stands where it clears the badges (where it was: 0.41 and 0.64).

## What is taken from that diff: commit 888998ea (B1239, 1)

- Taken: the tabs' type 0.034 of the canvas's width (film canvas 1024x674: 26 px to 35 px; rough 512x337: 13 px to
  17 px); the pen's line through a struck price level, at the price's middle, 2 px over at each end, its width
  0.055 of the price's type with a floor of 1.2 px (it was 0.09 with a floor of 1.8 px, and rose 0.28 of the type
  from left to right): on the film canvas, type 32 px, 2.88 px to 1.76 px wide; on the rough canvas 1.8 to 1.2.
- Not taken: the name on a tile; the price held to 0.42 of the tile; the picture at 0.36 and 0.56. The picture's
  two numbers are as they were (0.41, 0.64), now the named pair `TILE_ICON` in `src/shop/draw3d.ts`.
- MEASURED, `tests/shop.card-layout.test.ts`, lines added to two existing tests (the file's count stays 9, the shop's
  558): each tab's type is round(0.034 w); a struck price has one pen line, level, at the price's y, from the
  price's left - 2 to its right + 2, and a tile with one price has none; no text on the grid equals a thing's
  name; the price's type is [round(0.88 p), round(1.04 p)] for a struck pair and [p] alone, p = round(0.0315 w);
  `TILE_ICON` equals { cy: 0.41, size: 0.64 }. Each line was seen to fail with its change put back one at a time
  (the tabs at 0.025: "expected 26 to be 35"; the slanted strike: "expected 351.828 to be 346.708"; no strike:
  "expected +0 to be 1"; a name drawn on the tile: "expected [ { text: 'Lighter' ... } ] to deeply equal []"; the
  price held to 0.42: "expected [ 25, 30 ] to deeply equal [ 28, 33 ]"; the picture at 0.36 / 0.56), and the
  tree was put back byte for byte after each.
- MEASURED on the merge d1fe8e7104c9798d5ecd4305fe58a60f678a1588 (888998eacdd4ed239709159efa0c65902a94d71f with
  fd6285a43d3bc3f9c0536b1be5f0667ab40278a9, clean, 02:04 to 02:15 UTC Dec 6): tsc 0; the three whole-night
  files 22 of 22 in 124.44 s; the nine talk files 160 of 160 in 336.31 s; the shop's files on 888998ea alone 558
  of 558 in 181.17 s. No expected failures and no skips in these files.
- MEASURED on the scratch merge dc3aed09124a4753f7a96bb938ed70cd59908c03 (the heads'
  5c11768fef888662819c470563567bbc99d0478d with 888998ea, clean, 02:15 to 02:26 UTC): tsc 0; 22 of 22 in
  125.41 s; 160 of 160 in 341.95 s; the shop's files 558 of 558 in 177.70 s. The heads' branch moved to
  2a4d43b1e98d311618a218b6aa3582821b6976ff (merge 4) while this ran; the read on it follows.
- MEASURED on the scratch merge d9ae8b82ffe327663476a7cffe518139441c18f3 (the heads' merge 4,
  2a4d43b1e98d311618a218b6aa3582821b6976ff, with 888998ea; clean; never pushed; 02:29 to 02:40 UTC Dec 6): tsc 0;
  the three whole-night files 22 of 22 in 126.24 s; the nine talk files 160 of 160 in 355.86 s; the shop's files
  558 of 558 in 176.58 s; no expected failure, no skip and no todo in these files' three logs. The heads' other
  files (men.lookstand, scene.sal.transitions, the faces' files) were not run by me: UNKNOWN here.
- The pictures, `pipeline/look/bench/shop_pass53/3965b5b4/` (the heads' merge 4 with f98129ac, the card as it was)
  and `pipeline/look/bench/shop_pass53/d9ae8b82/` (with 888998ea): rough tier, 1280x720, the take
  hand.before-draw frame 33 from the seat (`shop_seat_rough.jpg`) and at 3 times that size
  (`shop_card_3x_rough.jpg`), the tab "Buy it again"; and the card held in the hand with the tab "Bad ideas"
  (four columns, two struck prices in view) through the reading lens and the eyes' lens. All JPEG at quality 90;
  no number is read from their pixels. The card-in-hand pictures are the tool's PNGs saved again as JPEG outside
  the tool (`merge.json` in each folder names each PNG's sha256); the record beside each is the tool's own.
  1.83 MB in 20 files. Each record names its merge's full commit with no `+changes`; each tree had 0 changes
  after its draws.
- STATED from the pictures, not measured: in the seat's own picture the card is about 140 px wide and no tab's
  word nor price can be read at that size, before or after; at 3x the tabs' words are larger and each struck
  price's line is level; the lower row's right tile is under the right hand in both. What still differs from the
  blind reading's ask: the tiles carry no names (the kit), and the struck price's type is the size it was.

## Read for B930 (4)'s last step: the referee and the sounds for money moving after the player leaves

Nothing was changed for this: B1077 (3) allows no edit in `src/game/`, and the give-back of B1077 (2) is not built.
What is here is what the files say (STATED by the code, read on 62b2bfdc) and one run.

- `src/game/game.ts`, `playerLeaves()`: a pot he has won that Sal has not pushed is pushed first (`pot_pushed`,
  before `player_left`); in the middle of a hand his cards are folded and what is in the middle stays there;
  `player_left` carries his dollars; `finishNight("left")` sets the night over and the next step `end_night`.
  `player()` returns false for every input once the night is over, before any `move_refused`; the one step left,
  `end_night`, emits `night_ended` and nothing else. So `game` moves no money after `player_left`: no
  `money_spent`, no `pot_pushed`, no `stacks_returned`. No happening gives money back to the player from the
  house at any time (`money_spent` goes to the house or to a man, never from them).
- `src/game/referee.ts`: `player_left` checks that its dollars are the stacks the referee counts, takes him out
  of the hand if he was in it and closes the hand; `night_ended` checks the same dollars again and that no hand is
  open; any happening after `night_ended` is "something happened after the night ended"; after every happening
  the whole money is counted ("money was made or lost"). Between `player_left` and `night_ended` the referee has
  no rule of its own against money moving; the sum is the only guard there.
- MEASURED: `npx vitest run tests/game.rules.test.ts --project unit -t leav` on 62b2bfdc: 4 of 4 passed (71 not
  chosen by the filter), 0.72 s. That file (not the shop's; not edited) holds that he leaves from every stage,
  that `night_ended` is the last happening, that its dollars equal `player_left`'s, that the referee has no
  problem and that a move after it is not taken.
- The sounds, `src/sound/system.ts` `soundOfHappening`: money sounds are `money.push` for `ante_paid` and a
  betting `move`, `money.rake` for `pot_pushed`, `keys.drop` for `keys_staked`. `money_spent`, `player_left` and
  `night_ended` have no sound there. The one money sound that can come with a leaving is the `money.rake` of the
  pot pushed to him first, on the same step and before `player_left`.
- The shop's side, `src/shop/buying.ts`: once the night is over, orders not paid for (`queued`, and
  `taking_payment` with no `money_spent` on that tick) are dropped with no `buy.short` and nothing served; a
  spend confirmed on the very tick the night ends is counted as paid first; an order paid for and held (`waiting`)
  is still owed and is served after the night is over (`shop.under`, `shop.slide` are the shop's two sounds
  there; neither is a money sound). The shop sends no spend once the night is over (`src/game/system.ts` reads
  `world.shop.spends` only while the night is not over).
- UNKNOWN: whether a paid order held at the leaving is served before the page leaves the room; not run here.

## The one still shape's later steps (B930, 7): what is left out today and what each step would take. A proposal; nothing built.

Today, one of each thing bought (21 things at rest, the rough tier, "own"): 9 shapes of bought things are drawn
(MEASURED, `tests/shop.onestill.test.ts` and the page): the one still shape (14 things), and by themselves the
whiskey, the beer, the tonic, the extinguisher, the glass's see-through wall, two dice, the ball. The shop alone
is 11 draws of the frame's 98 on the heads' 668fee15 (MEASURED, reported under B1191).

- Step A, the ball in. STATED from `src/shop/roughthing.ts`: `mergeThingForRough` leaves a thing whose solid
  parts are fewer than two as it is (`if (solid.length < 2) return leave()`), so the ball keeps its own material
  and `stillPartOf` refuses it. The ball has no picture. Given the plain material as a join of one part, it would
  stand in the one shape: 9 shapes to 8, one draw. UNKNOWN: whether its picture stays the same to the pixel (its
  colour would come from the corners and its roughness from the table's texel, as the 14's do; the 14 were read
  at 0 pixels against their own materials, the ball never, since it was never changed).
- Step B, the labels and the die's faces on one sheet. STATED from `src/shop/props3d.ts`: four labels, each a
  canvas of 256x160, and the die's faces 384x256 (3x2 cells of 128), all sRGB, anisotropy 4, mipmapped, no repeat
  or offset set. MEASURED by the test with no canvas (no pictures at all): the four labelled things then join as
  plain ones, 22 shapes to 5 (18 as 1; 8,040 corners, 6,510 triangles). With the dice and the ball in as well it
  would be 2: the one shape and the glass's wall. Reckoned, not measured: the frame 98 to 91 draws.
- What step B costs, reckoned: the one shape's material would carry a picture where it has none (every plain
  corner then reads one flat texel of the sheet, as the labelled things' plain parts do today); the sheet needs
  each picture's edge repeated around it so that the smaller copies of the sheet do not mix neighbours: with 32 px
  around each, about 640x768 (2.0 MB of texels, 2.6 MB with the smaller copies, where the five pictures are
  1.4 MB today). UNKNOWN and the likely miss of the 0 pixel bar: at a label's own edge and where a label is
  drawn smaller than about 8 px across, the smaller copies of a 256x160 picture alone and of the same picture
  inside a sheet are not made the same way; pixels on the labels' outlines may differ by a step.
- What I propose: step A first as its own commit, read at 0 pixels on the ball's own take and the one-of-each
  take or not pushed; step B only if the lead wants 6 more draws for a bar other than 0 pixels on the labels'
  outlines, and then with the bar's number ruled first. Neither is begun.

## The holding hand's fingers on the house card (B1260, 2): the measure, before any change

Read 02:50 UTC Dec 6 on the two card-in-hand pictures of the scratch merge d9ae8b82 (heads' merge 4 2a4d43b1 +
888998ea), take `shop.card.in-hand`, tick 230, the left hand holds, the tab is "Bad ideas" (4 columns). Each
skin-coloured pixel was sent along its ray from the eyes to the card's face (the record's camera and the card's
pose) and read in the card's units: u from the card's left edge, v up from its lower edge, both 0 to 1.

MEASURED, the highest v the skin reaches, by strips of u:

| u | read lens (card 528 px wide) | eyes lens (card 202 px wide) |
|---|---|---|
| 0.45 to 0.50 | 0.075 | under 2 px |
| 0.55 to 0.60 | 0.250 | 0.255 |
| 0.60 to 0.65 | 0.260 | 0.263 |
| 0.65 to 0.70 | 0.207 | 0.203 |
| 0.70 to 0.75 | 0.188 | 0.188 |
| 0.75 to 0.80 | 0.163 | 0.158 |

Nothing else of the hand lies on the lower half of the face. 0.263 of the card's 125 mm is 33 mm.

STATED by the hands' unit (7:52 PM MT, its own tool, agent/blender-hands fbcd4cdd,
pipeline/look/bench/hands_pass30/cardfingers/): the first finger u 0.56 to 0.67 reaches v 0.257 at the read lens and
0.255 at the eyes; the second u 0.67 to 0.77 reaches v 0.188 at both; a sliver at u 0.46 to 0.49 reaches v 0.08 at
the read lens only. The two readings differ by 0.008 at most. The hand is not moved, and the fingers' place comes
from the grip, not from the card's print.

MEASURED by the hands' skeleton played in node (no picture): the hold is the same from tick 180 to tick 570 (the
middle finger's second joint at u 0.611 v 0.234); it differs while the card is taken up (tick 120: 0.330) and laid
down (tick 600: 0.181).

MEASURED on the layout as it was at 888998ea: the lower row's tiles are v 0.06 to 0.404; the seventh tile (tonic,
third column of four) is u 0.508 to 0.7185, its price near v 0.10. So the first finger lies over the seventh tile's
lower 0.2 of the card's height, price and the picture's lower part.

The two ways the order names: (a) the card's lower edge grown by the fingers' height: the card's size is
`src/scenes/table/kinds.ts` (house_card 0.19 x 0.125 m) and the grip holds a flat thing by its near edge
(`src/hands/grips.ts`); neither file is the shop's (B742). (b) the grid moved up inside the same card: all in
`src/shop/`. (b) is the one being built. What (b) costs, to be measured on the pictures: the tiles are lower than
they were, so the picture on a tile is smaller; the price keeps its type's size (B1239).

UNKNOWN until drawn: the thing's big view. By the layout the BACK plate is u 0.46 to 0.94, v 0.11 to 0.28, which is
where the same fingers lie. The order names tiles only; it is to be measured on the "tile", "buy" and "back" frames
and said in the report.

## The band free of tiles (B1260, 2): what is built, read in the working tree before its commit

The layout, in the canvas's units (y down from the card's top edge, parts of its height):

| | before (888998ea) | now |
|---|---|---|
| the grid begins | 0.22 | 0.205 |
| the grid's height | 0.72 | 0.515 |
| the gap between the two rows | 0.032 | 0.026 |
| the grid ends (v from the lower edge) | 0.94 (0.06) | 0.72 (0.28) |
| a tile's height on the film canvas (674 px) | 232.0 px | 164.8 px |
| the picture's square, 4 columns | 138.0 px (0.64 of 215.6) | 98.9 px (0.6 of 164.8) |
| the picture's square, 3 columns | 148.5 px (0.64 of 232.0) | 98.9 px |
| the picture's middle in the tile | 0.41 | 0.462 |
| the price's type | 32 px (struck pair 28 and 33) | the same |
| the tabs | y 0.068, 0.115 high, type 35 px | the same |

`HOUSE_CARD_LAYOUT.heldFingersBand` = 0.28 is new: 35 mm of the card's 125, the highest fingertip as measured
(0.263) and 0.017 more (2.1 mm). The band is the whole width because the right hand holds as the left one's mirror.
The band carries the card's paper and nothing else; a tap in it hits nothing.

What differs from the plan and what it costs: the picture on a tile is 0.72 of the size it was in the four-column
tab and 0.67 in the three-column tabs. The price keeps its size (B1239). The tabs are where they were.

The test, new in `tests/shop.card-layout.test.ts` (10 in the file, the shop's 559): "no tile's picture or price lies
under a finger of the hand that holds the card". MEASURED red first: with the layout as it was the test's first
line fails and names two things, "Bad ideas tile 7 tonic picture" and "Bad ideas tile 7 tonic price", and no other
tile of that tab under the left hand. On the new layout: `npx vitest run tests/shop. --project unit` 47 files,
559 of 559, 178.71 s; tsc 0. The one line moved in an older test: the picture's two numbers in the grid test
(0.41 and 0.64 to 0.462 and 0.6). No other test of the shop's moved.

Six changes made on purpose, each failed the file and was put back: the grid's height 0.545 (ends at 0.75); the
band's number 0.25 alone; the grid begun at 0.235; the picture 0.64 of the tile; the picture's middle 0.41; the
row gap 0.06 (the badge then meets the picture: 178.6 against 177.7 px).

The fingers while the card is taken up and laid down (ticks 79 to 180 and 570 to 633) lie elsewhere (the skeleton's
second joint as high as v 0.330 at tick 120): the band is for the hold, not for those two moves.

## The band's commit 58d0eec5 on the two merges (B446's form), read 03:00 to 03:22 UTC

MEASURED, code commit 58d0eec5c02ca24aeab0a15389a35721a1eac846, the tree clean (0 lines of `git status --short`)
before each run:

| tree | tsc | three whole-night files | nine talk files | the shop's files |
|---|---|---|---|---|
| 58d0eec5 itself | 0 (working tree) | | | 47 files, 559 of 559, 176.93 s |
| scratch merge 08a382f1430c42e1eb44bc4731c4a3cd3c4bd8ee = 58d0eec5 + fd6285a43d3bc3f9c0536b1be5f0667ab40278a9 | 0 | 22 of 22, 125.42 s | 160 of 160, 337.41 s | |
| scratch merge 93d3a430416a7baaa940e9fa44925c8cd7bf7caf = the heads' merge 4 2a4d43b1e98d311618a218b6aa3582821b6976ff + 58d0eec5 | 0 | 22 of 22, 124.42 s | 160 of 160, 343.16 s | 559 of 559, 175.04 s |

Expected failures 0 and skips 0 in each of those logs. No merge conflicted.

Files outside the shop's that name the house card (tests/hands.*, tests/table.*, tests/capture.focus.test.ts,
src/capture/, src/ui/system.ts) were searched on fd6285a4, on the heads' merge 4 and on the join's a7c3363c for a
tile's place, a uv or the in-hand take: none holds one. No pinned chain of another builder's moved: the three
whole-night files and the nine talk files are 22 of 22 and 160 of 160 as they were on 888998ea.

The heads' branch moved at 03:10:29 UTC to merge 5, 2972d7f641602dca21482c2c900432ae8994a143 (Sal's head, his
man.ts, wear.ts, places.json and five test files). The pictures are drawn from it, before and after, and the
tests are read again on it; the numbers are in the next section.

## The band's pictures, before and after, from the heads' merge 5 (B1260, 2; B1181, 1)

Drawn 03:23 to 03:25 UTC from two scratch merges that are never pushed, each tree clean before and after the draws:
before d175a5a929dccdeb5478afb703e88314b08be41b = the heads' 2972d7f641602dca21482c2c900432ae8994a143 + the shop's
e46a79e5 (the code of 888998ea); after 28824772001585da9ccfcd07ccc12b7e8b6f14fe = the same heads' tip + 58d0eec5.
The pictures, their records and `merge.json` are in `pipeline/look/bench/shop_pass54/d175a5a9/` and `/28824772/`;
the tools that read them are in `shop_pass54/tools/` as they were run.

MEASURED, cells of the card's face (400 x 400) under a hand, take `shop.card.in-hand` at tick 230, the tab Bad ideas:

| | read lens before | read lens after | eyes lens before | eyes lens after |
|---|---|---|---|---|
| tile 5 | 0 | 0 | 0 | 0 |
| tile 6 | 53 of 11,592 | 0 of 8,232 | 72 | 0 |
| tile 7 (tonic) | 3,984 of 11,592 (34.4%) | 0 of 8,232 | 4,077 (35.2%) | 0 |
| tile 8 (no thing there in this tab) | 659 | 0 | 672 | 0 |
| tile 4, under the pointing hand | 376 (3.2%) | 644 (7.8%) | 339 | 597 |
| the highest v under the holding hand | 0.260 | 0.260 | 0.278 | 0.278 |

The read lens' "after" numbers are read on the PNG that is committed; the others on the tool's PNGs, of which the
JPEGs are committed. Read on the read lens' JPEG instead, the after frame gives 1 cell on tile 5 and 8 on tile 7
(the JPEG's colour at the pictures' red edges), which is why that one frame is kept as a PNG (1.39 MB).

What still differs from the plan or is new with the change:
- Tile 4 (upper row, right) has more of it under the pointing hand than it had (7.8% against 3.2% of the tile):
  the upper row is nearer the tab the forefinger is on. Its picture and its price are outside those cells in both
  pictures (MEASURED by the cells' place: they lie right of u 0.87 and above v 0.70; the price ends at u 0.87).
- At the eyes' lens one cell row of skin reaches v 0.278; the band begins at 0.28 (the card is 133 px high there, so
  one pixel is 0.0075 of its height).
- The band is the card's paper with nothing on it: 0.28 of the face.
- The thing's big view is not changed. MEASURED at tick 230's hold: 3,282 of the 13,056 cells of the BACK plate's
  box (u 0.46 to 0.94, v 0.11 to 0.28) are under the holding hand's fingers, 25.1% (25.0 to 26.1% over the four
  readings). In the "buy" frame at the read lens the four letters of BACK are in view to the right of the first
  finger. Not in the order (it names tiles); a way to clear it, not built: BUY at y 0.43 to 0.565 and BACK at 0.585 to
  0.72 (0.135 high each, they are 0.17), under the price at 0.37.
- From the seat with the card on the felt (shop_seat_rough.jpg, shop_card_3x_rough.jpg) the two rows are in the
  card's upper 0.72 and the lower 0.28 is paper. No number was read from those two.

The play itself on the new layout, MEASURED by the records: the tab tapped at tick 228, a tile at 314 (the road
flare's page opens), BUY at 406 ($200 to $180), BACK at 498: the same ticks as before the change.

Correction to the section above, MEASURED 03:31 UTC (the line about tile 4 gave places that were not read): the
cells of tile 4 under the pointing hand lie between u 0.823 and 0.945 and v 0.735 and 0.795 after the change (u
0.848 to 0.945, v 0.735 to 0.780 before), which is the tile's upper strip on its right half, where an OWNED badge
would stand. The picture's box holds 0 of those cells and the price's row 0, before and after, at both lenses.

## The band's commit on the heads' merge 5 (B1181, 3), read 03:27 to 03:38 UTC

MEASURED on the scratch merge 28824772001585da9ccfcd07ccc12b7e8b6f14fe = the heads' merge 5
2972d7f641602dca21482c2c900432ae8994a143 + the shop's 58d0eec5c02ca24aeab0a15389a35721a1eac846, the tree clean:
tsc 0; the three whole-night files 22 of 22, 127.24 s; the nine talk files 160 of 160, 338.49 s; the shop's 47
files 559 of 559, 174.41 s. Expected failures 0, skips 0 in those three logs. No conflict, no test failed, the page
threw nothing in the 14 draws (the tools' logs: 0 errors).

Old heads: no picture or number of this pass is from a tree with an old head. The pictures of 93d3a430 (merge 4)
were not drawn: the run was stopped 5 s in when the heads' tip was found moved.

## B1282 (3): the OWNED badge's own box on tile 4 under the pointing forefinger, read 03:45 UTC

MEASURED on the two pictures already drawn of 28824772 (the heads' merge 5 + 58d0eec5), tick 230, the pointer
resting on the tab Bad ideas above tile 4, the card's face cut into 400 x 400 cells. The badge's box is taken from
the drawing code (right edge 0.009 of the card's width inside the tile, top 0.014 of the height under the tile's
top, height round(0.046 h), width of the word at 0.6 of the type's size a letter plus the pads); no tile was owned
in the take, so the box is where the badge would be drawn, not a drawn badge.

| canvas | word | box (u, v from the lower edge) | read lens | eyes lens |
|---|---|---|---|---|
| rough 512 x 337 | OWNED | u 0.8833 to 0.9360, v 0.7335 to 0.7810 | 253 of 399 cells, 63.4% | 234 of 399, 58.6% |
| rough 512 x 337 | OWNED x2 | u 0.8587 to 0.9360, same v | 301 of 589, 51.1% | 269 of 589, 45.7% |
| film 1024 x 674 | OWNED | u 0.8835 to 0.9360, v 0.7350 to 0.7810 | 253 of 378, 66.9% | 234 of 378, 61.9% |
| film 1024 x 674 | OWNED x2 | u 0.8589 to 0.9360, same v | 299 of 540, 55.4% | 267 of 540, 49.4% |

Before the band's change (grid at 0.22, the picture of d175a5a9), rough, OWNED: 127 of 399 (31.8%) at the read
lens, 109 of 399 (27.3%) at the eyes lens. The letter width (0.6 of the size) is a figure for Courier New bold, not
read from a drawn badge: UNKNOWN to the pixel. Nothing is built for it (the order says so).

## B1282 (2): the big view's plates, the test first, 03:43 UTC

MEASURED on 2f68f0d1 with only the new test added: `npx vitest run tests/shop.card-layout.test.ts --project unit`
gave 1 failed, 10 passed; the failing line: "film (1024x674): under the left hand's fingers on the page as it was
seen: expected [ 'flare BACK plate' ] to deeply equal []".

## B1282 (2): the big view's plates above the holding fingers, commit e5196a5b, read 03:44 to 04:10 UTC

The change: `HOUSE_CARD_LAYOUT` detailBtnH 0.135, detailBuyY 0.43, detailBackY 0.585 (they were 0.17, 0.50, 0.72):
BUY at y 0.43 to 0.565, BACK at 0.585 to 0.72, the lower 0.28 of the face bare.

MEASURED, every tree clean, expected failures 0, skips 0 in each log:
- e5196a5b3754705530ed120088157368835f8d7b itself: the shop's 47 files 560 of 560, 178.36 s (559 + the new test; no
  other test's line or count moved).
- Merge 262d6f8ba66c70fea1417c84906b90788d30df80 = e5196a5b + fd6285a43d3bc3f9c0536b1be5f0667ab40278a9: tsc 0; the
  three whole-night files 22 of 22, 124.20 s; the nine talk files 160 of 160, 338.16 s.
- Scratch 5c3cff7d0fd87ee85e301cd1043552d8faa7163a = the heads' tip 048b3f94e44ed35f29e8019d5c703571b1911282 +
  e5196a5b (never pushed): tsc 0; three 22 of 22, 124.85 s; talk 160 of 160, 335.76 s; shop 560 of 560, 174.80 s.
- Four changes of the numbers, each put back: detailBackY 0.60 fails (0.735 > 0.72); detailBtnH 0.17 fails (the
  flare's BACK plate under the fingers, and the plates overlap); detailBuyY 0.50 fails (BUY's foot 0.635 under BACK's
  top 0.585); detailBuyY 0.36 fails (the price's foot 271.88 px under the plate's top 242.64 px).
- The holding hand: `fing.ts` on e5196a5b gives the same card pose and the same joints of the holding hand at ticks
  230, 316, 408 and 500 (the tag, the big view opened, BUY, BACK). On the hold's own picture (tick 230, the PNG in
  shop_pass54/28824772, the same bytes when drawn again from c139a777 and from 5c3cff7d: sha256 f9c99ecd6a89e43a...)
  the cells under a hand in the plates' boxes: BACK as it was (v 0.11 to 0.28) 3,282 of 13,056 (25.1%) at the read
  lens, 3,403 (26.1%) at the eyes lens; BACK as it is (v 0.28 to 0.415) 0 of 10,368 at both; BUY as it was and as
  it is 0 at both.
- In the frame two ticks after BACK is tapped the card shows the grid again and the pointing finger, still where the
  BACK plate was, is over tile 7 of the lower row, which is drawn lit (hovered). The take's changes of the card stay
  79 taken-up, 228 tag, 314 tile, 406 buy, 498 back, 633 laid-down: no second page opened. Before the change the
  BACK plate lay under the grid's rows and the finger rested on bare paper.
- The big view's left tile (its frame x 0.06 to 0.42, v 0.10 to 0.90) reaches into the band under a RIGHT hand's
  holding fingers (the mirror strips, u 0.20 to 0.55); its picture's square ends at v 0.287, above the band. Not in
  the order; a measure.

## B1282 (2) and (4): the pictures, drawn 04:16 to 04:39 UTC from the heads' merge 6

The heads' tip moved twice in this stretch: 2972d7f6 (merge 5) to 048b3f94 at 03:31 UTC (four faces test files
only) and to 406cd30135cfc9b7e963c45c2cc7218e70e8c6f5 at 04:12 UTC (merge 6: Sal's and Donnie's heads). The commit
was read on 048b3f94 (the section above); every picture committed in shop_pass55 is drawn from merge 6. Pictures
drawn at 04:10 UTC from 048b3f94 were drawn again and are not committed; a look begun on 048b3f94 was stopped 8 s
in when the tip was found moved.

- Before: scratch 9d4526b83eed91021cca2cc4632f8406d6e9e9dd = 406cd301 + 7ebd58bc (the plates as they were).
  After: scratch 8c5d2c0d400742a281bcc1f1f18dac291fa54ab5 = 406cd301 + 98303054 (e5196a5b and notes). Never pushed.
  Trees clean after the draws (0 and 0). The tools' logs: 8 pictures each, 0 errors.
- `shop_pass55/9d4526b8/` and `/8c5d2c0d/`: the card in the left hand, the big view opened (04.tile), BUY tapped
  (05.buy), BACK tapped (06.back), each through the seat's own lens (eyes) and the narrow lens (read, 30 degrees),
  rough tier, JPEG q90 made from the tool's PNG (merge.json names each PNG's sha256).
- MEASURED on the hold's own frame (tick 230) drawn again from 8c5d2c0d: the mask of cells under a hand over the
  card's face is the same in all 160,000 cells as the one read on merge 5, at both lenses; BACK as it was 3,282 of
  13,056 (25.1%) read, 3,403 (26.1%) eyes; BACK as it is 0 of 10,368 at both; BUY 0 at both. The PNG those cells
  were first read from is the one in shop_pass54/28824772 (read lens; the frame from 8c5d2c0d has the same sha256
  f9c99ecd...; the same frame from 9d4526b8 differs from it in 2 of 921,600 pixels, both outside the card).
- In the frames of the big view the pointing hand lies over the plates (it is tapping them); a count of cells
  under "a hand" there does not tell the two hands apart and is not quoted.
- `shop_pass55/8c5d2c0d/look/`: from the seat (the view room.v1) and from the same eye place at 3 times (26.28
  degrees, aimed at the card's middle): `felt_*` the card on the felt (take hand.before-draw, frame 33),
  `held_grid_*` the card in the left hand with the grid (take shop.card.in-hand, frame 290, after BACK, the
  pointing hand drawn back), `held_big_*` the big view (frame 226, between BUY and BACK), `_rough` and `_film`.
  No number is read from them. What is seen in them: on the felt the right hand of the take lies over the card's
  right edge at 3 times; the lower part of the face is bare paper in all of them.
- `look.sh` wrote the log of the second and third draw of a tier to one file name (the later replaced the
  earlier); each picture has its own record.

## B1262 (2), step A: the ball in the one shape, drawn 04:43 to 04:47 UTC

The commit, held back until the tests on the two merges are read: 8b355b3359f4fe053ad526978121fa39af1f65be (on
ae489244). `mergeThingForRough` joins one solid shape without a picture the way it joins several; a shape with a
picture of its own (a die) is left.

- Tests first, MEASURED on the old code with the new tests: 3 failed, 25 passed in tests/shop.onestill.test.ts and
  tests/shop.roughthing.test.ts ("expected 9 to be 8", "expected 18 to be 21", "expected +0 to be 1").
- MEASURED with the change, the shop's 47 files in my tree: 561 of 561, 175.44 s (560 + 1: one test of
  shop.roughthing became two). Lines that moved, by name: shop.onestill "with the labels' pictures there": shapes
  with the one shape 9 to 8; the things in it 14 to 15 (shop.prop.ball added); corners 5,998 to 6,423; triangles
  4,932 to 5,652; the list still drawn by themselves loses shop.prop.ball/. shop.roughthing "the one material":
  joined 18 to 21 (with no canvas the ball and the two dice are joins of one).
- The draws, rough tier, from scratch merges of the heads' tip e8f72fa8e2e0b4fb718b1442d0a9bfaa0e0a167e (04:38
  UTC): before b6515c84bddad5cc26eafd4ff27a57b61d23119c (+ ae489244), after
  f4b2e594cac25a773747cefe3c8e0fafb24d7317 (+ 8b355b33). Never pushed. Trees clean after (0, 0, 0, 0).
  `manybought.mjs --things camera --one-of-each` (21 things): pixels that differ 0 of 921,600; whole frame 99
  draws before, 98 after; the bought things alone 9 before, 8 after; the one shape 14 things / 5,998 corners /
  4,932 triangles before, 15 / 6,423 / 5,652 after; triangles of the whole frame 201,961 both.
  `manybought.mjs --things ball` (the ball's own take) from the seat: 0 of 921,600; whole frame 90 draws both; the
  one still shape null before, 1 thing / 425 corners / 720 triangles after.
  The same take aimed at the ball (--aim-at 0.24,0.76,0.12 --fov 20): 0 of 921,600.
  Each pair has one sha256 (each21 0683b0c49f80c5cb, the ball from the seat d0477019389a1777, aimed
  149df84432514172).
- The tests on 8b355b3359f4fe053ad526978121fa39af1f65be, read 04:47 to 04:58 UTC, trees clean (0, 0), expected
  failures 0, skips 0: the shop's 47 files on the commit itself 561 of 561, 177.82 s; on the merge
  1e20041e5337845e7c1a60af0fe1641eef34bf71 (parents 8b355b33 and fd6285a43d3bc3f9c0536b1be5f0667ab40278a9, never
  pushed): tsc 0; the three whole-night files 22 of 22, 123.14 s; the nine tests/talk* files 160 of 160, 334.37 s.

## B1305 (5): what stood in the card's lower 0.28 before the band, and what could stand there

- Before 58d0eec5 the grid ran from 0.22 to 0.94 of the card's height in two rows: the lower 0.28 held the
  second row of tiles (0.596 to 0.94) from 0.36 of its height down (their pictures' lower parts and their price rows),
  and in the big view the BACK plate. Today it is bare paper in the first view; in the big view the coffee ring is
  drawn there (middle at 0.14 of the width, 0.80 of the height).
- kit/13-SHOP.md, section 3: "There is no other text on it". So a name or a rule in words is against the kit as
  it stands. Without words: the coffee ring of the first view (today at 0.84 of the width, 0.34 of the height,
  under the tiles), a printed rule or border that closes the grid, the card stock's wear. Nothing built.

## B1262 (2), step A: on the heads' tip, and pushed, 04:58 to 05:12 UTC

- On the scratch merge f4b2e594cac25a773747cefe3c8e0fafb24d7317 (parents the heads' e8f72fa8e2e0b4fb718b1442d0a9bfaa0e0a167e
  and 8b355b33), read 04:58 to 05:09 UTC, tree clean (0), expected failures 0, skips 0: tsc 0; the three
  whole-night files 22 of 22, 121.90 s; the nine tests/talk* files 160 of 160, 339.33 s; the shop's 47 files 561
  of 561, 176.89 s. This merge carries e5196a5b too (B1282, 2), which had not been read on a heads' tip later than
  048b3f94.
- Pushed as the merge b02a5123634deb699156221f3df4f1ee045faa57 (parents the notes 7dd8bc90 and 8b355b33); its
  tree is 8b355b33's with this file's later lines and nothing else (git diff --stat: 1 file); tsc 0 on it.
- The proofs, pipeline/look/bench/shop_pass56 (3.42 MB): the after pictures of the one-of-each take and of the
  ball aimed as PNG (their zeros are read from those files' pixels), the ball from the seat as JPEG q90. The
  before pictures are not committed: each has the after picture's sha256 (pairdiff.json: four pairs, 0 of 921,600
  each); their records stand in b6515c84/. PNGs of the shop's proofs in all: 34.1 MB + 3.13 MB = 37.2 MB of 40.
- The heads' branch moved at 04:51 UTC to c05cb12fa07821d796baff1e361bb065b7cceaa7 (merge 7: Sal's and Donnie's
  heads, src/scenes/sal/built/places.json, three tests/faces.* files), after these draws (04:43 to 04:47 UTC) and
  after the tests began. Step A is UNKNOWN on c05cb12f; it is read with the next commit's merge.

## B1305 (3): no tile lit under the finger that has only tapped BACK or BUY, the test first, 05:10 to 05:16 UTC

- Red on the old reader (tree 5d08065e + the new tests only), tests/shop.cardhands.test.ts 2 failed / 9 passed:
  "after BACK or BUY is tapped no tile is lit while the fingertip has not left the rectangle where the tapped
  plate stood": take shop.card.in-hand, `shop.hover:tonic` on tick 499 (BACK is read on tick 498) and tonic lit on
  ticks 499 to 515, 17 ticks, the fingertip over BACK's rectangle at pointing distance all the while;
  "once the fingertip has left the tapped plate's rectangle the tiles light under it again, there too": "back,
  lifting -0.002: expected [ 'shop.hover:peanuts' ] to deeply equal []".
- The change, src/shop/touch.ts only: the reader keeps the rectangle of the plate a hand's fingertip tapped (BUY or
  BACK) and tells no hover for that hand while its fingertip is over that rectangle no farther off the face than
  TOUCH.hoverM (0.045 m); out of the rectangle, off the face or farther off, the memory is dropped. A tap of a tag
  or tile drops it too; a tap in the rectangle is a tap as before. The menu, the engine and the drawing are not
  touched; no second page opens, as before.
- With it: tests/shop.cardhands.test.ts 11 of 11; the shop's 47 files 563 of 563, 180.53 s (561 + the two new),
  expected failures 0, skips 0; tsc 0. Local commit c69c608fd67c55501158027c7ed6b28b25ccc57e, not pushed until it
  is read on the two merges.
- Four changes made to the reader one at a time, each failed and was put back: the tile is pointed at although
  the finger is still on the plate (both new tests fail); the distance off the face is not read (the lifted
  finger: "expected [] to deeply equal [ 'shop.hover:dice' ]"); the memory is never dropped ("expected [
  'shop.hover:none' ] to deeply equal [ 'shop.hover:dice' ]"); BUY is not remembered ("buy, lifting -0.002:
  expected [ 'shop.hover:peanuts' ] to deeply equal []").
- BUY does not shut the big view today (src/shop/menu.ts `tapBuyButton` leaves the view), so in the takes only
  BACK shows it; BUY is covered by the reader's own test.

## B1305 (3): read on the two merges, pushed, drawn, 05:16 to 05:42 UTC

- On c69c608fd67c55501158027c7ed6b28b25ccc57e itself: the shop's 47 files 563 of 563, 180.22 s. On the merge
  51ea1e58ee7b80fe3877c0a3a9c4afe9e4033268 (c69c608f + fd6285a43d3bc3f9c0536b1be5f0667ab40278a9): tsc 0; the three
  whole-night files 22 of 22, 126.84 s; the nine tests/talk* files 160 of 160, 337.16 s. On the scratch
  bbfe32b8c5a8cf15bfaa6d565434cf9fc3107448 (the heads' c05cb12fa07821d796baff1e361bb065b7cceaa7, merge 7, +
  c69c608f): tsc 0; 22 of 22, 127.77 s; 160 of 160, 341.08 s; the shop's 563 of 563, 176.31 s. Trees clean,
  expected failures 0, skips 0 in each. This reads step A (8b355b33) on merge 7 as well.
- Pushed as the merge a01c30623b5c60465d7b26e157e88d0b3f35ea64 (parents the notes dbbdc825 and c69c608f; the tree
  is c69c608f's with this file's later lines; tsc 0).
- Drawn 05:38 to 05:40 UTC, rough tier, from the heads' f9299b355ec62d55d51a4058715d5d5f56a42c8a (merge 8): before
  = scratch 88c631cae5a0304da7d9b051c45c9bd415914994 (+ dbbdc825), after = scratch
  7306ee13104f39400d5f34b2139f26cde0ece703 (+ a01c3062); never pushed; trees clean after (0, 0). The still
  `cardhands.mjs --plays in-hand --whats back` (two ticks after BACK), both lenses: before, the seventh tile
  (tonic) is drawn with the pointed-at frame under the fingertip; after, no tile is. Pixels that differ between
  the two, read on the tool's own PNGs (not committed; the committed pictures are their JPEG q90): 8,557 of
  921,600 at the read lens, 1,423 at the eyes' lens. Proofs: pipeline/look/bench/shop_pass57 (1.07 MB, no PNG).

## B1317 (7): the one-of-each frame's triangles on the heads' merge 8, read 05:39 UTC

- `manybought.mjs --tier rough --things camera --one-of-each` on the scratch 7306ee13 (heads f9299b35 + a01c3062),
  tree clean: the whole frame 98 draws, 197,066 triangles (201,961 on the heads' e8f72fa8 at 04:45 UTC: 4,895
  fewer). Under the bar of 200,000 by 2,934. Of them the shop's own 14,678 in 10 draws (the bought things alone
  7,332 in 8 draws; the one still shape 15 things / 5,652 triangles; the one shadow shape 21 things / 7,334).

## B1315 (6): the lower band, started 05:41 UTC (the lead's B1320 (3) at 10:42 PM MT: the band as built stands)

- The test first, on the old drawing: tests/shop.card-layout.test.ts, the new row "the card's lower band carries the
  coffee ring and, under the grid, one rule in the border's ink, and nothing else": 1 failed ("film (1024x674) Buy it
  again $99999: the ring's top in the band: expected 110.32 to be greater than 485.28"; the ring's box with its
  stroke began 110 px from the card's top, the band begins at 485.28).
- The change (local commit 229e9a2e407de4deee09b327a5a66ea6894614f8 on a side branch, not yet pushed):
  src/shop/card.ts gets four numbers in HOUSE_CARD_LAYOUT (bandRuleY 0.746 of the height = the grid's end 0.72 + a
  row's gap 0.026; bandRingX 0.80 of the width, bandRingY 0.875 of the height, bandRingR 0.072 of the width);
  src/shop/draw3d.ts draws the ring once after the border, at that place in both views (it stood at 0.84 w, 0.34 h,
  r 0.11 w in the first view and at 0.14 w, 0.80 h, r 0.10 w in the big view), and in the first view one line in
  the palette's crimson, max(1.5, 0.0024 w) wide (the inner border's weight), from 0.055 w to 0.945 w. On the film
  canvas (1024 x 674): the band's top 485.3 px, the rule at 502.8, the ring's box 512.0 to 667.5 px (155.6 across
  with its stroke), the card's edge 674; it lies over the border's two lines at the lower edge. No draw call, no
  mesh and no texture is added: the same canvas is painted.
- The row reads every arc, straight line, word and ground of the 3 tabs x 2 states and the 18 pages x 2 states at
  both canvas sizes (12 first views, 72 pages): one ring in the palette's ring colour, its box under the band's top
  and on the card, clear of every tile and tag, of BUY, BACK and the big view's picture frame; one line in the band
  of the first view (ink, weight, level, ends, under the tiles, above the ring) and none in the big view; no word
  in the band; no ground in the band but the big view's picture frame (B1305, 4); one place and size in all 84.
- Eight changes made to the code one at a time, each failed the row and was put back (cmp to the kept copy, then
  the row passes): the ring at 0.11 w ("the ring's top in the band: expected 470.9 to be greater than 485.28");
  the ring at 0.20 w ("lighter: the ring clear of the picture's frame"); the ring's middle at 0.80 h (461.4 against
  485.28); the rule not stroked ("one line in the band: expected 0 to be 1"); the rule in the black ink ("expected
  '#0d0805' to be '#841715'"); a word printed in the band ("expected [ 'EST. 1974' ] to deeply equal []"); the old
  ring left in the first view as well ("one coffee ring: expected 2 to be 1"); a rule in the big view too ("one
  line in the band: expected 2 to be 1").
- On the working tree before the commit: tsc 0; the shop's 47 files 564 of 564, 177.77 s (563 + the new row),
  expected failures 0, skips 0. The runs on the commit and on the two merges follow.
- On the commit 229e9a2e itself (05:46 UTC): the shop's 47 files 564 of 564, 175.98 s. On the merge
  8449c0ed0abc478e822ee4e52d55873ba0471834 (229e9a2e + fd6285a43d3bc3f9c0536b1be5f0667ab40278a9): tsc 0; the three
  whole-night files 22 of 22, 119.31 s; the nine tests/talk* files 160 of 160, 333.00 s. Trees clean (0, 0);
  expected failures 0, skips 0.
- On the scratch 0a4b89f1b96ecc57029c81ef39e57c75a9aa1c26 (the heads' f9299b355ec62d55d51a4058715d5d5f56a42c8a,
  merge 8, + 229e9a2e; never pushed), 05:57 to 06:08 UTC: tsc 0; the three whole-night files 22 of 22, 122.79 s;
  the nine tests/talk* files 160 of 160, 334.12 s; the shop's 47 files 564 of 564, 176.49 s. Tree clean; expected
  failures 0, skips 0. The first run of step A and of B1305 (3) on merge 8 as well.
- Pushed 06:08 UTC as the merge 852021ea9fa9cba91fab2292646bed757d8768ac (parents the notes e86add97 and
  229e9a2e; the tree differs from 229e9a2e's by this file alone; tsc 0). Named to the joiner in B446's form.
- Drawn 06:08 to 06:38 UTC from the heads' f9299b35 (still the newest at 06:08 UTC): before = the scratch
  7306ee13104f39400d5f34b2139f26cde0ece703 (+ a01c3062), after = the scratch
  4df212471ecaede1eb2a20c7b4aea01a0c96a3e9 (+ 852021ea); never pushed. 0 draws added: the one-of-each frame
  98 draws / 197,066 triangles before and after (the shop's own 10 draws / 14,678 both); the held card's frame
  (seat3x, shop.card.in-hand frame 290, rough) 68 calls / 153,365 triangles before and after.
- Seen in the rough pictures at 3 times (right hand holding): before, the ring lies behind the fourth tile of the
  first row and the band is bare; after, the rule runs under the grid from the first tile's left edge to the
  fourth's right edge and the ring stands under it at the right, its left edge behind the holding hand's second
  fingertip, its lower edge over the border's lines; in the big view the same ring at the same place, under BACK,
  right of the fingertips, no rule.

## B1262 (1): is a paid order served before the page leaves the room? Read 06:40 UTC on 852021ea; nothing built

- STATED by the code, the page's side (none of it the shop's, none edited): `src/ui/system.ts` (line 307) sets
  `world.ui.screen` to "over" on the step the game's view says the night is over; `src/ui/page/page.ts` (lines 268
  to 283) calls `page.standUp()` on its next frame that reads "over"; `src/main.ts` (line 366) then calls
  `api.stand()`, and `src/capture/api.ts` (line 359) steps the night (`engine.follow`) only while seated, at most
  `clock.maxCatchUpTicks` = 4 ticks for one drawn frame (tickHz 60). In a headset the same loop asks the session
  to end on the frame it draws the night over (line 381). So after the tick the night ends the world is stepped
  for the rest of that frame's 4 ticks and for the frames until the page stands up, and then not again: a later
  "Sit down" finds the screen "over" and stands up at the next frame (src/core/HANDOVER.md, point 5, STATED).
- MEASURED on the shop's serve alone (a scratch test with `createShopEngine`, run once and deleted, not
  committed): the reach is 149 ticks, the slide 79; an order paid for comes to the felt 228 steps after its reach
  begins, night over or not. With the night over from the step after the buy: delivered 227 steps after the end;
  over at step 60 of the reach: 168 after; over on the first step of the slide: 79 after; over 28 steps before the
  felt: 28 after; over on the last step but one: 1 after. An order paid for and held (`waiting`) begins its reach
  only when its hold ends, so 228 steps at the least.
- So, STATED from the two together: a paid order is on the felt before the page leaves only if it was within the
  few ticks the page still steps (4 for a frame) of the end of its slide when the night ended; a held one, one in
  the reach, and one in the slide's first 70 ticks or so are not served on the page. His dollars at `player_left`
  already lack the price (the spend is taken before the reach), and `world.shop.bought` gets its row on the tick
  of delivery (src/shop/buying.ts, the `delivered` branch), so such an order is in neither.
- UNKNOWN still: the count of frames the page steps between the night's end and its standing up, on a desktop and
  in a headset (not run in a browser here; the ask was a reading). Nothing is built or changed for this.

## The band: two corrections to what I wrote of the pictures, and where a ring is clear of what (06:50 UTC; nothing built)

- CORRECTION 1. In the take shop.card.in-hand it is the LEFT hand that holds the card (the right one points); I
  wrote "right hand holding" above. The strips the layout's test holds (tests/shop.card-layout.test.ts,
  LEFT_HAND_FINGERS, MEASURED earlier on the take's tick 230) put the left hand's skin at 0.45 to 0.80 of the
  width, up to 0.263 of the height; the right hand's is its mirror, 0.20 to 0.55. The hand not drawn is the right.
- CORRECTION 2. On the felt (film), read again at the picture's own size (2,720 x 1,530; I had read it shrunk):
  the ring's left arc does show, faint, left of the right thumb's tip; the rest of it is under the thumb.
- Where a ring of this size (its box 0.152 of the width by 0.231 of the height) is clear of what, from those
  strips, the big view's picture frame (0.06 to 0.42 of the width, down to 0.10 of the height from the lower
  edge) and the resting right thumb on the felt (by eye on the film picture: right of about 0.78 of the width):
  - at 0.80 (as built): its left half's lower part is under the left hand's last two strips (0.70 to 0.80, up
    to 0.188 and 0.163); clear of the right hand's; clear of the frame; on the felt its right three quarters
    are under the resting thumb;
  - at 0.885 (the furthest right inside the inner border): clear of both holding hands' strips (its box 0.809
    to 0.961) and of the frame; on the felt wholly under the resting right hand;
  - at 0.125 (the furthest left): clear of both holding hands' strips (its box 0.049 to 0.201) and seen whole
    on the felt; in the big view it lies over the picture frame's lower left corner;
  - between 0.20 and 0.80 a holding hand of one side or the other lies over it.
  So no place in the band is clear of all four at this size. UNKNOWN: the thumb's edge as a count (read by eye).
- (The heading above says 06:50 UTC; it was written at 06:43 UTC.) `src/shop/AGAINST-KIT13.md`, section 3's row
  on the card stock and the ring, brought to what stands on 852021ea (06:46 UTC); no code changed.

## B1338 (received 06:47 UTC Dec 6)

- (1) STATED by the lead: 0.80 stands, nothing moved; the band is taken as built at 852021ea.
- (2) in work: one run of the desktop page (live play, the page's own clock, "Sit down" clicked) on scratch
  4df21247 (heads f9299b35, merge 8, + 852021ea), a buy pressed about 60 steps before the leave. Nothing in src/.
  First look with the stepped clock (MEASURED, seed 1, rough): buy pressed at tick 200, the order waits 41 ticks,
  the money is taken on tick 242 (200 -> 190 dollars), the reach begins on 243; a leave pressed at 260 gives
  player_left on that tick and world.ui.screen is "over" from tick 261 while world.game.over stays false
  (the step waited on is Sal's end_night). Stepped on (which the page does not do), the slide begins at 392 and
  the row is in world.shop.bought at 471.
- The heads' branch has moved to 28322425 (merge 9) since; (2) is read on the scratch of merge 8 as ordered.
- A fact from the packer (11:48 PM MT), his machine: in the unit project run whole (413 files at once),
  tests/shop.takeoff-night.test.ts seed 1 took 66,508 ms and seed 2 62,408 ms against the 60,000 ms limit.
  MEASURED here on b6bda1bd, the file alone: seed 1 9,042 ms, seed 2 6,736 ms; in the shop's own run of 47 files
  the whole file took 50,661 ms (band's run). No limit is touched.

### B1338 (2): the row (MEASURED, desktop page; a headset UNKNOWN)

Scratch 4df21247 (heads f9299b35 + 852021ea), clean; built site, ?mode=live&tier=rough&seed=1, window 1280x720,
the pinned headless browser on the software GPU; "Sit down" clicked (the click came back after 40.2 s), the clock
the page's own. Record: pipeline/look/bench/shop_pass59/.

| what | read |
|---|---|
| buy pressed (shop.buy:lighter, $10) | tick 200; the order waits 41 ticks |
| the money taken | tick 242: 200 -> 190 dollars; the reach begins on 243 |
| leave pressed | tick 260; player_left on tick 260 with 190 dollars |
| the night's end E (first tick with world.ui.screen "over") | 261: 61 steps after the buy's press, 18 steps into the reach |
| the page's last tick F | 264: 3 steps past the end, all in the frame the end fell in (4 ticks a frame) |
| ticks moved in the 6 s after the page stood up | 0 |
| after the page stood up | dollars 190, world.shop.bought [] (0 rows), world.shop.serve still bought.1 lighter reaching_under since 243, orders [], seated false, the page shows "Sit down" |
| the same night stepped to F | the same world, field for field |
| stepped on past F (the page does not) | slide from 392, the row in world.shop.bought at 471 (210 steps after the end) |

The frames here: 66 in 216.6 s seated (0.3 a second, 1.2 ticks a second): every frame owed its 4 ticks, so the 3
steps past the end are this machine's; at a screen's own beat it is 0 to 3 by the code (STATED), not measured.
world.game.over stays false to the end of the look (the step waited on is Sal's end_night); the page reads
world.ui.screen, which is "over" from view.nightOver.

### B1338 (3)

No take holds the card in the right hand: src/shop/cardhands.ts has two `take` steps (plays "in-hand" and "held"),
both `hand: "left"`; "where-it-lies" takes nothing up. The step's type allows the right hand; no play uses it.
No code changed, no picture drawn.

## B1343 (5) and B1345 (received 07:02 and 07:04 UTC Dec 6)

- B1343 (5), the two ragged fingertips and the flap on the held card: the hold's pose, the hands' builder's
  (named to him). MEASURED on scratch 4df21247 from the hands' skeleton against the card's plane, play in-hand,
  ticks 452 and 580, joint middles (u from the card's left edge, v up from its lower edge, off = mm in front of
  the face): grip "pinch" (the generic stand-in, src/hands/grips.ts), curls 0.48 / 0.28 / 0.90 / 0.90 / 0.90;
  middle u 0.61 v 0.23 off -12.7 -> u 0.62 v 0.12 off +3.6 -> tip v -0.01 off +9.8 (through the card);
  ring u 0.72 v 0.11 off -4.1 -> tip v 0.00 off +1.2 (tip half through); thumb's last joint u 0.48 v 0.01
  off -6.5, tip u 0.50 v 0.21 off -10.2 (behind; its skin comes through at the lower edge: the flap);
  index tip off -10.1 and little tip off -13.6, wholly behind. No pad lies on the face.
- B1345 (2), the road ruled: a price taken for a thing not yet in world.shop.bought at the night's end is given
  back on that tick, once, and the serve's row cleared; the night's end is the first of view.nightOver and
  world.game.over. In work: tests/shop.nightend.test.ts written first and red on 2d415362 (4 of 5 rows: the
  card's dollars 190 where 200 is asked, in the reach, in the slide and for the unpaid order that today is
  dropped only at world.game.over; the engine's own row keeps its paid order), then src/shop/buying.ts,
  engine.ts and system.ts; the five rows pass; the shop's whole run and the merges are next. Not pushed yet.
- B1345 (3): the right hand's hold closes as not in the game. (4): no limit touched, nothing made lighter.

## B1345 (2), the giving back at the night's end: built, on a local commit, being read on the merges (07:23 UTC Dec 6)

- Local commit 1cfc032ee8953c3feec97db34f665d2df6a73c54 (not pushed until the merges are read): src/shop/buying.ts,
  src/shop/engine.ts, src/shop/system.ts; tests/shop.nightend.test.ts (new, 5 rows); two rows of the shop's own
  changed by name (below). No file outside the shop's folders.
- RED first, MEASURED on 2d415362 (/tmp/b1338/red_values.log): 4 failed | 1 passed. The page's row (buy 200, leave
  260): the card's dollars 190 where 200 is asked; the unpaid order left at 220: 190 (the order was kept until
  world.game.over); the leave in the slide: 190; the engine alone: its paid order still in the queue. The row
  "handed over before the leave" passes before and after.
- GREEN, MEASURED on the working tree that became 1cfc032e: 5 of 5. Row 1 at the page's last tick 264: the card's
  dollars 200, world.shop.bought 0 rows, world.shop.serve null, one giving back
  { bought.1, lighter, 1 stack, $10, tick 261, in the reach }, serve changes 1 none / 242 taking_payment /
  243 reaching_under / 261 none; the same 320 ticks later. The game's own count (world.game.view.seats.You.dollars)
  still says 190: that line is in src/game, not the shop's.
- MUTATIONS, MEASURED, each undone after (/tmp/b1345/mut.log), 10 of 10 fail: the gate on world.game.over alone
  (3 rows fail); no adding to the wallet read from the view (2); a thing in its slide not named to go (1); the
  paid order kept in the queue (3: 270 dollars); dropped with no giving back (3); the engine writes the row and
  adds no stacks (1); the old filter that serves a paid order after the night (3); the old branch that begins a
  reach on the night's last tick (tests/shop.economy-stress.test.ts, 1); the step not carrying the row out (1);
  the settle before the presses not carrying it (2).
- THE SHOP'S OWN FILES on the working tree, first run: 48 files, 567 passed, 2 failed, 0 skipped, 0 expected
  failures, 184.60 s. The two, by name, both pinned on the old road and changed to the ruled one:
  (a) tests/shop.economy-stress.test.ts "buys all 18 catalog items ... settleTakingPayment + onNewNight edge
  cases", edge 3: it held that a price taken on the tick the night ends begins a reach after the night
  ("shop.under", the order kept, reaching_under). Now: no "shop.under", the queue empty, one giving back
  "beer 1 stack $10 taking_payment", no beer in purchaseHistory, the same call again gives nothing back.
  (b) tests/shop.guard.test.ts, the still-head night of seed 1: the test's own count of the guard's drops skipped
  an order that left "the night not over" by world.game.over alone; it now reads the first of view.nightOver and
  world.game.over. The count that moved, names checked against /tmp/band/v3/shop.log (852021ea): 26 -> 25 dropped
  by the guard; the 25 are the same things on the same ticks; the one that left is "peanuts on tick 58830", an
  unpaid order pressed at 49830 that the guard dropped 9 ticks after view.nightOver (58821) and that now leaves
  with the night at 58821. 59,061 ticks, 197 presses, 42 orders, 16 served, the longest wait 10,799 ticks
  (hairspray, order_29), most in the queue 6, most standing 8, most of one thing 2: all as before. Plate ticks
  BUY 883,829 -> 884,018, ORDERED 174,947 -> 174,938 (that order's 9 ticks), TABLE'S FULL 4,322 -> 4,142 (its
  180). After the change the three files: 19 of 19.
- WHAT ELSE CHANGES with the night's end read at view.nightOver (the shop's side only): from that tick the shop
  takes no press and starts no serve (before: until world.game.over, 240 ticks later in the guard's night, where
  Sal still speaks). A thing that the cap sent away to make room for a reach that is then given back is not
  brought back. No row yet for a paid order held "waiting" by the cap at the night's end: the code treats every
  paid phase with one filter; by a test of its own UNKNOWN.

## B1345 (2) read on the two merges and named to the joiner (07:49 UTC Dec 6)

- The name: 9ebc8b601f942a80048d62e21f735565f73611aa (code 1cfc032ee8953c3feec97db34f665d2df6a73c54).
- Merge 1, dc705befdbfa2e00ab5b81f61f99314f6d5ed824 = 1cfc032e + fd6285a43d3bc3f9c0536b1be5f0667ab40278a9, clean:
  tsc 0; the three whole-night files 22 of 22 in 127.17 s (dealjoin 105,085 ms, economy-stress 125,134 ms,
  playthrough 56,045 ms); the nine talk files 160 of 160 in 339.56 s; thirteen files of other builders that read
  the shop or the night's end 313 of 313 in 136.71 s (game.sim, hands.mouse-table, hands.playthrough,
  hands.table, scene.sal.b720-hand-rule, scene.sal.serve, table.bought.spread, table.bought, table.made,
  table.serve.promises, table.shopdraws, ui.system, ui.words.roughbudget). On 1cfc032e the shop's 48 files
  569 of 569 in 185.51 s.
- Merge 2, 6789f834082a4da5645caec014623df08c1e8c54 = the heads' 8178149763bbb3e8d69c456c1b2534fc1375fbd2
  (merge 11) + 9ebc8b60, clean, never pushed: tsc 0; the three 22 of 22 in 126.86 s (107,319 / 124,861 /
  54,149 ms); the eleven talk files there 166 of 166 in 348.66 s; the shop's 48 files 569 of 569 in 182.62 s.
- 0 skipped and 0 expected failures in each run. "List read" is said by the guard's whole-night row (one line in
  each shop log); the three whole-night files do not call readTheList themselves (no such line in their logs).
- The guard's night on the heads' tip, names checked: 60,717 ticks, 203 presses, 42 orders, 22 served, 20 dropped,
  the same twenty names and ticks and the same plate ticks (BUY 915,014, ORDERED 174,292, TABLE'S FULL 3,600) on
  071b1c333c788239804ba55349f66c45eb14a795 (81781497 + 8f245cdd, before the code) and on 6789f834 (with it). The
  move from merge 8's line (59,301 ticks, 198 presses, 16 served, 26 dropped; read on a merge with f9299b35) is
  the heads' branch's own between merges 8 and 11, not this commit's.
- One case named, not measured in a night: a price that takes the player's last stack makes him all in "by
  spending" (src/game/game.ts playerSpends); if that night ends before the hand-over the price comes back to the
  shop's card after a night that ended with nothing.

## B1345 (2) on the batch's tree and on the page's own clock (08:07 UTC Dec 6)

- The joiner asked for B446's lines on the batch's tree. MEASURED on ccd70f8cd4c62989df42c2f5705b936041f318a1 =
  9ebc8b60 + 8629536cf6b9280499ffed54c689d6f1d412c217 (origin agent/whole-game-scratch-next4), clean, never pushed:
  tsc 0; the three whole-night files 23 of 23 in 133.03 s (dealjoin 112,052 ms, economy-stress 131,141 ms,
  playthrough 59,229 ms); the shop's 48 files 569 of 569 in 189.08 s; the eleven talk files 166 of 166 in
  360.03 s. 0 skipped, 0 expected failures. Sent 07:57 and 08:06 UTC.
- The page's own clock: pipeline/look/bench/shop_pass60/ (README, record, frames, the tool), read on 6789f834.
  At the page's last tick 264: world.shop.card.dollars 200, world.shop.bought 0 rows, world.shop.serve null; the
  stepped clock at 264 the same field by field; the game's own count 190.
- A browser test of this row is not built: the page's own clock needs about 210 s of this machine's software
  drawing for 264 ticks (0.3 frames a second) after a 39 s click, and the stepped clock is already in
  tests/shop.nightend.test.ts. The page's side is the tool's record.

## A sixth row for the paid order held "waiting" (08:12 UTC Dec 6)

- tests/shop.nightend.test.ts row 6 (test only, no file under src/): a paid order set "waiting" by hand on the
  engine alone is given back at the night's end ("bought.1 lighter 1 10 waiting"), the stacks 19 -> 20, the queue
  empty on each of 288 steps after. MEASURED: 6 of 6; with the filter keeping a paid waiting order the row fails
  (1 failed | 5 passed), undone after. On 742c31e57b1c5a949228901005a3c457b6686376 the shop's 48 files 570 of 570
  in 179.59 s, tsc 0, 0 skipped, 0 expected failures. The name to the joiner stays 9ebc8b60.

## After the report of 08:11 UTC: six nights scanned, and one tick mended (08:15 UTC Dec 6)

- (7a) THE PRICE THAT TAKES THE LAST STACK, read in nights, MEASURED on 991924e6 with a scratch file (deleted),
  the list read first ("THE LIST READ (411 items ...)"): the still-head night with the whole menu round and
  round, seeds 1 to 6. A giving back in 0 of the 6 nights; the card and the game's count both 0 at each end.

  | seed | view.nightOver | world.game.over | spends | the last spend | all in "by spending" at |
  |---|---|---|---|---|---|
  | 1 | 58,821 | 59,061 | 16 | 11,732 dice, 60 left | 2,973 |
  | 2 | 19,483 | 19,893 | 15 | 10,445 lighter, 0 left | 2,732 and 10,445 |
  | 3 | 10,781 | 11,191 | 10 | 4,532 lighter, 0 left | none |
  | 4 | 9,471 | 9,881 | 9 | 2,795 flare, 0 left | 2,795 |
  | 5 | 6,474 | 6,714 | 8 | 2,541 flare, 10 left | none |
  | 6 | 8,804 | 9,214 | 8 | 2,225 firecrackers, 0 left | 2,225 |

  The nearest a last spend came to its night's end: 3,933 ticks (seed 5), against the 228 ticks of a reach and a
  slide. All in by spending happened in 4 of the 6 nights and in none did the night end inside the serve. So the
  case is not met in these six; whether a night can end inside 228 ticks of a price being taken without a leave
  is UNKNOWN.
- ONE TICK MENDED, found by reading my own change: on a tick that carries night_started in the same world
  (the rollover of tests/shop.engine-integration.test.ts), src/shop/system.ts added the stacks given back the
  night before to the wallet before onNewNight emptied the list. Row 7 of tests/shop.nightend.test.ts written
  first, MEASURED red on 991924e6: "the shop's dollars on the tick the new night begins: expected 200 to be 190".
  The adding now stands below the happenings; 7 of 7; with the adding removed 3 of 7 fail. Local commit
  eaf114449e77c3e284138f074e828c16cb519991, being read on the merges before it is pushed. The page makes a new
  engine when the player sits down again (init), so whether that tick is ever met on the page is UNKNOWN.

## B1365 (the lead, 1:15 AM MT Dec 6): the row of (7a), and the reading for (2)

- B1365 received: B1345 (2) is taken as built at 9ebc8b60; the game's own count is the shop's builder's by that
  ruling, for these lines and no others: the field world.shop.givenBack in src/core/world.ts, src/game/game.ts
  beside playerSpends, src/game/system.ts beside the line that takes world.shop.spends, and the one adding line
  in src/shop/system.ts goes.
- (7a), MEASURED on 9949d32b (scratch test, not committed; logs kept on the machine only):
  | row | night | price taken | handed over | what follows | night's end | given back |
  |---|---|---|---|---|---|---|
  | A | live, seed 1, a still player; five things for $190 pressed at ticks 200 to 204, the lighter pressed at 1,598 | 1,600 (card 0, game 0) | 1,828 | hand_started, out_of_money and keys_offered at 1,865; keys_kept at 3,065 | night_ended kept_keys, playerDollars 0, at 3,315 | nothing |
  | B | the same, a leave 60 ticks after the price | 1,600 | never | player_left dollars 0 at 1,661 | night_ended left, playerDollars 0, at 2,500 | the lighter, $10, on 1,661, in the reach; card 10, game 0 |
  | C | the men's own night, seed 6 | 2,225 (firecrackers 20; all in by spending) | 2,453 | keys_offered 5,122, keys_staked 5,478, keys_lost 8,677 | night_ended lost_keys_hand at 9,214 | nothing |
- READ for (2), in src/game (no edit yet): the game steps before the shop in a tick; player_left is said inside the
  leave on the leave's own tick; the shop first sees the night's end on that tick after the game has stepped, so
  a row written by the shop then reaches the game on the next tick. Inputs are tried before the pending step in
  night.ts, so a giving back handed in on the next tick is taken before night_ended is said on every path.
  player() refuses every input once the night is over; the taking back has to be let through until night_ended
  is said. So with the ruled lines: the view and night_ended can carry the card's number from the tick after;
  player_left cannot. Said to the lead with the way that would do it (a second field the shop writes each tick).
- A CLOCK ERROR of mine: the mails I marked 1:31 AM and 1:44 AM MT were sent at about 1:16 and 1:29 AM MT by
  the machine's clock (date -u read 08:29:39 after the second).
- B1378 (1:29 AM MT) and B1379 (1:31 AM MT) received. B1379 changes the way: the shop writes world.shop.held on
  every tick (uid, item, stacks); the game gives back itself, inside the leave before player_left is said and
  inside every other end before night_ended is said; no new kind of happening; one added field on player_left and
  on night_ended; the field world.shop.givenBack is not made.
- THE FAILING TEST, written first (tests/shop.heldback.test.ts, on a local branch, not pushed until its code
  passes): MEASURED red on the tree of 416f9a20 with that file alone added: 9 failed, 1 passed of 10. The rows:
  row B (player_left 10, night_ended 10, card and game 10 from the leave's tick, the held list, Sal's line),
  the page's night (player_left 200), row A unchanged, five rows of the game alone told by hand, and a storm of
  10,000 hands with a made-up shop that holds prices.
- THE CODE OF B1379, on a local branch (test 64f08008193b79a9d21d4d6c987e5be2589fb66f, then code
  03c97e37c1f95297a8ca1a37a1cde6f1af2c88d1), being read on the merges before it is pushed.
  WHAT IT IS: the shop writes world.shop.held whole on every tick (engine.syncWorld: the queue's orders paid for
  and not delivered). src/game/system.ts tells the game the stacks of that list before its step
  (Game.shopHolds). The game gives them back out of the house inside the leave before player_left is said, and
  inside finishNight for every other end, before night_ended is said. player_left and night_ended carry
  `givenBack` in dollars; night_ended's is the whole of the night's end. The referee counts from both. The shop
  adds nothing to its wallet where the game holds the money.
  FILES outside the shop's folders: src/core/world.ts (ShopHeld, world.shop.held, its empty default),
  src/game/game.ts, src/game/events.ts, src/game/referee.ts, src/game/transcript.ts (words added to the two
  lines only where something was given back), src/game/system.ts.
  TWO THINGS THAT DIFFER FROM THE RULING'S WORDS, both to be said to the lead:
  (a) the added field is LEFT OUT where nothing was given back, not written as 0: tests/men.rowswhole.test.ts
  and tests/talk.siren.test.ts pin a chained sha256 of JSON.stringify(world.game) over whole nights, and a
  field of 0 on night_ended would move all six chains. The referee reads a field left out as 0.
  (b) a price the house takes after the shop last told is counted as held by the game itself (one line in
  playerSpends): the shop's list of the tick before cannot have it, and its thing cannot have been handed over.
  It is only counted once a shop has told the game anything, so a game played with no shop gives nothing back.
- MEASURED on the working tree before the commit: red on the test alone 9 failed, 1 passed of 10. With the code
  11 of 11 (one row added with the code: an order not yet paid for is not held). The game's own four files
  128 of 128, 5.5 s before and after. The shop's files 49 files, 581 of 581, 181.83 s (before the last row was
  added). tsc 0. 19 mutations, each fails (/tmp/b1379/mut.log on the machine).
  The storm with a made-up shop that holds prices (seed 1987): 10,000 hands in 3,030 nights, 583,253
  happenings, 19,846 prices taken by the house, 10,215 things handed over, 2,713 nights ended with a giving
  back (left 73, kept_keys 600, lost_keys_hand 2,040), 22,503 stacks given back, 0 problems.
  Row B: 1,600 money_spent lighter 10; 1,661 player_left dollars 10, givenBack 10; 2,500 night_ended left,
  playerDollars 10, givenBack 10; held [bought.6 lighter 1] from 1,600, [] from 1,661; card 10 and game 10;
  the moment said is E9.m02 (lines E9.03 Sal at 1,883, E9.04 Donnie at 2,127, E9.05 Vince at 2,428); E9.m01's
  line E9.01 is not said.
  Two rows of tests/shop.nightend.test.ts that said the game's count was 190 "as it stands today" say 200
  (row 1: player_left dollars and the view; row 7: the view before the rollover).

## 1:58 AM MT Dec 6: B1379's code on a merge with fd6285a4; row C; B1386's answers

- STATED (the lead, B1386, 1:54 AM MT): (a) the field left out where nothing was given back stands, the referee
  reads a field left out as 0; (b) a price the house takes after the shop last told is counted as held, stands;
  (c) at the keys lost what the shop still holds is given back too, as at every end.
- MEASURED: the code commit 03c97e37 (local, not yet pushed): the shop's 49 files 582 of 582, 183.04 s, 0 skipped,
  0 expected failures. Scratch merge 233e95ba (03c97e37 + fd6285a4, never pushed): tsc 0; the three whole-night
  files 22 of 22 (hands.playthrough 54.8 s, table.dealjoin 105.5 s, shop.economy-stress 123.0 s; 124.79 s wall);
  the nine tests/talk* files 160 of 160 (331.89 s).
- MEASURED, row C on the new code (startNight preset night.later, seed 6, autoplay, one press each 300 ticks):
  2,225 money_spent firecrackers 20 and player_all_in; held [bought.8 firecrackers 2] from 2,225, [] from 2,453;
  keys_offered 5,122; keys_staked 5,478; keys_lost 8,677; view.nightOver 8,804; night_ended lost_keys_hand
  playerDollars 0 at 9,214 with no givenBack field; 8 things bought, card 0, game 0. The same ticks as before.
- MEASURED by reading src/talk: the talk reads his dollars from player_left only (adapter.ts line 69, the E9
  moments); night_ended gives the talk "night.end" with no dollars, and keys_lost gives "keys.lost" with none;
  the next night's "ended bust" comes from the talk's own memory, not from his dollars.

## 2:11 AM MT Dec 6: B1379's code on a merge with the join's batch d3d8166d

- MEASURED: scratch merge d63fa624 (03c97e37 + the join's batch tree d3d8166d, never pushed, tree clean): tsc 0;
  the three whole-night files 23 of 23 (hands.playthrough 66.5 s of 6 rows, table.dealjoin 112.8 s, 134.40 s wall);
  the tests/talk* files there, 11 files, 166 of 166 (360.50 s); the shop's 49 files 582 of 582 (193.33 s).
  0 skipped, 0 expected failures in each.
- Running now on the same merge: the men's two pinned-chain files, the game's, the engine's and the core's files and
  the 13 files of other builders that read the shop; then the merge with the heads' 27e6db8a (aa72f578).

## 2:28 AM MT Dec 6: B1379's code pushed (tip b85c5a8f); the other builders' files; the heads' merge

- The failing test 64f08008 and its code 03c97e37 are in the branch by the merge commit b85c5a8f (pushed 09:17 UTC).
- MEASURED on d63fa624 (03c97e37 + the join's batch d3d8166d): 19 files of other builders, 470 of 471: the men's
  pinned chains hold (tests/men.rowswhole.test.ts 3 of 3, tests/men.cuts.test.ts 5 of 5; tests/talk.siren.test.ts
  is in the talk files, 166 of 166); the game's four files 128 of 128, tests/engine.test.ts 23 of 23,
  tests/core.test.ts 9 of 9. The one failing row is tests/ui.system.test.ts "hangs two men's captions clear of
  each other when they speak at once, and the first keeps its place" (line 261, expected true to be false).
- MEASURED: the same row fails the same way on d3d8166d alone (12 of 13 in that file), without the shop's commit.
- MEASURED on aa72f578 (03c97e37 + the heads' 27e6db8a, never pushed, tree clean): tsc 0; the three whole-night
  files 22 of 22 (hands.playthrough 55.2 s, table.dealjoin 105.3 s, shop.economy-stress 125.2 s; 127.03 s wall);
  the tests/talk* files there, 11 files, 167 of 167 (332.32 s); the shop's 49 files 582 of 582 (179.18 s).
- 0 skipped and 0 expected failures in every run above. Free disk 2,890 MB.

## 2:57 AM MT Dec 6: B1403: the page's clock (shop_pass61), the keys kept with a price held, the keys lost

- B1403 (4), MEASURED on the page (clean scratch merge d63fa624, proofs commit bd5217e4, pipeline/look/bench/
  shop_pass61/): the lighter pressed at 200 and the leave at 260 on the page's own clock: at the last tick read
  (264) card 200, game 200, held 0 rows, bought 0 rows; stepped: the money taken at world tick 243, player_left at
  261 with dollars 200 and givenBack 10, the end at 261. 0.3 frames a second in this machine's browser; in a
  headset UNKNOWN.
- A new row (test only, commit 99017055, tests/shop.heldback.test.ts): "the keys kept with a price still held, the
  shop and the game together". MEASURED: seed 1 live by hands; darts 30, dice 31, boombox 32, camera 33,
  extinguisher 34 (8 things, 160 dollars); a second camera pressed at 1,599; the stand-in head turns 8 degrees a
  tick to -48 and back to -40; money asked 1,606, taken 1,607, the order paid and "waiting"; held
  [bought.6 camera 4] from 1,607; out_of_money and keys_offered 1,865; keys_kept 3,065: game 40, card 40, held [];
  night_ended kept_keys playerDollars 40 givenBack 40 at 3,643; the second camera is never handed over.
  The shop's 49 files on 99017055: 583 of 583 (181.14 s), tsc 0, 0 skipped, 0 expected failures. Not yet read on
  the merges.
- MEASURED in that night, lines begun after the price was held: 3,055 G3.m12 G3.13 Sal (the camera's own line,
  said though the camera is never handed over); 3,543 B12.m01 B12.04 Sal (the moment "The player cannot pay the
  ante", begun 478 ticks after the 40 came back).
- B1403 (3), the keys lost with a price held: MEASURED, 200 seeds at one press tick (preset night.later, autoplay,
  seeds 1 to 200, one press each 300 ticks from tick 30, the things in turn; list read): 200 nights, 11,078
  presses, 2,182 prices taken; ended lost_keys_hand 144, kept_keys 47, not over at 70,000 ticks 9. A price held
  on the tick before the night's end: 0 of 200. The longest any price was held: 228 ticks in every night (the
  reach 149 and the slide 79). In the 144 nights the keys were lost, from out_of_money to keys_lost at least 2,928
  ticks (seed 88) and from keys_staked to keys_lost at least 2,675; from the last price taken to keys_lost at
  least 3,168 (seed 86). No giving back in any of the 200.
- MEASURED in the 9 nights not over at 70,000 ticks: 8 end with orders standing unpaid in world.shop.orders (6 to
  22 of them) and the card below the game by their prices (seed 17: card 0, game 220, 13 orders). Why orders stand
  that long there: UNKNOWN, to be read.
- What stands in the way, read in src/shop/buying.ts and src/shop/cap.ts: a price is held (a) for the reach and
  the slide, 228 ticks, or (b) as a paid order "waiting", which the guard (B907 2a) serves 1,800 ticks from the
  press with the head where it is. The player has no money from out_of_money to keys_lost, so no price is taken in
  the keys hand, and the keys hand is longer than 1,800 + 228 ticks in every night counted. MEASURED by hands on
  seed 1 with the keys staked at the offer: the second camera's reach begins at 3,399 (1,599 + 1,800), it is
  handed over at 3,627; keys_staked 1,866, the deal 4,212, the player's draw turn 5,034.
- The one road left, read in standingOrders (src/shop/cap.ts): a paid order past the guard still waits when no
  order that would make the room may go, and an order with a thing in a hand never goes. Two orders of darts
  (6 things), one dart of each in a hand, and a third order of darts paid for: 9 over 8, nothing may go, it waits
  until the night's end. Not yet built: it needs the head's turn of the kept row and two grabs by the hands' inputs.
- Running: the other 19 press ticks (0, 15, 45 ... 285) over seeds 1 to 200, 3,800 nights, 4 processes.

## 3:15 AM MT Dec 6: B1403 (3): the keys lost with a price still held, reached by hands and held as a row

- The row: tests/shop.heldback.test.ts, "the keys lost with a price still held (B1403, 3)", commit 8644c869 (test
  only). Seed 1 live, a stand-in head turned away from the table all night, the hands' own inputs (the scripted
  `holds` of HandInput). The shop, the game, the table and the hands run as they are.
- MEASURED: boombox 30, boombox 31, camera 32, darts 33, darts 34 pressed; prices taken 243, 512, 776, 1,129,
  1,370; the left hand takes a dart of the first darts order (bought.4) at 1,373; a third darts order pressed at
  1,650: money asked 1,651, taken 1,652, and on 1,652 the right hand takes a dart of the second darts order
  (bought.5); the order is paid and "waiting"; held [bought.6 darts 2] from 1,652. out_of_money and keys_offered
  1,865; keys_staked 1,866; his knock at the draw 4,606; his cards shown 5,765; keys_lost 6,560; the game's view
  says the night is over at 6,680, and the 20 comes back on that tick (the shop's record "bought.6 darts 2 20 6680
  waiting"); night_ended lost_keys_hand playerDollars 20 givenBack 20 at 6,971. Card 20, game 20; bought stays
  boombox, boombox, camera, darts, darts; no thing of bought.6 in the room; the card and the game one number on
  every tick; the night's money whole on every tick; no E9 line.
- MEASURED: from keys_lost (6,560) to the giving back (6,680) are 120 ticks in which the card and the game read 0
  and the price is still held. At the keys kept the two were one tick.
- MEASURED: the shop's 49 files on 8644c869, 584 of 584 (184.85 s), tsc 0, 0 skipped, 0 expected failures. A first
  run gave 583 of 584: tests/shop.engine-integration.test.ts timed out at its 60 s limit (76 s) while four stray
  processes of the scan below still ran; they were stopped and the files run again. No limit touched.
- The scan, stopped once the road was read: 758 autoplay nights (seeds 1 to 200 at press tick 30; 558 nights of the
  other 19 press ticks), 40,349 presses, 8,216 prices taken; a price held on the tick before the night's end 0 of
  758; the longest hold 228 ticks in all 758; no giving back in any; 477 nights lost the keys: keys_staked to
  keys_lost at least 2,675 ticks, out_of_money to keys_lost at least 2,928 (seed 88), the last price taken to
  keys_lost at least 3,168 (seed 86); 13 nights not over at 70,000 ticks. 200 by 20 is not finished (758 of 4,000).
- The 13 nights not over: unpaid orders stand at the last tick (seed 17: 13 orders, card 0, game 220). STATED by
  reading, not yet measured: the scan gives no head, with no head read the cap counts every thing as seen
  (capSees), so with eight things in the room nothing may go, each order waits its 1,800 ticks first in line and
  is dropped, and the presses behind it fill the card to his dollars.
- Running: tsc, the three whole-night files, the talk files and the shop's files on scratch merges of 8644c869 with
  the join's batch d3d8166d (f0e51429), with fd6285a4 (2c04d161) and with the heads' 94c82264 (b2d7389a).
- The table's builder named 3:10 AM MT as the minute he started mayTakeOff.

## 3:26 AM MT Dec 6: the two rows on the join's batch; B1421 read; what the reading for it says so far

- The heading before this one says 3:15 AM MT; it was written at 3:13 AM MT.
- MEASURED on f0e51429 (8644c869 + the join's batch d3d8166d, never pushed, tree clean): tsc 0; the three
  whole-night files 23 of 23 (hands.playthrough 68.5 s, table.dealjoin 114.4 s, shop.economy-stress 133.3 s;
  135.27 s wall); the tests/talk* files there, 11 files, 166 of 166 (361.23 s); the shop's 49 files 584 of 584
  (196.55 s). 0 skipped, 0 expected failures. The merges with fd6285a4 (2c04d161) and the heads' 94c82264
  (b2d7389a) are running.
- B1421 (2): the rest of the scan is not wanted. The line in src/shop/cap.ts is to say "reached by hands only" with
  the row's name: a comment in src/shop, so the talk files are run on the merge before its push (B1136, 1).
- B1421 (6), the 13 nights, STATED by reading and by the scan's rows, the one night's own measure still owed: a
  night ends only when the keys are lost, kept, or he leaves (kit/02-SUBJECT.md lines 99 and 101; kit/09 line 34:
  "Keys staked and won: the night goes on"); no line caps a night's length. Of the 745 nights that ended: median
  10,854 ticks, nine in ten under 22,788, the longest 66,070, 50 over 36,000. In 12 of the 13 not over the last
  price was taken long before the last tick (seed 17: 16,232 of 70,000) with 2 to 22 orders unpaid at the end.
- B1421 (4), G3.13, STATED by reading: `buy.<thing>` is raised in one place, src/shop/buying.ts line 634, on the
  tick a thing is handed over, the first time that thing is bought tonight (script/shop_events.json: "Sal has
  slid the thing over, the first time tonight the player buys it"); a later order of it raises `buy.again`. So
  the G3.13 begun at 3,055 in the keys-kept row is the FIRST camera's (price taken 1,129, handed over 228 ticks
  later), begun late behind other lines; the second camera, never handed over, raised no event. What I wrote at
  2:57 AM MT ("said though the camera is never handed over") named the wrong camera. The event's own tick in that
  night is still to be measured.
- B1421 (4), B12.04, STATED by reading: B12.m01 is set off by player.broke (out_of_money) with no test of its own
  (src/talk/triggers.ts line 314). A row's test is asked when the happening comes, not at the line's first tick,
  and what a row may read of the table (TableView, src/talk/facts.ts) holds no dollars. So the trigger's file alone
  cannot hold "not begun when his dollars are over 0 at its first tick".

## 3:32 AM MT Dec 6: B1421 (6), (4) and (5) as measured; the cap's line written, not yet pushed

Free disk 2,940 MB. Nothing drawn; no picture added. The heads' hash is not drawn from in this section.

- B1421 (6), one of the 13 nights, MEASURED (seed 17, night.later, autoplay, a buy pressed every 300 ticks from
  tick 30, the things in the menu's order from the seed's own; the list read: 411 items; 8644c869's code; a test
  file left out of the tree): the last price is taken on tick 16,232 (the 16th), the thing (bought.17, a tonic) is
  at rest from 16,460. From then to tick 70,000 eight things stand on the table (bought.1, .2, .5, .6 and .6.2,
  .12 and .12.2, .17) and on every reading the cap says of all six orders that they may not go: the head is still
  (0, 0, 0, 1 on every tick) and sees all eight. Each later order waits 1,800 ticks first in line and is sent away
  by the guard: 29 sent away, 1,800 ticks apart (18,330 ... 69,630). On tick 70,000: 13 orders in the line, none
  paid for, the card 0, the game 220 dollars, hand 15, the night not over. No thing is named for Sal's hand: read
  in the code, `mayTakeOff` of the shop's engine is null until the table gives its own (no file outside src/shop
  sets it), and with null no thing is named.
- The 13 rows of the scan, MEASURED: in all 13 the last price is taken on tick 2,459 to 28,832 and none after it
  (41,000 ticks and more); 12 of the 13 staked the keys and won them (seed 198 a second time staked at 68,487), the
  thirteenth (seed 51) was never out of money. So: the unpaid orders at 70,000 are the last presses, waiting for
  room that the cap does not make while the still head sees every thing; the night is not over because he has not
  lost the keys and autoplay does not leave. Whether a night not over by then is meant to be: STATED by the kit
  (no cap on a night's length); what is not as planned in it is the room that stays full for 53,000 ticks, which
  waits on the table's mayTakeOff (the take-off, B930).
- Seen in the same night, MEASURED: the name bought.18 was given to a lighter (pressed about 16,531, sent away by
  the guard on 18,330) and again to a beer first in line on 39,031: an order sent away gives its number back once
  the line is empty. No thing was made for either. Whether a name may be given twice is UNKNOWN to me.
- B1421 (4), G3.13, MEASURED in the keys-kept row (events read from the shop's engine on every tick): buy.camera
  (moment G3.m12) is raised on tick 1,357, the tick the first camera is handed over (its price taken 1,129); no
  event of the shop is raised on or after 1,607 for the second camera. G3.13 is begun on 3,055, 1,698 ticks after
  its event, behind E1's thirteen lines (to 1,793) and G3.17, G1.01, G3.01, G2.06, G3.18. The default (a buy's own
  line is begun only once Sal's hand is on the thing) holds in that row as built.
- B1421 (5), MEASURED from the records already in the repo (53919cfa/still/, 1280 by 720, the rough tier, from the
  seat): 21 things: 10 pixels differ; nine by 1 level in one channel; the largest, at (854, 417), is 39, 27, 17
  against 32, 21, 13: 7, 6 and 4 levels. Nine ordered: 1 pixel, (771, 544), by 1 level in one channel. Against the
  bar as restated (no more than 16 pixels, none by more than 6 levels in any channel): the count is inside it, the
  one pixel's 7 is over it by 1. The other tier and the lamp out are not drawn: UNKNOWN.
- B1421 (2): the line in src/shop/cap.ts is written (9aba6e0d on a branch of this machine, a comment only); it is
  pushed when tsc, the three whole-night files, the talk files and the shop's files are read on its merges.

## 3:47 AM MT Dec 6: the two rows on three merges and named; B12.04 built on this machine only; the table's mayTakeOff named

Free disk 3016 MB. Nothing drawn. The heads' hash read against: fbe81c7c (their tip at 3:33 AM MT).

- MEASURED, 8644c869 on three scratch merges never pushed, each tree clean: with the join's batch d3d8166d
  (f0e51429): tsc 0, three whole-night files 23 of 23, talk 11 files 166 of 166, shop 49 files 584 of 584. With
  fd6285a4 (2c04d161): tsc 0, three files 22 of 22 (53.5, 104.1, 121.3 s; 123.14 s wall), talk 9 files 160 of 160
  (336.84 s), shop 584 of 584 (187.46 s). With the heads' fbe81c7c (3428c718): tsc 0, three files 22 of 22 (54.5,
  107.0, 124.6 s; 126.48 s wall), talk 11 files 168 of 168 (344.73 s), shop 584 of 584 (189.58 s). 0 skipped, 0
  expected failures. 99017055 and 8644c869 named to the joiner at 3:47 AM MT.
- The cap's line (B1421, 2) is b7175acc on a branch of this machine (the tip of 4dc30d69 plus the comment); its
  three merges (36b1f43f with d3d8166d, a77c16b3 with fd6285a4, e3c067af with fbe81c7c) are running.
- B1421 (4), B12.04, built on a branch of this machine, NOT pushed (it needs lines in three files of src/talk that
  were not given besides the trigger's file): TableView gains playerDollars (facts.ts, 2 lines; adapter.ts, 1 line),
  a Fire gains startIf, asked on the tick the moment's first line would begin (triggers.ts, 9 lines; engine.ts, 8
  lines), and B12.m01's row carries it: not begun when his dollars are over 0. tsc 0.
  MEASURED in the keys-kept row with one line added to it (no B12.m01 line begun on a tick he has dollars): before,
  it fails with "3543 B12.04 Sal with 40 dollars"; after, it passes: B12.04 is not begun; on the same tick 3,543
  B12.m05's B12.19 (Sal: "No keys? Then it's good night, new guy.") is begun, which before was never said, and
  night_ended moves from 3,643 to 3,699 (the row's own pinned tick).
  MEASURED with it, tests/talk* with men.rowswhole and men.cuts (12 files): 179 of 181; the two that fail are in
  tests/talk.siren.test.ts: the chained hash of seed 2 moves (e2a102439332e890 to 3908ea50de4f0f16; the row stops
  at the first seed that moves, so seeds 3 and 1987 are UNKNOWN). men.rowswhole 3 of 3, men.cuts 5 of 5.
- Also MEASURED in the keys-kept row as built: B12.m01 is set off on 1,865 (out_of_money, keys_offered) and waits
  behind seven lines on buys to 3,543; the keys are kept on 3,065 by the hold time. Sal's offer of the hand for the
  keys (B12.05, the second line of B12.m01) is not begun before the keys are kept, nor after.
- STATED by the table's builder, 3:40 AM MT: mayTakeOff is 2120da8d on agent/blender-table, tip 0e2b90f1; it
  answers no to a thing not at rest, on its side, not wholly on the felt, with a thing on it or over its outline,
  or over 0.7469 m from Sal's shoulder; an order of several things loses only the one thing named.

## 3:51 AM MT Dec 6: the ten nights with the table's own mayTakeOff, a first count on a scratch tree

Free disk 2766 MB. Nothing drawn. The heads' hash is not in this count's tree (the table's tip holds main 3cef1fe7).

- A line of the 3:32 AM MT section put right: a name (bought.<n>) given to a second order after the first was sent
  away unpaid is known and written in the head of capnights.ts (buying.ts, nextOrderUid); it is not UNKNOWN.
- The wiring, on this machine only: one edit in src/shop/system.ts (the engine takes the table's own mayTakeOff
  where src/scenes/table has one, else keeps null). tsc 0 on this branch alone with it (no table's function: null as
  before) and tsc 0 on the scratch merge with the table's 0e2b90f1.
- MEASURED by capnights.ts without --allow-changes on 60d724bb (this branch's b5ff3706 merged with the table's
  0e2b90f1 as 815ce483, then the wiring; never pushed; clean tree), `--menu all --to end --head sweep --takeoff
  none`, list read (703 items), the ten nights each to its end (all ten over; the longest 33,953 ticks):
  123 orders, 115 served, 8 gone unserved (all 8 with his dollars under the price on that tick), the guard sent
  away 0, still waiting on the last tick 0. The wait of a served order: median 0 s, nine in ten 9.15 s, longest
  25.25 s. Longest from a press to that order's end, a night: 2,388, 5,170, 1,945, 2,663, 815, 758, 2,757, 1,166,
  3,003, 754 ticks; over 5,400: none. Things named for Sal's hand 9 (a night: 1, 5, 0, 1, 0, 0, 2, 0, 0, 0), taken
  off 9, taken by the player before the touch 0, given up 0; things taken off for an order then not served 0.
  Orders named to go for room 52, their things 62: within 61 degrees of straight ahead 0 at the naming and 0 on
  any tick of the leaving; within 70 degrees 0 and 0; the nearest 70.7 (seed 1, a camera, tick 11,870). Most things
  standing at once 8; most orders in the queue at once 8.
- What differs from the plan: the count is on a merge with the table's branch only, not with the join's tip, so it
  is a first count and no proof (B1094, 1). The tool prints "the engine as built, with no mayTakeOff" for this run:
  that sentence is the tool's and is wrong with the wiring; to be mended. The test's line for 5,400 ticks is not
  written. Against the stand-in's count at 9552afea (116 orders, 113 served, 3 unserved): 7 orders more, 2 served
  more, 5 unserved more; why is not read yet.
- Running, in this order: the cap's line b7175acc with the join's batch (36b1f43f); the wiring 6ff4fa75 (b7175acc
  plus the edit) merged with the table's 0e2b90f1 (78b779c8; main and fd6285a4 are under it) with the shop's files,
  talk, the three whole-night files, the table's files and the pinned chains; then the cap's line with fd6285a4
  (a77c16b3) and the heads' fbe81c7c (e3c067af); then the wiring with the join's batch (129dd75a) and the heads'
  (91035d5d).

## 3:59 AM MT, Dec 6 — the 13 nights again with the table's own mayTakeOff; the cap's line with the join's batch

Free disk 2,768 MB. No picture drawn. Heads' hash: none drawn from.

- MEASURED, the cap's line b7175acc merged with the join's batch d3d8166d (36b1f43f, a temp tree, clean): tsc 0;
  the three whole-night files 23 of 23 (hands.playthrough 66.3 s, table.dealjoin 114.9 s, shop.economy-stress
  137.1 s; 139.00 s in all); the talk files 11 files 166 of 166 (372.47 s); the shop's 49 files 584 of 584
  (212.30 s). 0 skipped, 0 expected failures. Its merges with fd6285a4 and the heads' tip are not read yet.
- MEASURED, the 13 nights of B1421 (6) (a buy every 300 ticks through the menu, the head still, to tick 70,000 or
  the night's end; list read) on the scratch tree 60d724bb (b5ff3706 + the table's 0e2b90f1, which carries main
  3cef1fe7, + the wiring), twice:
  - asking the table's own mayTakeOff: 13 of 13 nights over (8,556 to 48,646 ticks), 0 orders in the line at the
    end, the card $0 and the game's seat $0 on all 13; things taken off 50 (a night: 0, 9, 3, 4, 10, 6, 1, 4, 3,
    3, 3, 3, 1), given up 0; orders the guard sent away 2 (seeds 18 and 93, one each).
  - the same tree with mayTakeOff set to null in the test: 5 of 13 over (seeds 17, 18, 48, 71 off 30; 51 off 180),
    8 not over at 70,000 with 1 to 18 orders in the line and 27 to 32 orders sent away by the guard a night.
- What differs: on agent/shop-unit alone (B1421, 6 as reported) all 13 were not over at 70,000; on this tree 5 end
  with no take-off at all (seed 17: keys lost on tick 19,338, no thing named). Why those 5 differ between the two
  trees is UNKNOWN (the tree carries main 3cef1fe7 and the table's branch; not read). Neither is on the join's tip.
- capnights.ts (a6f5d440, the tool alone) now writes which answer the engine asked: the table's own, none, or the
  tool's stand-in.

## 4:16 AM MT, Dec 6 — B1427: the take-off's commit and its test, B12.04's commit, the pinned chains read

Free disk 2,705 MB. No picture drawn. Heads' hash: none drawn from; the merges below are with the heads' 75462fa5.

- MEASURED, the cap's line b7175acc merged with fd6285a4 (a77c16b3, clean): tsc 0; the three whole-night files 22
  of 22 (hands.playthrough 53.3 s, table.dealjoin 106.5 s, shop.economy-stress 122.7 s; 124.58 s in all); talk 9
  files 160 of 160 (346.04 s); the shop's 49 files 584 of 584 (195.50 s). 0 skipped, 0 expected failures. Its merge
  with the heads' newest tip 75462fa5 (97890972) is running.
- (4) The take-off. One local commit, not pushed: fc2833d2 (the edit in src/shop/system.ts and the new file
  tests/shop.takeoff-table.test.ts, 11 tests; over the cap's line). The tool's print is a6f5d440, pushed before the
  lead's word that the three be one commit; nothing pushed is rewritten. MEASURED on 78b779c8 (the edit + the
  table's 0e2b90f1): the new file 11 of 11 (59.09 s): 123 orders, 115 served, 8 not served, none by the guard; 9
  things named and 9 taken off, none given up; the longest from the queue to its end, a night: 2,388, 5,170, 1,945,
  2,663, 815, 758, 2,757, 1,166, 3,003, 754 ticks. tsc 0 on the commit alone. On a tree whose table exports no
  mayTakeOff the new file fails at its first line, so the commit is not pushed until it can be named over 0e2b90f1.
  The proof of record is queued: fc2833d2 + 0e2b90f1 + the join's newest tree 1a2f2a5c (4df7c1f7), then the same
  with the heads' 75462fa5 (b6676c08).
- (1) B12.04. One local commit, not pushed: a83fd3d9 (src/talk/triggers.ts, engine.ts, facts.ts, adapter.ts and
  the row in tests/shop.heldback.test.ts). MEASURED by a scratch read of the whole nights of seeds 2, 3 and 1987,
  not stopping at the first, on a scratch merge of 2f01aeff with the join's 1a2f2a5c (693b0594), before and after
  the change: seed 2 e2a102439332e890 both (67,059 ticks, 385 lines begun, none differs); seed 3 661d1469c24b88b1
  both (96,524; 524; none); seed 1987 17f7f3c7b2c59215 both (113,921; 658; none). The pinned chains do not move.
- CORRECTED: the report of 3:51 AM said seed 2's chain moved to 3908ea50de4f0f16 with the change. That reading was
  on agent/shop-unit alone with no reading before the change on the same tree. MEASURED now on 2f01aeff alone,
  before and after: 3908ea50de4f0f16, 7d9f3c93f6967826, 55e2397091923303 both times. The pin does not hold on this
  branch alone, with or without the change; the change moves nothing.
- The keys-kept row on the same merge, before: lines from 1,865 on end 3,331 G4.21, 3,543 B12.m01 B12.04 (the
  player's dollars 40); after: 3,331 G4.21, 3,543 B12.m05 B12.19; night_ended 3,643 before, 3,699 after; 13 of 13
  each way with its own pinned tick.
- (2), read only: B12.m01 is level 2 and so are the moments on a buy (G1.m01, G2.m05, G3.m01, G3.m12, G3.m16,
  G4.m13). Within a level the engine takes the moments in the order set off (src/talk/engine.ts, goesFirst), and
  rule 1's stale drop is asked of levels 3 and 4 only (line 1335), so a waiting line on a buy is neither dropped
  nor passed. Nothing built.

## 4:38 AM MT, Dec 6: B1439 (8), (9) read; the proof on 4df7c1f7 partly read; (2) first numbers, held local

Free disk 2,681 MB. Heads' hash drawn from: 75462fa5 (scratch 3b37028f, never pushed); no picture pushed this stretch.

- The proof of fc2833d2 on 4df7c1f7 (fc2833d2 + the table's 0e2b90f1 + the join's 1a2f2a5c), MEASURED so far: tsc 0;
  the three whole-night files 23 of 23, 0 failed, 0 skipped (167.18 s). Talk, the shop's files, the others, the ten
  nights and the 13 nights are running. Not pushed until they are read.
- (9): the lamp-on rough case is being drawn twice more each way (own, off, own, off), beside film's first case, two
  render processes. Film's first case has run 16 minutes beside the test chain and is not done.
- (2), built on a local branch only (after the still shape by B1439, 8; nothing pushed): B12.m01's row carries the
  engine's own `ahead`. MEASURED in the three rows of tests/shop.heldback.test.ts that play the keys: lines from
  1,865 before: 1,883 G3.17; 2,043 G1.01; ... after: 1,883 G3.17; 2,043 B12.04; 2,188 B12.05; 2,484 B12.06;
  2,653 B12.07; 2,737 B12.08; 2,845 G1.01; ... The first difference in each of the three rows is the line begun on
  2,043 (G1.01 before, B12.04 after); nothing before it differs. B12.05 is begun 323 ticks after the player is out
  (1,865): G3.17 is begun on 1,883 and B12.04 lasts 145 ticks. On a talk alone with four buys waiting: 345 ticks.
  Both are over 300: to be sent to the lead; nothing is built on the hold time.
- The rows' pinned ticks that move with it: row A night_ended 3,315 to 4,117; the keys kept 3,699 to 4,501; the keys
  lost: keys_lost 6,560 to 6,387, night_ended 6,971 to 6,798, the giving back 6,680 to 6,507. In the keys-lost row
  the keys are staked on 1,866 and B12.04 and B12.05 are begun after it (2,043, 2,188).

## 4:51 AM MT, Dec 6: the proof on 4df7c1f7 read at 5 failed; the mend afa34036 (local); the pixel is the draw's

Free disk 2667 MB. Heads' hash drawn from: 75462fa5 (scratch 3b37028f, never pushed); no picture pushed this stretch.

- MEASURED on 4df7c1f7 (fc2833d2 + the table's 0e2b90f1 + the join's 1a2f2a5c): tsc 0; the three 23 of 23
  (167.18 s); talk 11 files 166 of 166 (438.30 s); the shop's 50 files 590 of 595 (325.76 s), 0 skipped, 0 expected
  failures. fc2833d2 is NOT pushed. The five that fail are rows written before the take-off, each a full room with
  an order that has no room, where Sal now takes a thing off after 600 ticks:
  shop.cap: a wait through the game's own spend (7 things where 8 are pinned); the guard, an order not paid for (the
  camera taking_payment on 3,946); the guard, an order paid for (the reach on 4,062 where 4,410 is pinned);
  shop.guard: the still-head night of seed 1 (0 orders dropped by the guard); shop.heldback: the keys lost with a
  price held (the third darts handed over, night_ended 6,971 with 0 dollars and nothing given back).
- The mend, local afa34036 over fc2833d2 (tests only): each of the five rows is read on a table that gives no thing
  (the engine's mayTakeOff answers false for every thing), every pinned number as it was. MEASURED on c333fdf0
  (fc2833d2 + 0e2b90f1) with it: shop.cap 10 of 10, shop.heldback 13 of 13, shop.guard 2 of 2 (60.37 s, 20 orders
  dropped by the guard). Rows for the five cases on the table's own answer are owed. The whole read on
  00231fb3 (afa34036 + 0e2b90f1 + 1a2f2a5c) and b84a832c (+ the heads' 75462fa5) is queued behind the ten nights.
- (9) MEASURED: rough, lamp on, the seat's still drawn five times on 3b37028f: (254, 677) reads 133,111,93 (own,
  first draw), 120,95,78 (own, second), 133,111,93 (own, third), 120,95,78 (off, first), 133,111,93 (off, second).
  Each setting gives both values; every other pixel of the five is the same. The pixel is the draw's and not the
  shape's; named to the light's builder with both values. On the things alone: 0 px on rough, lamp on and lamp out.
  Film's first case has run 30 minutes and is not done.

## 5:02 AM MT, Dec 6: the take-off's rows on the table's own answer; B12.m01 ahead, the chains read; the touch's fingertip

Free disk 2678 MB. Heads' hash drawn from: 75462fa5 (scratch 3b37028f, never pushed); no picture pushed this stretch.
All of the below is local, not pushed, until its merges are read.

- On 4df7c1f7 also MEASURED: men.rowswhole 3 of 3, men.cuts 5 of 5, the table's, the game's and eleven other files:
  65 files 883 of 883 (1,160.81 s, beside two draws). The ten nights and the 13 nights are running.
- Local 7b742622 over afa34036 over fc2833d2: tests/shop.takeoff-full.test.ts (new, 3 tests), MEASURED on bbbc3a08
  (afa34036 + 0e2b90f1) 3 of 3 (40.28 s). The night of eight in the still head's view on the table's own answer: the
  camera pressed on 2,610; from 3,260 Sal takes off the lighter, the glass and the ball (228 ticks each); its price
  asked on 3,946, handed over by 4,175 (1,565 ticks after the press). For the flare behind it the one thing named
  is the camera itself, on 4,776, 601 ticks after it was handed over; the flare handed over by 5,233. The
  still-head night of seed 1: 34,293 ticks, 29 served, 0 dropped by the guard, 2 named and 2 taken off, the longest
  first in line 1,096 ticks (with a table that gives no thing: 60,717 ticks, 20 dropped by the guard).
- (2), local 449cadc2 over a83fd3d9. MEASURED by the scratch read to each night's end on c0e0f5b5 (the change + the
  join's 1a2f2a5c) against the read before it: seed 2 e2a102439332e890 both (67,059; 385 lines; no line differs);
  seed 3 661d1469c24b88b1 both (96,524; 524; none); seed 1987 17f7f3c7b2c59215 both (113,921; 658; none). The
  pinned chains do not move. In those nights B12.05 is begun 156 ticks after the player is out (seeds 2 and 3);
  in the three rows of shop.heldback 323; on the talk alone with four buys waiting 345.
- B1449 (3), local 60915cd3: src/shop/touch.ts makes the index finger's chain alone (indexTipOf) where it asked
  handPoints for the whole hand. tests/shop.touchtip.test.ts: 20,000 seeded poses of each hand, 0 differ bit for
  bit from handPoints(...).tips[1]; 2 of 2; tsc 0. A night's list, the determinism check and the profile's seconds
  before and after: not read yet.
- Film, lamp on, own: drawn (41 minutes beside the tests). Film, lamp on, off: running.

## 5:05 AM MT, Dec 6: B1454 read; the ten nights on 4df7c1f7

Free disk 2663 MB. Heads' hash drawn from: 75462fa5 (no picture drawn on an older head in this stretch).

- B1454 (the lead, 5:03 AM MT) read: the five rows stay whole on a table that gives no thing, and the same five
  cases are to stand on the table's own answer in tests/shop.takeoff-table.test.ts in the same push, numbers pinned
  with one line each on why; the fifth shows the money. Being written now on the local branch; nothing pushed of it.
- MEASURED, the ten nights on 4df7c1f7 (fc2833d2 + the table's 0e2b90f1 + the join's 1a2f2a5c), the tool without
  --allow-changes, the list read (703 items; 568 of 657 lines timed from their voice files): orders 123, served 115,
  in the queue and then gone with no serve 8 (all 8 with the player's dollars under the price on that tick), dropped
  by the guard 0, the longest any order was queued or waiting 5,170 ticks (seed 2 ball), none over 5,400. Things
  named for the take-off 9 (a night: 1, 5, 0, 1, 0, 0, 2, 0, 0, 0), taken off 9, taken by the player before the
  touch 0, given up 0. Most standing at once 8, most by the floor 3. 0 skipped, 0 expected failures (a tool, no test).
- MEASURED so far of the 13 nights on the same tree (9 of 13 read): all 9 over; seeds 18 and 93 each have 1 order
  sent away by the guard (longest 4,523 and 4,515 ticks). The other four still running.
- B1449 (3), the touch change 60915cd3, a scratch read on the branch before it (5878a050): a chain over game, talk,
  shop, hands and things on every tick: hand.whole seed 2 6,840 ticks d6053413f789eb42; night.first seed 2 by the
  hands 30,000 ticks ffca963c3ca0e5d7; shop.lighter 3,000 ticks 9ea3ded0cd5202b5. The same read after it: not yet.

## 5:15 AM MT, Dec 6: the 13 nights on 4df7c1f7; the five cases on the table's own answer written (local)

Free disk 2643 MB. Heads' hash drawn from: no picture drawn in this stretch; the tests' merge is on the heads' 4bd5686b.

- MEASURED, the 13 nights on 4df7c1f7 (a scratch read, the list read): 13 of 13 over (8,556 to 48,646 ticks); orders
  sent away by the guard 2 (seed 18: 1 of 40 orders; seed 93: 1 of 35); things named for the take-off 50, taken off
  50; the longest any order was in the queue 4,523 ticks (seed 18, quarters). Seed 17 ends with no take-off.
- Local 62572c0b (over 7b742622, afa34036, fc2833d2; not pushed): tests/shop.takeoff-table.test.ts holds the five
  cases on the table's own answer (B1454, 1); tests/shop.takeoff-full.test.ts is folded into it. MEASURED on the
  file alone on fc2833d2 + 0e2b90f1 + the heads' 75462fa5: 17 of 17 (75.90 s), 0 skipped, 0 expected failures.
  Pinned: (2) taking_payment 3,946, handed over 4,175, 0 dropped; (3) paid 2,776, the reach 4,062, handed over 4,290,
  6 things standing; (4) 0 dropped by the guard; (5) one dart off by Sal's hand 2,252 to 2,480, two orders by the
  floor on 2,480, the third darts handed over by 2,708, night_ended 6,971 with 0 dollars, nothing given back; paid
  200, handed over 200 by the menu, given back 0.
- NOT pinned, for the lead: (1) the wait through the game's own spend leaves 7 things: the lighter is named for
  Sal's hand on 3,260, the tick the head begins to turn away, and is off by 3,488; on 3,489 the floor sends the
  whiskey bottle away unseen and the reach begins. The lighter alone made no room; the whiskey bottle alone would
  have (8 stand on a table that gives no thing). And the camera named for the flare 601 ticks after its hand-over.
- The join's newest tree is now fab0663b (next10), the heads' tip 4bd5686b, the table's tip 1964c58b. The whole read
  of 62572c0b started 5:15 AM MT on 7472cfaa (62572c0b + the table's 0e2b90f1 + fab0663b) and then on 95a7d065
  (62572c0b + 0e2b90f1 + the heads' 4bd5686b). The ten and 13 nights above are on 4df7c1f7 (the join's 1a2f2a5c).

## 5:23 AM MT, Dec 6: B1454 (1), (4), (5) built, not pushed; the take's proof running

- Free disk 2635 MB (MEASURED). Heads: tests' merge on 4bd5686b; no picture of a man drawn this stretch.
- MEASURED: the take 62572c0b + table 0e2b90f1 + join fab0663b = 7472cfaa: tsc 0, the three whole-night files 23 of 23 in 287.52 s; talk and the shop's files running; the heads' merge 95a7d065 after it.
- MEASURED: B1454 (5) on offer-local (7607aedb, f553d248, not pushed): once the keys are staked B12.04, B12.05 and B12.06 are not begun; the moment goes on from B12.07. tests/shop.talkbroke 9 of 9. The keys-lost rows move: shop.heldback keys_lost 6,387 to 6,688, night_ended 6,798 to 7,099; shop.takeoff-table (5) keys_lost 6,560 to 6,688, night_ended 6,971 to 7,099.
- MEASURED: it moves seed 3's pinned chain of tests/talk.siren and tests/men.rowswhole (661d1469c24b88b1, 96,524 to 27a62477907df844, 96,388; first differing line B12.06 on 93,195 not begun, B12.07 on 93,228 in its place). Seeds 2 and 1987 unmoved. Named to the lead and the joiner; held until the lead rules who writes the pins.
- MEASURED: talk alone, B12.05's last word 629 ticks after out: 571 of the hold's 1,200 left.
- UNKNOWN: why five of the 13 nights end with no take-off on the table's tree; film's cases 2 to 4 of the still shape.

## 5:32 AM MT, Dec 6: the take read whole on the join's newest tree; the heads' merge running

- Free disk 2632 MB (MEASURED). Heads: tests' merge on 4bd5686b; no picture of a man drawn this stretch.
- MEASURED on 7472cfaa (62572c0b + the table's 0e2b90f1 + the join's fab0663b), tree clean: tsc 0; tests/table.dealjoin, tests/shop.economy-stress, tests/hands.playthrough 23 of 23 in 287.52 s; the eleven tests/talk* files 168 of 168 in 393.46 s (166 before: tests/talk.mouthtimes 4 to 6 tests, the join's own); the shop's 50 files 601 of 601 in 279.86 s (595 before with 5 failed: tests/shop.takeoff-table 11 to 17 tests; shop.cap 3, shop.guard 1, shop.heldback 1 failed then and pass now). 0 skipped, 0 expected failures.
- MEASURED: the one still shape on film with the lamp on, from the seat: 0 px differ in the whole frame between the one shape and the things each their own (1 px on rough, the draw's own at (254, 677)). Film with the lamp out: drawing.
- MEASURED: B1454 (5) as one local commit 5e2c4150 (not pushed); rows of shop.heldback hold 594 ticks of the keys' hold left after B12.05's last word (bar 480); talk alone 571.
- MEASURED: B1449 (3), the touch change 60915cd3 (local): three chains the same bytes as before it (hand.whole seed 2, 6,840 ticks; night.first seed 2, 30,000 ticks; shop.lighter 3,000 ticks); no tile pressed by a fingertip in any of the three. The profile's seconds: UNKNOWN until the machine is quiet.

## 5:57 AM MT, Dec 6: the take pushed and named (7eae42d3); the talk's line read again from the start

- Free disk 2543 MB (MEASURED). Heads: tests' merge on 4bd5686b; no picture of a man drawn this stretch.
- MEASURED on 95a7d065 (62572c0b + 0e2b90f1 + the heads' 4bd5686b): tsc 0; the three 22 of 22 in 157.23 s; talk 168 of 168 in 389.88 s; shop 601 of 601 in 251.62 s. The take pushed 5:45 AM MT and named to the joiner; STATED by the joiner 5:47: 62572c0b taken for the batch after ed462d9f, over the table's fd4830ea.
- MEASURED: on all + 0e2b90f1 + the join's ed462d9f + seed 3's pin: talk 167 of 168: tests/talk.ahead.test.ts's row on which rows go ahead failed on 449cadc2 (B12.m01 ahead). c7a12e5b (local) names B12.m01 in that row; 14 of 14. My fault: 449cadc2 was not read on the whole of tests/talk* before I called it built. The whole read begun again on fdbeb09c (join's ed462d9f) and a68e1735 (heads' 4bd5686b).
- STATED by the lead (B1470): the lighter's naming is called off before Sal's touch when the cap makes room without it; the oldest thing that can go goes first and one handed over under 1,800 ticks before goes only when no older can; a dart of an order with a piece in a hand does not go while another thing can; seed 3's pin is mine to write over the joiner's newest scratch.
- UNKNOWN: film with the lamp out (drawing); the profile's seconds.

## 6:08 AM MT, Dec 6: the join's next12 named; the whole read begun again on it; B1470 (2a) built

- Free disk 2527 MB (MEASURED; 2,543 before the fetch of the join's next12 and the heads' 2ee45f78). Heads: next12 holds the heads' 4bd5686b (MEASURED, is-ancestor); no picture of a man drawn this stretch.
- STATED by the joiner (6:00 AM MT): the next tree is agent/whole-game-scratch-next12 = 1448b445 (next11 + the heads' merge 20 + Sal's a623ffd4 + the table's fd4830ea + the shop's 62572c0b); "build your next naming on a merge with this ref". MEASURED: its lines 25 of tests/talk.siren.test.ts and 40 of tests/men.rowswhole.test.ts carry seed 3's old pin 661d1469c24b88b1, 96,524.
- The whole read on ed462d9f / 4bd5686b (begun 5:57) was stopped at its talk step and begun again at 6:02 on 3a4e040b = the shop's de2fde0f + next12 (cf74f61b) + seed 3's pin: tsc 0, the three whole-night files exit 0 (MEASURED 6:06); talk, shop, the men's two files running. One merge now reads both the join and the heads.
- B1470 (2a) built test first as fc417b5a (local, not pushed): the naming is called off before Sal's touch when the cap has room without the thing. MEASURED on de2fde0f + the table's 0e2b90f1: case (1) the lighter named 3,260, called off 3,274, the camera handed over 3,503, 8 stand (before: off by 3,488, handed over 3,717, 7 stand); tests/shop.takeoff*, shop.cap, shop.guard, shop.heldback 78 of 78, 0 skipped, 0 expected failures; ten nights there: things named 6, called off 1, taken off 5. The nights' table before and after on next12: owed.
- STATED by the lead (B1486 (4)): c7a12e5b is taken; the push and the pin's two lines when the read stands at 0 failed.
- UNKNOWN: film with the lamp out (drawing); the profile's seconds.

## 6:19 AM MT, Dec 6: the read on next12: one row timed out under my own load; (2b) and (2c) built locally

- Free disk 1493 MB (MEASURED). Heads: next12 holds 4bd5686b; no picture of a man drawn this stretch.
- MEASURED on 3a4e040b (the shop's de2fde0f + the join's 1448b445 + seed 3's pin), tree clean: tsc 0; the three whole-night files 23 of 23 in 209.78 s; the eleven tests/talk* files 168 of 168 in 385.94 s; the shop's 52 files 611 of 612 in 354.05 s: tests/shop.engine-integration.test.ts's two-night row timed out at its 60,000 ms (65,834 ms; 49,463 to 56,186 ms in the three reads before). My fault: I ran the nights' tables and the take-off's files on the same four cores while it read. No limit is touched; the shop's files are read again with nothing of mine beside them, and nothing is pushed before that reads 0 failed.
- B1470 (2b), 8e39b748 (local): a test-only row, passes before and after, said so in its message. MEASURED on fc417b5a + next12, the row of the camera and the flare on tick 4,776: hairspray (handed over 3,256 ticks before), beer (2,926) and camera (601) may go; with the hairspray and the beer both gone the flare still waits; with the camera alone gone there is room. The rule as worded changes nothing there; named to the lead 6:11 AM MT.
- B1470 (2c), 8c5ac168 (local), test first: the things of an order with a piece in a hand stand behind every other thing in the order they may go. MEASURED on case (5), tick 2,252: the camera and one dart of the held order may go; the camera gone, the darts still wait; the dart gone, there is room: the dart still goes and the case's pins stand. tests/shop.takeoff, shop.takeoff-table, shop.takeoff-night, table.takeoff 104 of 104 on 8c5ac168's tree over next12, tsc 0.
- UNKNOWN: the nights' tables (before read 6:12; after (2a) reading); film with the lamp out; the profile's seconds.

## 6:32 AM MT, Dec 6: named to the joiner with the pin's two lines; (3) sent to the lead; (2c)'s read begun

- Free disk 1214 MB (MEASURED). Heads: next12 holds 4bd5686b; no picture of a man drawn this stretch.
- 5940a87d named to the joiner 6:28 in B446's form with the pin's patch and the two lines; copies of the two lines to the two men's builders (which of them owns tests/men.rowswhole.test.ts is UNKNOWN to me). The patch applies on next12 and next13 (MEASURED, git apply --cached --check).
- STATED by the lead (B1502 (5)): 62572c0b goes back on the tree when the table's mend of tests/hands.house-card's row is named; go on with (2c).
- Sent to the lead 6:30: one line a night for the 13 (the event that ends each is the game's own keys hand; with no answer five end and eight are not over at 70,000) and the ten nights before and after (2a): orders 124 and 124, served 117 and 117, unserved 7 and 7, by the guard 0 and 0, longest 3,703 and 4,395 ticks, named 6 and 6, called off 0 and 1, taken off 6 and 5; seed 2's last tick 24,357 to 24,955, the other nine the same.
- The read of (2a), (2b), (2c) is on 28886476 = the shop's 8c5ac168 + next12 (9811a734) + seed 3's pin: tsc 0; the three whole-night files 23 of 23 in 143.71 s (MEASURED); talk and the shop's files to come. Said plainly: the 13 nights' rereads ran beside the three files; they are to be done before the shop's files begin, or the shop's files are read again alone.
- UNKNOWN: the 13's served column; the nights after (2c) and the count of what (2b) and (2c) change; film with the lamp out; the profile's seconds.

## 6:49 AM MT, Dec 6: (2a), (2b), (2c) pushed after their read; the nights after each; the profile's seconds; the four still cases

- Free disk 1451 MB (MEASURED). Heads: the reads are on next12 (the heads' 2ee45f78, merge 20); the heads' tip eb3f11d8 (merge 21) merges with no conflict (MEASURED, git merge-tree); the same read on that merge (d8429e5f) is running. No picture of a man drawn.
- MEASURED on 28886476 = 8c5ac168 + the join's 1448b445 + seed 3's pin, tree clean: tsc 0; the three whole-night files 23 of 23 in 143.71 s; tests/talk* 168 of 168 in 354.55 s; the shop's 52 files 615 of 615 in 253.49 s; tests/men.rowswhole, men.cuts, table.takeoff 57 of 57 in 226.19 s; 0 skipped, 0 expected failures. 612 to 615: three rows new ((2a), (2b), (2c)), two renamed with (2a), none removed. Pushed as a0692411 and named to the joiner 6:47.
- The ten nights before / after (a) / after (c), MEASURED on cf74f61b, 9b0836cd, 9811a734 (list read; tool without --allow-changes): orders 124 in each; served 117; unserved 7; by the guard 0; longest 3,703 / 4,395 / 4,395; named 6; called off 0 / 1 / 1; taken off 6 / 5 / 5; seed 2's last tick 24,357 / 24,955 / 24,955, the other nine the same. After (c) the sheet is (a)'s bytes but for its commit line. (b) is a test only.
- The 13 nights, the same in each: orders 281, served 277, unserved 4 (seeds 18, 93, 141, 166), by the guard 1 (93's lighter), longest 4,515 (seed 93), named 36, taken off 36.
- Over the 23 nights on 9811a734: 42 namings, each the first by age of its set; under 1,800 ticks old 0; changed by (2b) 0; with a piece in a hand 0; changed by (2c) 0. No night holds (2c): its unit row and case (5) do.
- The profile, MEASURED alone on the machine, twice a tree (2d6de176 before, cf74f61b after): the shop's step 3.49 and 3.59 s to 1.86 and 1.86 s; the touch read 3.04 and 3.13 s to 1.36 and 1.38 s; the night sampled 27.44 and 26.80 s to 25.10 and 24.92 s; the take the same bytes in all four (sha256 51f55deb92a39f331470625d4faa3e32620ba7873ac4ef6eb3c65db8923a4069). Not built: the read only within reach of a thing.
- The still shapes from the seat, MEASURED: rough lamp on 1 px by 16 levels at (254, 677), outside the bar; rough lamp out 0 px; film lamp on 0 px; film lamp out 1 px by 2 levels at (1372, 616). Step B waits.
- UNKNOWN: the read on the heads' merge 21; why three orders of the 13 nights are unserved at the end; the cause of the pixel at (254, 677); the headset.

## 7:05 AM MT, Dec 6: the read on the heads' merge 21; B1521 read; the orders not served, first numbers

- Free disk 1452 MB (MEASURED). Heads: eb3f11d8 (merge 21) is now in the read; no picture of a man drawn.
- MEASURED on d8429e5f = 28886476 (the shop's 8c5ac168 + next12 + seed 3's pin) + the heads' eb3f11d8, a temp commit, tree clean: tsc 0; the three whole-night files 23 of 23 in 127.59 s; tests/talk* 168 of 168 in 333.88 s; the shop's 52 files 615 of 615 in 230.15 s; tests/men.rowswhole, men.cuts, table.takeoff 57 of 57 in 232.18 s; 0 skipped, 0 expected failures. Said plainly: one tsc and one two-second test file of mine ran beside the talk step, and the read below beside the men's step; nothing beside the shop's files.
- STATED by the lead (B1521): the report of 6:49 taken; next the orders not served, one line each with its cause and what is heard and seen; a played row for (2c) with a bought thing in a hand at the naming; B1449 (3) met, the read within reach not built; Step B goes on, the pixel at (254, 677) carried as NOT MET with the light's builder.
- The 11 orders not served, MEASURED on 9811a734 (list read; a scratch read, not committed): ten leave with buy.short, the player's dollars under the price on the tick Sal comes to them ($10 against $20 five times, $0 against $10 four times, $0 against $30 once); one (seed 93, the lighter) is sent away by the guard after 4,216 ticks with TABLE'S FULL on its plate. For none of the 11 is a line of the event's moment (G1.m02, Sal's G1.02, said once a night) begun in the 1,800 ticks after. Whether G1.02 was said earlier in each night is being read.
- A memo of the index's chain by its three numbers was tried locally and not committed (the lead: the read within reach is not built). The lead's 0.05 ms a tick is reckoned over 25,000 ticks; the take is 71,508 ticks (MEASURED, the tool's own line), so 1.36 s is about 0.019 ms a tick.
- UNKNOWN: whether G1.02 was said before each of the ten; the played row for (2c); Step B.

## 7:14 AM MT, Dec 6: the played row for (2c) written and in its read; B1537 read

- Free disk 1441 MB (MEASURED). Heads: the read is on next12 (the heads' 2ee45f78) and then on the heads' eb3f11d8; no picture of a man drawn.
- The played row (B1521 (4)), local commit b3b9472f, test only (tests/shop.takeoff-table.test.ts, row (6), 117 lines added, none removed): seed 1's live night by hands, the head on the table, ten orders pressed on ticks 30 to 39 (darts, lighter, glass, beer, peanuts, ball, hairspray, tonic, bottle rocket, boombox; 200 dollars). The left hand takes a dart of the first order on 480 and holds it to the end.
- MEASURED on 9811a734 (8c5ac168 + next12): Sal names bought.2 (lighter) on 2,479, bought.3 (glass) on 3,965, bought.4 (beer) on 5,129, bought.7 (hairspray) on 6,187, each done 228 ticks on; at each naming the left hand holds bought.1 and bought.1.2 and bought.1.3 lie on the table; no dart named; nothing named by the floor; none dropped by the guard; ten prices paid once each, ten orders handed over; out_of_money 6,416, keys staked 6,417, keys lost 9,194, night_ended 9,800 with 0 dollars; the three darts in the room at the end.
- MEASURED with src/shop/takeoff.ts of 8e39b748 (before 2c) and the same row: it fails; Sal names bought.1.2 on 2,479 and bought.1.3 on 3,965, then the glass and the beer; the boombox is dropped by the guard; nine prices paid.
- Said plainly: my first local commit of the row cut seven lines of an older comment out of the file (my script's slip); it was never pushed; the commit was made again with the lines in place (b3b9472f adds 117 lines and removes none, MEASURED by git diff --stat).
- The read runs on 7b2faa9f = b3b9472f + next12 1448b445 + seed 3's pin, then tsc, the three and the take-off files on e04fce36 = that + the heads' eb3f11d8.
- STATED by the lead (B1537): the 11 orders stay NOT MET until the plate says NO MONEY for 180 ticks on buy.short (3) and G1.m02 answers again after 3,600 ticks if the moments' reader knows such a form (4); order: the played row, (3), (4), Step B.
- UNKNOWN: the read's numbers; which forms of repeat the moments' reader knows.

## 7:27 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

- Free disk: 1431 MB (MEASURED, df).
- Heads: no picture and no number of this section is drawn from a head; the reads below merge the heads' eb3f11d8 (merge 21).
- CORRECTION of the notes of 7:14 AM: they name a local commit b3b9472f for the played row of B1521 (4). That commit no
  longer stands. It was remade twice before any push: my script had cut seven comment lines of the test file, and the
  second form had a type slip (`string | null`) that tsc refused. The row is local commit
  f400174b569db27f340d8adad47a2cb7f29b9ba0 (test only, tests/shop.takeoff-table.test.ts, row (6)). NOT PUSHED.
- Its read, RUNNING since 14:17:03 UTC on scratch merge e2c475eab43017f1a8cbe6a02812304549021399 (f400174b + the join's
  next12 1448b445 + seed 3's pin patch): MEASURED so far tsc 0; the three whole-night files exit 0 (14:17:06 to
  14:19:19 UTC); tests/talk* exit 0 (to 14:25:11 UTC). The shop's files, the men's three files and the read on the
  merge with the heads' eb3f11d8 (5a9bbcbb45eaf9c558f1ab0888caa607939e494f) are UNKNOWN until they end.
- B1537 (3), the plate's NO MONEY: local commit 1c20e30c2a21675845dd85e04c3ded42aab0b96e over f400174b. MEASURED on the
  dev tree only: tests/shop.nomoney.test.ts 11 of 11 in 53.55 s; guard + card-layout + cap 24 of 24 in 86.96 s; tsc 0.
  Its whole read on the merge is NOT RUN YET (it goes after the row's read ends). NOT PUSHED. One edit outside the
  shop's files: src/core/world.ts, two lines (taken by B1549 (3)).
- B1537 (4): the reader's lines were sent 7:22 AM; B1549 (3) rules G1.02 becomes plain, made by the sound's owner in
  script/. I changed nothing in script/ or src/talk/. Mine after his commit: the rows for the ear, and one line on
  whether a moment landing right away at level 2 is held back while Sal says another line (UNKNOWN now).
- Step B (the sheet for the labels and the die): being written on a local branch, nothing run, nothing measured.
- The 11 unserved orders stay NOT MET.

## 7:50 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

- Free disk: 1384 MB (MEASURED, df).
- Heads: no picture and no number of this section is drawn from a head. The read of NO MONEY merges the heads' bf79c0dd
  (merge 22); the played row's read merged eb3f11d8 (merge 21).
- The played row f400174b is on this branch as merge 621b9722 (pushed 14:36:36 UTC), named to the joiner, taken by
  B1562 (1). MEASURED on scratch e2c475ea (f400174b + next12 1448b445 + seed 3's pin patch): tsc 0; three whole-night
  files 23 of 23, 132.02 s; tests/talk* 168 of 168, 351.08 s; the shop's 52 files 616 of 616, 231.32 s; men.rowswhole,
  men.cuts, table.takeoff 57 of 57, 218.44 s. On 5a9bbcbb (+ heads' eb3f11d8): tsc 0; three 23 of 23, 125.99 s;
  tests/shop.takeoff* 56 of 56, 84.34 s. 0 skipped, 0 expected failures in each. NOT read on the join's next13.
- NO MONEY (B1537 (3)), local 1c20e30c, NOT PUSHED. Its read, MEASURED so far on scratch
  d837af4ed07aa48512d02188a32abcef4fc0aae3 (1c20e30c + next12 + seed 3's pin patch), tree clean: tsc 0; three whole-night
  files 23 of 23, 127.31 s; tests/talk* 168 of 168, 329.17 s; the shop's 53 files 627 of 627, 277.71 s (616 + the 11
  rows of tests/shop.nomoney.test.ts). RUNNING: the men's two files, table.takeoff and the three files that write the
  whole world out; then all of it again on df20499379b1f8b5fb433ea1fd4cd5cc901403a4 (+ the heads' bf79c0dd). UNKNOWN
  until they end. The 11 unserved orders stay NOT MET.
- Step B (the sheet of pictures for the one still shape): local commit only, NOT PUSHED, not drawn. MEASURED on the dev
  tree alone, no page: tests/shop.onestill 19 of 19, tests/shop.roughthing 10 of 10, tsc 0; with 21 things at rest the
  bought things' shapes drawn 22 without the shape, 2 with it (8,513 corners, 7,254 triangles in the one shape; it was
  8 with it). Every pixel UNKNOWN: the draws wait for the read to leave the machine.
- B1549 (3): the one-line trace waits for the read's end, as ordered.

## 8:18 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

- Free disk: 1617 MB (MEASURED, df).
- Heads: the draws below come from scratch merges holding the heads' bf79c0dd (merge 22); no man's head is in any of them
  (the seat's view of the table's top, no man in the room).
- NO MONEY (B1537 (3)) is on this branch as merge c54bb925 (pushed 15:10:02 UTC), named to the joiner. MEASURED, tree
  clean, 0 skipped, 0 expected failures: on d837af4e (1c20e30c + next12 1448b445 + seed 3's pin patch) tsc 0; three
  whole-night files 23 of 23, 127.31 s; tests/talk* 168 of 168, 329.17 s; the shop's 53 files 627 of 627, 277.71 s;
  men.rowswhole, men.cuts, table.takeoff, table.tier-and-engine, scene.sal.serve, scene.sal.joined 83 of 83, 228.02 s.
  On df204993 (+ the heads' bf79c0dd): tsc 0; 23 of 23, 126.54 s; 168 of 168, 329.37 s; 627 of 627, 246.45 s; 83 of 83,
  226.89 s. NOT read on the join's next13.
- Step B, first form (one sheet of 640 x 768, the pictures side by side, each edge repeated 32 texels; local commit
  91cc8fff, never pushed). Drawn from scratch b0ff8e9d (91cc8fff + next12 + pin + heads' bf79c0dd), rough tier, from the
  seat, 21 things at rest, the one shape against the things drawn by themselves. MEASURED, the bar of B1427 (3) NOT MET:
  lamp on 428 pixels differ, largest 24 levels, 306 over 6; lamp out 419 pixels differ, largest 4 levels, 0 over 6. All
  lie on a one-pixel line around the three labels seen (box 357..654 x 409..547). Cause, READ: at a label's edge pixel
  the uv run outside 0..1; a picture alone repeats each smaller copy's own edge texel, the sheet's margin repeats the
  full-size edge column, so the smaller copies differ there. MEASURED beside it: the die's join of one changes 0 pixels
  in both lamps ("off" with Step B against "off" before it, drawn from df204993).
- Step B, second form (local commit 9c8305fa, NOT PUSHED): no sheet; the labels in one array of pictures (4 layers of
  256 x 160), the die's faces a picture of 384 x 256, each a copy of the picture's own texels with its own edges; the
  thing's uv untouched; a number at each corner says which picture its thing reads. MEASURED on the dev tree alone, no
  page: tsc 0; tests/shop.onestill 20 of 20, tests/shop.roughthing 10 of 10; shapes 22 to 2 with 21 things at rest
  (8,513 corners, 7,254 triangles; 2,090 corners of 6 things read a picture). Every pixel UNKNOWN: its rough draws are
  running from scratch 00bc9bbb (9c8305fa + next12 + pin + heads' bf79c0dd).
- The one-line trace (B1549 (3)) was sent at 8:10 AM MT. The rows for the ear wait for the sound's commit of G1.02.
- The 11 unserved orders: by sight MEASURED in tests/shop.nomoney.test.ts (11 of 11); by ear UNKNOWN.

## 8:34 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

- Free disk: 1560 MB (MEASURED, df).
- Heads: the draws below come from scratch 00bc9bbb, which holds the heads' bf79c0dd (merge 22); no man is in any of them.
- Step B, second form (local 9c8305fa81b3671a93a1a359962a24fd4c3ab38f, NOT PUSHED). Drawn from scratch
  00bc9bbb028ae9aff92330fd86aa6ef160536ae8 (9c8305fa + next12 1448b445 + seed 3's pin patch + heads' bf79c0dd), tree
  clean, the records name the commit with no +changes; rough tier, from the seat, 21 things at rest. MEASURED: the one
  shape against the things drawn by themselves, lamp on 0 pixels differ, lamp out 0 pixels differ (the two PNGs of each
  pair have the same sha256: on 2c8343aa…, out 2f4dbf7b…); against the draws from df204993 (before Step B) 0 pixels in
  both lamps, with the shape and without. The bar of B1427 (3) MET on the rough tier. The page's own count in that
  draw: the bought things alone 2 draws (the one shape with 21 things, 8,513 corners, 7,254 triangles; the glass's
  see-through wall).
- Film tier: UNKNOWN. Its 4 draws were started at 15:21 UTC, two at a time; none has ended.
- Then: the whole read on 3daaefaa (9c8305fa + next12 + pin) and on 6f7cef88 (+ the heads' tip 511f3457), with nothing
  beside it; push; naming; proofs in a second commit.
- The rows for the ear wait for the sound's commit of G1.02; none has come. The 11 orders by ear: UNKNOWN.

## 8:52 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

- Free disk: 1551 MB (MEASURED, df).
- Heads: the draws come from scratch 00bc9bbb, which holds the heads' bf79c0dd (merge 22); no man is in any of them.
- Step B, second form (local 9c8305fa, NOT PUSHED): the film tier's draws with the shape asked for ended, lamp on at
  15:48:28 UTC and lamp out at 15:44:30 UTC (27 and 23 minutes, two at a time); the two without it are running. The
  film tier's pairs: UNKNOWN until they end. The rough tier's pairs stand as written above (0 pixels in both lamps).
- Nothing else has run since the last heading. The whole read starts when the draws have left the machine.

## 9:11 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

- Free disk: 1557 MB (MEASURED, df).
- Heads: the draws come from scratch 00bc9bbb, which holds the heads' bf79c0dd (merge 22); no man is in any of them.
- Step B, second form (local 9c8305fa, NOT PUSHED): the film tier's pair with the lamp out ended at 16:08:22 UTC; the
  pair with the lamp on has one draw still running. The numbers of both pairs go under the next heading, read from the
  files when both are there.

## 9:23 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

Newest whole-read-clean code commit: c54bb9254c1e9600ace3a84157da5318f917f0e6. Free disk MEASURED 1,277 MB (the mail of 9:23 AM MT said 1,540 MB: that number was not read at that minute; a scratch tree for the ear's rows was made since the read of 1,561 MB).

Step B, second form (9c8305fa, not pushed):
- MEASURED from scratch 00bc9bbb028ae9aff92330fd86aa6ef160536ae8 (9c8305fa + next12 1448b445 + seed 3's pin + the heads' bf79c0dd; tree clean): the one shape against the things drawn by themselves, 21 things at rest, from the seat: rough lamp on 0 px differ, rough lamp out 0 px, film lamp on 0 px, film lamp out 0 px. The two PNGs of each pair have the same sha256. The bar of B1427 (3) (no more than 16 px, none by more than 6 levels) is met on both tiers.
- MEASURED on rough: the bought things alone 2 draws with the shape, 22 without. Film: the shape is never built (555 draws both ways).
- Whole read RUNNING on scratch 3daaefaa4f6ed25561e54d7a08eedf326a0dcfce (9c8305fa + next12 + seed 3's pin): tsc 0; the three whole-night files exit 0; tests/talk* exit 0; the shop's files running. Then the same on 2f36d1a7dae9a2818bf5427cf4d76326cf5e5a6b (+ the heads' cd63861b). Counts and times UNKNOWN until read from the logs.

G1.02 plain (the sound's two files as sent at 9:15 AM MT, not yet pushed; in a scratch tree only):
- MEASURED: tests/shop.nomoney.test.ts 8 of 11 pass, 3 fail, 0 skipped, 0 expected failures. Seed 166: the ball leaves on 18,409, pinned 18,386. Seed 2: the hairspray leaves on 17,536, pinned 17,501. Seed 93: the guard takes the lighter off on 30,431, pinned 30,347. Cause MEASURED by a probe: Sal says G1.02 again 9,000 ticks or more after the first, and the night's ticks shift from there.
- MEASURED: of the 10 orders lost for dollars, G1.02 begins on none; each lies inside the lockout of a G1.02 begun by a press on a struck Buy.
- UNKNOWN: which pinned chains of other builders move. Sent to the lead at 9:23 AM MT.

The NO MONEY still: tool written (pipeline/look/bench/shop_tools/nomoney.mjs), not committed, not drawn.

Heads: the draws are from a tree with the heads' bf79c0dd; no man's head is in them. The read's second merge holds cd63861b.

## 9:40 AM MT, Dec 6 — heartbeat (notes only; no code in this commit)

Newest whole-read-clean code commit: c54bb9254c1e9600ace3a84157da5318f917f0e6. Free disk MEASURED 1261 MB.

Step B's first whole read did NOT pass, MEASURED on scratch 3daaefaa (9c8305fa + next12 1448b445 + seed 3's pin): tsc 0; the three whole-night files exit 0; tests/talk* exit 0; the shop's files 53 files, 626 of 629 passed, 3 failed, 0 skipped, 0 expected failures, 261.98 s. The three: tests/shop.disposal.test.ts "releases 100% of GPU resources across consecutive rough <-> film rebuilds"; tests/shop.tier-switch.test.ts "disposes 100% of geometries, materials, and canvas textures ..." and "rebuilds cleanly through shopSystem ...". One cause: with all bought the rough scene holds one picture more than the pinned list, shop.things.still.faces (the one shape's picture of the dice's faces). Nothing was pushed. The read on the heads' merge 2f36d1a7 was stopped unread.

Mend, local, not pushed: e7a2f3a1 (tests only: the rough list names that picture; a row added that both of the shape's pictures are let go; reasons in the message). On the dev tree: tsc 0; tests/shop.disposal, shop.tier-switch, shop.onestill, shop.roughthing 40 of 40. The whole read runs again since 9:28 AM MT on scratch a451678e7e82c0f39f9e4a5537faa25172663ab6 (e7a2f3a1 + c54bb925 + next12 + pin), then 9223930e9de86819253eca0e14d8fbce61b39317 (+ the heads' cd63861b): so far tsc 0, three exit 0, talk exit 0.

The NO MONEY still: drawn from scratch 79628b5c (tool 3b61abb3 + next12 + pin + the heads' cd63861b; clean), rough, seed 141, tick 3,970, 3x: the buy card reads "Pink rubber ball, $10, NO MONEY, BACK" (read by eye from the file). The page said on that draw that the fragment shader of prop.cards.mat does not compile (uHeldCardFillYou and uHeldCardFillYouFrom declared twice: src/scenes/table/draw.ts line 386 and src/world/lights.ts line 1114, both next12's files). By the lead's B1608 (6) that still is no proof of the table and is drawn again on a merge that holds next15's lights.ts; it is not committed.

By ear (scratch tree with the sound's two files, not pushed): the 10 orders of the list each leave inside the lockout of a G1.02 (238 to 5,671 ticks after it began) and no line of G1.m02 begins in the 180 ticks after or is coming: MEASURED, 9 rows pass. The other case: no night of one press found (8 seeds, 60,000 ticks each); a night of six presses with no Buy struck (seed 18) has the lighter leave on tick 1,181 with 0 dollars against 10 and no G1.02 before; when G1.02 begins after it is being read with the list read (UNKNOWN at this minute).

Heads: nothing here shows a man's head. The read's second merge holds cd63861b.

## 9:45 AM MT, Dec 6 — Step B's draws on both tiers (proofs; no code in this commit)

Code: ab05ee2da2f0304c10114b30c01994c59ccf3bcf (merge of e7a2f3a1; Step B is 9c8305fa in it). Files: `pipeline/look/bench/shop_pass52/00bc9bbb/still/` (8 PNGs, 8 lists of the page's draws, a record beside each, `pairs.json`). 23.4 MB as files; the two PNGs of each pair are the same bytes, so the commit adds 11.7 MB of blobs.

Drawn from scratch 00bc9bbb028ae9aff92330fd86aa6ef160536ae8, never pushed, tree clean, every record names it with no +changes: 9c8305fa + next12 1448b445 + seed 3's pin + the heads' bf79c0dd. No man's head is in these pictures; the heads' tip has since moved to cd63861b.

What is drawn: from the seat, 21 bought things at rest, once with the one shape asked for (`_own_`) and once with every thing drawn by itself (`_off_`), lamp on and lamp out, tiers rough (1280 x 720) and film (2720 x 1530).

MEASURED from these files' pixels (`pairs.json`), against the bar of B1427 (3) (no more than 16 px differ, none by more than 6 levels):

| tier | lamp | px that differ | largest level | bar |
|---|---|---|---|---|
| rough | on | 0 | 0 | met |
| rough | out | 0 | 0 | met |
| film | on | 0 | 0 | met |
| film | out | 0 | 0 | met |

MEASURED by the page's own count (the `.json` lists): on rough the bought things alone are 2 draws with the shape and 22 without; the whole frame 82 against 102 with the lamp on, 75 against 95 with it out. On film the shape is never built: 555 draws both ways.

The pictures the shape reads, STATED by arithmetic from src/shop/roughthing.ts (STILL_SHEET), not read from a card: `shop.things.still.faces` 384 x 256 px, 4 bytes a px, 0.375 MB, 0.50 MB with its smaller copies; `shop.things.still.labels` four layers of 256 x 160 px, 0.625 MB, 0.83 MB with the copies. Both were brought into the rough scene by 9c8305fa. The things' own pictures stay in the scene for a thing that moves, so these are over and above them. By the page's measure of the card UNKNOWN.

Still differs from the plan: no headset read; the read on the heads' merge 9223930e runs as this is written; not read on next14 or next15.

## 10:02 AM MT, Dec 6 — the second read ended; named to the joiner; the house card's height

- MEASURED, second read on 9223930e9de86819253eca0e14d8fbce61b39317 (a451678e + the heads' cd63861b, tree clean): tsc 0; three whole-night files 23 of 23, 135.23 s; tests/talk* 11 files 168 of 168, 335.62 s; tests/shop.* 53 files 629 of 629, 247.35 s; men.rowswhole, men.cuts, table.takeoff, table.tier-and-engine, scene.sal.serve, scene.sal.joined 83 of 83, 228.15 s. 0 skipped, 0 expected failures.
- Step B named to the joiner at 10:03 AM MT with both merges. These reads are on the next12 line, not on next15.
- READ: tests/table.dealjoin, tests/shop.economy-stress and tests/hands.playthrough do not call readTheList; their nights are with silent lengths. The words "list read" on those 23 rows in the 9:54 AM MT report were wrong. tests/shop.nomoney.test.ts calls it.
- MEASURED on 6f5c0fba (tool 5de3a4fa + next15 a06ad906 + heads' cd63861b), in node, seeds 18 and 1 of night.later, 6,000 ticks each, no press: the house card's thing lies flat, its centre 0.5 mm over TABLE.feltY (0.74 m) on every tick, held on none. The drawn shape (src/shop/draw3d.ts: the thing's place + 0.9 mm, 1.6 mm thick) has its underside 0.6 mm and its printed face 2.2 mm over TABLE.feltY, the same at all four corners. With the card open on the felt (OPEN_CARD_FELT_POSE: centre 26 mm up, tilted 0.36 rad, 0.86 of its size) the underside lies 6.4 to 44.3 mm and the printed face 7.7 to 45.6 mm over TABLE.feltY, by arithmetic from the pose. The pose is the same on both tiers by the code. UNKNOWN: the height of the drawn felt's own surface on rough against TABLE.feltY (not read from the page).
- The NO MONEY still redrawn on a merge holding next15's lights.ts (6f5c0fba): not committed yet; its tool's two commits wait for the shop's files on a merge holding them (running on 40161b9d = 5de3a4fa + d837af4e).
- Free disk 1251 MB.

## 10:06 AM MT, Dec 6 — a still of the buy card from the seat (B1593 (4), B1608 (6))

- `6f5c0fba/nomoney_seed18_tick1212_3x_rough.jpg` (228,239 bytes, JPEG q90, 1280x720) and its record. No number in the record is read from the file's pixels.
- Drawn by `pipeline/look/bench/shop_tools/nomoney.mjs` from the scratch merge 6f5c0fbab9dc4d94b716a483c1357749abe0030d = (the shop's 5de3a4fa + next15 a06ad906, 7eec0299) + the heads' cd63861b; tree clean, the record names it with no +changes. That tree holds next15's src/world/lights.ts. Never pushed; it is made again from the three named commits.
- MEASURED (the record): night.later, seed 18, the head still, Buy pressed on ticks 30, 60, 90, 120, 150, 180 (boombox, camera, extinguisher, bottle_rocket, tonic, lighter) and one press more, shop.tile:lighter on tick 1183, which opens that thing's page and buys nothing; the shop's rows are the night's without that press. The lighter left on tick 1181 with 0 dollars against 10; world.shop.short holds it to tick 1360; drawn on tick 1212 (frame 606), free camera at the seat's eye, 3 times. The page's error lines on that draw: none.
- Read by eye on the file: the card's words are Lighter, $10, NO MONEY, BACK. No man's head is in the view.
- MEASURED before the tool's push (09108763): tests/shop.* 53 files 629 of 629, tsc 0, on 40161b9d (5de3a4fa + d837af4e).
- This commit adds 0.22 MB. Free disk 1162 MB.

## 10:18 AM MT, Dec 6 — the line of B1627 (5); the guard's row on main with G1.02 plain; the sound's commit

- MEASURED on the scratch 2dede5225f4e58218c4e205bc42a30d66ec43b62 = next15 a06ad906 + the table's f9670000 + the hands' f033d29f + the heads' 4f4646b9 + the shop's 23135c60 (merged in that order, each clean; tree clean): tsc 0; tests/shop.* 53 files 629 of 629, 276.12 s; the three whole-night files 23 of 23, 138.79 s (silent lengths). 0 skipped, 0 expected failures. No row fails there. Not read there: tests/talk*, the six files.
- The row of tests/shop.guard.test.ts that fails on the sound's tree (tick 15031, camera order_19, 1,801 against 1,800) is main's older row. MEASURED on e7ea8277 with the sound's two files laid over: it fails so; a probe that plays the night to its end reads 28,743 ticks, 26 orders, 2 taken off by the guard, and one order over 1,800: order_19, pressed on tick 13,230, queued or waiting 1,883 ticks, never "waiting", never paid; on each of its 83 ticks past 1,800 the gate's level1TalkActive was true. READ (src/shop/buying.ts there): the guard takes off only an order the table has no room for; one the table has room for waits for Sal's turn; on main the clock runs from the press.
- MEASURED with the later rule (0cd74f2b, the clock counts the ticks first in line): next15 a06ad906 with the sound's two files, tests/shop.guard.test.ts 2 of 2, 27.95 s, longest first in line 1,800, longest queued or waiting 1,914 (dice, order_24); my scratch 3daaefaa with them, 2 of 2, 66.29 s.
- Open in the rule, READ on the tip and seen in no night played: an order first in line 1,800 ticks that the table has room for on that tick, while a level-1 line is said or Sal deals, stays. Put to the lead; nothing changed.
- The sound's commit is 77f493cb (parent e7ea8277). MEASURED by git merge-tree: it does not merge clean with next15 a06ad906 (pipeline/sound/lib/retime.mjs, tests/sound.retime.test.ts; both the sound's). Told to him, the joiner and the lead. The ear's rows are read on a scratch with six of its files laid over (54aba826, running): not a merge of his commit.
- Free disk 1159 MB.

## 10:36 AM MT, Dec 6 — the disk; the ear draft read on the line with G1.02 plain

- The disk read 0 MB free at 10:19 AM MT (a checkout that wrote 1.5 GB of pipeline/ back; the clone's .git at 10.6 GB after a fetch of all branches). The read begun at 10:17 broke on it (exit 1 and 228; no count taken). The scratch worktree wt-shop removed, the verify tree put back clean, one stale test worker killed by its PID. 2,767 MB free after. Only named branches are fetched from now.
- The ear draft: 155aecd2 (local, not pushed) = the tip 4f7ac0e7 with tests/shop.nomoney.test.ts changed (the three ticks, the rows for the ear). By the lead's B1650 (3) it stays a draft until the sound's join tip is named.
- MEASURED on the scratch 54aba82684572b65615afbb5d8c199c17f1dfcd8 = next15 a06ad906 + the table's f9670000 + the hands' f033d29f + the heads' 4f4646b9 + 155aecd2, with six files of the sound's 77f493cb laid over as they are (script/make_moments.py, script/moments.json, script/lines.json, pipeline/sound/looks.mjs, tests/sound.looks.test.ts, tests/sound.rest.test.ts); tree clean; the run begun again at 10:19 AM MT: tsc 0; tests/shop.* 53 files 639 of 639, 247.63 s; the three whole-night files 23 of 23, 129.14 s (silent lengths); tests/talk* 11 files 167 of 168, 288.24 s. 0 skipped, 0 expected failures.
- The one failing row: tests/talk.siren.test.ts, the standing chains, "seed 3, last tick: expected 96388 to be 96524". MEASURED on 0a267689 (the same scratch without the sound's six files): the same row fails with the same words, so G1.02 plain is not its mover. It is seed 3's pin as it reads with the shop's 5e2c4150 (B1454 (5), B1470 (2d)): 96,524 to 96,388, the move already named to the joiner, whose patch (tests/talk.siren.test.ts line 25, tests/men.rowswhole.test.ts line 40) next15 does not hold. UNKNOWN on this line until read with the patch laid on: the chain's hash, and seed 1987's row behind it.
- Free disk 2776 MB.

## 10:42 AM MT, Dec 6 — the guard's clock, way (a) of B1650 (4): the test first, and the first read

Not pushed as code yet: the change stands in the work tree until the shop's files, the three whole-night files and tests/talk* are read on a scratch merge of the line.

- MEASURED, the test written first: tests/shop.guard-salfree.test.ts (made-up nights on the shop's own serve, a gate set tick by tick) on the code of 12e4fc7f: 6 of 7 rows fail ("tick 11: the camera's clock while the line is said: expected 1 to be 0", and the like). With the change: 7 of 7.
- The change (src/shop/buying.ts, one condition; src/shop/cap.ts, the comment): an order's clock does not run on a tick with gate.level1TalkActive or gate.salDealing, the two things on which no serve begins. The limit stays 1,800.
- MEASURED on the work tree (the code of 12e4fc7f, the list read), tests/shop.guard.test.ts, the still-head night of seed 1, the whole menu round and round, no thing may be taken off by hand, 65,906 ticks, 220 presses:
  - before the change: 47 orders, 17 served, 29 taken off by the guard; the longest first in line 1,800 ticks; the longest first in line with Sal free 1,617; the longest "queued" or "waiting" 8,999 ticks (149.98 s), peanuts (order_37), pressed on tick 39,031, taken off on tick 48,030; the longest from a press to a serve begun 241 ticks, boombox (order_10), pressed 2,731, begun 2,972.
  - with the change: 34 orders, 17 served, 16 taken off by the guard; the longest first in line 4,152 ticks, extinguisher (order_31); the longest first in line with Sal free 1,800; the longest "queued" or "waiting" 16,368 ticks (272.80 s), lighter (order_26), pressed on tick 26,731, taken off on tick 43,099; the longest from a press to a serve begun 241 ticks, the same order.
- UNKNOWN: the same on the line (next15 + the table's + the hands' + the heads' + the sound's); the other nights; which pinned ticks move.
- Free disk 2,776 MB.

## 10:58 AM MT, Dec 6 — way (a) read on the line's merge; the count for B1660 (2); B1668 (2) taken

Scratch 2c742505 = the line 87d352c6 (next15 a06ad906 + the table's f9670000 + the hands' f033d29f + the heads' 4f4646b9) + the guard's draft 8fb9d147 (the tip + way (a)), tree clean. Not pushed.

- MEASURED: tsc 0. The shop's files 633 of 636, 246.73 s (54 files, 0 skipped). The three whole-night files 23 of 23, 125.62 s. tests/talk* 167 of 168, 295.70 s: the one row is tests/talk.siren's seed 3 (96,388 against the pin 96,524), the mover named before (the shop's 5e2c4150), the joiner's pin.
- MEASURED, the three shop rows that move, each read again with the new statement on the same tree:
  - tests/shop.cap "the guard, an order not paid for": the camera pressed on 2,610 left the queue on tick 4,410; now 4,459 (49 ticks of a level-1 line or a deal not counted).
  - tests/shop.cap "the guard, an order paid for": the reach began on tick 4,410; now 4,459 (the same 49).
  - tests/shop.nomoney seed 93: the lighter pressed on 26,131 was taken off by the guard on 30,347; now 31,622.
- MEASURED, the still-head night of seed 1 (tests/shop.guard.test.ts) on that merge: 65,009 ticks, 217 presses.
  - before (scratch 2dede522): 43 orders, 15 served, 28 taken off by the guard; the longest "queued" or "waiting" 21,599 ticks, peanuts (order_36); most orders in the queue at once 12.
  - with way (a): 33 orders, 15 served, 16 taken off; the longest first in line 4,226 ticks; first in line with Sal free 1,800; the longest stand of an order that left with no serve 28,558 ticks (475.97 s), lighter (order_28), pressed on 26,731, taken off on 55,289; the longest from a press to a serve begun 37 ticks; most orders in the queue at once 9.
- MEASURED, the nights on the table's own answer (tests/shop.takeoff-table.test.ts) on that merge: the ten nights' counts as before (124 orders, 117 served, 0 by the guard; longest from the queue to its end 2,412, 4,395, 1,945, 2,663, 815, 758, 2,757, 1,166, 1,997, 754); the still-head night 30,906 ticks, 28 served, 0 by the guard, the longest stand from a press to a serve begun 4,312 ticks (71.87 s), quarters (order_19), pressed 12,931, begun 17,243. The three nights of tests/shop.economy-stress: the longest stand 287 or 288 ticks, none left unserved.
- MEASURED on the work tree (not the merge), the count the lead asked: of the 16 orders the guard takes off with way (a) on the still-head night, 16 had 8 bought things standing and the cap's answer "waits" on the tick of the press; the most dollars set aside 110 on tick 24,931 with the player's 120.
- STATED by the lead (B1668, 2): a press on a thing for which the cap answers waits is refused at the press; test first, in a commit of its own after way (a).
- UNKNOWN: the same rows on a tree with the sound's commit; what the cap named on the 10 presses with eight standing.
- Free disk 2774 MB.

## 11:21 AM MT, Dec 6 — the guard's commit read whole; the press and the table's answer; seed 93 with the sound's commit

MEASURED on the scratch merge 5bdcf268af6cc011071948663dc0b9ded2017b2c (the line 87d352c6 = next15 a06ad906 + table
f9670000 + hands f033d29f + heads 4f4646b9, with the guard's commit 54116eb6), a clean temp tree, the list read:
tsc 0; the shop's 54 files 636 of 636 (260.92 s); the three whole-night files 23 of 23 (129.76 s); tests/talk* 167
of 168 (294.60 s) and six files of other builders 82 of 83 (234.23 s), the one row in each being seed 3's last tick
96,388 against the pin 96,524 (tests/talk.siren, tests/men.rowswhole; the joiner's pin, B1657 (2)). Expected
failures 0. 54116eb6 pushed at 11:14 AM MT.

MEASURED by a probe never committed, on 5bdcf268 (B1682 (2)): the set of things the table would let Sal take off
(takeOffSet over the table's own mayTakeOff), read on the tick of the press and again on each tick the engine itself
asks (the order first in line, waiting 600 ticks, the gate open).
- The eleven nights on the table's own answer (the still-head night of seed 1 and seeds 1 to 10 with the head
  looking round): 58 presses where the cap answered waits. A set at the press for 57 (52 served, 5 left for want of
  dollars, 0 by the guard). No set for 1: seed 9, the boombox pressed on tick 11,130 with 7 things standing and the
  table saying yes for 4; served on tick 11,394 with no thing taken off by hand (the head turned).
- The engine came to ask for 9 of the 58: a set at the press and a set at the asking for 9 of 9. Its size or the
  count the table said yes for differed in 3 (darts 3 to 2, glass 1 to 2, bottle_rocket yes for 3 to 2). For 49 the
  order was served before the engine asked.
- The made-up night (seed 1, the head still, no thing may be taken off): 18 presses with waits, no set at the press
  for 18; the engine asked for 16, no set on any of 22,542 asking ticks; 16 off by the guard, 2 left for dollars.
STATED by the lead (B1682): way (B), the press refused only when the cap answers waits and the table gives nothing.
NOT BUILT: said to the lead at 11:18 that it would refuse seed 9's boombox, served today; his word awaited.

MEASURED on a scratch of the line + 54116eb6 + the ear's draft + the sound's six files (a9e4ac0e, a probe): seed
93's lighter, pressed on 26,131, is taken off by the guard on tick 31,706 (31,622 without the sound's files; 30,347
before the guard's commit). The ear's draft (local, not pushed, B1650 (3)) pins 31,706, 18,409 and 17,536 and has
tests/shop.economy-stress read the list: on f4cb8cdf those two files 33 of 33 (125.37 s). The whole read of the
draft on a scratch is running. UNKNOWN until it ends: every other row there.

Free disk 2,770 MB.

## 11:33 AM MT, Dec 6 — what the player has when the guard takes an order off; the ear's draft on the sound's join tip

STATED by the lead (B1693 (2)): way (B) is not built, neither form; the guard of way (a) stands alone; the made-up
night's 28,558 ticks stays written beside it as that night's number.

What the player has when the guard takes an order off (B1693 (3)), each MEASURED by a row passing on 5bdcf268:
the order was never paid for (0 spends asked, 0 dollars taken), its price is back in the card's dollars on that
tick, its plate says TABLE'S FULL for 180 ticks and then BUY, nothing is named to go, no thing comes, the shop
raises no event; an order already paid for is not taken off, its reach begins. Rows: tests/shop.cap.test.ts lines
607 and 677, tests/shop.guard.test.ts line 30, tests/shop.nomoney.test.ts seed 93. UNKNOWN by ear and in the
headset: no sound marks it, the plate alone says it (B1706 (1)).

The ear's draft 92ca80313c4e8f8bf101f63dccf3006f2408fc99 (local, over 54116eb6; tests/shop.nomoney.test.ts and
tests/shop.economy-stress.test.ts alone). STATED by the sound's owner at 11:24: his join tip is
agent/pipeline-sound-join 4545fdd4 = next15 a06ad906 + 77f493cb. MEASURED so far on the merge
fa4e8da2f2870a7b5b6d1b4f16d6f6716b9ba5af = the line 87d352c6 + 4545fdd4 + 92ca8031 (both merges without a
conflict), a clean temp tree, the list read: tsc 0; the shop's 54 files 646 of 646 (249.48 s), expected failures 0.
Running: the three whole-night files, tests/talk*, six files of other builders, tests/sound.looks and
tests/sound.rest. UNKNOWN until they end.

Disk (B1706 (3)): a leftover temp pack of an interrupted fetch (1,159 MB, .git/objects/pack/tmp_pack_LHwpfb, from
17:18 UTC) and the scratch tree wt-old (1,245 MB) taken away; free 5,066 MB after, 2,671 MB before.

## 11:55 AM MT, Dec 6 — the ear's commit read whole and pushed; the siren's chain for seed 3 and seed 1987's row

The ear's commit 92ca80313c4e8f8bf101f63dccf3006f2408fc99 (over the guard's 54116eb6; tests/shop.nomoney.test.ts and
tests/shop.economy-stress.test.ts alone) is in agent/shop-unit under the merge 0b5d38fc, pushed 11:43 AM MT. It is
met only on a tree that holds the sound's commit. MEASURED on fa4e8da2f2870a7b5b6d1b4f16d6f6716b9ba5af = the line
87d352c6 + the sound's join tip 4545fdd4 + 92ca8031 (no conflict), a clean temp tree, the list read: tsc 0; the
shop's 54 files 646 of 646 (249.48 s); the three whole-night files 23 of 23 (131.00 s); tests/talk* 167 of 168
(293.12 s); eight files of other builders (men.rowswhole, men.cuts, table.takeoff, table.tier-and-engine,
scene.sal.serve, scene.sal.joined, sound.looks, sound.rest) 120 of 121 (229.90 s). Expected failures 0. The two
rows that fail are the joiner's pin of seed 3's last tick (96,388 read, 96,524 pinned).
Ticks pinned again in tests/shop.nomoney: seed 166 ball 18,386 to 18,409; seed 2 hairspray 17,501 to 17,536; seed
93 lighter 31,622 to 31,706 (30,347 before the guard).

The siren (the joiner's pins; the shop sets none). MEASURED on f256e0ed = the line + the shop's 23135c60 (holds
5e2c4150, not the guard) + the two pin lines changed: tests/talk.siren and tests/men.rowswhole 16 of 16 (345.16 s).
Seed 3 last tick 96,388, chain 27a62477907df844; seed 1987 113,921, chain 17f7f3c7b2c59215; seed 2 67,059, chain
e2a102439332e890. On the line alone with the same two lines both rows read 96,524 for seed 3: the line does not hold
5e2c4150. UNKNOWN until read: the same on a tree with the guard (running) and with the sound's join tip.

Free disk 5,068 MB.

## 12:07 PM MT, Dec 6 — seed 3's chain on the scratch of fa4e8da2 (B1723, 4)

MEASURED, clean trees, tests/talk.siren.test.ts (13 rows) + tests/men.rowswhole.test.ts (3 rows), 0 expected failures:

| scratch (never pushed) | what it is | rows | time | seed 3 last tick, chain |
|---|---|---|---|---|
| ec81406e66160f47eb3da4a9880e03f135d22a5f | fa4e8da2 (line + sound's join 4545fdd4 + ear 92ca8031) + the two pin lines | 16 of 16 | 346.12 s | 96,388, 27a62477907df844 |
| 479a92c35a4a065c257a99e7cb6a6a124019dc2e | 5bdcf268 (line + guard 54116eb6) + the two pin lines | 16 of 16 | 342.93 s | 96,388, 27a62477907df844 |
| f256e0ed5bce74c1e79bcb1d9c5006b9b5fbb604 | 2dede522 (line + shop 23135c60) + the two pin lines | 16 of 16 | 345.16 s | 96,388, 27a62477907df844 |

Seed 2: 67,059, e2a102439332e890 and seed 1987: 113,921, 17f7f3c7b2c59215 on all three. Key true: seed 2 73,521, seed 3 107,978, seed 1987 127,493 (read on ec81406e).
The line alone (no 5e2c4150) reads 96,524 for seed 3. The pin is the joiner's; none set here.

Sent to the joiner 12:06 PM MT. Disk 5,066 MB free before and after.

Next: B1722 (3), a row that no box of the buy card lies under the resting right hand as seen from the seat.

## 12:19 PM MT, Dec 6 — the resting right hand over the lying house card (B1722, 3): first readings

Two hands rest by the card. The picture the lead read (sheet g1, pair 1: STATED by the table's builder, take
hand.before-draw, seed 1987, frame 33, view room.v1, his tree 6b0ae63e) has the capture's still hand
(`src/core/world.ts` stillHand: wrist [0.18, 0.7758, 0.42], no turn, curl 0). A script's and the desktop's hands rest
at `src/hands/poses.ts` restPose (wrist [0.14, 0.825, 0.52], CURLS.rest). In the headset the hand is the player's own.

MEASURED from pixels, both on the clean scratch merge ec81406e (heads 4f4646b9), rough tier, 1280 by 720, from the
eyes [0, 1.2, 0.9] through a 30 degree lens aimed at the card (0.53 mm of the card to a pixel at its lower edge);
each skin-coloured pixel joined to the right hand sent along its ray to the card's face; the card lies shut at
[0.055, 0.29]:

| | still hand (hand.before-draw, frame 33, tick 66; tab "Buy it again" shown) | hands' rest (shop.card.in-hand, frame 347, tick 694; tab "Bad ideas" shown) |
|---|---|---|
| skin on the card's face | 2,422 of 44,281 px (5.5%) | 5,044 of 44,281 px (11.4%) |
| where | right margin u 0.95 to 1 up to v 0.992; lower band u 0.75 to 0.95 up to v 0.254 | u 0.684 rightward, up to v 0.490 |
| skin px in a box, tab "Buy it again" | 0; nearest box tile 6 peanuts, 3.3 mm | tile 6 peanuts: 1,287 of 3,093 px, 41.0 mm in from its right edge, 21.3 mm up from its lower edge |
| tab "Fun and games" | 0; nearest quarters 4.1 mm | 0; nearest quarters 10.1 mm |
| tab "Bad ideas" | 0; nearest bottle_rocket 4.1 mm | 0; nearest tonic 1.4 mm |
| skin outside the joints' balls, on the card's face | 13.3 mm at most (99 in 100 within 11.9) | 11.1 mm at most (99 in 100 within 9.5) |

The pictures are calibration readings in /tmp, not committed (the still hand's was drawn by a script outside the
repo; sha256 of the two PNGs 70d1f166… and 73858238…).

MEASURED by the bones (the 25 joints of jointsOf() joined, balls of the hands' radii, thrown from the eyes onto the
face; no skin added): still hand 0 boxes; hands' rest: tile 6 peanuts 11.0 mm under the middle finger's end bone;
left hand at either rest: nearest box 66 mm off; the card open on the felt: nearest 69 mm off either hand.

The row: `tests/shop.card-rest.test.ts`, 4 rows, 3 pass and 1 expected failure (the right hand at the hands' rest).
Least moves, computed from the numbers above and not drawn: the hands' rest about 20 mm toward the seat or about
36 mm to the right; the card instead 23 mm away from the seat (the ranking card lies 5 mm off there) or 41 mm left.
STATED by the hands' builder: a moved restPose changes the length of every reach from or to rest on seeds 1987, 2,
5, 9, and the pins of tests/copy.seated; which lines, UNKNOWN until he reads it.

## 12:35 PM MT, Dec 6 — the row of B1722 (3) read and pushed; Step B's two pictures by the page's measure

- The row: 5a177f4f (tests/shop.card-rest.test.ts). MEASURED on scratch d09a6384 (fa4e8da2 + 5a177f4f, clean): tsc 0;
  the shop's 55 files 649 passed + 1 expected failure of 650, 249.67 s; the three whole-night files 23 of 23, 126.07 s.
  The expected failure by name: "no box of the lying card is under the right hand at the hands' rest".
- Step B's pictures by the page's measure. MEASURED on the clean scratch d09a6384 with
  `node pipeline/look/bench/whole_game_join1/pictures.mjs --tier rough --preset shop.card.in-hand --frame 470 --top 60`:
  127 pictures, 180.61 MB of 256 (within); the shop 5 pictures, 1.41 MB: the house card's face 512 x 337 with its
  smaller copies 920,235 bytes; `shop.things.still.faces` 384 x 256 with copies 524,288 bytes (0.50 MB, as the
  arithmetic said); the flare's two 16,384 bytes each; `shop.rough-table` 4,096 bytes.
  `shop.things.still.labels` is NOT in the tool's list: the tool reads a material's own entries and its `uniforms`,
  and the labels are handed to the shader in onBeforeCompile. By arithmetic they are 4 layers of 256 x 160 x 4
  bytes with copies, 873,813 bytes (0.83 MB); the page's count gives the shop that much too little. The shop's own
  lists (tests/shop.things-helper.ts picturesOf) do not see them either, as their comment says.
- In work, not pushed: the still shape's material names the labels as an entry of its own, so both counts see them;
  the lists of three rows gain the one name `shop.things.still.labels` (tests/shop.disposal 1 row, tests/shop.tier-switch
  2 rows), tests/shop.onestill reads the entry. Read whole before any push.
- Disk 5,055 MB free.

## 12:59 PM MT, Dec 6 — the labels counted (bc4f141f); B1749: the lying card's two moves read, a table's row stops each

- The labels: bc4f141f pushed (src/shop/roughthing.ts 4 lines, four of the shop's test files). MEASURED on scratch
  659be97c (fa4e8da2 + bc4f141f, clean): tsc 0; the shop's 55 files 649 passed + 1 expected failure of 650, 245.64 s;
  the three whole-night files 23 of 23, 125.68 s; tests/talk* 167 of 168, 294.42 s, the one being seed 3's standing
  pin in tests/talk.siren (reads 96,388 against the pinned 96,524, as on fa4e8da2 without this commit; the joiner's).
  The count that moved, by name: the shop's pictures on the rough tier with all bought 11 to 12, the new name
  shop.things.still.labels. The page's count of that picture from a clean tree is not yet re-run: UNKNOWN.
- B1749 (2), the card's place is the two "at" of house_card in src/scenes/table/layout.ts (a table's file; B742 bars
  a commit of mine there). Every reading below is on scratch 659be97c with those two numbers changed and NOT
  committed; the file is back as it was (clean tree after).
  - 23 mm away from the seat, [0.055, 0.267]: tests/table.layout 3 of 11 fail: "ranking_card: covers house_card",
    "the ranking card and house_card: expected 0 to be >= 4.999999" (they lie 5.0 mm apart today), and the row of
    cases that must fail. The house card would lie 18 mm over the ranking card. Stopped there; nothing else run.
  - 41 mm to the left, [0.014, 0.29]: tests/table.layout 11 of 11. Fourteen of the table's files that name the card
    (layout, freeplace, restahead, restcast, letgo, rankingput, takeoff, rideover, far, hand-arrives, cards, sim,
    physics, tier-and-engine): 195 of 196, 164.89 s; the one: tests/table.rankingput "seven kinds of thing put on
    the free felt 50 mm from the card's far side and shoved at it, straight and 35 degrees aslant": "a keys ...
    0 m along it, shoved 35 degrees aslant at 1.5 m/s: keys.shoved turned from its heading: a way along it is free
    and keeps its side: expected true to be false". The shop's 55 files there: 648 passed + 1 expected failure of
    650, 246.84 s; the one failed is the shop's own pin of the place ([0.014, 0.29] against [0.055, 0.29]), which
    moves with the card.
  - The same two files (rankingput, layout; 26 rows) at other steps to the left: x 0.045 and 0.035 (10 and 20 mm)
    26 of 26; x 0.032, 0.030, 0.028, 0.025, 0.020 (23 to 35 mm) the same row fails with a glass in the keys' place;
    0.014, 0.010, 0.007, 0.006 with the keys; 0.012 and 0.008 a second row as well ("the house card shoved toward
    the ranking card at 0.4 m/s: the most a thing went back against the shove", 6.35 and 10.35 mm); 0.005 (50 mm)
    tests/table.layout too: "house_card: too near ashtray".
  - By the skin as read at the old place, 41 mm leaves nothing to spare: the skin reached 41.0 mm into tile 6
    from its right side, and one pixel of that reading is 0.53 mm. 45 mm ([0.010, 0.29]) would leave 4 mm.
  - 20 mm to the left, the farthest step read that the two files pass, clears nothing: the skin over tile 6 still
    stands 21 mm up into it (v 0.451 against the tiles' lower side 0.28).
- Not read: the hands' files and the whole-night counts at any moved place; no picture drawn at a moved place.
- Disk 5,053 MB free.

## 1:18 PM MT, Dec 6 — the page's count with the labels; the card 45 mm left read from pixels (B1768)

- The page's count, MEASURED from clean scratch 659be97c (its record names the commit, no changes), pictures.mjs
  rough, shop.card.in-hand frame 470: 128 pictures, 181.45 MB of 256 (127 and 180.61 before bc4f141f); the shop 6
  pictures 2.25 MB (5 and 1.41); shop.things.still.labels 256 x 160, 4 layers, 873,813 bytes, as stillLabels of
  shop.scene/shop.things.still; the renderer says 119 textures both times. bc4f141f named to the joiner 1:07 PM MT.
- B1768 (4), (5): RULED left by 45 mm, to [0.010, 0.29]; the table's builder commits the two numbers in his
  layout.ts and judges his rankingput row; my row follows on his commit, with a row that reads the lying card's
  print from the seat.
- The card at [0.010, 0.29], MEASURED from pixels on scratch 326d96f2 (659be97c + the two numbers, committed in the
  temp tree only, never pushed; clean; heads 4f4646b9), rough 1280 x 720, eyes, 30 degree lens aimed at the card,
  0.53 mm a pixel. Calibration pictures in /tmp, not proofs, not committed.
  - hands' rest (shop.card.in-hand frame 347): the right hand's skin on 482 of the card's 44,601 px (5,044 of
    44,281 before), all right of u 0.90; strips [0.9, 0.925: v 0.003..0.01], [0.925, 0.95: 0.003..0.036],
    [0.95, 0.975: 0.002..0.292], [0.975, 1: 0.109..0.393]; 0 px in any box of the three tabs; nearest box the first
    tab's peanuts 3.2 mm (4 by arithmetic); the left hand 0 px on the card, its nearest box 22.8 mm.
  - the capture's still hand (hand.before-draw frame 33): 0 px of either hand on the card; nearest box 14.6 mm
    from the right hand, 33.8 mm from the left.
  - The shop's row with these strips and the place pinned at [0.01, 0.29], the expected failure made a plain row:
    4 of 4 on that scratch (dev read, the row's file changed in the tree).
- The three whole-night files on scratch 6de7af1c (326d96f2 + the row): 23 of 23. The hands' files that name the
  card, tests/copy* and tests/talk* there: running as this is written.
- Disk 5,043 MB free.

## 1:32 PM MT, Dec 6 — the move to [0.010, 0.29] read wider; the print's row written (not pushed, waits on the table's commit)

- With the move, on scratch 6de7af1c (659be97c + the two numbers + the shop's row read again; clean):
  the three whole-night files 23 of 23, 129.39 s; tests/talk* 167 of 168, 291.14 s (the one: seed 3's standing pin
  in tests/talk.siren, 96,388 against 96,524, the same as without the move); sixteen files that name the card
  outside the shop's and the table's (hands.house-card, mouse-reach-two, xr-switch, mouse-reach, knock-or-take,
  vr-and-perf, tier-switch, twohand, mouse-press, clearance-and-parity, capture.focus, engine.mousecards,
  ui.ranking.held, copy.credits, copy.note, copy.seated): 136 of 139, 444.57 s.
- The three that fail there fail on 659be97c WITHOUT the move as well (the two files alone: 19 of 22, 440.68 s):
  tests/hands.mouse-reach "each of his own things is taken by the hand nearer it, and no wrist goes past the bound
  (the bound's flag on: false)" and "the last stroke (B1319, 2 c and d)"; tests/hands.mouse-reach-two "a carry
  across the other hand (the lead's B1382, 7)". Their numbers: keys 190.07 mm from the table's answer and the stack
  11.00 mm from the pointer's place, the same with and without the move; the house card's row reads grasp left
  0.603 m, right 0.574 m, farthest wrist 0.7641 m without the move and 0.589, 0.584, 0.7664 with it (bound 0.71).
- The print's row (tests/shop.card-rest, fifth row; by arithmetic on the place and the type as drawn, the measure of
  tests/ui.ranking-card: px of a 1280 x 720 picture through a 70 degree lens): the least type on the lying card is
  a struck price's, 3.37 px across and 1.97 px up at [0.010, 0.29]; 3.31 and 1.97 at [0.055, 0.29]; a tag's type
  2.34 px up, a price's 2.24 px up; the most one print lost by the move 0.79 in 100 across (first tab, tile 4),
  0.51 in 100 up (third tab, tile 4). The row holds: least within 1 in 1,000 of before; no print lost over 1 in 100.
- On scratch 3a62cdf2 (6de7af1c + that row; clean): tsc 0; the shop's 55 files 651 of 651, no expected failure,
  249.68 s.
- Disk 5,041 MB free.

## 1:48 PM MT, Dec 6 — B1792 (3): the two hands' mouse files on the line alone

MEASURED on fa4e8da2f2870a7b5b6d1b4f16d6f6716b9ba5af (the line alone, without bc4f141f, clean tree): tests/hands.mouse-reach.test.ts and
tests/hands.mouse-reach-two.test.ts, 19 of 22, 3 failed, 433.59 s. The three by name are the same three that fail on 659be97c (the line with
bc4f141f): "each of his own things is taken by the hand nearer it, and no wrist goes past the bound (the bound's flag on: false)" (house_card,
grasp left 0.603 m, right 0.574 m, a wrist at 0.7641 m against 0.710001); "the last stroke (B1319, 2 c and d)" (stack.You.0 in the left hand
to (-0.05, 0.08), 11.0 mm against 10); "a carry across the other hand (the lead's B1382, 7)" (keys across to (0.44, 0), 190.07 mm against 10).
So the labels' commit bc4f141f does not move them; they stand on the line.

Next: the card in the hand at 25 px a degree, each of the three tabs (B1792 (5)); the reading lens of capture.mjs gets a flag for it.

## 1:54 PM MT, Dec 6 — B1792 (5): the card in the hand at 25 px a degree, each tab (pipeline/look/bench/shop_pass62)

Tool: a2dbbcb5 (capture.mjs --read-ppd). MEASURED on the scratch 58ab07da7c6750b579efbb4c23450640e6d5c5a7 (the line fa4e8da2 with a2dbbcb5,
clean tree): tsc 0; tests/shop.* 55 files, 649 and 1 expected failure of 650, 245.38 s. The three whole-night files and tests/talk* were not
run again on it: against 659be97c it differs by capture.mjs and these notes alone, and no file under src, tests or tools names capture.mjs.

Drawn from that scratch, zero changes: `node pipeline/look/bench/shop_tools/capture.mjs --out /tmp/b1792/read --tier rough --only card
--read-ppd 25`. Preset shop.card.held, seed 1987, frame 165, one press (the tab) at tick 200; from the eyes [0, 1.2, 0.9], aimed at the card's
middle, 1280 x 720, lens 28.2156 degrees high (25 px a degree at the picture's middle; a pinhole holds more toward its edges); the card
0.4844 m from the eyes. Nothing is printed on the pictures. Kept here: the three reading pictures (tab 1 as the tool's PNG, since the numbers
below are read from its pixels; tabs 2 and 3 as JPEG q90 with the PNG's sha256 in the record). The three wide pictures of the same frames
are not kept (the tool's summary names them).

Read from the pixels of card.tab1.buy-it-again.read.rough.png (luma under 70 as print): a tab's capital 12 px high; a plain price's digit
14 px high and 12 wide; a pen price's digit 13 px, its dollar sign 16; a struck price's digit 11 px, its dollar sign 13, the strike on two
rows through the digits' middle. Against the type's em by arithmetic (19.1, 17.7, 15.6 px) and a caption's 35 px.
What still differs from the plan: the reading test itself (kit/09-QA-GAUNTLET.md row 22, a fresh reviewer) is not done; it is the lead's
reader's. The tiles carry a picture and a price and no name (B1239), so a thing's name is not there to read.

## 1:58 PM MT, Dec 6 — the held card's print as a row (candidate, not committed); the room a tile has for larger type

Candidate row, kept at /tmp with the others for the commit that follows the table's two numbers: "the card in the hand's print from the
eyes, in pixels of a reading-test frame (25 to a degree)". MEASURED by it on 58ab07da (probe file, removed after): preset shop.card.held
after 330 ticks, the card held by the left hand, 0.4844 m from the eyes, the eyes at [0.000, 0.482, -0.051] in the card's frame; the least
over each box's corners: a tag's type 18.7 px across and 18.9 up, a price's 17.1 and 17.1, a struck price's 15.0 and 15.1. The 19.1, 17.7
and 15.6 said before were at the card's middle, facing; the least at the corners is 0.4 to 0.6 px under them.

The room for larger type, read from the three stills' pixels (rough, by rows and columns of the pictures; no file changed):
- A tile is 160 px wide with 3 across and 116 px with 4 across, 91 px high. The price may be as wide as the tile less 17 px before the
  drawing's own shrink starts: 143 and 99 px. The widest price, a struck one with the pen's beside it, is 62 px. So 1.6 times the type fits
  across in the tab of 4 and 2.3 times in the tabs of 3.
- Up and down: the price's rows are 316 to 331, the tile's lower line at 341, the picture's lowest dark row near 312 with about 22 px bare
  above the picture. At 1.5 times the type the price reaches about 4 px up into the picture's place unless the picture is drawn about 5 px
  higher.
- A tab is 160 px wide; "Fun and games" is 145 px and is drawn with a most of 0.92 of the tab (147 px). The tags have no room across at
  one line.
Nothing of this is built: the reading test is the lead's reader's, and a larger type is a change to the card's look that is his to rule.

## 2:09 PM MT, Dec 6 — the card in the hand with each thing's tile opened, at 25 px a degree (pipeline/look/bench/shop_pass62)

The three tabs' stills hold no thing's name: the card shows a name only with a tile opened (the name, the price, BUY, BACK). So the reading
test's stills of 1:55 PM did not hold all the card's words. Tool: 9b6bf442 (capture.mjs --only tile). MEASURED on the scratch
b2351088f4dab6d8764d62208ce05e13b6717218 (the line fa4e8da2 with 9b6bf442, clean tree): tsc 0; tests/shop.* 55 files, 649 and 1 expected
failure of 650, 245.94 s. The three whole-night files and tests/talk* not run again (capture.mjs and notes alone differ from 659be97c).

Drawn from that scratch, zero changes: `node pipeline/look/bench/shop_tools/capture.mjs --out /tmp/b1792/tiles --tier rough --only tile
--read-ppd 25`: 18 pictures, 0 errors. Preset shop.card.held, two presses (the tab at tick 200, the tile at 230), frame 165, the same eyes
and lens as the tabs' stills. Kept: the boombox's as the tool's PNG (numbers below are read from its pixels), the other 17 as JPEG q90.

Read from the pixels of card.tile.boombox.read.rough.png: the name's capital 14 px high; the name "Boombox with Donnie's tape" (26
characters, the longest) 271 px wide, 10.4 px a character, where "Lighter" is 12.3 px a character: the long name is drawn pressed to 0.85
of its width; BUY's letters 14 px high, light on the dark plate; BACK's capital 14 px.
What still differs from the plan: the reading test is not done (the lead's reader's). Not drawn: the plates a tile shows in place of BUY
(ordered, short of money and the like), the OWNED and short badges of the grid.

## 2:32 PM MT, Dec 6 — the lying card at (0.010, 0.29): the laid-down frame drawn again, the expected failure made a plain row, the print's row (pipeline/look/bench/shop_pass62)

Code: 93c7098c (tests/shop.card-rest.test.ts, six rows, no expected failure) on 060fc568 (capture.mjs --only plate). The table's builder
named 0e33b7f544f074d5e6b5d380e2e06267ea4d8728 (STATED by him: the house card's two numbers [0.01, 0.29] in src/scenes/table/layout.ts,
serve-places.json made again, on 990eb8ce and f18eb4f9). No commit of the shop's touches a file under src/scenes/table/.

Scratch, never pushed: 7a3d739b (the line fa4e8da2f2870a7b5b6d1b4f16d6f6716b9ba5af with the table's 0e33b7f5), then
d01b71e6c264a875c750d48dae0e16d58189af14 (7a3d739b with 93c7098c), clean tree. MEASURED on d01b71e6: tsc 0; tests/shop.* 55 files, 652 of
652, 0 expected failures, 253.78 s; tests/table.dealjoin, tests/shop.economy-stress, tests/hands.playthrough 3 files, 23 of 23, 128.94 s;
tests/talk* 11 files, 167 of 168, 288.50 s. The one failing row is the same name with the same numbers as on 659be97c: tests/talk.siren,
"a night in which no siren is due is the night as it stands", seed 3, last tick: expected 96388 to be 96524. No pin set or moved by the
shop. The row 93c7098c passes only on a tree that holds the table's two numbers: on the shop's branch alone the card still lies at 0.055.

Drawn from d01b71e6, zero changes, and read from the pictures' pixels (numbers beside each picture in a .pixels.json):
- cardhands.in-hand.07.laid-down.read.rough.png (`cardhands.mjs --tier rough --plays in-hand --whats laid-down --lens read`): the hands
  at the hands' rest, the card lying. Right hand: 482 of the card's 44,601 px are skin, all in the strips u 0.9 to 1.0 that the row pins
  (the same four strips as the row's REST_RIGHT_SKIN); 0 px in any box of any tab; the nearest box is the peanuts' at 3.2 mm (Buy it
  again), 20.9 mm in the two other tabs. Left hand: 0 px on the card, nearest box 22.8 mm.
- stillhand.before-draw.33.read.rough.png (preset hand.before-draw, frame 33, the capture's still hands): 0 px of either hand on the card;
  nearest box 14.6 mm right, 33.8 mm left.
What still differs from the plan: 3.2 mm between the resting right hand's skin and the peanuts' box is about 6 px at this lens; the
row holds it as strips of the card's face, and a hand's rest that moves by more than that turns the row red. The headset is UNKNOWN.

The print's row (in 93c7098c, the kit's measure of 25 px a degree, the type's em, least over the boxes' corners): the card in the hand,
tags 18.7 px across and 18.9 up, prices 17.1 and 17.1, struck prices 15.0 and 15.1; the card lying at (0.010, 0.29), least 9.39 across and
5.50 up. The row pins what is; no bar is set where the card lies (B1792, 5).

The words an order puts on the card, drawn from d01b71e6 with `capture.mjs --only plate --read-ppd 25`, 6 pictures, 0 errors, thing: the
lighter, the same eyes and lens as the reading test's stills: ORDERED and ORDERED x2 on the opened tile's plate; OWNED in the grid and
beside the opened tile's price; OWNED x2 the same two. Read from the pixels of card.plate.owned.grid.read.rough.png (kept as the tool's
PNG): the OWNED badge's letters are 5 px high (rows 262 to 266) in a badge 17 px high and 33 px wide. It is the smallest print on the
card: a tab's capital is 12 px, a price's digit 14. Whether a reader reads it is UNKNOWN (the lead's reader's).
Not drawn: SHORT, the struck BUY, NO MONEY, TABLE'S FULL. They need a night short of money or the guard's drop, which no press reaches
inside the 470 ticks the held take lasts.

The machine: a fetch without gc.auto=0 started git's own gc, which wrote a 5.18 GB temp pack and left 6 MB free; one plate render died of
it (ENOSPC). With no git process alive the temp pack was removed (nothing else lost, pictures and records checked), gc.auto is now 0 in
the repo's config, and the six plates were drawn again whole. Free now 4,946 MB.

## 2:36 PM MT, Dec 6 — what room a box of the grid has for a larger OWNED or SHORT badge (numbers only, nothing built)

The badge is the smallest print on the card: read from pixels, its letters are 5 px high at 25 px a degree in the hand. Computed from the
card's own layout numbers on d01b71e6 (a probe file run once and removed; Courier New bold taken as 0.6 of its em a character) and checked
against the pictures: the badge OWNED is 33 px wide in the picture (33.7 computed), OWNED x2 49 px (49.5).
- The type: 16 px of the 1024 px canvas in the tabs of 3 (8.8 px em, capital 5.0 px in the still); 14 px in Bad ideas, the tab of 4
  (7.7 px em, capital 4.4 px). No picture of a badge in Bad ideas is drawn.
- Up: the badge's box is 31 px of the canvas high (17 px in the still) and ends 2.1 px above the place the layout test keeps for the
  picture; with that rule kept the box can grow 1.07 times and no more. The lighter's own drawing begins 5 px under the badge in the still.
- Inside the box as it is: the 16 px type stands in a 31 px box. A type of 24 px (1.5 times; capital 7.5 px in the still, 6.6 px in Bad
  ideas at 21 px) still lies inside the box with about 3 px above and below its em.
- Across at 1.5 times: OWNED alone has room to 4.4 times (3.7 in Bad ideas); with SHORT beside it OWNED has room to 2.5 (2.1), OWNED x2
  to 1.7 (1.4), OWNED x12 to 1.55 (1.29: in Bad ideas a two-figure count with SHORT beside it would be pressed narrower by the drawer).
- To stand as high as a tab's capital (12 px in the still) the type must be 2.4 times what it is and the box about 50 px of the canvas:
  19 px (10 px in the still, of a box 90 px high) into the picture's place, so the picture must be made smaller or the badge laid
  beside it. Beside the picture there are 85.7 px of the canvas (49.1 in Bad ideas): OWNED at 1.4 times fits there, OWNED x2 does not at
  the size it is now (0.95; 0.62 in Bad ideas).
What still differs from the plan: whether a reader reads the badge at 5 px is UNKNOWN (the lead's reader's); a larger type is his to rule.

## 2:49 PM MT, Dec 6 — SHORT and the BUY that cannot be pressed are reached by presses after all (pipeline/look/bench/shop_pass62)

A correction of 2:32 PM: SHORT in the grid and the struck BUY of an opened tile need no preset night. Tool f792fdfb (capture.mjs, the
plate set): on the night's first ticks five other things are bought by presses, dearest first (boombox, camera, extinguisher, bottle
rocket, clippers: $190 of $200), and the whiskey at $20 is then short. MEASURED on the scratch 18cfd2136cb7c19d26471c6bac90b9e3bbd38b72
(7a3d739b with f792fdfb, clean tree): tsc 0; tests/shop.* 55 files, 652 of 652, 0 expected failures, 247.63 s. Drawn from it, zero
changes: 8 pictures, 0 errors; the two new ones kept as the tool's PNGs (card.plate.short.grid, card.plate.short.tile). NO MONEY and
TABLE'S FULL stay undrawn: each shows for 3 s after an order leaves the line, which no press brings about in the held take.

## 3:17 PM MT, Dec 6 — heartbeat: the print's mends are being built, not yet committed

- Correction: the note above headed "2:49 PM MT" was written at 2:45 PM MT.
- STATED by the lead (B1828, B1835, B1842): two more readers' readings; the list of mends grew (the zero open in both faces, the ball pink, six pictures drawn again, a name on every tile, a reason for the raised price, what parts OWNED from ORDERED, the black block in the stills' corner).
- MEASURED on an uncommitted tree (scratch d79e80b6 plus edits to src/shop/draw3d.ts and three shop test files), by the rows of tests/shop.print.test.ts, px at 25 px a degree on the rough card: struck price in the grid 12.0 capital / 3.1 stroke (was 9.9 / 2.0); OWNED and SHORT in the grid 12.1 capital (was 5.0); name on a tile 12.0; price 12.0 / 3.0 typed with a capital O for the nought.
- MEASURED from the pixels of a probe still (not a proof, drawn with --allow-changes): the O of $1O shows 3 px open in its middle rows, no mark in it; OWNED on the grid's tile shows capitals 12 px high with strokes 3 px.
- MEASURED: the black block in the corner of the read stills is the caption's plate of Sal's line G1.01 with his portrait (captionCard in src/ui/cards.ts, placed by placeCaption in src/ui/placer.ts); in the wide still of the same take it stands at about x 14 to 488, y 455 to 573 of 1280 x 720. Not the shop's draw.
- UNKNOWN: what a fresh reader reads from the mended card; what type the headset's browser draws the card with (the drawer asks for Courier New and Georgia; the proof machine draws Liberation Mono Bold and Noto Serif Bold Italic).
- Free disk 4,844 MB.

## 3:24 PM MT, Dec 6 — heartbeat: the report of 3:18 PM MT is sent; the mends go to a clean scratch for their runs

- Sent to the lead at 3:18 PM MT: the rows' table before and after, nine probe stills (uncommitted tree, not proofs), the answers to B1835 (3a), (3b) and B1842.
- Since then, in the tree: the pen's nought written as a capital O (MEASURED in a probe still before it: the italic 0 was 1 to 2 px open in level runs; fontTools-free count on the proof machine's type drawn 1,000 px high: 0's inside 0.204 to 0.225 em, O's 0.320 to 0.354 em); the strike through each place between two characters (two strokes on a three-character price, one on $8); the typewriter's nought left out of the price's outline (3 px open in a still, 2 with it); the badges' words outlined in their own ink (strokes 3 px in a still, 2 without).
- MEASURED on the uncommitted tree: tsc 0; tests/shop.print, shop.card-layout and shop.draw3d 42 of 42, no expected failure left in shop.print. The shop's whole run, the night files and the talk files are next, on a clean scratch.
- The new stills go to pipeline/look/bench/shop_pass63/ (nothing in shop_pass62 is rewritten).
- Free disk 4,824 MB.

## 3:40 PM MT, Dec 6 — B1845 taken; a local commit read on a scratch, one row red, not pushed

- STATED by the lead (B1845): the name on every grid tile is taken back (kit/13-SHOP.md line 31 stands), the strike is one pen line from the old figure's lower left to its upper right, no thicker than half a digit's stroke; two faces are bundled; the nought goes back to a digit.
- Built in a local commit 9d8902e130a0392298e712be5d58474bc88330d2 (NOT pushed): no name row in the grid, the picture over the tile's whole place above the price (nominal 80.1 canvas px, drawn height 60.0; was 49.4 and 37.1 with the names; MEASURED by arithmetic from the drawer's numbers), the one-line strike (MEASURED by the row 0.37 of a digit's stroke in the grid, 0.39 on the opened tile), the still tool waits out the caption's plate.
- MEASURED on the scratch 9552f203a0b14454af77e73c6836e2b5b2f1e9f8 (7a3d739b + that commit), clean tree: tsc 0; the shop's files 673 of 674, 253.37 s, ONE RED: tests/shop.flow3d "runs the full lifecycle" expected the drawn texts to include '$50' and the commit types the nought as a capital O ('$5O'). The row is right and the commit is wrong against B1845 (6) (the nought goes back to a digit), so the commit is not pushed as it is. The night files and the talk files were stopped by me once the red was read; no count from them.
- Mend under way in a third tree: the two bundled faces (Lekton Bold, SIL OFL 1.1, 113,684 bytes; Permanent Marker Regular, Apache 2.0, 74,632 bytes; each licence's text beside it in src/shop/type/), the card's first draw waiting for both, the nought typed as a digit again. Rows first.
- Free disk 3,526 MB.

## 3:59 PM MT, Dec 6 — the two bundled faces built in a third tree, rows green there, not yet committed

- Built (uncommitted, tree wt-dev on the scratch 9552f203): src/shop/type/ with Lekton-Bold.ttf (113,684 bytes, SIL OFL 1.1, Lekton-OFL.txt) and PermanentMarker-Regular.ttf (74,632 bytes, Apache 2.0, PermanentMarker-LICENSE.txt), 188,316 bytes of type the page loads; src/shop/type.ts (the page's FontFace for both, from the build's own files); the card's one draw site waits for both; tests/shop.type.test.ts, 5 rows.
- MEASURED: the waiting row is red without the wait (the card drawn once, 11 words, while the faces are on their way) and green with it. tests/shop.type 5 of 5; tests/shop.print 29 of 31 with 2 expected failures (the measure reads 3 px under a still's pixels for the outlined figures of a price and a struck price: 12 by the measure, 15 in a probe still; it reads the glyph's own size and its outline, the still shows the browser's whole-pixel setting and soft edge).
- MEASURED in a probe still of that tree (not a proof): the page says both faces loaded ("Shop Typewriter" bold normal, "Shop Pen" bold italic); the F of a tab 14 px high, stem 4; a plain price's 1 15 high, stem 3; its nought 13 high, sides 2 and 3, inside 3 px; OWNED's capital 14, stems 3.
- The nought is typed as a digit again ("$10"); tests/shop.draw3d is back to its text at be7046b9.
- STILL DIFFERS: the typed nought's sides are 2 to 3 px beside the other digits' 3 to 4 (the outline is left off it so its inside stays 3 px). Typing the price larger (0.042 of the card's width) gives it the outline and 3 px inside, and moves pins in tests/shop.card-layout and tests/shop.card-rest; not done.
- Free disk 3450 MB.

## 4:20 PM MT, Dec 6 — e9f78d7b read whole on its scratch and pushed; the price's size stays; the plate set's stills wait out a line (not yet committed)

- MEASURED on the scratch 65d9ed133a58d82b21c895708169c96f1f8133f2 (7a3d739b + e9f78d7b6d221efd323276ede612092e64fa23cc), clean tree before and after: tsc 0; the shop's files 681 pass + 2 expected failures of 683, 0 failed, 256.22 s; the three night files 23 of 23, 133.88 s; tests/talk* 167 of 168, 299.95 s, the one red tests/talk.siren "a night in which no siren is due" seed 3 (96388 for 96524), the row that was red on the scratch of be7046b9 too.
- The count's names checked (vitest list on d79e80b6 and on 65d9ed13): 674 to 683 is 4 names gone and 13 new. Gone, all tests/shop.print: "every kind of print ... agrees with the pixels of a still within 1 px"; "the plain 0 of a price has an open inside ..."; "the plain 0's inside agrees ... carries a mark"; "the strike of a struck price leaves the middle third of each digit bare" (B1845, 4, changes that row). New: 8 in tests/shop.print (the first of the gone split into "every kind of print is on the card ..." and four "agrees with the pixels" rows for tab, price, struck price in the grid, OWNED in the grid, two of them expected failures; the nought's two rows reworded; the strike's row as B1845, 4, has it) and the 5 of tests/shop.type.
- B1871 (1), the price at 0.042 of the card's width: MEASURED again, four rows red. Two are rows of fit: tests/shop.card-layout "verifies Grid View text, badges, icons, and repriced prices stay inside safe margins" (film, lighter's "$10" bottom 304.24 past the tile's 301.96) and tests/shop.card-layout "the card's lower band carries the coffee ring and one rule and nothing else" (film, Buy it again: the lower row's prices '$8', '$10', '$10', '$10' reach into the band). Two are pins of size in tests/shop.card-rest (the lying card's least print 9.39 / 5.50 px, the held card's print). So by the lead's call the price stays at 0.0315 and the nought stands as it is.
- Built, not yet committed: the plate set's stills are drawn at a tick with no caption (the take is made ten seconds longer, up to nine times, until one is found); NO MONEY and TABLE'S FULL as fixtures, set by the still tool through window.vrPokerShop.plateForStill for one draw and named so in the record (not through the ?shopbench=1 override, whose page also lays the showcase of props on the felt). tests/shop.still 3 of 3. A probe of that tree (not a proof): 10 plate stills, no caption up in any.
- Free disk 3,396 MB.

## 4:38 PM MT, Dec 6 — 162f002e read whole on its scratch and pushed; the proofs of shop_pass63 drawn from that scratch

- MEASURED on the scratch 29e8d16317d829a1d24b71ac85dee2a1d31528fc (7a3d739b + 162f002ebbe73857b021f604c05f22cd8b417ce2), clean tree before and after: tsc 0; the shop's files 684 pass + 2 expected failures of 686, 0 failed, 254.28 s (683 to 686: the three rows of the new tests/shop.still); the three night files 23 of 23, 133.71 s; tests/talk* 167 of 168, 297.60 s, the one red the siren's seed 3 row as before.
- Proofs, pipeline/look/bench/shop_pass63/: 31 stills from that scratch with the tree clean (each record: commit 29e8d163, changes 0), the tool's three summaries (no caption up in any still, no error, both faces loaded on the page). All through the reading lens (28.2156 degrees upright, 25 px to a degree at the middle, 1280 x 720, rough tier): the three tabs, the 18 opened tiles, the 10 of the plate set (ORDERED, ORDERED x2, OWNED and OWNED x2 in the grid and on the opened tile, SHORT in the grid and on the opened tile, and the two fixtures NO MONEY and TABLE'S FULL, whose words the still tool gives the drawer). 29 are JPEG q90 4:4:4; two stay PNG with the px counted in them beside the measure (.pixels.json): the Buy it again tab (a tab's F 14 px high, stem 4; a price's 1 15 high, stem 3; its nought 13 high, sides 2 and 3, inside 3; a struck price's 1 15 high) and the OWNED grid (O 15 high, W N E D 14, strokes 3).
- The seat's stills (70 degrees) of the card set are not committed: they show the men's heads, and the scratch's heads are 4f4646b9, not the heads' tip (b3390463 by ls-remote). No committed still shows a head.
- 8.99 MB added (PNG 2.53 MB). Free disk 3,341 MB before the commit.

## 5:05 PM MT, Dec 6 — 0ba5ff2c read whole on its scratch and pushed (no face of the device under src/shop); the paper trial's first numbers (no proof)

- MEASURED on the scratch 6b568fcf6097a1c5a3d69a23761758eca8269ea7 (7a3d739b + 0ba5ff2c7c3d3d79839e2ceb2a4f245b643769af), clean tree before and after, the shop's files and the night files side by side (so the times are longer than alone): tsc 0; the shop's files 687 pass + 2 expected failures of 689, 0 failed, 389.68 s; the three night files 23 of 23, 187.98 s; tests/talk* 167 of 168, 355.69 s, the one red the same as on the three scratches before it (tests/talk.siren "a night in which no siren is due...", seed 3, last tick 96388 for 96524; not the shop's).
- The count's names checked (vitest list on 65d9ed13 and on 6b568fcf): 683 to 689 is no name gone and 6 new, 3 of tests/shop.still (in 162f002e, named at 4:38 PM) and 3 of this commit: tests/shop.type "no face of the device anywhere in the shop (B1871, 3): every type asked for under src/shop is one of the two bundled families and no other family is named"; tests/shop.labels "every line of a label asks for the bundled typewriter face and names no other" and "a label made while the faces are on their way is drawn again when they are in, with the width its letters were asked at; one made after is drawn once". Each was seen red first (the stacks named 'Courier New', monospace, Georgia, serif; src/shop/props3d.ts named 'Courier New'; the redraw switched off).
- What changed beside the rows: the card's two stacks name the bundled family alone ('Shop Typewriter', 'Shop Pen'); the label of a model is drawn in 'Shop Typewriter'; src/shop/typeface.ts holds the names and the loader, src/shop/type.ts the two files' addresses. In two tests' own helpers the word that tells the pen's font string from the typewriter's is now "Shop Pen" where it was "Georgia" (tests/shop.print line 78, tests/shop.card-layout line 115): no expected number in either file moved. STATED by the code: if a face cannot be had the browser's own default face draws (shopFacesFailed says why); there is no named fallback any more.
- MEASURED in a probe (4 close stills, tree with changes, not proofs): the page says both faces loaded; the labels of tonic, whiskey, beer and extinguisher are drawn.
- The shop's bench tool drawtime.ts could not start under tsx since e9f78d7b (the card's drawer reads its faces as Vite does, `.ttf?url`): MEASURED, it starts again with the hook beside it (pipeline/look/bench/shop_tools/ttf-hook.mjs; the command is in the tool's head). MEASURED under tsx on the scratch: src/shop/index.ts, src/shop/system.ts, src/talk/index.ts, src/hands/moves.ts, src/scenes/sal/puppet/night.ts and src/sound/index.ts load without it.
- The still tool: `--tabs 1,3` (the card set draws those tabs only) and `--lamp-out` (one pull of the lamp's chain before the card is taken up; the picture's name says lamp-out); each card still's record now says the lamp at the take's end (on, level, pulls).
- THE PAPER TRIAL (B1845, 7), numbers only, from stills of a tree with changes (not proofs), through the reading lens at 25 px a degree from the place of the player's eyes, the lamp on (the record says on, level 1). "Core" is the darkest quarter of a print's ink pixels; "all" is every ink pixel with its soft edge.
  - The paper as pushed (#c4b28d, tile #c2b08b, tab #b9a580), rough tier: a tile's paper seen 123,84,45, black print 3.14 to 1 core, 2.46 all; an unlit tab's paper 114,76,39, 2.78 core, 2.24 all. The same card lying on the felt under the lamp: paper seen 241,205,163, 0.3% of its pixels with red at 250 or more.
  - A lighter paper (#f0e6cf, tile #eee3cc, tab #e3d5bc; uncommitted), rough tier: a tile's paper seen 160,123,86, 5.44 to 1 core, 3.42 all; an unlit tab's paper 151,112,76, 4.73 core, 3.10 all. The same card lying on the felt under the lamp: paper seen 251,224,205, 47.9% of its pixels with red at 250 or more (src/shop/card.ts says the palette was set to keep red under 245 there).
  - The lighter paper, film tier at 25 px a degree: the paper seen the same, 160,123,86 and 151,112,76; the print's core seen 67,46,28, 3.35 to 1 on a tile and 2.97 on a tab. The whole film picture is softer at 25 px a degree than the rough one (its own seat lens holds 38.9 px a degree); a film still at 38.9 is being drawn.
  - The lighter paper with the lamp out (record: on false, level 0, pulls 1), rough tier: paper seen 42,26,13, print 1.25 to 1.
  - STILL DIFFERS / not decided: the bar (4.5 to 1 on both tiers) is met by the core on the rough tier and not on the film tier at 25 px a degree; the lighter paper puts red at its ceiling on about half the card when it lies under the lamp. The card's face takes nothing of the room's own light (envMapIntensity 0 since B980, 2b): a trial of the pushed paper with that light back is next.
- Free disk 3,308 MB.

## 5:17 PM MT, Dec 6 — the paper trial's second way (the card's own light), the film still's doubled print, the corner the approved pictures draw (B1908, 5), the measure's 3 px

- All numbers here are from stills of trees with changes (not proofs) unless a scratch is named; reading lens 28.2156 degrees upright, 25 px to a degree at the middle, 1280 x 720, the lamp on at level 1 unless said.
- THE PAPER TRIAL, second way (uncommitted; saved outside the repo): the pushed paper (#c4b28d) kept, and the held card's face given its own picture again as light, 0.16 of it, only while the card is lifted (0 at 0.03 m above the felt, whole at 0.20 m), times the lamp's level. MEASURED, rough tier: a tile's paper seen 157,119,79, black print 5.16 to 1 core, 3.30 all; an unlit tab's paper 149,109,69, 4.53 core, 3.02 all. The same card lying on the felt under the lamp: 241,205,163 and 0.3% of its pixels with red at 250 or more, as pushed. With the lamp out: paper seen 27,13,4, print 1.11 to 1. (At 0.40 of its picture: 7.96 and 7.04 core.)
- Side by side, MEASURED (core, tile / tab; red at the ceiling when lying under the lamp; lamp out): pushed 3.14 / 2.78; 0.3%; not drawn. Lighter paper 5.44 / 4.73; 47.9%; 1.25 to 1 (42,26,13). Own light 5.16 / 4.53; 0.3%; 1.11 to 1 (27,13,4).
- The film tier, lighter paper, at 25 and at 38.9 px a degree: the paper seen the same as on the rough tier; the print's core seen 64 to 67, 44 to 46, 26 to 28, so 3.35 to 3.48 to 1 on a tile and 2.97 to 3.03 on a tab. NOT MET on the film tier by either way. MEASURED in the film still: the held card's print is drawn twice, a little apart, while the things on the felt are sharp in the same still. Cause UNKNOWN (not looked into yet); it thins the core of every stroke, so the film tier's number is not the paper's alone.
- Correction to the 5:05 PM section: there is no light of the room for the card to take back. MEASURED by reading: the game sets no scene.environment (src/world/lights.ts has HemisphereLights only), so the card's envMapIntensity changes nothing. The trial named as next there was not run; the second way above took its place.
- Pins the lighter paper would move, MEASURED by reading, none moved: tests/shop.props3d.audit holds every channel of the card's palette under 245; tests/shop.flow3d and tests/shop.draw3d hold the struck figure's fill by its hex. The second way moves no pin MEASURED so far (the shop's files not yet run whole on it).
- Not decided, the lead's to say: (a) the lighter paper, (b) the pushed paper with its own light when lifted, (c) neither. Nothing of the trial is on the branch.
- B1908 (5), THE HOUSE CARD'S CORNER. MEASURED on /tmp copies of all 15 approved files: none shows the house card. T's numbered key has 26 things and it is not one; kit/13-SHOP.md line 29 STATES the card "covers nothing in T's numbered key". So the approved pictures draw no radius for it, and no row on a radius was written. The nearest drawn card, MEASURED at 6x on a copy of V1 (the middle card of the player's five, crop 1250,1360 to 1480,1505): the card is 188 px wide and its outline leaves the straight edge 5 to 7 px from each side of a corner, about 2.0 mm (1.7 to 2.4) on a 63.5 mm playing card; in H5 the front card about 9 px on 297, about 1.9 mm (rough). Those are playing cards, not the house card (0.19 by 0.125 m, 1.6 mm thick). The card is not rounded.
- THE MEASURE'S 3 px (the 2 expected failures of tests/shop.print: "price" and "struck price in the grid"; the measure says 11.9 and 12.0 where a still holds 15). MEASURED on the pushed proof card.tab1.buy-it-again.read-fov28.2.rough.png by its ink map: the "$" 17 px high, the "1" 15 (rows 321 to 335, stem 3 to 4), the "0" 13. MEASURED from the face's own file (fontTools, Lekton Bold): 1 is 0.635 of the em high, 0 0.654, $ 0.817, F 0.655, O 0.675. The price is drawn at 16 canvas px with an outline of max(0.7, 0.065 of the size) and round joins; the card in the still is about 1.10 px to a canvas px across and 1.074 up. So the glyph alone is 10.9 px and with its outline 13.1; the still holds 15. The rest is the canvas setting each stroke on whole pixels before the card is drawn smaller, and the count taking a pixel as ink at about a quarter covered: about 1 px on a plain glyph, 2.7 on the outlined 1. NOT MENDED. The rows stay as expected failures, not weakened.
- Free disk 3192 MB.

## 5:53 PM MT, Dec 6 — the tonic's label a crown (pushed de9ceda6); the paper by the lifted card's own light (B1917): the branch as pushed read by the row's method, and the trial's steps

- Free disk 3170 MB. Heads on the scratch 4f4646b9; no proof here shows a man's head.
- de9ceda6 pushed 5:42 PM MT. MEASURED on the clean scratch a03b9acb (7a3d739b + de9ceda6): tsc 0; the shop's files 689 passed and 2 expected failures of 691, 381.48 s; names 690 to 691, none gone, 1 new (tests/shop.print "no print under the bar inside a thing's picture: ..."); the three whole-night files 23 of 23, 202.49 s; tests/talk* 167 of 168, 369.50 s, the one red tests/talk.siren "a night in which no siren is due" seed 3, 96388 for 96524 (STATED by the talk's builder 5:54 PM MT: the night moved with the shop's 5e2c4150, the row's number with the joiner's 5285fa7f1, which the scratch base 7a3d739b does not hold; the lead's B1917, 7 gives the row to the talk's builder).
- A pin of the shop's own moved in de9ceda6, its reason in the file's head: tests/shop.type's floor of font strings asked, "more than 15" to "more than 14" (the tonic's label no longer asks one).
- shop_pass64 (from a03b9acb, clean, rough, read lens 25 px a degree, JPEG q90 4:4:4): the tonic's opened tile and the Bad ideas grid. The label carries a dark crown and no word.
- shop_paper (lossless cuts from a03b9acb, clean): the branch as pushed, read by tests/shop.paper's method (the same numbers by the row's own count and by the script). Core / all ink: rough (read lens) tile 3.14 / 2.46, tab 2.78 / 2.24; film (the eyes' own still, 2720 x 1530) tile 3.08 / 2.38, tab 2.72 / 2.22. Red at 250 or more: the card in the hand 0.00% rough (10 of 207,746 px by the script's corners), 0.00% film (0 of 120,120); lying under the lamp 0.23% (the still a JPEG; the cut is its pixels as decoded). NOT MET: four cores under 4.5.
- The trial's steps, MEASURED on trees with changes (not proofs), film, the eyes' own still, core / all ink / red at 250 or more in the hand: own light 0.16 tile 4.96 / 3.16, tab 4.35 / 2.97, 0.00%; 0.18 tile 5.21 / 3.24, tab 4.57 / 3.05, 0.00%; 0.20 tile 5.41 / 3.31, tab 4.77 / 3.14, 0.00%. Rough at 0.16 (5:17 PM MT section): tile 5.16 / 3.30, tab 4.53 / 3.02. Taken: 0.18, the first step at which the film's tab reads 4.5; the ink is not touched. Rough at 0.18 and the proofs from a clean tree: next.
- Rule 5, MEASURED: for about 10 s at 5:48 PM MT four still processes were alive on this machine. Two film runs had written their eyes' stills and were drawing the narrow still after them; two more were started before the first two were seen ended. The first two were ended by their pids at once. The tool gets --eyes-only so that a film run ends with its eyes' still.

## 6:07 PM MT, Dec 6 — the own light at 0.18 from a clean scratch; five of the shop's rows against it as first built; the scratch base moved to next19 (B1940)

- Free disk 3062 MB. No picture of this section shows a man's head.
- Own light 0.18, built first with the material's emissive colour and emissiveMap (83a153ee, never pushed), MEASURED from the clean scratch 4ed97129 (7a3d739b + 83a153ee), core / all ink: rough (read lens) tile 5.44 / 3.40, tab 4.77 / 3.09; film (the eyes' own still) tile 5.21 / 3.24, tab 4.57 / 3.05; red at 250 or more in the hand 0.00% rough (10 of 207,746 px) and film (0 of 120,120); lying under the lamp 0.21% (12 of 5,832, the still a PNG). Lamp out, rough: paper seen 27,13,4.
- The shop's files on 4ed97129: 683 passed, 7 failed, 4 expected failures of 694, 509.34 s. Two timeouts in a run beside three still processes (tests/shop.guard "the still-head night of seed 1 ...", tests/shop.engine-integration "completes a 2-night full-engine playthrough ..."); read again alone on the dev tree both pass. Five rows of the shop's own that read the card's material: tests/shop.draw3d "creates house card mesh ..." and tests/shop.tier-switch "produces identical ?lamp=0 and lampLevel ... responses" (emissive colour 0), tests/shop.pbr-and-budget "enforces ?lamp=0 emissive discipline ...", tests/shop.props-integration "... zero unintended emissive materials at ?lamp=0" and tests/shop.props3d.audit "audits all 18 mounted props and house card ..." (no emissiveMap). 83a153ee is not pushed.
- Built again (7212925e, not pushed until its scratch reads clean): the same light as one number in the card's own shader, the face's drawn colour times it added to the light the face gives; the material's emissive colour stays black and it has no emissiveMap. The five rows are untouched. STATED to the lead 6:03 PM MT: this keeps those rows' letter, and their aim with the lamp out; in the hand with the lamp on the card does give light the five rows cannot see. A new row (tests/shop.paper) reads the number in the built scene: 0 lying, 0 with the lamp out, the whole in the hand with the lamp on. Dev read of the five files, the paper's, the guard's and the engine-integration's: 31 passed and 2 expected failures of 33, 66.45 s. Its stills are not yet drawn.
- B1940: 7a3d739b was the shop's own local scratch base, never pushed (a line of local scratch merges over the join's a06ad906 with the heads' 4f4646b9, the sound's 4545fdd4, the shop's 92ca8031 and the table's 0e33b7f5); 4b145e7d was 7a3d739b with the shop's 9c27150d. From 6:05 PM MT the scratch stands on agent/whole-game-scratch-next19 81685149: dc3271d4 = 81685149 + 7212925e, merge clean; it holds the heads' b09bcdfe.
- The corners at 6 mm (B1917, 6): drawn as a trial on a tree with changes, not committed: the card's shape a rounded plate of the same size and thickness, the picture unchanged. By arithmetic the outer frame line (3.8 mm in, radius 3.4 mm) clears the rounded edge by 3.8 mm on the corner's diagonal. Stills sent to the lead (6 mm beside square, in the hand, rough, read lens); the hands' row was not read on it.

## 6:17 PM MT, Dec 6 — B1953: the shader's number is dropped; the own light stays on the material; the five rows reworded and seen failing first

- Free disk 3041 MB. No picture of this section shows a man's head.
- B1953 (1): 7212925e (the light as a number in the card's own shader) is dropped and is on no branch. The plain way stands: the material's own light, its map the card's own picture, its strength set at each draw by cardOwnLight(height over the felt, the lamp's level): 0 at lamp 0, 0 where the card lies, 0.18 times the lamp's level in the hand.
- B1953 (2), the five rows reworded, each with B1953 and its reason in its file's head: tests/shop.draw3d "creates house card mesh with physical dimensions, PBR materials, bumped grid price ratio, and resting-hand clearance"; tests/shop.tier-switch "produces identical ?lamp=0 and lampLevel = 0, 0.5, 1 material & lighting responses before and after every film <-> rough tier switch"; tests/shop.pbr-and-budget "enforces ?lamp=0 emissive discipline across all 18 props, all House Card poses, and active pyrotechnic/boombox shop states"; tests/shop.props-integration "verifies film vs rough parity ... and zero unintended emissive materials at ?lamp=0"; tests/shop.props3d.audit "audits all 18 mounted props and house card across both rough and film tiers with matching world placement bounds". What each now holds of the house card's one lit material: its own light is nothing (strength 0) as built, where it lies, and at lamp 0 in every pose; the map of that light is the face's own picture and nothing else; in the hand with the lamp on (tier-switch) it is the rule's number and no more than 0.18 times the lamp's level. Every other material in those rows is read as before (black emissive, no emissiveMap).
- MEASURED 6:16 PM MT on a dev tree made faulty on purpose (the light given at 0.18 whatever the lamp and the height): those five files, 5 failed and 18 passed of 23, the five failed being the five rows named, each on the card's light (for one: "cycle 0 (film) lamp=0 held=false: the card gives light of its own: expected 0.18 to be +0"). MEASURED 6:17 PM MT on the right tree: the five files and tests/shop.paper, 26 passed and 2 expected failures of 28 (the two rows of tests/shop.paper that read the cuts, which are still cuts of the branch as pushed); tsc printed no error.
- The sixth row (tests/shop.paper): CARD_OWN_LIGHT more than 0 and no more than 0.18; cardOwnLight no more than 0.18 at every height to 2 m and every lamp level to 2; red at 250 or more under 2% of the card in the hand in the rough and the film cut.
- Not pushed: nothing of the own light goes to the branch before the lead has looked at the sheet by lot (B1953, 4).
- B1953 (3) and (6): the chain on 45389d12 (next19 81685149 + 83a153ee) was running while the faulty-tree reading above ran beside it; one timeout is seen in it so far (tests/shop.engine-integration "completes a 2-night full-engine playthrough ...", 70 s). The two timeout rows are read alone, with nothing beside them, after the chain ends; no timeout is lengthened.

## 6:27 PM MT, Dec 6 — B1953 (6) and (3): the counts on 45389d12, the two timeouts alone; the own light's commit made and held back for the sheet

- Free disk 3049 MB. Heads on next19 and on every scratch of this section: b09bcdfe and 4f4646b9 are both in 81685149; no picture is in this section.
- MEASURED on the clean scratch 45389d128f162c8992ee2da6857e99622c4137cf (next19 81685149d621a5d33b1e02ed0f02d7c00887bc05 + 83a153ee, the own light as first built, the five rows as they were): tsc 0. The shop's files: 681 passed, 9 failed, 4 expected failures of 694, 405.89 s. The 4 expected: tests/shop.print "price" and "struck price in the grid"; tests/shop.paper "the cuts are of this tree's card ..." and "black print stands 4.5 to 1 ...". The 9 failed, by name: the five rows that read the card's material as they were then worded (tests/shop.draw3d "creates house card mesh ...", tests/shop.tier-switch "produces identical ?lamp=0 ...", tests/shop.pbr-and-budget "enforces ?lamp=0 emissive discipline ...", tests/shop.props-integration "verifies film vs rough parity ...", tests/shop.props3d.audit "audits all 18 mounted props ..."); three of tests/shop.card-rest ("the places the skin was read at stand ...", "no box of the lying card is under the right hand at the hands' rest ...", "the lying card's print from the seat ..."), which read the base: next19 lays the house card at [0.055, 0.29] and holds neither 0e33b7f5 nor ef33bb79 of the table's; one timeout, tests/shop.engine-integration "completes a 2-night full-engine playthrough ...", ended at 70.06 s. The three whole-night files: 23 of 23, 206.90 s. tests/talk*: 169 of 169, 407.57 s (tests/talk.siren's seed 3 row passes on this base). No pin moved.
- The timeout's cause, MEASURED: while that chain ran, this builder ran six more test runs and a tsc on the dev tree beside it (the faulty-tree reading of the section above). B1953 (3), read alone on the clean scratch 7ad5b56a with nothing beside it: tests/shop.engine-integration 4 of 4, its 2-night row 38.69 s; tests/shop.guard 2 of 2, 57.10 s for the file (its still-head row has a limit of 120 s). No timeout is lengthened.
- Made and not pushed: c273fefbb85a8fa226f1e1d76112baa16ca61034 (the own light on the material at 0.18, scaled by the lamp, none lying; the five rows reworded; the sixth row; the still tool's --eyes-only and --png). Its scratch: 7ad5b56a5190ec66cddbd0893394bdbb8216523e = 81685149 + c273fefb, merge clean. The scratch without the own light: e85759323a6a68d6b8a69002fcdf72daaaaf7045 = 81685149 + 3eca79b3. The sheet by lot (B1953, 4) is drawn from these two, clean.
- B1953 (5), STATED by the hands' builder 6:22 PM MT: the row is tests/hands.buycard "at every tick of hand.whole on seeds 1987, 2, 5 and 9 on which a hand rests and the house card lies on the table, no point of the card's face is hidden from his eyes by that hand, or under it", last commit a83dd19c on agent/blender-hands. It reads nothing of src/shop: it takes the house card's rectangle from the table's port (ThingShape.flatHalf) and lays points 5 mm apart over the whole rectangle; it knows no corner radius, so a rounded plate does not turn it unless its points are cut to the rounded outline, which he does not do without the lead's ruling. With the rectangle at (0.000, 0.281) he measured 1 and 1 points hidden, the two near corners, 0.60 mm deep. MEASURED here: that file is not in next19 81685149, and a83dd19c is not fetched on this machine, so the row was not run on the trial. Nothing of the corners is committed.

## 6:39 PM MT, Dec 6 — B1953 (4): the sheet's stills, with and without the own light, from two clean scratches on next19; a wrong count in the section above put right

- Free disk 3016 MB before these lines; 3034 MB before each of the two checkouts. Heads on both scratches: next19's (81685149 holds b09bcdfe and 4f4646b9). No picture is committed with this section.
- Put right: the section above says "six more test runs and a tsc" beside the chain on 45389d12. MEASURED from this builder's own commands: it was two test runs (one of five files, one of six) and a tsc.
- With the own light: 7ad5b56a5190ec66cddbd0893394bdbb8216523e (81685149 + c273fefb). Without: 050b725e4b8ba0cc00545f6e4d02ec041abdd371 (81685149 + a local commit that is the branch's tip with the still tool's --eyes-only and --png and nothing else, so both sides are drawn by one tool and kept lossless). Every run's summary names its commit with changes 0, errors none.
- MEASURED, rough, read lens, card in the hand, lamp on, core / all ink: with, tile 5.44 / 3.40, tab 4.77 / 3.09; without, tile 3.14 / 2.46, tab 2.78 / 2.24. Red at 250 or more on the card: 10 of 207,746 px on both (0.00%).
- MEASURED, film, the eyes' own still (2720 x 1530), with: tile 5.21 / 3.24, tab 4.57 / 3.05; red at 250 or more 0 of 120,120 px. Without: still drawing.
- MEASURED, the own light where it must be nothing, rough, the cut of the with still against the cut of the without still: the card lying on the felt from the eyes (240 x 150 px cut), 0 pixels differ; the card in the hand with the lamp out at the read lens (600 x 395 px cut), 0 pixels differ. In the hand with the lamp on the cuts differ by up to 51 levels.
- The bar is the core's 4.5 to 1; the all-ink numbers beside it are not the bar.

## 7:03 PM MT, Dec 6 — B1978 (1): c273fefb pushed; the chain on 7ad5b56a read twice, with one red of this builder's own clean tree named and its cause measured

- Free disk 3007 MB (3008 MB before the second run). Heads on the scratch: next19's (81685149 holds b09bcdfe and 4f4646b9). No picture is committed with this section; none comes from an older head.
- Pushed 6:48 PM MT by B1978 (1): 5f2cc15c87ddad490ab9469e081b2f934f5eea5e, the merge of c273fefbb85a8fa226f1e1d76112baa16ca61034 (the own light on the material, the five rows reworded, the sixth row, the still tool's --eyes-only and --png). A push is not a naming: the lead names it to the joiner.
- MEASURED on the clean scratch 7ad5b56a5190ec66cddbd0893394bdbb8216523e (81685149d621a5d33b1e02ed0f02d7c00887bc05 + c273fefb), nothing beside it, first run from 6:48 PM MT: tsc 0. The three whole-night files 23 of 23, 202.38 s. tests/talk* 169 of 169, 12 files, 384.79 s. The shop's files: 688 passed, 4 failed, 4 expected failures of 696, 381.59 s.
- The 4 failed, by name: three of tests/shop.card-rest ("the places the skin was read at stand ...", "no box of the lying card is under the right hand at the hands' rest ...", "the lying card's print from the seat ..."), the same three as on 45389d12, of the base's card place; and one new: tests/shop.paper "the own light is bounded (B1953): no more than 0.18 of the card's picture, and under 2% of the card in the hand shows red at 250 or more on both tiers".
- The new red's cause, MEASURED: "ENOENT: no such file or directory, open .../pipeline/look/bench/shop_paper/held.rough.png". This builder's clean tree is a sparse checkout that leaves out the bench's PNGs; the three cuts are in the commit (git ls-tree on c273fefb and on 7ad5b56a lists held.rough.png, held.film.png, lying.rough.png) and were not on that tree's disk. Nothing of the commit is at fault and nothing in the row was changed. The three folders' PNGs were added to that tree's sparse list (git status still prints nothing, HEAD still 7ad5b56a).
- What that says of earlier counts, MEASURED: on that same sparse tree the two expected failures of tests/shop.paper ("the cuts are of this tree's card ...", "black print stands 4.5 to 1 ...") were failing on the missing file, not on their numbers. With the cuts on disk they fail on their numbers (alone: 3 passed, 2 expected failures of 5; the cuts read 3.14 and 2.78 by the core against 4.5).
- MEASURED on the same clean scratch 7ad5b56a with the cuts on disk, nothing beside it, from 6:58 PM MT: the shop's files 689 passed, 3 failed, 4 expected failures of 696, 250.87 s. The 3 failed are the three of tests/shop.card-rest named above; no other. The 4 expected: tests/shop.print "price" and "struck price in the grid"; tests/shop.paper's two named above.
- Not yet committed: the paper's cuts drawn from 7ad5b56a (a new folder, the old one untouched) with tests/shop.paper's two rows turned from expected failures to plain rows; the 6 mm corners (B1978, 3), written and not yet run.
- The bar is the core's 4.5 to 1 on the tile and the unlit tab on both tiers; with the own light, core / all ink: rough 5.44 / 3.40 and 4.77 / 3.09, film 5.21 / 3.24 and 4.57 / 3.05. The all-ink numbers are not the bar.

## 7:14 PM MT, Dec 6 — B1991 (3) and (4): why the card in the hand is one flat value, with numbers; the prices' height at 25 px a degree; the paper's cuts pushed; the corners' commit made and in its chain

- Free disk 2982 MB (2991 MB before the checkout of the corners' scratch). Heads: next19's (81685149 holds b09bcdfe and 4f4646b9) on every clean scratch; no picture of this section shows a man's head and none comes from an older head.
- Pushed 7:04 PM MT: 56da0cc908548d5d5965432df28efabf8a26f022, the paper's cuts with the own light, drawn from clean 7ad5b56a, in a new folder pipeline/look/bench/shop_paper2/ (0.17 MB added; the folder pushed before is untouched), and tests/shop.paper's two cut rows turned from expected failures to plain rows. MEASURED on its clean scratch 234705b0 (81685149 + 56da0cc9): tests/shop.paper 5 of 5.
- B1991 (3), the cause of the flat ground, MEASURED 7:07 PM MT by a reading on the dev tree (the take shop.card.held stepped 330 ticks, the card's place and turn from the table's thing, the bulb from the room's lampPlaces, the cone from config/look.json; nothing committed of it): the card in the hand stands at [-0.075, 0.990, 0.470]; its printed face looks along [0.162, 0.337, 0.928], which is 70.3 degrees from straight up; the bulb is at [0, 1.61, 0], 0.782 m from the card's middle. The printed face is turned 106.0 degrees from the lamp at its middle (104.5 to 107.7 over its four corners): the lamp is behind the printed face, so the lamp's own light on it is 0 at every point of it. No shadow the lamp casts can show on a face the lamp does not light, so the thumb leaves none.
- The second cause, MEASURED by the same reading: the card's middle stands 37.6 degrees off the lamp's axis (35.0 to 41.5 over its corners). The live lamp's cone is 38 degrees with softness 0.22 (whole inside 29.64 degrees): the cone's share at the card's middle is 0.0095 of the lamp, 0 to 0.32 over its corners. A card turned to face the lamp at that place would take about 1% of it at its middle.
- What does light the card in the hand: the two sky lights (the lamp's bounce and the fill), which have no place, no falloff and no shadow, and the card's own light (0.18 of its picture). MEASURED from the rough read-lens stills' pixels: the ground at five places of the card (both low corners, the low middle, both top corners) is one colour, [124, 86, 47] without the own light and [163, 125, 84] with it: 0.111 and 0.231 in linear light, the same to three places at all five.
- The card lying, MEASURED by the same reading (dev tree's place [0.010, 0.7414, 0.290]): its face is turned 18.5 degrees from the lamp (15.6 to 23.0 over its corners), 18.5 degrees off the lamp's axis, cone's share 1, 0.915 m from the bulb. The lamp's own light on it, as cosine over distance squared: 1.13 at the middle, 1.04 to 1.19 over the corners. From the rough still's pixels the open card's ground reads 0.653 at its far side and 0.620 at its near side. So: the lying card is lit by the lamp itself, the card in the hand by the sky lights and its own light only; that is why the two do not read as one paper (0.11 or 0.23 against 0.63).
- Whose numbers these are, STATED: the card's place and turn in the grip come from the table's thing as the hands' grip sets it; the lamp's cone is config/look.json's (the light builder's, rule 9). The shop owns the card's material. No mend is made.
- B1991 (4), by this builder's own count on the rough read-lens still (25 px a degree at its middle, the card 0.4844 m from the eyes): the 1 of "$10" on the first tile is 12 rows of pixels high (rows 157 to 168 of the cut), its 0 is 11 rows, the $ with its bar 16. tests/shop.print computes the same: price 11.9 px capital and 2.7 px stroke, struck price in the grid 12.0, pen's price 12.9, tab 13.0. The seat's lens still (1280 x 720 at 70 degrees) has 8.97 px a degree at its middle, so the same price is 4.3 px high there by arithmetic. STATED: 25 px a degree is the config's reading number (config/showcase.json, captions.readingPixelsPerDegree). UNKNOWN: the headset itself.
- B1978 (3), made and not pushed: d7d4719cdde3312a5ad0f9bca7304bc7f4a34f54, the buy card's plate with round corners from one named number, HOUSE_CARD_CORNER_M = 0.006 in src/shop/draw3d.ts; houseCardOutline() makes the plate; onHouseCardPlate(x, z) says whether a point of the card's plane (metres from its middle) is a point of its face. Its scratch bc66cbba89dd3b1a2acd6085fd27cb1def6d74c9 = 81685149 + d7d4719c; its chain began 7:13 PM MT with nothing beside it.
- Row first, MEASURED 7:12 PM MT: tests/shop.corners reads the pixel at each of the four corners of the card lying open on the felt, from the eyes, on both tiers. On the square card's cuts (drawn clean from 7ad5b56a, kept in pipeline/look/bench/shop_corners/, 0.09 MB) its row fails with 8 of 8 points showing the card ("expected [ 'card 183,161,110', ... ] to deeply equal []"), and its other row with "expected +0 to be 6" (the cuts' corner in mm). Both are expected failures in d7d4719c until the cuts of that commit are drawn clean; the expected failures of the shop's files are then 6 and go back to 4 with the cuts.
- MEASURED by tests/shop.corners: of 1014 points 5 mm apart over the card's rectangle from its corner, the 6 mm round takes away 3 at each corner, 12 in all.
- A row of this builder's own reworded with the corners, by name: tests/shop.pbr-and-budget "verifies film/rough tier budget ..." read the box's count (12 triangles, 24 corners); it reads the round plate's, 108 triangles and 324 corners, made from the outline's 28 points, the same on both tiers, one draw as before.

## 7:43 PM MT, Dec 6 — B2014: the three commits named to the joiner; the round card's proofs pushed; the thumb's shade drawn as a trial and not committed

- Free disk 2950 MB. Heads: next19's (81685149 holds b09bcdfe and 4f4646b9) on every clean scratch; no picture of this section shows a man's head and none comes from an older head.
- Put right, a line of the 7:14 PM section: it said the expected failures "are then 6 and go back to 4". They are 4 on the corners' scratch bc66cbba (tests/shop.print "price" and "struck price in the grid"; tests/shop.corners' two) and go to 2 with the round card's proofs (tests/shop.print's two). The 2 is by the rows' names, not yet by a whole run of the shop's files on the proofs' scratch.
- Pushed 7:27 PM MT: 3de0d104, the merge of d7d4719cdde3312a5ad0f9bca7304bc7f4a34f54 (the 6 mm corners). MEASURED on its clean scratch bc66cbba89dd3b1a2acd6085fd27cb1def6d74c9 (81685149 + d7d4719c), nothing beside it: tsc 0; the shop's files 694 passed, 3 failed, 4 expected failures of 701, 256.06 s; tests/talk* 169 of 169, 340.64 s; the three whole-night files 23 of 23, 127.44 s. The 3 failed are the three of tests/shop.card-rest named in the sections above; no other.
- Pushed 7:36 PM MT: e0e66681960fdad7ce0147862b357cf0b803212e, the round card's proofs (0.09 MB added): pipeline/look/bench/shop_corners/round.json, square2.json, lying.round.rough.png, lying.round.film.png and their records, drawn from clean bc66cbba; tests/shop.corners reads round.json and square2.json and its two expected failures are plain rows. MEASURED on the clean scratch 7c9ac086a094fbbc1fff20b4b290df09f96d7118 (81685149 + e0e66681): tests/shop.corners, shop.paper, shop.pbr-and-budget and shop.draw3d 22 of 22. The whole chain on that scratch is not yet run.
- Why the points were found a second time, MEASURED: square.json's points (in d7d4719c) were found against a round still drawn on the dev tree. On the clean round still two of the film cut's eight points fell on the round edge's mixed pixels ([95,105,62] and [95,98,57], neither card nor felt by the row's 12-level measure). The measure was not loosened. The points were found anew from the two clean stills by one rule (within the corner's reach, a pixel that is card on the square cut and felt on the round cut, the one that changes most): six of eight are the same, two moved 2 px. square.json stands as pushed and no row reads it.
- MEASURED, the clean square still (7ad5b56a) against the clean round still (bc66cbba): 0 pixels differ outside the card's cut on both tiers. Pixels that are card on the square and felt on the round, per corner: rough 3 each; film 6, 5, 10, 13. Inside the card's face the two differ by up to 8 levels (rough, 697 of 4465 px) and 2 levels (film, 1038 of 19600 px); the cause is UNKNOWN (the picture may be sampled differently on the plate's new triangles).
- B2014 (2), done 7:35 and 7:41 PM MT: c273fefb, 56da0cc9, d7d4719c and e0e66681 named to the joiner, with the line that tests/shop.card-rest's three rows read 0 failed only on a base that holds the table's commits. The first, MEASURED from the row's own error on next19 ("expected [ 0.055, 0.29 ] to deeply equal [ 0.01, 0.29 ]"): 0e33b7f544f074d5e6b5d380e2e06267ea4d8728, which lays the card at (0.010, 0.29). The second is UNKNOWN: the table's builder STATES that one commit alone moves the card and names 990eb8ce56e7c135ad1c361862953ea5416a34ec as his own reading of the other. A scratch of next19 + 0e33b7f5 alone does not merge clean (four files of the table's), so 0 failed there is UNKNOWN by this builder's run.
- B2014 (3), the trial, drawn 7:39 PM MT and not committed: a shade in the card's own material (three places of the material's fragment program changed: three numbers declared, the ground multiplied, the own light multiplied; no light, no draw, no picture added), on only while a hand has the card in its grip, mirrored for the right hand. The thumb is a round-ended bar read from the rough read-lens still's skin outline (the hands' builder has not answered with his box): from 12 mm under the lower edge to 11.8 mm over it, 60 mm from the card's left edge, 10.5 mm half-thick; the shade is 0.35 at the skin's outline and falls to nothing 9 mm away. Along the lower edge from 18 to 108 mm a band 0.16 deep that falls to nothing 7 mm up.
- MEASURED, the trial's stills (rough, next19 + e0e66681 with the one file changed, the tool's --allow-changes; with against without): read lens 8461 px differ, all inside x 397 to 695, y 453 to 541 of the still (4948 by 8 levels or more, the most 35: [163,125,84] to [128,95,60]); the seat's lens 1179 px differ (630 by 8 or more). The print's core is the same with the shade and without it, since the shade lies in the band that carries no print: tile 5.44 (all ink 3.40), unlit tab 4.77 (all ink 3.10). The bar is the core's 4.5 to 1; the all-ink numbers are not the bar.
- Why no print lies under it, MEASURED by arithmetic from src/shop/card.ts: the shade reaches 31.3 mm up the face (0.25 of its height) and the band that carries no word, no plate and no price is 0.28 of its height (heldFingersBand). In the big view the picture's frame (0.06 to 0.42 of the width, down to 0.90 of the height) lies under part of it; that is a picture, not print. If print did lie under the full shade, by arithmetic the core would read 3.89 (tile) and 3.45 (tab), under the bar.
- The trial's cost: UNKNOWN against the 0.05 ms bar. This machine draws in software: one still of the held card took 6.87 s with and 6.90 s without at the read lens, which cannot resolve 0.05 ms. What is counted: no texture read, no draw call and no light added; three uniforms; about 25 sums a pixel of the card's face while held, and one test of two numbers a pixel when not held.
- What still differs from the plan: the shade is the same on every side of the thumb (a shadow would fall away from the light); its place is fixed on the card and does not follow the thumb's bones; the fingers behind the card cast nothing. The film stills of the trial are drawing.

## 8:14 PM MT, Dec 6 — B2025 (3): the two marks of tests/shop.print written by hand; the chain on the proofs' scratch and on the marks' scratch; the trial's sheets sent; a count of mine put right

- Free disk 2918 MB. Heads: next19's (81685149 holds b09bcdfe and 4f4646b9) on every clean scratch; no picture or number of this section comes from an older head.
- MEASURED 7:53 PM MT on the clean scratch 7c9ac086a094fbbc1fff20b4b290df09f96d7118 (81685149 + e0e66681), nothing beside it: tsc 0; the shop's files 696 passed, 3 failed, 2 expected failures of 701, 257.00 s. The 3 failed are the three of tests/shop.card-rest (the base's card place); the 2 expected are tests/shop.print's "price" and "struck price in the grid" against a still. The 2 written in the 7:43 PM section by the rows' names is now by the run. Sent to the joiner 7:54 PM MT.
- Pushed 7:59 PM MT by B2025 (3): 9db06e592dc6ee8034529335be75bf33aca311f0, tests/shop.print.test.ts alone. No row of the file chooses its mark when it runs. The two marks are it.fails written by hand, with the ruling's number and the two numbers that disagree in each name: "price: NOT MET (B2025): the measure agrees with the pixels of a still within 1 px; the measure reads 12 px high, the still 15 px (a stroke 3 px in both)" and "struck price in the grid: NOT MET (B2025): the measure agrees with the pixels of a still within 1 px; the measure reads 12 px high, the still 15 px". The tab's and the OWNED badge's rows and every row of the bar are plain rows with the names they had. One row added, which holds the names' numbers to what the measure reads.
- MEASURED on the clean scratch c832752d0ee8a5b68fa61e7db637d06ed4525c95 (81685149 + 9db06e59), nothing beside it: tsc 0; the shop's files 697 passed, 3 failed, 2 expected failures of 702, 258.50 s (the 3 are tests/shop.card-rest's three); tests/talk* 169 of 169, 12 files, 337.74 s; the three whole-night files 23 of 23, 130.18 s. Named to the joiner 8:00 PM MT.
- Put right, a count of the 7:14 PM section (B1991, 4): it said the 1 of "$10" is 12 rows of pixels high on the read-lens still. Recounted 7:50 PM MT on the clean read-lens still by the row's own rule (ink is a pixel under half the paper's light): the 1 is 15 rows high (rows 321 to 335 of the still), its nought 13, the $ 17. Under a quarter of the paper's light: 13, 11, 16. The 12 is reproduced by neither rule. 11.9 px is the figure's own height by the measure, without its outline. At the seat's lens (8.97 px a degree) 15 rows is 5.4 px by arithmetic.
- B2025 (5), STATED by the lead: the table's one commit that lays the card is 0e33b7f5; there is no second. When the table's builder names his three places' commit, the pin of tests/shop.card-rest moves in one commit on it.
- The trial (B2014, 3), drawn a second time 7:54 PM MT with the hands' builder's span for the edge, and not committed. His numbers, MEASURED by him on Node and mailed 7:45 PM MT: the thumb's box on the face x -44.7 to -23.2 mm and 27.8 mm up from the lower long edge, by the skeleton's 9.5 mm ball; the four fingers pass that edge from x -45.5 to 50.0 mm; fixed to 0.1 mm from 30 ticks after the hand takes the card; the right hand is the mirror in x. MEASURED from the rough read-lens still's skin: the same place across within 1 mm, the drawn skin's top 22.3 mm up, 5.5 mm under his ball's top. The trial keeps the drawn skin for the thumb and takes his span for the edge (49.5 to 145 mm from the card's left edge).
- MEASURED on the trial's stills (next19 + e0e66681 with the one file, --allow-changes), the print's core with the shade and without: rough tile 5.44 and 5.44, unlit tab 4.77 and 4.77 (all ink 3.40 and 3.10); film tile 5.21 and 5.21, unlit tab 4.56 and 4.56 (all ink 3.24 and 3.05). The bar is the core's 4.5 to 1; the all-ink numbers are not the bar. With against without: rough read lens 8885 px differ (5267 by 8 levels or more, the most 35), the seat's lens 1213 (670); film 5258 (2991, the most 35). With the trial's file in the tree: tsc 0 and tests/shop.draw3d, pbr-and-budget, tier-switch, paper and corners 26 of 26.
- The trial's cost against 0.05 ms a frame: UNKNOWN (this machine draws in software; a still of the held card took 6.87 s with and 6.90 s without).
- Two sheets by lot went to the lead with their keys in the mail, 8:00 and 8:06 PM MT (rough: read lens and seat's lens; film: the cut from the eyes' own still). No sheet and no still of the trial is in the repo.

## 8:25 PM MT, Dec 6 — B2045 taken; (4) the index's chain: the row seen failing, then passing, on a dev tree; not committed

Heads: my tip 8ccca6e16be6585e4c101c168f389e1da7293f27; scratch c832752d0ee8a5b68fa61e7db637d06ed4525c95 (next19 81685149d621a5d33b1e02ed0f02d7c00887bc05 + 9db06e592dc6ee8034529335be75bf33aca311f0), never pushed. No picture is new here. Free: 2893 MB.

- B2045 (5), MEASURED 8:15 PM on c832752d, clean, nothing beside: talk 169 of 169 (12 files) 337.74 s; the three whole-night files 23 of 23, 130.18 s; 0 expected failures in both.
- B2045 (4), the dev tree: c832752d with the three files of the hands' 3c9413ca1c695e89b2c8ec46413b092d6063c4f4 laid over it (src/hands/math.ts, src/hands/skeleton.ts, tests/hands.makers-alloc.test.ts; the two sources' parents equal next19's by blob hash, MEASURED). It is a dirty tree; every number of this section is a dev number and none is a count for the join.
- The row, tests/shop.touchtip-alloc.test.ts (new, 3 rows, unit project), counts with the hands' harness (arrays and objects made inside counted copies of src/hands/math.ts, src/hands/skeleton.ts and src/shop/touch.ts), over 400 calls of indexTipOf (200 seeded poses, both hands).
  - BEFORE (src/shop/touch.ts as at c832752d), MEASURED: the row "one call of indexTipOf makes no array and no object in the shop's touch, and 2 arrays in the hands' two files: the shown curls and the fingertip itself, and no point of a chain" fails in 400 of 400 calls: touch.ts 0 arrays and 0 objects, the hands' two files 7 arrays a call.
  - AFTER (indexTipOf hands fingerChain four kept points, a constant of the module), MEASURED: 3 of 3 pass; touch.ts 0 arrays and 0 objects, the hands' two files 2 arrays a call (shownCurls' answer and the tip that rot makes for toRoom). 7 to 2: the five that left are the chain's four points and their list.
  - Read, not held, MEASURED: objects made in the hands' two files by one call: 1 in 388 of the 400 calls; 46, 47 or 48 in the other 12 (4, 6, 2 calls). STATED by the hands' builder at 8:23 PM: it is thumbFreeAngles' answer, once for each thumbChain call; shownCurls tries up to 48 curls where the pads do not stand clear; thumbChain as a whole 0.53 MB over 7,200 ticks after 3c9413ca (his one reading); he leaves it unless ordered.
  - The other two rows: the fingertip given out is a new array on every call (a caller may keep it); the counted copy and the real module give handPoints' tip bit for bit.
  - On the dev tree with the change, MEASURED: tsc 0; the shop's stream 700 passed, 3 failed, 2 expected failures of 705 (702 and the 3 new rows), 244.42 s; the 3 failed are the same three names of tests/shop.card-rest as on c832752d; the 2 expected are the same two names of tests/shop.print.
- Why it is not a commit: on my branch and on next19 fingerChain takes three arguments, so the change does not compile there. A scratch merge of c832752d with 3c9413ca conflicts in tests/hands.twohand.test.ts (the hands' file; MEASURED by merge-tree). The commit waits for a base that holds 3c9413ca. The row and the change are kept outside the tree.
- MB over a night for the shop's part after the change: UNKNOWN (not measured by me; the 4.98 MB before is STATED by the hands' builder).
- The round card's stills against the square card's, inside the face (the cause I gave as UNKNOWN), MEASURED 8:17 PM: not a shift and not a stretch (the best fit moves under 0.003 px and takes away 13% of the squared difference rough, 6% film). The differences lie on thin lines of the print (the border's double line, tiles' borders, rows of type): rough up to 6 levels inside the face (8 near the edges), film about 1 level. The cause stays UNKNOWN.
- The thumb's shade: not committed; it waits for both readers (B2045, 2).
- Edits outside the shop's folders: none.

## 8:42 PM MT, Dec 6 — the thin-line difference comes with the plate's triangles; the shop's part of a night's garbage, by maker

Heads: my tip 3862ea74debdb4312f765d8e6fdf21877526c543; scratch c832752d0ee8a5b68fa61e7db637d06ed4525c95 (next19 81685149 + 9db06e59), never pushed. Stills named here: the box's from 7ad5b56a (clean), the round plate's from bc66cbba (clean), one dev still drawn now on c832752d with one line changed (not kept, not a proof). Free: 2882 MB.

- Sent to the lead at 8:33 PM: the answer to B2045 (the section above). Dev chain on the dev tree with the index's change, MEASURED after that section was written: talk 169 of 169, 321.90 s; the three whole-night files 23 of 23, 121.24 s; 0 expected failures in both. The tree is clean at c832752d again.
- The thin-line difference inside the face, round card against square card. The trial, MEASURED: the plate made by the round card's own path (the extruded outline) from the rectangle's four points alone, no round, the same picture laid by the same rule; rough tier, the lighter's two stills, against the box of 7ad5b56a.
  - From over the felt: 14 px differ, the most 1 level (the round plate against the box: 1,463 px, the most 118, the corners among them).
  - From the seat: 464 px differ, the most 6 levels, all inside the face, on upright lines of the print (the round plate against the box: 1,568 px, the most 144 with the corners).
  - Outside the card the stills are the same to the pixel in all of these (0 px).
  - So a plate of the same four corners, cut into other triangles, already moves the print's thin lines by up to 6 levels from the seat: the difference comes with the triangles the plate is cut into, not with the round. What in the drawer turns other triangles into another part of a pixel is UNKNOWN (not measured; this machine draws in software). Whether the headset's drawer does the same is UNKNOWN. Which of the two is nearer the print is UNKNOWN: neither was measured against the picture.
- The shop's part of a night's garbage, a probe (not kept, not a test): HeapProfiler sampling every 4096 bytes, collected objects counted, night.first seed 2, captions, autoplay, capture, 7,200 ticks (the recipe as the hands' commit 3c9413ca words it), on c832752d, which holds none of the hands' kept arrays. One reading, MEASURED: 2,273.80 MB in all; src/shop 70.12 MB; src/hands 425.33 MB.
  - By maker in src/shop, MB: getHouseCardLayout (card.ts) 15.05; syncWorld (engine.ts) 10.50; fingerOnCard (touch.ts) 10.47; settleTakingPayment (buying.ts) 6.65; the touch reader's read (touch.ts) 5.24; stepServeQueue (buying.ts) 4.30; hitTestHouseCardUv (card.ts) 3.95; cardPoseOfWorld (touch.ts) 2.83; stepTheTakeOff (engine.ts) 2.54; two unnamed makers in card.ts 2.51 and 1.04; computeServeGate (system.ts) 1.13; stepRecovery (comeback.ts) 0.79; the rest under 0.5 each.
  - The index's chain is not in these: it is made inside the hands' files and counted there (4.98 MB, STATED by the hands' builder).
  - A second way of loading the same night (the files turned one by one, not as one bundle) read 2,537.08 MB in all, src/shop 72.57, src/hands 438.37: one reading too; the sampling is by chance, so two readings differ.
- Edits outside the shop's folders: none.

## 8:54 PM MT, Dec 6 — B2068 taken; the thumb's shade with a direction, on a dev tree (nothing of it committed)

- Heads: tip before this note bb69bdec; every number below is from a dev tree on c832752d (next19 81685149 + 9db06e59) with changes, rough tier, the read lens' close still, 25 px a degree. No film still of the new shade yet. Free 2,854 MB (MEASURED).
- The lamp's side, read from the room's lamp (MEASURED, a script, not a row yet): bulb at rest (0, 1.61, 0) (src/scenes/room/layout.ts: rim 1.53 + 0.08, swing 0); the card held in the left hand in preset shop.card.held, 120 ticks after the grip: p (-0.075, 0.99, 0.47). The bulb in the card's own frame (x to the right, y out of the face, z toward the foot) is (0.1546, -0.2149, -0.7354) m: on the face 11.9 degrees to the RIGHT of straight up the page, and 16.0 degrees BEHIND the face's plane. So the lamp's side of the thumb is its right, past the tip is toward the lamp, and the side away is its left and down the page. The lamp does not light the face from the front: UNKNOWN whether a shade thrown on the face by a lamp behind it is the plan's meaning; the direction is the lamp's, the shade itself is drawn, not cast.
- Reach, by pixels that are darker than the same still without the shade by 3 levels or more, counted along the row 10 px above the card's foot (left, right) and up the thumb's middle column (past the tip) (MEASURED, /tmp script, one still each):
  - the trial the readers saw (same strength each side, 0.35): left 26 px, past the tip 21 px, right runs 134 px along the foot (the strip); 7,423 px darker. The readers' numbers were 23, 25, 21.
  - the bar moved 12 mm away from the lamp, strength 0.35 and 0.25: left 19, right 13, past the tip 0; 767 and 720 px. Right is 0.68 of left: NOT MET.
  - moved 14 mm, soft 8 mm, 0.28: left 24, right 16, tip 0; 912 px. 0.67: NOT MET.
  - moved 20 mm, soft 8 mm, 0.25: left 21, right 6, past the tip 0; 313 px darker, the most 23 levels. Right is 0.29 of left: MET on this one dev still.
- The border line beside the thumb, by my method (darkest row median of the line against the lightest row within 6 rows, 5 columns each side of the skin; mine reads 4.05 where the readers read 3.68 without the shade, so mine is about 1.1 times theirs; their method is UNKNOWN to me): without 4.05; the readers' trial left 3.13, right 3.04; 12 mm at 0.35 left 3.11, right 3.74; 12 mm at 0.25 left 3.43, right 3.84; 14 mm at 0.28 left 3.37, right 3.83; 20 mm at 0.25 left 3.97, right 4.05.
- The strip along the foot is taken out in all the new ones. The thumb's own skin carries no shade still: the skin is the hands' material, not mine.
- Not done: the row (tests/shop.thumbshade.test.ts), the commit, the film still, the cost against 0.05 ms (the page's builder's probe, UNKNOWN).
- The hit test's kept boxes (not ordered, held back; told to the lead 8:48 PM): before, 599 of 840 hit tests make 5 to 15 arrays and 4 to 12 objects; after, 840 of 840 make 0 arrays and 1 object; 40,016 answers, 0 differ; the night's probe src/shop 47.52 MB of 2,251.93 after, against 69.43 of 2,261.82 and 70.12 of 2,273.80 before (one reading each; sampling by chance). Not committed.
- The browser row for the card's canvas: not written. A new browser file needs a line in vite.config.ts, which is not mine; asked the lead 8:48 PM who adds it.
- Expected failures (it.fails) in the shop's stream: 2 (tests/shop.print price and struck price), unchanged. Edits outside the shop's folders: none.

## 9:16 PM MT, Dec 6 — B2068 (3) and B2045 (4) pushed on agent/hands-on-next20; B2078: the canvas row and the hit test's kept boxes

- Heads: counts from scratch merges on agent/hands-on-next20 1712449a (the hands' builder's name, 8:56 PM), clean trees: 555d5320 (+ 4233f431) and 5582ad31 (+ ba6d2178). Picture numbers of the thumb's shade are from DEV stills on c832752d with changes, rough tier only; none from a clean commit.
- Pushed 9:08 PM: 5d23fddf (the thumb's shade with a direction: src/shop/draw3d.ts + tests/shop.thumbshade.test.ts, 5 rows) and 4233f431 (indexTipOf into four kept points: src/shop/touch.ts + tests/shop.touchtip-alloc.test.ts, 3 rows). MEASURED on 555d5320: tsc 0; tests/shop.* 707 passed, 1 failed, 2 expected failures of 710, 188.00 s; tests/talk* 202 of 202, 214.68 s; the three whole-night files in one run 23 of 23, 83.83 s. The chain ran on the tip that holds both, not on 5d23fddf alone.
- The one failure is the base's (MEASURED): tests/shop.nomoney, "seed 93 of the thirteen nights: the lighter pressed on 26,131 is taken off by the guard on 31,706" (expected [] to equal one lighter). It fails the same way on 1712449a alone and on the join's next20 399243c1 alone (1 failed, 20 passed of 21 each), and passed on next19 81685149 + 9db06e59. Which commit between the two moved the night: UNKNOWN, not bisected; src/scenes/table (letgo.ts, things.ts, landing.ts, serve-places.json and others) differs between them. No pin moved. The three rows of tests/shop.card-rest pass on next20.
- The shade as committed: the thumb's bar moved 20 mm across the face away from the lamp (11.9 degrees to the right of straight up the page), 0.25 inside it, gone 8 mm outside it; the foot's strip out. The row by the material's own sum in TypeScript, not pixels: with the trial's numbers (0.35, 9 mm, nothing thrown) 2 of 5 fail (reach 7.7 mm on each of the three sides; border 2.98); as committed 5 of 5 (6.2 mm away, 0 on the lamp's side, 0 past the tip; border 3.33). One dev still's pixels: left 21 px, right 6, past the tip 0; border by my method 3.97 left, 4.05 right (without 4.05; the trial 3.13 and 3.04).
- NOT DONE for the shade: a film still; proofs from a clean commit; the sheet by a new lot; the cost against 0.05 ms (the page's builder's probe, UNKNOWN).
- The card's own canvas in the real browser (B2078, 1), MEASURED on a dev tree and again on the clean scratch (below): rough tier, canvas 512 by 337, the grid of Buy it again at 200 dollars, four plain prices of \$10. Rows of ink on the canvas, and px of a picture at 25 to a degree in the hand: the 1 is 11 rows, 11.7 to 12.0 px; the 0 is 11 rows, 11.7 to 12.0 px; the \$ is 14 rows, 14.9 to 15.3 px. The same drawing made once more differs from the card's canvas in 0 px. So the figures on the canvas stand with the measure of tests/shop.print (12) and not with the still's 15: the 3 px are not drawn on the canvas. Where they come from between the canvas and the still (the texture's filter, the tone curve, or how the still was counted): UNKNOWN.
  - How: window.vrPokerShop.canvas (src/shop/draw3d.ts, a tool, play never calls it) gives the canvas' pixels and the same drawing once more with each word kept; the row finds the plain prices by the words kept and counts rows holding a pixel under half the light of the lightest pixel of the word's box.
  - The row cannot be seen failing first: it mends nothing. Without the tool the page gives no canvas and the file throws.
- The hit test's kept boxes (B2078, 3): on the tip as it stood 3 of 4 rows fail (599 of 840 hit tests make 5 to 15 arrays and 4 to 12 objects). The lead's extra row: each of five things the layout reads (the card's view, its category, its selected thing, a thing's category written in the same list, two tabs' names swapped in the same list) changed in place between two hit tests on one card; the file and its counted copy give the new layout's answer, and for each a copy with that one key swapped for `true` gives the old answer (5 of 5 seen: buy for tile peanuts, tile lighter for tile darts, buy for tile peanuts, tile lighter for tile whiskey_bottle, tab Buy it again for tab Fun and games). Writing it showed my first key (which list, how long) would have given the old answer for a thing's category written in the same list; the key is by value now. After: 840 of 840 make 0 arrays and 1 object; 4 of 4 rows.
  - Not in the key: HOUSE_CARD_LAYOUT's own numbers (a constant of the file).
- Pushed 9:24 PM, three commits on 4233f431: 261df6d8 (vite.config.ts: one line, tests/shop.canvas.browser.test.ts in the browser list, before tests/room.shaders.test.ts so that it merges with the join's list without a conflict), dae2010a (the tool and the canvas row), ba6d2178 (the hit test's kept boxes and its 4 rows). MEASURED on the scratch 5582ad31 (1712449a + ba6d2178, merge-tree clean), clean tree before and after: tsc 0; tests/shop.* in the unit project 711 passed, 1 failed (the base's seed 93 of tests/shop.nomoney, as above), 2 expected failures of 714, 63 files, 192.56 s; tests/talk* 202 of 202, 213.94 s; the three whole-night files each alone: tests/table.dealjoin 5 of 5, 67.34 s; tests/shop.economy-stress 12 of 12, 78.28 s; tests/hands.playthrough 6 of 6, 46.21 s; tests/shop.canvas.browser.test.ts in the browser project 3 of 3, 22.80 s, the same numbers as on the dev tree. The chain ran on the tip that holds the three, not on each alone.
- Edits outside the shop's folders: vite.config.ts, one line, by the lead's B2078 (1). No other.
- Free 1,721 MB (MEASURED 9:12 PM).

## 9:33 PM MT, Dec 6 — B2087 (5): what seed 93's night does now; the nights where the guard still takes an order off; the canvas row's comment

- Free disk 2,404 MB (MEASURED; 1,720 before; old stills of earlier passes under /tmp removed, nothing in the repo). Heads: every number below is read on scratch 5582ad31 = the hands' 1712449a (the join's next20 399243c1 + the hands' 3de4376a) + this branch's ba6d2178, tree clean but for a probe file (a copy of tests/shop.nomoney's playNight, not kept). No picture drawn since f5c38f93.
- MEASURED, seed 93 (night.later, autoplay, a buy every 300 ticks from tick 30, the head still, list read): the lighter pressed on 26,131 is SERVED on tick 26,534 (403 ticks after its press). The night is over on tick 27,746, so tick 31,706 is never reached. 28 orders served, none left unserved, none by the guard. On next19 the same press was taken off by the guard on 31,706 (the row's pin).
- MEASURED, the nine seeds of the thirteen I can name (17, 18, 48, 51, 71, 93, 141, 166, 198; the other four seeds of that set: UNKNOWN, not found in the notes or the tests): by the guard 0. Left with buy.short: 18's hairspray (8,731 to 9,164), 141's ball (3,031 to 3,939), 166's ball (17,131 to 18,409), as pinned. The ten nights (seeds 1 to 10, the head looking round): by the guard 0; left with buy.short 9 (seed 1: 4, seed 2: 1, seed 6: 1, seed 7: 1, seed 9: 2); the file's rows for them pass (20 of its 21 rows pass on this tree).
- MEASURED, seeds 11 to 200, the head still, each to its end (190 nights, all over before tick 70,000; two runs side by side, 270.89 s and 275.74 s): the guard takes an order off in six nights:
  - seed 24: darts pressed 5,431, left 10,266, 0 dollars against 20, no event; plate TABLE'S FULL for 180 ticks then BUY; night over on 21,703; the one unserved order of the night.
  - seed 88: hairspray pressed 25,531, left 32,828, 120 dollars against 20; dice pressed 34,231, left 40,458, 0 against 10; three more left with buy.short; night over on 42,100.
  - seed 122: whiskey_bottle pressed 39,331, left 41,925, 0 against 20; three left with buy.short; over on 48,545.
  - seed 146: darts pressed 12,031, left 17,464, 0 against 20, with two buy.short events on that tick (the ball's and the quarters', which left by short on the same tick); over on 43,094.
  - seed 163: darts pressed 6,931, left 11,032, 0 against 20, no event; the one unserved order; over on 16,903.
  - seed 168: darts pressed 5,431, left 9,541, 0 against 20, no event; the one unserved order; over on 15,295.
  In all of them: plate TABLE'S FULL on the tick the order left and for 180 ticks, then BUY; apart 0.
- Not pinned yet: B2087 (5) says wait for the joiner's mover. The pick when it is named, unless the mover's mend brings 93's back: seed 88's hairspray (the player holds 120 dollars against a price of 20, so want of money is not in it), or seed 168's darts (the shortest night, one order). Whether these six stay after the mover is read: UNKNOWN.
- The canvas row's own comment now carries 11.7 to 12.0 px (the lead, 9:28 PM): three lines of comment in tests/shop.canvas.browser.test.ts, no row changed. MEASURED with it on 5582ad31's tree: tsc 0; the browser file 3 of 3 in 22.34 s.
- Expected failures 2 (tests/shop.print's two, B2025). Edits outside the shop's folders: none since 261df6d8's one line.

## 9:50 PM MT, Dec 6 — heartbeat: B2106 (2)'s rows written and read on 4a9d9ac8, not pushed yet; the shade's four stills drawn; disk

- Free disk 2,415 MB (MEASURED). The fetch of the join's 5502fde7 took 1,175 MB (2,332 to 1,157); the unused worktree wt-dev (an old dev tree at 9552f203, its files all on this branch; its diff kept under /tmp) was removed to get back over 2,000.
- STATED by the joiner (9:42 PM): the mover of seed 93's row is the join's merge 0680037f of the table's 1e041168; which of the table's commits, not read apart. STATED by the lead (B2106, 9:41 PM): do not wait; rows only, one commit over 4a9d9ac8's tree: seed 93 pins what the night gives now, the guard's case on seed 88's hairspray (with the two buy.short orders before it) and seed 168's darts.
- The rows are written (local commit a427eb42, tests/shop.nomoney.test.ts alone, 62 lines in, 12 out; playNight gains an optional tally of the served orders, the guard's count and the last tick). MEASURED on the join's 4a9d9ac8 + this branch's 7d6664bb with the file in the tree: tests/shop.nomoney 23 of 23 in 48.50 s. Seed 93: over on 27,746, 28 served, the lighter pressed 26,131 served 26,534, 0 unserved, 0 by the guard. Seed 88: hairspray 14,731 to 17,699 by buy.short (0 against 20), boombox 19,831 to 21,685 by buy.short (30 against 50), hairspray 25,531 to 32,828 by the guard (120 against 20). Seed 168: darts 5,431 to 9,541 by the guard (0 against 20). The guard's: no event, TABLE'S FULL 180 ticks, then BUY, apart 0.
- MEASURED on scratch 65497662 = 4a9d9ac8 + a427eb42, clean: tsc 1 (src/shop/touch.ts(146,163): Expected 3 arguments, but got 4); the shop's 63 files 713 passed, 1 failed, 2 expected failures of 716, 203.30 s. The one failed is tests/shop.touchtip-alloc's first row. Both are one thing: 4a9d9ac8 does not hold the hands' 1712449a (3de4376a), on which 4233f431 (indexTipOf's kept points) is laid, as named to the joiner at 9:09 PM. The same read on 4a9d9ac8 + a427eb42 + 1712449a + the table's f6183c21 (B2100, 4) is running; the rows are pushed when it is read.
- B2068 (3), the four stills, drawn from scratch 223877c8 = the hands' 1712449a + this branch's 7d6664bb, tree clean, 0 changes in each record: rough at the seat's lens and the read lens (25 px a degree), film from the eyes (364 s each, two at once), each with the shade and with VITE_SHOP_THUMB_SHADE=0 in the tool's environment. MEASURED from the rough read lens' two PNGs: the shade reaches 21 px on the side away from the lamp (the picture's left), 6 px on the lamp's side, 0 px past the tip, at 3 levels or more (313 px, the most 23 levels); the border beside the thumb, by my method, 3.97 on the left and 4.05 on the right (4.05 without); tile 5.44, tab 4.77 by the core's method. Film's measures and the sheet: not yet made.
- Expected failures 2. Edits outside the shop's folders: none new.

## 10:00 PM MT, Dec 6 — B2106 (2)'s rows pushed (63317c3f) and read whole; B2100 (4): none of the shop's rows moves with f6183c21; B2068 (3)'s proofs (a7177b8e)

- Free disk 2407 MB (MEASURED). Heads: the rows' whole read is on scratch e62ddcb7 = the join's 4a9d9ac8 + the rows (a427eb42, the same blob of tests/shop.nomoney.test.ts as the pushed 63317c3f) + the hands' 1712449a + the table's f6183c21, tree clean. The proofs are drawn from scratch 223877c8 = the hands' 1712449a + this branch's 7d6664bb, tree clean; no picture in shop_pass65 comes from an older head.
- MEASURED on e62ddcb7: tsc 0; the shop's 63 files 714 passed, 0 failed, 2 expected failures of 716, 184.98 s; tests/talk* 17 files 202 of 202, 204.45 s; the three whole-night files each alone: tests/table.dealjoin 5 of 5, 59.77 s; tests/shop.economy-stress 12 of 12, 70.41 s; tests/hands.playthrough 6 of 6, 45.29 s. Said plainly: the shade's measuring scripts and the sheet (Python, a few seconds each) ran beside the talk's files.
- 714 against the 711 of 5582ad31 by name: tests/shop.nomoney's seed 93 row now passes (it was the one failed), and the two rows of the guard's case are new (seed 88, seed 168). 711 passed + 1 failed + 2 expected = 714 rows then; 714 passed + 2 expected = 716 rows now.
- B2100 (4), MEASURED: on that merge with the table's f6183c21 no row of the shop's files fails; tests/shop.card-rest's rows pass. src/shop calls neither freePlaceNear nor letGoPlace (read by rg).
- STATED by the table's builder (9:57 PM): the mover of seed 93 is his 0d48c806 (the heap's stacks keep clear of things lying in the middle); in that night the darts now go to the floor on tick 24,906 and the lighter finds a place later; "the table did not gain a place". My row counts an order as served when it leaves the queue from sliding; it does not read where the thing came to lie. Whether the darts' order on the floor is to be read in a row of the shop's: the lead's word.
- B2068 (3), the proofs, a7177b8e, pipeline/look/bench/shop_pass65 (3.35 MB added, 2.68 MB of it PNG): folders p and q by lot, thumbshade.pixels.json (the key and every number), thumb.sheet.jpg (four rows, each pair in an order drawn by a new lot; the key in thumb.sheet.key.json), tools/. Each record names 223877c8 with 0 changes. The picture without the shade is the same commit drawn with VITE_SHOP_THUMB_SHADE=0 in the tool's environment (the record does not carry that; thumbshade.pixels.json does).
- MEASURED from the PNGs (tools/thumbshade.py; the lamp's side is the picture's right, 11.9 degrees right of straight up the page):
  - rough, read lens, 25 px a degree: reach away from the lamp 21 px, on the lamp's side 6 px, past the tip 0 px, counting px darker by 3 levels or more (288 px, the most 22 levels); at 1 level or more 25, 10, 0. The border beside the thumb 3.99 to 1 on the away side with the shade (4.05 without), 4.05 on the lamp's side (4.05 without).
  - film, the eyes' own still, cut: reach 14 px away, 0 px on the lamp's side, 0 px past the tip at 3 levels (95 px, the most 17); at 1 level 17, 5, 0. The border 3.49 with (3.55 without) on the away side, 3.56 (3.56) on the lamp's side.
  - Against B2068 (3)'s bars: the lamp's side and past the tip are at most half the away side on both tiers at both levels (6 of 21, 10 of 25, 0 of 14, 5 of 17); the border is over 3.0 on both by my reading. My film reading without the shade (3.55) is the number the readers gave for film before the trial (3.55); my rough one (4.05) is not theirs (3.68), so the readers' rough number with this shade is UNKNOWN.
  - The core's bar (4.5 to 1): rough tile 5.44, tab 4.77; film tile 5.21, tab 4.56; the same with and without. All-ink beside it, not the bar: rough tile 3.40, tab 3.10; film tile 3.24, tab 3.05.
  - Not read: the shade below the band's last row on film (the differing px reach 4 rows under it, on the card's rim); the headset; the shade's cost against 0.05 ms (the page's builder's probe, commit 5d23fddf).
- Expected failures 2 (tests/shop.print's two). Edits outside the shop's folders: none new.

## 10:11 PM MT, Dec 6 — the still's 3 px read; B2122 read; B2078 (4) syncWorld's row seen failing

- Heads: branch tip 4a2fe8c6; newest whole-test-clean code commit 63317c3f (MEASURED on the scratch e62ddcb7 = join's 4a9d9ac8 + this branch + hands' 1712449a + table's f6183c21). No picture or number in this note comes from an older head than that scratch.
- The still's 3 px (MEASURED, reported 10:06 PM): the 1 / 0 / $ of a plain $10. Canvas by the canvas row's count (sRGB values under half the lightest): 11 / 11 / 14 rows = 11.7 to 12.0 / 11.7 to 12.0 / 14.9 to 15.3 px. Canvas by the still's reading's count (linear light under half the paper; a trial edit of the row, restored, not committed): 13 / 11 / 15 rows. Still by the reading's count: 15 / 13 / 17. Still by the stricter count: 13 / 11 / 16. Cause in one line: 2 px of the 1 are on the canvas (pale top and foot rows of the typewriter 1 that the row's count does not take as ink), 1 px is the still's softening. Nothing changed; no mend before the lead's word.
- B2122 (2) read: nothing in tests/shop.nomoney changes before the table's builder's answer on the darts' bar.
- B2078 (4), syncWorld, row first. tests/shop.syncworld-alloc.test.ts written (the counting harness of tests/shop.hit-alloc on src/shop/engine.ts). MEASURED on the tip's engine.ts as it stands (scratch e62ddcb7 + the row's file only): 1,375 ticks of six buys and their serves: syncWorld made 22,075 arrays and 17,412 objects (16.05 and 12.66 a tick); 600 quiet ticks after (card up, six things bought, queue empty): 9,600 arrays and 7,200 objects, on 600 of 600 ticks. The row that wants 0 fails there; the row that loads a copy without the key fails there (the file holds no such test yet). The two rows that hold the world's values (a handed-out part is not written into; 56 changes, one to every value of every part) pass there.
- Not yet committed: the mend. Expected failures 2 (tests/shop.print price and struck price NOT MET), unchanged.
- Free disk: 2403 MB. Edits outside the shop's folders: none since 261df6d8 (vite.config.ts, one line).

## 10:33 PM MT, Dec 6 — syncWorld pushed (6244d1bf); the shop's files on the table's three places (051005be)

- Heads: tip 6244d1bf (code: src/shop/engine.ts + tests/shop.syncworld-alloc.test.ts), newest whole-test-clean code commit, MEASURED on the clean scratch 5885e2d5 (join's 4a9d9ac8 + 6244d1bf + hands' 1712449a + table's f6183c21): tsc 0; tests/shop.* 64 files, 718 passed, 0 failed, 2 expected, of 720, 233.34 s; tests/talk* 202 of 202, 212.67 s; alone: table.dealjoin 5 of 5 62.80 s, shop.economy-stress 12 of 12 70.70 s, hands.playthrough 6 of 6 46.58 s. Expected failures 2 (tests/shop.print price, struck price NOT MET).
- syncWorld (B2078, 4), MEASURED by tests/shop.syncworld-alloc: 600 quiet ticks (card up, six things bought, queue empty) made 9,600 arrays and 7,200 objects before, 0 and 0 after; 1,375 busy ticks 22,075 and 17,412 before, 115 and 233 after. 56 changes, one to every value of every part, each judged alone: all give the new value; a copy that keeps a record without looking leaves 30 old, a copy that keeps a list without looking 17, pinned by name. UNKNOWN: a night's MB after it.
- The table's 051005be (three places; named 10:20 PM), MEASURED on the clean scratch 0198ec0d (4a9d9ac8 + 6244d1bf + 1712449a + 051005be): tsc 0; tests/shop.* 706 passed, 12 failed, 2 expected, of 720, 219.28 s. On the clean scratch 8fbc72c7 (b6586141 in place of 051005be) tests/shop.nomoney + tests/shop.card-rest 29 of 29: the mover of the 12 is 051005be alone.
  - tests/shop.card-rest, 2: the place pin ([0, 0.281]; the row says [0.01, 0.29]); the print row (limit 1 in 100 against the card at [0.055, 0.29]).
  - tests/shop.nomoney, 10: seeds 18, 141, 166 and seed 2 of the ten (each in the plate's row and the ear's row), seed 93, seed 88.
- The moved nights played to their ends on 0198ec0d (a probe: a copy of the row's playNight in a test file of its own, deleted after; the tree was not clean while it ran, so these are readings, not proofs), head still unless said:
  - seed 93: over on 19,191 (was 27,746); 16 served (was 28); 1 unserved: hairspray pressed 13,231 leaves on 16,289 for want of dollars (0 against 20), plate NO MONEY 180 ticks then BUY, last G1.02 12,942; 0 by the guard; no lighter is ordered at 26,131 any more (the night is over); darts 931 to 1,165 and 11,731 to 15,380 served.
  - seed 18: over on 36,001; hairspray 8,731 leaves on 10,155 (was 9,164) with 10 against 20, last G1.02 3,613; then camera 13,531 to 16,412 (10 against 40; G1.02 13,842) and hairspray 24,931 to 31,574 (0 against 20; G1.02 24,790).
  - seed 141: over on 8,148, 11 served, none unserved (the ball's case is gone).
  - seed 166: ball 17,131 leaves on 18,356 (was 18,409), 0 against 10, last G1.02 12,738.
  - seed 2, the head looking round: over on 21,495, 20 served, none unserved (the hairspray's case is gone).
  - seed 88: over on 37,916, 34 served, none unserved, 0 by the guard (the two shorts and the guard's hairspray are gone).
  - standing as pinned: seeds 1, 6, 7, 9 (the ten) and 168 (darts 5,431 to 9,541 by the guard).
  - the guard on other nights now: seed 24 darts 5,431 to 10,266 (0 against 20); seed 146 darts 12,031 to 17,464 (0 against 20) and peanuts 44,131 to 47,660 (0 against 10); seed 163 darts 6,931 to 11,032 (0 against 20). No guard's case with dollars over the price among these.
  - seed 122: the probe's own check failed: quarters (order_23) leaves the queue on 22,329 unserved and is in neither of the engine's two lists (the guard's, want of dollars). UNKNOWN: why, and whether it was so before 051005be. To be read.
- tests/shop.card-rest at [0, 0.281], MEASURED from pixels of two rough stills drawn from the clean scratch 0198ec0d (1280 by 720, eyes, 30 degree lens aimed at the card, 0.54 mm a pixel; in /tmp, not committed; sha256 2c73e096… the hands' rest, 4d97f7f6… the still hand): the hands' rest: 0 of the card's 43,290 px under either hand's skin; nearest box 15.8 mm from the right hand (first tab's peanuts), 15.8 mm from the left. The still hand: 0 px; nearest box 27.5 mm (right), 28.5 mm (left).
- The lying card's print at [0, 0.281] (arithmetic of the row, px of a reading-test frame at 25 to a degree): least across 9.33 (9.23 at [0.055, 0.29]; 9.39 at [0.01, 0.29]); least up 5.40 (5.50; 5.50); a tag's type up 6.40 (6.51), a price's 6.13 (6.25). Most any print lost against [0.055, 0.29]: 1.96 in 100 across (beer's struck price), 2.40 in 100 up (bottle_rocket's price). The row's two limits (least within 1 in 1,000; none lost over 1 in 100) are NOT MET there, both. Not changed.
- Not pushed: the edit of tests/shop.card-rest (place pin, the strips now none, the reading's words); it needs 051005be under it. Free disk: 2401 MB. Edits outside the shop's folders: none.

## 10:48 PM MT, Dec 6 — the lead's B2146: 6244d1bf's line over next21; a fault in the settling; the reading still

- Heads: next21's tip 320f22a4 (fetched 10:41 PM; it holds the table's 051005be, the hands' df52744d, the talk's 25e017cc). Everything in this entry is from it; the entry above is from 0198ec0d (4a9d9ac8 + 051005be) and is not carried over: the nights are played again on 320f22a4.
- 6244d1bf's B446 line, MEASURED on the clean scratch c0837179 (320f22a4 + 6244d1bf, no conflict): tsc 0; tests/table.dealjoin alone 5 of 5, 55.73 s; tests/shop.economy-stress alone 12 of 12, 65.91 s; tests/hands.playthrough alone 6 of 6, 45.50 s. Named to the joiner 10:46 PM. UNKNOWN there: the shop's stream, the talk's files.
- A fault of the shop's own (found by the probe on seed 122, the head still, on 0198ec0d, MEASURED): the quarters' order goes to taking_payment on tick 22,328 with 20 dollars; on that tick he calls all in with the 20; on 22,329 the game has neither taken nor refused the spend; the order is dropped with buy.short; world.shop.short stays empty and the plate says BUY (B1537 (3) asks NO MONEY). Cause, read in the code: ShopEngine.settlePendingPayment (the system's settling before the tick's presses) did not keep the order for the plate; only the serve's own step did.
  - Row first: tests/shop.nomoney-settle (new, 7 rows: the three answers of the game, each settled before the presses and settled by the step). On the engine as it stood: 2 of 7 fail (neither taken nor refused, and refused, both settled before the presses: buy.short raised 1, the list names nothing, the plate BUY for 182 ticks). With the mend (7 lines in src/shop/engine.ts): 7 of 7. Not pushed yet: its chain on 320f22a4 is not run.
  - UNKNOWN: whether any night before 051005be reached it; the event's tick (buy.short is raised with the tick before the one the order leaves on when it leaves in that settling: read on seed 122, raised 22,328, left 22,329; not changed).
- The reading (B2146 (2)): a rough still of the lying card from the place of the eyes, the lens aimed at the card with 25 pixels to a degree at the middle (28.22 degrees over 720 px), take hand.before-draw frame 33, drawn from the clean scratch 68bd3d5f (320f22a4 + the mend), went to the three readers at 10:48 PM with the lead's question and no other word. The film still (2720 by 1530, the same 25 to a degree) is being drawn. Seen in the rough still, not measured: the ranking card's lines run up the picture, not across. Whether that is meant: UNKNOWN (the table's).
- Free disk: 1250 MB (the fetch of 320f22a4 took 1,140 MB). Edits outside the shop's folders: none.

## 11:04 PM MT, Dec 6 — the fault on seed 122 (row, mend), the probe of B2146 (3) / B2147 (3), the readers' two stills

Heads: the join's next21 013c84c5710ba20df214ca4ec0ee85aa6fde5235 (it holds the table's 051005be). Scratch merges, not pushed: 479c7d30 = 013c84c5 + eebf843a (the mend alone); 68bd3d5f = 320f22a4 + the mend's first copy (the two reading stills were drawn from it, 0 changes).

- MEASURED, the fault (B2147, 4): seed 122, the head still, the list read. The quarters' order goes to its payment on tick 22,328 with 20 dollars; he goes all in on that tick; on 22,329 the order is dropped and buy.short is raised, world.shop.short stays empty and the plate says BUY. Cause: `ShopEngine.settlePendingPayment` kept no record of the order for the plate. Row first: tests/shop.nomoney-settle, 7 rows, 2 of 7 fail on the engine as it stood (log /tmp/b2025/settle.tip.seen-failing.log); with 7 lines in src/shop/engine.ts 7 of 7. Not changed: the tick the event carries.
- MEASURED on the clean 479c7d30: tsc 0; the shop's stream 65 files, 727 rows: 713 passed, 12 failed, 2 expected failures. The 12 by name are the ten of tests/shop.nomoney (seeds 18, 141, 166, 2, 93, 88 on the plate; seeds 18, 141, 166, 2 by ear) and the two of tests/shop.card-rest (the places; the lying card's print): the rows 051005be moved, as named at 10:33 PM. tests/shop.nomoney-settle 7 of 7 in that stream. The talk's files and the three nights on 479c7d30: not run (stopped when B2147 made it one commit).
- MEASURED, the probe (a tree that held the probe file: readings, not proofs), the list read, on 479c7d30: 240 whole nights. Head still: every seed from 11 to 200 (190 nights). Head looking round: seeds 1 to 10 and forty further (11 to 16, 19 to 23, 25 to 47, 49, 50, 52 to 55). None threw.
  - seed 93: over on 19,191; 16 served; 0 by the guard; one unserved, the hairspray 13,231 to 16,289, 0 against 20, NO MONEY 180 then BUY; the darts pressed on 931 and 11,731 served on 1,165 and 15,380.
  - seed 18: hairspray 8,731 to 10,155 (10 against 20; last G1.02 3,613). seed 166: ball 17,131 to 18,356 (0 against 10; last G1.02 12,738).
  - seed 141 and seed 2 (head looking round): no order leaves unserved. Their cases are held by seed 41, head still (ball 6,031 to 7,268, 0 against 10, last G1.02 2,809) and seed 22, head looking round (flare 2,431 to 4,153, 0 against 20; hairspray 7,531 to 10,707, 10 against 20; last G1.02 2,796).
  - seed 88: no order leaves unserved (over on 37,916, 34 served). The guard takes an order off in six of the 190 head-still nights (23, 24, 122, 146, 163, 168; seven orders) and holds 0 dollars each time; in the 50 nights with the head looking round he takes none off. The case "the guard takes an order off while the player holds its price and more" has NO NIGHT among these 240.
- STATED by readers A and C (both say they are not fresh eyes) on the two stills of the lying card at 25 px a degree (rough 1280 by 720; a 1280 by 720 cut of the film still's middle): no tile carries a name; the prices of tiles 1, 3, 5, 6 read as $10; tile 2 "$15" read, its second figure read by one of the two; tile 4's first figure not read; no strike line seen; digits 4 to 5 px high with strokes of 1 px. The lead's B2147 (5): NOT MET, a row of the shop's.
- UNKNOWN: the headset; whether any night before 051005be reached the settle fault.

## 11:38 PM MT, Dec 6 — the lying card's sale tiles (B2147, 5): the mend tried, from a tree with changes (no proof)

- Chosen: larger figures on the sale tiles. Both figures of a tile that carries a struck price at 1.4 times a plain price's size (the pen's 1.04 of that), the tile's picture ending higher over them; a price alone keeps 0.0315 of the card's width (B1871).
- MEASURED (tests/shop.card-layout's canvas, which counts widths by its own estimate): at 1.5 the pen's figure of the flare's tile (the tab of seven, four to a row) is pressed from 50 to 49 px on the film canvas, at 1.45 from 49 to 48; at 1.4 no figure of the eight sale tiles is pressed, at both canvas sizes. Hence 1.4.
- MEASURED on a try still of the card in the hand (rough, 25 px a degree, tree with the change): the 1 of the struck "$15" is 19 px high on tab 1's second tile and 19 on the flare's tile of the tab of seven (rows 316 to 334 both; under half the paper's light); tests/shop.print's measure reads 17.
- MEASURED: the new row of tests/shop.card-layout fails on the tip's drawer ([32, 33] against [45, 47], film canvas, whiskey) and passes with the change; shop's stream on the tree with the change, before tests/shop.print's two numbers were set again: 730 rows, 726 passed, 2 failed (tests/shop.card-rest's print row, red before; tests/shop.print's row of the two numbers, 17 against 12), 2 expected.
- By my own eye, which is not fresh, on a try still of the lying card at own size times 4: "$15 $20" and "$8 $10" read; no strike seen (its width is unchanged: 0.067 of the type, B1845, 4). UNKNOWN: a fresh eye.
- Not changed: tests/shop.card-rest (its print row stays red; its model takes a struck price at 0.88 of a price on every tile, which no grid tile carries).

## 11:49 PM MT, Dec 6 — the sale tiles: the figures' commit read on a scratch, the strike of B2190 (1) begun

- The figures' commit (d7022eab, not pushed yet) on scratch b90f0aa1 = next21's 44612915 + d7022eab, tree clean: MEASURED tsc 0; shop's stream 730 rows: 727 passed, 1 failed (tests/shop.card-rest's print row, red before, by name), 2 expected failures (tests/shop.print: price; struck price in the grid). The talk's files and the three nights were stopped when B2190 came (11:44 PM): they are read on the commit that holds the strike.
- MEASURED on the stills drawn from that clean scratch (rough, 25 px a degree): the lying card's struck "$15" 1 and "$8" 8 each 7 rows high, the pen's 2 of "$20" and 1 of "$10" 7 rows; the card in the hand: the 1 of the struck "$15" 19 rows against the crop of both figures (18 against a crop of the 1 alone); tests/shop.print's measure 17.
- B2190 (1), tries from a tree with changes (no proof), rough still of the lying card: the strike at 0.13 of the type, beneath the ink, ends 0.18 of the type past the figure. Run from the digits' foot at the left to their head at the right (the line of B1845, 4) it crosses the 8's upper opening and the 8 does not show two openings by my eye; run nearly level under the digits' middle (0.41 of the digits' height at the figure's left edge, 0.55 at its right) it passes under the 8's waist (ink from 0.443 to 0.579 of its height in the typewriter's face, read on the file's glyph drawn 1,000 px) and the 8 shows two openings by my eye, which is not fresh. Rows next, first.

## 12:01 AM MT, Dec 7 — the strike of B2190 (1): two commits built (not pushed yet), stills from a clean scratch read

Heads: the join's next21 4461291513925f505bf6ab0339bb0d0e0a54a1a6. Scratch, not pushed: 68bb6ae65daf72529963c1511c2e256e1e061fc8 = 44612915 + 0fb27173 (0fb27173 follows e30a92cb, the figures at 1.4; both wait for the chain on that scratch before they are pushed).

- Built: on a sale tile of the grid the strike is drawn in the pen's colour at 0.13 of the type's size, before the struck figure's outline and fill, its ends 0.18 of the type past the figure on both sides. It does NOT run from the digits' foot to their head: it rises from 0.41 of the digits' height at the left to 0.55 at the right. Cause, MEASURED by the new row on a copy of the drawer with the line from 0 to 1: the 8's upper opening keeps 0.198 of its height clear of the strike (the row asks 0.85). The opened tile keeps its strike of B1845 (4): 0.067, over the ink, foot to head.
- MEASURED, rows first: the three new rows of tests/shop.print fail 3 of 3 on the drawer as it stood (width 0.067; 0.66 px thick from the seat; the 8's upper opening 0.59 clear) and 2 of 3 on the copy from 0 to 1; with the change tests/shop.print 29 passed and 2 expected failures, tests/shop.card-layout 13 of 13, tsc 0 (a tree with changes; the chain on the clean scratch runs now).
- MEASURED on the two stills of the lying card drawn from the clean scratch 68bb6ae6 (0 changes; rough 1280 by 720 at 25 px a degree; a 1280 by 720 cut of the film still's middle), single pixels as parts of the paper's light, figure's columns set by hand from a map of each crop:
  - rough: the strike stands 4 px left and 3 px right of the struck "$15" (darkest there 0.09 and 0.31 of the paper's light: 6.4 and 2.8 to 1), 4 and 4 px past the struck "$8" (0.35 and 0.26: 2.5 and 3.2 to 1). The 8: 7 rows high; lightest pixel of its upper opening 0.85 of the paper's, of its lower 0.95; its darkest 0.01.
  - film cut: 4 and 1 px past the "$15" (0.30 and 0.58: 2.8 and 1.6 to 1), 4 and 2 px past the "$8" (0.22 and 0.56: 3.6 and 1.7 to 1). The 8: upper opening's lightest pixel 0.56 of the paper's, lower 0.70; its darkest 0.04.
- What still differs from the plan: the right ends on the film cut are under 2 to 1; the strike's line is not the one of B1845 (4). UNKNOWN: a fresh eye on either still; the headset.
- Free disk: 1,144 MB. Edits outside the shop's folders: none.

## 12:11 AM MT, Dec 7 — the figures and the strike pushed (03857755), the chain on the clean scratch, the proofs of shop_pass66

Heads: the join's next21 4461291513925f505bf6ab0339bb0d0e0a54a1a6; scratch 68bb6ae65daf72529963c1511c2e256e1e061fc8 = 44612915 + 0fb27173 (not pushed; every proof of shop_pass66 names it with 0 changes). Pushed 12:09 AM: 03857755, a merge of the notes 60b9f85f and the code e30a92cb + 0fb27173.
A correction: the heading before this one says 12:01 AM; the clock read 11:59 PM, Dec 6, when it was written.

- MEASURED on the clean scratch: tsc 0; the shop's stream 65 files, 733 rows: 730 passed, 1 failed, 2 expected failures (tests/shop.print: the price; the struck price in the grid). The one failed, by name: tests/shop.card-rest "the lying card's print from the seat ... no print lost more than 1 in 100" (Buy it again: tile 4 beer, struck price, 0.0196 against 0.01), red before (B2190, 2); its model takes a struck price at 0.88 of a price on every tile. No limit moved, no reference taken anew.
- MEASURED there: tests/talk* 21 files, 217 of 217 (199.98 s); table.dealjoin 5 of 5 (57.82 s); shop.economy-stress 12 of 12 (71.23 s); hands.playthrough 6 of 6 (45.74 s), each alone; tests/shop.canvas.browser 3 of 3.
- The count's names (git diff b712d28f 0fb27173 -- tests): four rows new (tests/shop.card-layout: the sale tile's two figures at 1.4; tests/shop.print: the three of "the strike on a sale tile of the grid, from the seat, on the card where it lies (B2190, 1)"), none removed, three renamed (the struck price's expected failure, 17 and 19; the row of the two numbers, 12 and 17; the strike of B1845 (4), now "on the opened tile"). 729 on b712d28f is by subtraction, not by a run.
- MEASURED by the rows (sums on the layout, the least of the sixteen: eight sale tiles on both tiers' canvases, the lying card from the seat at 25 px a degree): the strike 1.17 px thick; its ends 2.75 px past the figure on each side; 2.14 px from its right end to the pen's figure; clear of the strike's band: the 8's openings 0.86 and 0.92 of their height, the 4's 0.62.
- shop_pass66 (16 files, 5.65 MB, of which PNG 4.30 MB in three files whose pixels are read; the others JPEG q90 4:4:4): the lying card rough and film (the film still as JPEG, a 1280 by 720 cut of its middle as PNG), the card in the hand on its three tabs (rough, 25 px a degree). The pixel reads of 11:59 PM stand beside the two lying stills (.pixels.json). The card in the hand: the 1 of the struck "$15" 19 rows (316 to 334) against the crop of both figures, 18 against a crop of the 1 alone; the measure 17.
- What still differs from the plan: the strike is not the foot-to-head line (0.41 to 0.55 of the digits' height; cause in the entry before); on the film cut its right ends are 1.6 and 1.7 to 1 against the paper and the 8's upper opening's lightest pixel is 0.56 of the paper's light. UNKNOWN: a fresh eye; the headset.
- Free disk: 1140 MB. Edits outside the shop's folders: none.

## 12:19 AM MT, Dec 7 — B2235; fingerOnCard's rows seen failing; the print row's model read with the drawer's sizes (two commits built, not pushed, the chain to come)

- STATED by the lead (B2235, 12:15 AM): the rising strike and the figures at 1.4 stand until fresh readers have read the stills; tests/shop.card-rest's print row takes each tile's sizes from the drawer, both bars stand; the card moves once more (the table's builder, to (0.000, 0.288)) and the pins and the row's reference follow that one move.
- fingerOnCard (B2078, 4), row first: tests/shop.finger-alloc.test.ts, 4 rows, MEASURED failing 4 of 4 on the file as it stood (/tmp log; the third because the text its two copies are cut from is not there yet). By the counting harness, one call with a hand to read: touch.ts 2 arrays and 3 objects, the hands' two files 5 arrays (touch.ts 1 array beside the face; 0 arrays, 2 objects and 0 with no hand). With the change (a tree with changes): touch.ts 0 and 0, the hands' files 1 array (the shown curls); one read of the reader with both fingertips over the face: touch.ts 15 arrays and 9 objects, the hands' files 15 arrays before; 11 and 3, and 7 after. 4 of 4 pass; tests/shop.touchtip-alloc, touchtip, cardhands, hit-alloc pass beside it (24 rows in the five files); tsc 0.
- Still made on a read, not touched: the hit test's answer (1 object in src/shop/card.ts where a fingertip is over the face, held at 1 by tests/shop.hit-alloc); the reader's own 11 arrays and 3 objects (the presses, the card's pose and its place before, the face's normal, the list of fingers, what was seen); the hands' shown curls.
- The print row's model (B2235, 2), a tree with changes: each tile's figures at the drawer's sizes (a price alone 0.0315 of the card's width; on the eight sale tiles the struck price at 1.4 of that and the pen's at 1.04 of the struck; the pen's 1.04 is now a named number of the drawer, PEN_OF_TYPE, the same number). MEASURED: 35 prints (9 tags, 10 prices, 8 struck, 8 pen's) where there were 45. The least print where the card lies: 10.60 px across, 6.13 px up (was 9.39 and 5.50 with a struck price at 0.88 on every tile); where it lay before: 10.49 and 6.25 (was 9.23 and 5.50). The held card: struck 23.9 and 24.0, pen's 24.9 and 24.9 (struck was 15.0 and 15.1).
- The row is STILL RED with the mended model, MEASURED: the beer's tile lost 1.96 in 100 across (the same number as before: what a print loses by a move is the same for every size of type in its box), another print 2.40 in 100 up, and the least print up the card is 6.13 px against 6.25 before (over 1 in 1,000). No bar moved; the place the row holds the card to is not changed until the table's move comes.
- Free disk: 1134 MB. Edits outside the shop's folders: none.

## 12:33 AM MT, Dec 7 — the chain on 5a58508a and e0a38bdd; the hit test's answer, row first, in work

- Heads drawn from: the join's next21 44612915; scratch 76978681cd304d055aa91c19a72b6e55024d9676 = 44612915 + e0a38bdd, 0 changes.
- MEASURED on that scratch: tsc 0. Shop's stream 66 files, 737 rows: 734 passed, 1 failed (tests/shop.card-rest, "the lying card's print from the seat ... no print lost more than 1 in 100"; it names "Buy it again: tile 4 beer, pen's price", 0.0196 against 0.01), 2 expected failures (tests/shop.print: the price; the struck price in the grid). tests/talk* 21 files, 217 of 217, 198.51 s. tests/table.dealjoin 5 of 5, 60.92 s; tests/shop.economy-stress 12 of 12, 72.15 s; tests/hands.playthrough 6 of 6, 45.73 s. tests/shop.canvas.browser 3 of 3.
- The count's names: 733 to 737 by the four rows of tests/shop.finger-alloc; none removed; one row of tests/shop.touchtip-alloc renamed ("the fingertip is a new array each call where none is handed to it, and the earlier ones stand").
- Pushed 12:30 AM: e0a38bdd. The joiner told 12:31 AM; the lead told 12:32 AM.
- In work, a tree with changes: the hit test's answer. Row first: tests/shop.hit-alloc, its first row asking 0 arrays and 0 objects and its third row asking the same answer again for the same region, frozen, and one kept answer for nothing. MEASURED on the file as it stood: 2 of 4 fail (0 arrays and 1 object in 840 of 840 hit tests; the answer is another object each time). Log /tmp/b2025/c5/row.tip.seen-failing.log.
- Free disk: 1129 MB. Edits outside the shop's folders: none.

## 12:59 AM MT, Dec 7 — the hit test's answer pushed; the night's MB read; B2256 taken up: the nought, rows first

- Heads drawn from: next21 44612915; scratch cb1ac575727a93c0e5f5599d8e3a5e3a68c779e3 = 44612915 + e79d342c, 0 changes.
- e79d342c (the hit test's answer kept with its region) pushed 12:45 AM. MEASURED on cb1ac575: tsc 0; shop's stream 66 files, 737 rows: 734 passed, 1 failed (tests/shop.card-rest's print row), 2 expected failures (tests/shop.print: the price; the struck price in the grid); tests/talk* 217 of 217, 193.87 s; tests/table.dealjoin 5 of 5, 59.36 s; tests/shop.economy-stress 12 of 12, 72.03 s; tests/hands.playthrough 6 of 6, 46.44 s; tests/shop.canvas.browser 3 of 3. Count's names: 737 as before; two rows of tests/shop.hit-alloc renamed.
- The night's MB, a probe (not kept, not a test; the recipe of the 8:48 PM entry), one reading on cb1ac575, MEASURED: 472.74 MB in all; src/shop 29.66; src/hands 48.36. By maker in src/shop: settleTakingPayment 6.64; stepServeQueue 4.66; the touch reader's read 4.11; cardPoseOfWorld 3.09; fingerOnCard 2.92 (the counting row reads 0 made in touch.ts there; what the sampler lays to it is UNKNOWN); stepTheTakeOff 2.61; computeServeGate 1.05; netAvailableDollars 0.94; stepRecovery 0.77; the rest under 0.5 each.
- STATED by the table's builder (12:34 AM): house card (0.000, 0.281) to (0.005, 0.286), ashtray (-0.163, 0.184) to (-0.152, 0.182); no commit named yet. STATED by the lead's B2256 (1): that pair is the one to take.
- B2256 (3), the nought, a tree with changes. Rows first, MEASURED failing on the file as it stood: tests/shop.print, a new row, 110 of 110 typed noughts thinner than the stem beside them (sides 1.60 to 2.38 px in the hand against 2.71 to 4.03); tests/shop.canvas.browser, two new rows on the rough still of the lying card from the seat (the page draws it: hand.before-draw, frame 33, 1280 by 720, 28.22 degrees), the nought's darkest px against the paper 3.8, 7.1, 4.4, 4.4 to 1 where its one reads 7.0, 10.2, 6.6, 9.5 (0.54, 0.70, 0.67, 0.47 of it; the bar is 0.8).
- With each nought drawn once more on its own, 1.224 times as wide with an outline of 0.036 of the type's size (sides 0.159, the 1's stem; inside 0.196, the face's own): tests/shop.print's row passes (sides 2.71 to 4.03 px, inside 3.34 to 4.97 px as before); on the still the nought reads 11.6, 10.9, 10.2, 10.1 to 1 where its one reads 10.5, 10.2, 6.6, 10.1 (1.11, 1.07, 1.55, 1.00 of it). The one's own number rose in the first price (7.0 to 10.5): its box may hold the edge of the wider nought's left side. Shop's stream on that tree: 738 rows: 735 passed, 1 failed (the print row of tests/shop.card-rest), 2 expected failures.
- Nine of the shop's test files whose canvas kept no widening are given one (scale), as the canvas has it: tests/shop.card-layout (it carries the widening to the place of what is drawn), and tests/shop.draw3d, edge-cases, flow3d, hitmap, interaction3d, navigation, props-integration, props3d.audit (a call kept, as their rotate is).
- Free disk: 1112 MB. Edits outside the shop's folders: none.

## 1:15 AM MT, Dec 7 — the nought pushed (3e3859c9); its stills from the clean scratch 00fc5e9a (shop_pass67)

- Heads drawn from: next21 44612915; scratch 00fc5e9a6996accd7b8e898a60378fe9aac4fac4 = 44612915 + 3e3859c9, 0 changes. No picture or number of this entry comes from an older head, but the "before" column, which is read on the stills of shop_pass66 (scratch 68bb6ae6).
- MEASURED on 00fc5e9a: tsc 0; shop's stream 66 files, 738 rows: 735 passed, 1 failed (tests/shop.card-rest's print row: tile 4 beer, pen's price 0.0196 against 0.01), 2 expected failures (tests/shop.print: the price; the struck price in the grid); 737 to 738 by one new row of tests/shop.print (the typed nought's sides); tests/talk* 217 of 217, 195.41 s; tests/table.dealjoin 5 of 5, 58.72 s; tests/shop.economy-stress 12 of 12, 72.18 s; tests/hands.playthrough 6 of 6, 46.71 s; tests/shop.canvas.browser 5 of 5 (3 to 5 by the two rows on the rough still).
- shop_pass67: the lying card from the seat, hand.before-draw frame 33, 25 px to a degree at the middle: the rough still (PNG, pixels read), the film still (JPEG q90) and its middle cut 1280 by 720 (PNG, pixels read). Each with its record (commit 00fc5e9a, 0 changes). 3.89 MB added, 3.01 MB of it PNG.
- MEASURED by pixels on those files (.pixels.json beside each; columns of the 1 and the 0 set by hand from a map of each crop; contrast (paper + 0.05) / (darkest + 0.05)), the four plain prices of the first tab, the 1 then the 0, and the 0's as a part of the 1's:
  - rough: 7.2 and 11.1 (1.54); 9.2 and 11.2 (1.21); 9.0 and 10.2 (1.13); 9.4 and 9.7 (1.03). The same read on shop_pass66's rough still: 7.3 and 4.4 (0.60); 9.3 and 6.0 (0.64); 9.0 and 4.0 (0.45); 9.4 and 4.8 (0.51).
  - film cut: 2.9 and 3.2 (1.11); 3.6 and 2.9 (0.79); 2.8 and 2.9 (1.05); 2.9 and 3.1 (1.06). The same read on shop_pass66's film cut: 2.9 and 1.6 (0.54); 3.6 and 1.7 (0.48); 2.8 and 1.5 (0.54); 2.9 and 1.6 (0.55).
  - the nought's inside, its lightest px as a part of the paper's: rough 0.93, 0.99, 0.93, 1.01 (shop_pass66: 0.96, 0.98, 0.96, 1.01); film cut 0.86, 0.87, 0.90, 0.93 (shop_pass66: 0.90, 0.90, 0.92, 0.95).
- What still differs from the order: B2256 (3)'s bar (0.8) is named for the rough still; on the film cut the third tile's nought reads 0.79 of its one. On film every figure is 2.8 to 3.6 to 1 where rough reads 7.2 to 11.2 to 1 (the lens's and the light's, B2245; not the shop's to mend by B1953 (1) and B2147 (5)). The browser row's own boxes are a room of the type wide, so the first price's one reads 10.5 to 1 there with the nought's left side in its box; by hand-set columns it reads 7.2.
- UNKNOWN: what a fresh reader names the price as now; the headset.
- STATED by the lead (B2273, B2274, B2278, 1:02 to 1:13 AM): the table's place is not settled; nothing for the shop's builder before the table's next commit.
- Free disk: 1097 MB. Edits outside the shop's folders: none.

## 1:30 AM MT, Dec 7 — B2256 (3), the strike and the struck 8's waist: the row seen failing, six lines read on the rough still

- Heads drawn from: next21 44612915; scratch 00fc5e9a = 44612915 + 3e3859c9. Everything below is from that scratch with changes in the tree (not proofs), but the line "as it stood", which is shop_pass67's rough still (0 changes).
- The row first, MEASURED failing on the file as it stood (tests/shop.print, a new row: the strike's band does not lie on the waist of a struck 8; at the 8's middle it stands clear of the waist's ink, and the opening under the waist is whole): the band's nearer edge to the waist -0.158 of the 8's height (it lies on it).
- The face's 8, MEASURED on src/shop/type/Lekton-Bold.ttf at 1000 px: 0.653 of the type's size high, 0.427 wide; ink at its middle column 0 to 0.136, 0.443 to 0.579 (the waist), 0.867 to 1 of its height; the upper opening 0.198 of the type's size wide. The band (0.13 of the type's size, B2190 (1)) is 0.20 of the 8's height; the upper opening is 0.288 of it.
- Six lines read on a rough still of the lying card from the seat (1280 by 720, 25 px to a degree; the struck 8 is six px high there, rows 379 to 384, its upper opening one px row, 380, its lower one px row, 383). The lightest px of the upper opening and of the lower one, as parts of the paper's light, MEASURED:
  - as it stood, 0.41 to 0.55 of the digits' height (on the waist): 0.92 and 1.03.
  - level at 0.68: 0.19 and 1.02. Level at 0.78: 0.02 and 1.01. Level at 0.85: 0.30 and 1.03.
  - slanted 0.04 to 0.97: 0.05 and 1.03. Slanted 0.25 to 0.9: 0.02 and 1.03. Slanted 0.2 to 0.97: 0.02 and 1.03.
  - nearly level 0.66 to 0.74 (the one taken): 0.02 and 1.02.
- So on that still no line that stands off the waist leaves the 8's upper opening a px of paper: the band is 1.2 px thick there and the opening one row. Which px row the band falls on changes the number (0.19 at 0.68, 0.02 at 0.72) and the card's place is about to move by 5 mm, so no row is built on these px.
- Taken: SALE_STRIKE from 0.66 to 0.74 (nearly level, about two thirds, rising as before). By the measure: the band 0.022 of the 8's height clear of the waist at the 8's middle (0.14 px from the seat), the lower opening whole (1.00, it was 0.86), the upper opening 0.31 kept (it was 0.92), the 4's opening 0.62 (as it was). The slanted line 0.2 to 0.97 reads by the measure: 0.068 clear of the waist, 1.00, 0.24, 0.60.
- STATED, my own look at 4x crops, not a fresh eye: with the slanted line the struck 8 looked like a 6 to me, with the level line like an 8 with a heavy head. UNKNOWN: what a fresh reader names either.
- Rows set again by this, with B2256 (3) as the cause: tests/shop.print's openings row (it asked the 8's two openings 0.85 or more each; the upper one now has no bar, its share is told; the lower one is asked whole; the 4's 0.6 stands); tests/shop.card-layout's two written-out heights of the line (0.41 and 0.55 to 0.66 and 0.74).
- Shop's stream on the tree with these changes, MEASURED: 66 files, 739 rows: 736 passed, 1 failed (tests/shop.card-rest's print row, same name), 2 expected failures; 738 to 739 by the new row of tests/shop.print.
- STATED by the lead (B2289, 1:23 AM): the table's place stands as pushed (6a92fe0b: house card (0.005, 0.286), ashtray (-0.152, 0.182)); the shop's pins take it. Fetched: 6a92fe0be3a4b0eb80624df1d7586153b4ac7da2 (refs/keep/table-6a92fe0b); its merge base with next21 44612915 is 6db29687.
- Free disk: 1066 MB. Edits outside the shop's folders: none.

## 1:46 AM MT, Dec 7 — the strike off the struck 8's waist: its commit, the chain, the stills (shop_pass68)

- Heads drawn from: the clean scratch 21df49a1903673cc4064204e873e1fc5bd42f5a5 (the join's next21 44612915 + the shop's 86582550c812ad43d20c25bbd859b6e5b511118c), 0 changes, tool without --allow-changes. Nothing in this entry comes from an older head, except the "before" numbers, which are read from the stills of shop_pass67 (scratch 00fc5e9a).
- Pushed 1:42 AM: 86582550 (src/shop/draw3d.ts, tests/shop.print.test.ts, tests/shop.card-layout.test.ts). MEASURED on 21df49a1: tsc 0; tests/shop.* 66 files, 739 rows: 736 passed, 1 failed (tests/shop.card-rest "the lying card's print from the seat ...", the same row, 1.96 in 100 against 1), 2 expected failures, 216.68 s; tests/talk* 217 of 217, 186.83 s; tests/table.dealjoin 5 of 5, 58.35 s; tests/shop.economy-stress 12 of 12, 70.00 s; tests/hands.playthrough 6 of 6, 46.95 s; tests/shop.canvas.browser 5 of 5.
- The stills (pipeline/look/bench/shop_pass68/): the lying card from the seat, take hand.before-draw frame 33, rough 1280 by 720 at 25 px a degree (PNG, numbers read from it), film 2720 by 1530 (JPEG q90) and its middle 1280 by 720 cut (PNG, numbers read from it). The rough still is the same file, px for px, as the one read with changes in the tree before the commit (0 px differ).
- The struck 8 of the fourth tile, MEASURED with one method on both passes' stills (the lightest px of each row between the 8's two sides, columns 539 to 541, as parts of the paper's light; the map of the crop is in each .pixels.json):

| row of the still | rough, shop_pass67 | rough, shop_pass68 | film cut, shop_pass67 | film cut, shop_pass68 |
|---|---|---|---|---|
| 379 | 0.04 | 0.04 | 0.50 | 0.48 |
| 380 | 0.85 | 0.02 | 0.47 | 0.03 |
| 381 | 0.23 | 0.01 | 0.52 | 0.02 |
| 382 | 0.21 | 0.22 | 0.23 | 0.15 |
| 383 | 0.95 | 0.95 | 0.59 | 0.59 |
| 384 | 0.32 | 0.32 | 0.50 | 0.50 |
| 385 | 0.58 | 0.58 | 0.52 | 0.52 |

- Read from the table: on the rough still the band lay on rows 381 and 382 (the waist) and now lies on rows 380 and 381. Row 380 was the 8's upper opening (0.85 of the paper's light); it is now 0.02. Row 383, the lower opening, is 0.95 on both. So on this still the struck 8 has one opening left, the lower one; before it had two with a thick bar between. On the film cut row 380 went from 0.47 to 0.03 and row 383 is 0.59 on both.
- A fault in my own words, corrected here: the commit message of 86582550 and the entry before this one say the lower opening's lightest px is "1.02 or 1.03" of the paper's light and the upper one's was "0.92" with the line on the waist. Those were read with another window and another paper (I cannot reproduce them); with the method above, which is written out in the .pixels.json, they are 0.95 and 0.85. The upper opening's 0.02 with the taken line is the same by both.
- The four plain prices on these stills (the nought's darkest px against the one's, contrast to paper): rough 7.2/11.1, 9.2/11.2, 9.0/10.2, 9.4/9.7; film cut 2.9/3.2, 3.6/2.9, 2.8/2.9, 2.9/3.1: as on shop_pass67.
- What still differs from the plan: B2256 (3) asks a struck 8 that keeps its waist open and that a fresh reader names as 8. By the measure the band is clear of the waist (0.022 of the 8's height). On the still from the seat the 8 is six to seven px high and the band 1.2 px: the upper opening is gone. UNKNOWN: what a fresh reader names it; the slanted line (0.2 to 0.97) was read with changes in the tree only (upper opening 0.02 too); the headset.
- The proofs add 3.90 MB (3.01 MB of it PNG). Free disk: 1063 MB. Edits outside the shop's folders: none.

## 2:06 AM MT, Dec 7 — the pins on the table's second pair (B2256 (1), B2289 (5), B2293 (4)): read, set, pushed

- Heads drawn from: everything in this entry is from the table's pair: the scratch 0c06a6043ccb7cdfba6952b69faec122d5a61ad5 (the join's next21 44612915 + the table's 6a92fe0be3a4b0eb80624df1d7586153b4ac7da2 + the shop's 86582550) for the readings, and the scratch 29d5ab6ee087d4accb9becb1eeb745e0ae94983d (the same two + the shop's cd17256bd85e55140d02446e68486cecb10d244e) for the chain. Nothing here comes from an older head; numbers named "before" are quoted from the test files as they stood.
- MEASURED on 0c06a604 (clean, tsc 0), six shop files, 94 rows: 86 passed, 6 failed, 2 expected failures. The 6: tests/shop.card-rest "the places the skin was read at stand ..." and "the lying card's print from the seat ..." (1.33 in 100 against the reference [0.055, 0.29]); tests/shop.nomoney seed 166 (two rows), seed 93, seed 24.
- The nights, MEASURED: 55 whole nights with the head still on 0c06a604 (a probe: a copy of the row's playNight in a test file of its own, deleted after; the tree was not clean while it ran, so these are readings, not proofs; 174.63 s). Against the same probe on 479c7d30: seed 166 the ball leaves on 18,409 (18,356); seed 93 over on 27,746, 28 served, none unserved (19,191, 16 served, the hairspray left short); seed 24 over on 21,703, 20 served, the guard's darts on 10,266 as before, no dice pressed (35,703, 23 served, the dice left short on 27,344); seed 141 the ball leaves on 3,939 again (none left); seeds 15 and 23 of the forty serve every order (a lighter left short on 23,352; a lighter taken off by the guard on 30,293); seeds 18, 41, 88, 122, 146, 163 (but its last tick 16,516 for 16,903), 168 as they were.
- Nights that hold a guard's order and one lost for dollars, of the 55: seed 122 (quarters short on 22,329, quarters by the guard on 48,693) and seed 146 (on one tick, 17,464). Seed 122 has a row now. The lead's B2313 (3) came while it was being written and asks the same when a read night holds both ends.
- A difference of the shop's own, MEASURED on seed 122: the order settled before the tick's presses (ShopEngine.settlePendingPayment) has its buy.short on tick 22,328 while the order is out of the queue, and in the engine's list of orders lost for dollars, on 22,329. The row reads both as they are. Not mended: moving the event's tick can move G1.02 and with it pinned ticks of nights.
- The skin at [0.005, 0.286], MEASURED on two rough stills drawn from the clean scratch 0c06a604 (1280 by 720, eyes, 30 degree lens aimed at the card, 0.534 mm a px; in /tmp/b2025/pt1, not committed; sha256 47d98372… the hands' rest, 91171ba1… the still hand), the card's face taken at 0.7413 m:
  - still hand: 0 of the card's 44,037 px under skin; nearest box 19.8 mm from the right hand (first tab's peanuts), 28.0 mm from the left (first tab's beer).
  - hands' rest: the right hand's mask on 21 px of the card: 11 px of a knuckle of the first finger over the card's right edge (u 0.993 to 1, v 0.267 to 0.296; 1.4 mm in at most), and 10 px in one row along the lower edge (u 0.965 to 0.991, v 0.004), which by a 6x crop are the card's own side where the thumb's picture meets it. None in a box; nearest box 9.2 mm (peanuts); the left hand 0 px, 19.4 mm (beer). In that crop the skin does not reach the border's red line (my look, not a measure).
  - A fault of the tool, found now: the reading at [0, 0.281] took the card's face at 0.7422 m (the card's height before it was 0.7405 + 0.0008). Read again at 0.7413 on the same stills: hands' rest 15.3 and 15.4 mm (were 15.8 and 15.8), still hand 26.9 and 28.1 (were 27.5 and 28.5); 0 px on the card either way.
- Pushed 2:06 AM: cd17256b (tests only). Pins set again, each with the cause in the commit's message: the card's place [0, 0.281] to [0.005, 0.286]; REST_RIGHT_SKIN from empty to the two strips; the print row's reference [0.055, 0.29] to [0.005, 0.286], both limits standing, the least print's pins 10.60/6.13 and 10.49/6.25 to 10.64/6.20 twice; seed 166's 18,356 to 18,409; seed 93's night; seed 24's row to the guard's one order; one new row, seed 122.
- MEASURED on 29d5ab6e (clean, 0 changes, tool without --allow-changes): tsc 0; tests/shop.* 66 files, 740 rows: 738 passed, 0 failed, 2 expected failures (tests/shop.print: the price; the struck price in the grid), 218.39 s; tests/talk* 217 of 217, 195.92 s; tests/table.dealjoin 5 of 5, 60.45 s; tests/shop.economy-stress 12 of 12, 72.48 s; tests/hands.playthrough 6 of 6, 47.44 s. 739 to 740 by the one new row (seed 122); two rows carry new names (seed 93, seed 24). The card-rest print row reads 0 lost. tests/shop.canvas.browser not run on this scratch (tests only changed).
- Not run by me: tests/hands.buycard on this merge (STATED by the table's builder 1:02 AM: it fails on 6de2ef33 + 6a92fe0b; the hands' restated row is the hands' builder's).
- cd17256b passes only on a tree that holds 6a92fe0b: on next21 alone the card lies at (0, 0.281) and the two card-rest rows and the three nights' rows fail.
- Free disk: 1,053 MB. Edits outside the shop's folders: none.

## 2:17 AM MT, Dec 7 — the pen's dollar sign: what the face has, and the rows (B2256, 2; B2328, 6)

Heads: readings on 29d5ab6e (next21 44612915 + table 6a92fe0b + shop cd17256b) with changes in the tree where said.

- MEASURED on src/shop/type/PermanentMarker-Regular.ttf, the sign drawn 1,000 px high: head 0.732 of the size over
  the type's line, foot 0.023 under it; one stub over the head, nothing under the foot; no stroke through the S.
  The neck between the two bows: 0.317 to 0.405 from the sign's left at 0.28 over the line (0.09 wide).
- MEASURED in the page's own browser (the pen's figures at 400 px, drawn as the drawer asks): the sign is the
  file's glyph as it stands, neither leaned nor thickened (the face is given to the page as bold italic, so the
  browser makes neither); head 0.3225 of the size over the middle the figure is drawn by, foot 0.4425 under it.
  By the measure of tests/shop.print (the line (ascent - descent) / 2 under the middle) they are 0.336 and 0.419:
  the two differ by 0.014 to 0.024 of the size.
- MEASURED on the rough still of 1fe14d1b (the beer's tile, the pen's sign, lightest px as parts of the paper):
  the upper bow 0.04 to 0.16, the lower 0.03 to 0.13, the neck between them 0.38 to 0.63.
- Rows written in tests/shop.print (a group of two; the keeper canvas keeps four-sided filled shapes besides).
  MEASURED on 29d5ab6e with the rows alone in the tree: 2 failed, 31 passed, 2 expected failures ("shapes in the
  pen's colour: expected +0 to be 1").
- The drawer's change is committed, not pushed: 23bbdcb6 (one upright bar through the sign's neck, 0.11 of the
  pen's size wide, 0.48 over the middle to 0.52 under it). Its chain runs on the scratch 943de561 (next21 44612915
  + table 6a92fe0b + 23bbdcb6); nothing of it is a count yet.
- A fact for the next reading: on a sale tile the pen's sign ends 0.157 of its size over the tile's lower edge by
  the measure (0.13 in the browser's drawing), so a stroke under the foot has that much room and no more.
- STATED by the lead (B2328): cd17256b taken; the buy.short's tick stays as it is, a named difference; the
  knuckle taken as within the first row's rule; a fresh reader is reading the struck 8.

## 2:32 AM MT, Dec 7 — the still's row of the nought fails on the table's pair; the dollar sign's bar held back

Heads: scratches 29d5ab6e (next21 44612915 + table 6a92fe0b + shop cd17256b) and 943de561 (the same with shop
23bbdcb6, not pushed). Old-place numbers are from 21df49a1 (next21 + 86582550), the card at (0, 0.281).

- MEASURED, tests/shop.canvas.browser on 29d5ab6e (43.77 s) and on 943de561 (44.65 s): 5 rows, 4 passed, 1 failed,
  the same row with the same numbers on both: "the nought's darkest px stands against the paper at 0.8 or more of
  what its one's darkest px does, in every plain price on the still": "$10 at 674,383: the 1 7.9 to 1, the 0 5.7
  to 1 (0.73 of it; paper 0.647)". The four plain prices: 6.6 and 6.8 (1.04), 8.2 and 7.2 (0.87), 7.9 and 5.7
  (0.73), 10.4 and 10.4 (1.00).
- MEASURED on 21df49a1, the same row, the same drawing, the card 5.6 mm away: 10.5 and 11.6 (1.11), 10.2 and 10.9
  (1.07), 6.6 and 10.2 (1.55), 10.1 and 10.1 (1.00).
- So the same 1 reads 6.6 to 10.5 to 1 and the same 0 reads 5.7 to 11.6 to 1 by where its strokes fall on the
  still's pixels (the strokes are 1 to 2 px wide there). The row's ratio of two single darkest px moves with the
  card's place; it passed at the old place and fails at the new with no change of the drawing. No pin is moved
  and no weight is changed to make it pass at this place.
- MEASURED, the chain on 943de561: tsc 0; tests/shop.* 66 files, 742 rows: 740 passed, 0 failed, 2 expected
  failures, 220.91 s (740 to 742 by the two new rows of tests/shop.print's group "the pen's dollar sign carries
  the pen's stroke through it (B2256, 2)"); talk 217 of 217, 193.33 s; table.dealjoin 5 of 5, 58.61 s;
  shop.economy-stress 12 of 12, 71.52 s; hands.playthrough 6 of 6, 46.38 s.
- 23bbdcb6 is not pushed. MEASURED on the rough still from clean 943de561 (/tmp, not committed): the bar's lower
  end runs into the tile's line (whiskey's tile: the bar's column at 0.08 in row 348, 0.35 in row 349, the tile's
  line in row 350; beer's tile: 0.03 in row 387, 0.15 in row 388, the line in row 389 at 0.76 under the bar
  against 0.86 beside it). The bar is to end at the sign's foot, a tenth of the type's size clear of the tile's
  edge; the commit is made again.
- MEASURED on the pen's face's own glyphs drawn 1,000 px high: the 1 is one stroke 0.251 wide and 0.738 high with
  no flag and no foot, leaning 5 to 7 degrees; the 0 is a loop 0.631 wide and 0.784 high whose long axis leans 22
  degrees; the typewriter's 0 leans 0.0. From the seat a lean is seen 1.4 times as steep (the card's width is
  seen at 0.65 px a canvas px across and 0.46 up it).
- STATED by the fresh reader (the lead's B2343): the same figures on all three stills; the struck 8 the least
  sure; the pen's 0 a D or a 6, its 1 a 7 or a slash, its 2 a Z, its sign a squiggle; p3's slanted strike not
  taken. What he could not name: the ring at the right of the bottom strip is the card's coffee ring
  (drawCoffeeRing), and the bowl of the sixth tile is the peanuts.

## 2:47 AM MT, Dec 7 — the dollar sign's bar ends clear of the tile's edge; the nought's still row read by ink across the stroke; the pen's 1 and 0

Heads: scratch bee1bc94 = t0 a0a18a47 (next21 44612915 + the table's 6a92fe0b) + 4ce91772 (the dollar sign's rows and bar, NOT pushed: the lead's B2354 (2) holds it until a fresh reader has named the sign).

- MEASURED on bee1bc94, clean tree: tsc 0; shop 66 files 742 rows: 740 passed, 0 failed, 2 expected failures, 216.02 s; talk 21 files 217 of 217, 196.33 s; tests/table.dealjoin 5 of 5, 58.86 s; tests/shop.economy-stress 12 of 12, 68.76 s; tests/hands.playthrough 6 of 6, 46.17 s. tests/shop.canvas.browser: 4 passed, 1 failed, 49.13 s, the failing row the same by name as on 29d5ab6e without the change (the nought's darkest px: 1.04, 0.87, 0.73, 1.00).
- MEASURED by the rows on 4ce91772: the bar 1.77 px wide at the seat, 1.37 px over the sign's head, 0.49 px under its foot, its lower end 0.106 of the type (1.03 px) clear of the tile's edge.
- The nought's still row (B2354, 1: a fault of the measure). MEASURED on the rough stills of both places of the card (old: 21df49a1; new: 943de561), ink a stroke takes out of the paper summed across the stroke on the figure's middle row(s), px of full ink, cut at the valley on both sides: old place, the 1 / the 0's left / right / the lesser side over the 1: 1.61 1.93 1.87 1.16 | 1.61 1.74 1.75 1.08 | 1.59 1.94 1.95 1.22 | 1.85 1.75 1.69 0.92. New place: 1.60 1.85 1.74 1.08 | 1.69 1.71 1.67 0.99 | 1.51 1.93 1.82 1.21 | 1.70 1.66 1.67 0.98. The lead words the row; no pin moved, no weight changed. UNKNOWN: a third place.
- The pen's 1 and 0 (B2343, 4; B2354, 3: the shear's row, B1871 not lifted). MEASURED on the face's own glyphs, 1,000 px: the 0's long axis 22.1 degrees from the upright, the 1's 7.0; the shear that stands each upright is 0.164 (the 0) and 0.114 (the 1) of the height. The 0 is 0.287 of the type wide at 0.2 of its height from the top, 0.553 at the middle, 0.603 at 0.8: a loop with a narrow top; a shear leaves these widths as they are. The face's O and o are the same loop. Seen from the seat the card shows 0.65 px across to 0.46 up per px of its canvas, so the pen's 0 (0.631 by 0.784 of the type) stands 1.14 times as wide as high there. UNKNOWN: what a reader names them once sheared.
- Named difference kept: tests/shop.buy.short's tick 22,328 on the event against 22,329 in the engine's list, seed 122 (B2328, 2: left as it is).
- Free: 1039 MB.

## 3:05 AM MT, Dec 7 — the nought's row by ink across (B2357, 5) made, not pushed; the two rows of tests/shop.nomoney on the street's night (B2368 (2), B2371 (4))

Heads drawn from: the join's cea01a8e27f392a62b5022717a608da850ad9936. No picture in this entry.

- MEASURED: the nought's row rewritten (tests/shop.canvas.browser.test.ts) with its tool (tests/shop.inkacross.ts),
  the commit 64124bf5649f5b7b4ff6e8bac6f6398f8f07ddb9 on d1712bf1, kept and not pushed while its chain runs on
  the scratch dec7ea20df5e8f66e3040109b94bd6ae8368107b (cea01a8e with 64124bf5). The browser file on cea01a8e
  with the two files: 5 of 5, 44.64 s; shares 1.13, 1.03, 1.21, 0.92. On a scratch drawing never committed
  (TYPED_NOUGHT wide 1.124, outline 0.001: the nought's side 0.71 of its width): 4 passed, 1 failed, this row,
  46.09 s; shares 0.83, 0.62, 0.88, 0.63.
- A scratch that did not serve, kept here so it is not tried again: outline 0. The canvas ignores a line width
  of 0 and keeps the one set before it (0.065 of the type), so that nought was drawn with more ink, not less.
- STATED by the street's builder (his scratch 418b84a6: cea01a8e with his 9f336b9b, never pushed; I could not
  fetch it, 1,015 MB free): tests/shop.nomoney 23 passed, 2 failed. Seed 9 of the ten nights: the peanuts' last
  G1.02 on 21458 for 21453, both leaving ticks as held, no line of G1.m02 begun in the 180 ticks after and none
  coming. Seed 122: the quarters of 19831 as held; then the darts pressed on 40831 taken off by the guard and
  the ball pressed on 41131 left for want of dollars, both on tick 45930; each thing's plate its own word for
  180 ticks, then BUY; the engine's plate apart on 0 ticks; the tick's events hold one buy.short.
- Read in the code (src/shop/buying.ts, the serve's loop): the guard's branch takes the order out, raises no
  event, and asks the next in line on the same tick; that one, with too few dollars, leaves with buy.short.
  The row's line "no event of the shop's on the tick the guard took it off" reads the tick's events, not the
  order's, and cannot hold on a tick where the next in line leaves for want of dollars.
- Disk: 1,438 MB free after clearing old logs' pictures in /tmp (heap, sheet, t7, t8, p65 to p67 and others).

## 3:35 AM MT, Dec 7 — the rows of tests/shop.nomoney pushed; the shear's first making fails three of the shop's own rows

Heads drawn from: the join's cea01a8e; the branch's d5a9a65f. No picture in this entry.

- MEASURED: d5a9a65f (tests only, tests/shop.nomoney.test.ts: the restated line of the guard's tick, a made night,
  a control, the plates) pushed 3:24 AM. On the scratch d7fa694e (cea01a8e + d5a9a65f), clean: tsc 0; the shop's
  stream 66 files, 744 rows: 742 passed, 0 failed, 2 expected failures, 219.76 s. The talk's files and the three
  nights were not run on d7fa694e at this hour.
- MEASURED, the made night: the press on tick 2,003, seven things standing, 0 dollars; the darts taken off by the
  guard and the ball short of money both on tick 3,803; one buy.short on that tick; the plates: darts ORDERED 1,799
  ticks, TABLE'S FULL 180, BUY; ball ORDERED 1,799, NO MONEY 180, BUY; 0 ticks apart.
- STATED by the street's builder (3:29 AM): on his scratch (cea01a8e + 9f336b9b) with line 290's g102 moved from
  21453 to 21458, tests/shop.nomoney alone gives 24 passed, 1 failed, 48.0 s; the one failure is seed 122's row.
- MEASURED: 64124bf5 (the nought's row) on the scratch dec7ea20, clean: tsc 0; shop 66 files, 740 rows: 738 passed,
  0 failed, 2 expected, 217.36 s; talk 217 of 217, 199.00 s; dealjoin 5 of 5, 57.78 s; economy-stress 12 of 12,
  71.43 s; playthrough 6 of 6, 45.90 s; the browser file 5 of 5, 44.92 s. The nought's shares 1.13, 1.03, 1.21, 0.92.
- MEASURED, the shear held unpushed (9014c39c the dollar's bar, bcdeb709 its row, 898294fb the drawer): on the
  scratch d57c8048 (cea01a8e + 898294fb), clean: tsc 0; the shop's stream 66 files, 747 rows: 742 passed, 3 FAILED,
  2 expected, 221.47 s. The three rows, by name:
  tests/shop.draw3d.test.ts "updates canvas on category switch, affordable vs short-funds detail view, and switches
  card pose open vs closed/held" (to include '$20');
  tests/shop.draw3d.test.ts "renders all 5 Fun and games tiles and all 7 Bad ideas tiles (including Hair tonic) in
  4x2 grid" (to include '$20');
  tests/shop.flow3d.test.ts "runs the full lifecycle: ..." (to include '$50').
  Cause, read in the files: both files' stand-in canvases list each fillText call's text and the rows look for the
  pen's whole price among them; the pen's price is now drawn in runs (a 1 or a 0 alone on a sheared canvas).
  The talk's files on d57c8048: 217 of 217, 198.29 s; dealjoin 5 of 5, 58.56 s; economy-stress 12 of 12, 71.65 s.
- MEASURED on the scratch c40f2b65 with the shear's files: 36 figures in 32 prices stood upright; head against foot
  moves 1.98 px at most at the seat; the dollar's bar 1.77 wide, 1.37 over the head, 0.49 under the foot, 0.106 of
  the type (1.03 px) clear of the tile's edge. The browser's footing: the pen's 0 leans 22.2 degrees as the face
  gives it, 0.0 sheared by 0.164; the 1 leans 7.0, 0.0 sheared by 0.114.
- UNKNOWN: what a fresh reader names the sign, the 1 and the 0; the headset.
- Free: 1437 MB.

## 4:08 AM MT, Dec 7 — the shear pushed; the order settled before the tick's presses (B2401, 2); the strike's rows (B2343, 3)

Heads drawn from: the join's cea01a8e27f392a62b5022717a608da850ad9936. Scratches (not pushed, refs/keep): u5 93f473b6
(+ b0694b34), u2 d7fa694e (+ d5a9a65f), u6 c2a1d385 (+ 97598bf8), u7 be57f689 (+ 3291f400). Each clean, 0 changes.

- Pushed 3:48 AM: 91349138 (the dollar's bar), 3fac2d43 (rows; the stand-in canvases of tests/shop.draw3d and
  tests/shop.flow3d join runs of one word), b0694b34 (the drawer's shear). MEASURED on u5: tsc 0; shop's stream 66
  files, 747 rows: 745 passed, 0 failed, 2 expected, 216.53 s; talk 217 of 217, 195.96 s; dealjoin 5 of 5, 58.34 s;
  economy-stress 12 of 12, 70.77 s; playthrough 6 of 6, 44.55 s; the browser's file 6 of 6, 48.88 s.
- MEASURED on u2 (for the joiner, d5a9a65f): tsc 0; shop 744 rows: 742 passed, 2 expected, 219.76 s; talk 217 of
  217, 193.71 s; dealjoin 57.19 s; economy-stress 71.07 s; playthrough 46.57 s.
- A rough still of the lying card from clean u5 went to the lead as an attachment at 3:49 AM (not committed).
  UNKNOWN: what a reader names the pen's sign, 1 and 0 on it.
- Pushed 4:05 AM: 97598bf8 (tests only, tests/shop.nomoney: three rows on a made night). MEASURED on u6: tsc 0;
  shop 66 files, 750 rows: 748 passed, 0 failed, 2 expected, 226.30 s; talk 217 of 217, 209.06 s; dealjoin 5 of 5,
  57.64 s; economy-stress 12 of 12, 72.11 s; playthrough 6 of 6, 47.54 s.
  The night: pressed on tick 2,003 with 7 standing and 39,910 dollars; the ball's price asked on 2,004; on 2,005 the
  ball is out of the queue and in the short list, and the buy.short raised in that step carries 2,004. The guard
  takes nothing off on 2,005; the darts are first in line from 2,005 and are taken off on 3,804.
  A NAMED DIFFERENCE, left as it is (B2328, 2): settlePendingPayment lists, plates, sounds and gives back at tick+1
  and stamps its event with tick (2,004 against 2,005 here; 22,328 against 22,329 on seed 122).
- The strike's rows, 3291f400 (tests only; tests/shop.print.test.ts and tests/shop.inkrows.py). The measure: the
  share of a struck figure's ink inside the strike's band, from the glyphs' ink by height. p1 is TAKEN to be the
  line as drawn today (0.66 to 0.74 of the digits' height, 0.13 of the type). Read by the row, both tiers alike:
  $15 0.1420, $8 0.1456, $35 0.1334, $45 0.1354, $25 0.1321. The 8's openings today: lower 1.00, upper 0.31; the
  row that asks 0.85 of both is an expected failure by name.
- MEASURED with the drawer's line moved in a copy outside the repo and put back (ink in the band for $15, $8, $35,
  $45, $25; the 8's lower and upper opening kept):
    0.41 to 0.55 (the waist):   0.166 0.183 0.190 0.197 0.171;  0.86 (lower; the upper not read here)
    0.2 to 0.97:                0.144 0.177 0.162 0.170 0.144;  1.00, 0.24
    0.90 to 0.999:              0.195 0.181 0.204 0.173 0.204;  1.00, 0.93
    0.94 to 0.999:              0.182 0.169 0.192 0.164 0.190;  1.00, 0.97
    0.97 to 0.999:              0.169 0.158 0.179 0.154 0.177;  1.00, 0.99
    0.98 to 1.06 (over heads):  0.132 0.126 0.141 0.123 0.138;  1.00, 1.00; fails "rises within the digits' height"
    -0.06 to 0.0 (under feet):  0.155 0.128 0.139 0.120 0.149;  1.00, 1.00; fails "rises within the digits' height"
  No line of these meets both new rows and the rows that stood. At the present place the upper opening keeps 0.85
  only under a band 0.028 of the type or thinner (0.15 of the opening's 0.288 of the 8's height of 0.653).
- MEASURED on u7 be57f689 (cea01a8e + 3291f400), clean, 0 changes: tsc 0; shop 66 files, 752 rows: 749 passed, 0
  failed, 3 expected failures, 220.39 s (750 to 752 by the two new rows of tests/shop.print; the third expected
  failure is the row of the struck 8's two openings); talk 217 of 217, 196.30 s; dealjoin 5 of 5, 61.50 s;
  economy-stress 12 of 12, 72.82 s; playthrough 6 of 6, 46.17 s. Pushed 4:17 AM.
- UNKNOWN: which still the lead called p1 (not in these notes); what an eye loses of a struck figure; the headset.
- Free: 1419 MB.

## 4:19 AM MT, Dec 7 — the struck 8's openings on two rough stills, by pixels (for the lead's choice on the strike)

Heads: the still of today's line is the one from u5 93f473b6 (cea01a8e + b0694b34; sent to the lead 3:49 AM, sha256
37176bec…). The other is from scratch b916f8d7 = cea01a8e + a trial commit 13b2e515 (3291f400 with SALE_STRIKE from
0.97 to 0.999; NOT on the branch; the ink row fails on it), clean, 0 changes; sha256 f06a0766…; sent to the lead
4:18 AM. Neither is committed. Both: 1280 by 720, eyes, the lens aimed at the lying card, 25 px a degree.

- 3291f400 pushed 4:16 AM (the entry above says 4:17), this file's commit over it.
- MEASURED: the two stills differ in 206 px, all in two boxes: the whiskey's $15 (x 616 to 656, y 336 to 349) and
  the beer's $8 (x 520 to 553, y 375 to 387).
- MEASURED, the beer's struck 8 (x 537 to 542, y 380 to 385; about 7 px wide and high), lightest px inside each
  opening as a part of the paper beside it (paper 0.648 linear on both):
    today's line (0.66 to 0.74):  upper 0.03, lower 0.86. The band's row (y 381) is 0.01 to 0.10 across the figure.
    the trial (0.97 to 0.999):    upper 0.89, lower 0.86. The band is one row (y 379) over the 8's head, 0.24 to 0.41.
- So the measure's 0.31 of the upper opening's height kept is, on the still, an opening with no px lighter than
  0.03 of the paper: about 2 px of opening height at this size, of which 0.6 px stays.
- STATED, my own look at a 10x crop, not a fresh eye: on the trial the figures stand whole with a line over them.
  UNKNOWN: whether a reader calls that struck; what a reader names the 8 on either; the headset.
- Reported to the lead 4:17 and 4:18 AM: no line of 0.13 of the type within the digits' height meets the ink row
  and the openings' row and stays off the waist; the choice among today's line, the heads' line and a thinner
  line is the lead's. Nothing in the drawer is changed.
- Free: 1416 MB.

## 4:28 AM MT, Dec 7 — B2437: today's line stays for now; a sheet by lot of three lines went to the lead

Heads: three clean scratches, each the join's cea01a8e + one shop commit, 0 changes: be57f689 (+ 3291f400),
b916f8d7 (+ the trial 13b2e515), 63ec26e3 (+ the trial c019cb51). The trials are not on the branch.

- STATED by the lead (B2437, 4:23 AM): 97598bf8 and 3291f400 taken; the strike stays as drawn for now and the
  8's upper opening stays a named expected failure, as written; 0.13 of the type does not come down before the
  sheet is answered; p1 was the rough still that went to the reader of B2343, with the line as drawn then.
- p1: MEASURED, SALE_STRIKE last changed in 86582550 (pushed 1:42 AM); the row's measure on that commit's drawer,
  in a copy, reads the same five (0.1420, 0.1456, 0.1334, 0.1354, 0.1321). The rough still pushed for a reader
  after it was shop_pass68's (21df49a1). UNKNOWN to me: that it is the file the lead handed the reader.
- The joiner (4:22 AM) took d5a9a65f, b0694b34, 97598bf8 and held 3291f400 for the lead's word on its new
  expected-failure mark; B2437 (2) quoted to him 4:25 AM.
- One sheet by lot (B2437, 3) went to the lead with its key in the mail, 4:28 AM MT: the lying card under three
  lines, each from the seat (the seat's own still, 70 degrees) and at the read view (25 px a degree), rough tier,
  cuts px for px; the only print on it the rows' numbers. The key is not written here. No sheet and no still of a
  trial is in the repo.
- MEASURED on the six stills: the read-view still of today's line is byte for byte the 3:49 AM still (sha256
  37176bec…). The lying card shows its first tab: two struck prices ($15, $8); the other six are not on the sheet.
  The beer's struck 8 at the read view, lightest px inside each opening as a part of the paper (upper, lower):
  today's 0.03, 0.86; along the heads 0.89, 0.86; slanted 0.03, 0.86. From the seat the card is 176 px wide.
- UNKNOWN: what the two readers name; the headset.
- Free: 1404 MB.

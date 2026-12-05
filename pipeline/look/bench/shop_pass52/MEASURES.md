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

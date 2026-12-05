# Measures at 8d231bc8fbc53932d40138cc22872107c215d580

Every picture here was drawn from that commit with nothing changed (each has a `.record.json` beside it).
Every number below is MEASURED unless it says STATED or UNKNOWN. Nothing here says how a picture looks.

## The strip with the head turning to the player's right (the lead's B851, 3; B870, 3)

`r/`, rough tier, 1280 x 720, JPEG at quality 90 (no pixel is counted from these files). Made by
`pipeline/look/bench/shop_tools/capstrip.mjs --tier rough --yaw -170 --jpeg --name r`. The ticks, the order named
and the things standing before and after are in `r/r.json`.

- Eight things bought one after another: lighter, glass, whiskey bottle, peanuts, hairspray, beer, ball, quarters.
  Standing before the turn: lighter, glass, hairspray, beer and ball on the felt; whiskey bottle (bought.3), peanuts
  (bought.4) and quarters (bought.8) by the floor.
- The camera is bought on tick 2,610. It waits. The head begins to turn on tick 3,029 (8 degrees a tick).
- The first tick a thing is away: 3,046. One order went: the peanuts (bought.4), by the floor. The lighter
  (bought.1, the oldest of all, on the felt) stands before, after and at the end. Standing before 8, after 7, at the
  end 8 (the camera has come); most on any tick 8.
- Why the peanuts and not the whiskey bottle, which is older and also by the floor: computed from the take's head
  (at the seat's eye place, 8 degrees a tick from tick 3,029, coming level as it turns) and the two places in
  `r.json`, degrees from straight ahead, whiskey bottle / peanuts: tick 3,043: 65.1 / 70.6; tick 3,044: 68.5 /
  74.4; tick 3,045: 72.1 / 78.4. On ticks 3,043 and 3,044 the whiskey bottle is inside the cone of 70 and the
  peanuts are outside it. The tick on which the name was written is not in `r.json` (UNKNOWN from the file; the
  peanuts are away on 3,046).
- Against the strip of `shop_pass47/f6bdc5ae/r/` (the rule before B870, 3): there the lighter and the peanuts both
  went, and the first tick a thing was away was 3,045. Here it is 3,046: what goes is now named on the tick the
  game confirms the spend (the reach's first tick), one tick after the cap first allows the order.

| file | frame | tick | head turned | the place from straight ahead | view |
|---|---|---|---|---|---|
| r_1.jpg / r_1p.jpg | 1,514 | 3,028 | 0 | 48.4 | the player's eyes / free camera |
| r_2.jpg / r_2p.jpg | 1,522 | 3,044 | -128 | 74.4 | the player's eyes / free camera |
| r_3.jpg / r_3p.jpg | 1,523 | 3,046 | -144 | 82.4 | the player's eyes / free camera |
| r_4.jpg / r_4p.jpg | 1,887 | 3,774 | 0 | 48.4 | the player's eyes / free camera |

The free camera stands at the seat's eye place and is aimed at the place the peanuts stood on.

## The felt's places (the lead's B851, 4)

There is no one number. A bought thing lands on the first place of its own order's list that is clear on the tick
it begins to slide (`src/scenes/table/serve-list.ts`), so how many orders the felt holds before one goes by the
floor depends on which things were bought and what lies on the felt.

Counted over the 3,000 orders of `tests/shop.cap.test.ts` (1,101,056 ticks; the things chosen at random from the
menu; the table as `setPictureT` sets it), with three counters added to that test that hold nothing. The counters
are not in 8d231bc8: they were run on its `src/` with the test file changed, and go in with the next code commit.

- Most orders on the felt at once: 7.
- Orders standing on the felt on the tick an order went by the floor (2,647 orders went by the floor):
  1 on 4, 2 on 49, 3 on 1,362, 4 on 878, 5 on 321, 6 on 33.
- Things standing in the room on a tick an order was named to go: 6 on 746 ticks, 7 on 440, 8 on 1,592. So the
  fewest standing when one goes is 6 (three on the felt and three by the floor, or the like).
- In the strip above: 5 on the felt and 3 by the floor.

## The cap after the fewest-go rule (B870, 3), the same 3,000 orders

Most bought things at once 8; most orders by the floor 3; orders by the floor 2,647; unclear ways 0; orders named
to go 2,994 (3,523 things); named with a thing in the head's view 0, in view a tick later 0; the nearest a named
thing was to straight ahead 70.0 degrees; ticks an order waited 414,056; the longest wait 3,864 ticks (64.40 s).
With the rule before it (c482d322's cap, this commit's waiting phase, working tree, not committed): 1,063,115
ticks, orders by the floor 2,339, named 2,993 (3,496 things), the longest wait 3,497 ticks (58.28 s).

## A wait (B851, 1), tests/shop.cap.test.ts

The ninth order is `waiting` from tick 2,233 for 600 ticks: unpaid on every tick, `world.shop.serve` null on 600
of 600, Sal's own serve plan (`servePlanAt`) null on 600 of 600; the head turns on tick 2,833 and the reach begins
on that tick; the reach is 149 ticks, the slide 79, the order is served on tick 3,061.

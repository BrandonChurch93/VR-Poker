# The cap on bought things: the played nights' waits, and the card through a wait

Everything here was made from commit e7dc2fee40388ea9640a420fa095996aaf068150 with nothing changed (each record names it
with no "+changes"). MEASURED: run here and read. STATED: said by the code or by someone. UNKNOWN: not found out.

## 1. The ten played nights (the lead's B877, 2)

Tool: `pipeline/look/bench/shop_tools/capnights.ts`. Nights: `PLAYED_NIGHTS` of `tests/table.helpers.ts` (the engine's
`night.later`, seeds 1 to 10, the made-up player's hands playing). "The ten nights of B429" is read as these ten
(STATED by B500 and B507; that B429 means this list is my reading). The list of lines was read first: "list read"
(`readTheList()`; the tool's own line: 276 of 657 lines last their voice files' lengths). Buys are the page's own press
`shop.buy:<item>`, one every 300 ticks from tick 30, turned by one with each seed, as `tests/table.shopdraws.test.ts`
does. The money is the night's own.

FIRST, the thing the numbers below would hide. MEASURED: in these nights the head does not turn (on no tick of the ten is it
turned from where it was on the first tick: 0 degrees). An order that needs room waits until the head's view lets go of something, so with this head a wait
has no end of its own. In the run with the whole menu bought round and round to the night's end, seed 1: a bowl of
peanuts was pressed on tick 12,031 and was `waiting` for 47,030 ticks (783.83 s) to the night's last tick, never
served; the 7 orders pressed after it stood `queued` behind it (first in, first out) to the last tick, never served.
Spends refused by the game in that night: 0. Whether dollars were taken for any of the 8 was not counted (STATED by
the code: the spend is asked after the wait). In the other nine nights
of that run and in all ten nights of the nine-buys run no order waited: every order that needed room found a thing
further than 70 degrees from straight ahead (things by the floor: the nearest named was 71.3 degrees off).

| run | orders | served | waited, served | wait of a served order: median / 9 in 10 / longest (s) | of those that waited: median / 9 in 10 / longest (s) | waited, never served | orders by the floor a night (seeds 1 to 10) |
|---|---|---|---|---|---|---|---|
| nine buys, to tick 3,600, the night's own head (`nights/nine-3600`) | 68 | 68 | 0 | 0 / 0 / 0 | none waited | none | 4, 5, 4, 3, 4, 4, 4, 3, 3, 4 |
| nine buys, to the night's end, the night's own head (`nights/nine-end`) | 68 | 68 | 0 | 0 / 0 / 0 | none waited | none | 4, 5, 4, 3, 4, 4, 4, 3, 3, 4 |
| the whole menu round and round, to the night's end, the night's own head (`nights/all-end`) | 110 | 102 | 0 | 0 / 0 / 0 | none waited | 1: peanuts, seed 1, 783.83 s to the night's end; 7 more queued behind it | 10, 9, 5, 5, 5, 4, 4, 5, 10, 5 |
| the same with a made-up look round (`nights/all-end-lookround`) | 127 | 124 | 56 | 0 / 9.08 / 31.35 | 7.55 / 18.7 / 31.35 | 2: lighter, seed 2, 19.22 s; lighter, seed 9, 7.9 s; and 1 that left the queue while `queued` (peanuts, seed 4) | 11, 12, 5, 12, 5, 3, 4, 5, 9, 5 |

All MEASURED. 9 in 10 of the served orders' waits is not over 20 s in any run (0 s, 0 s, 0 s, 9.08 s). Most bought
things standing at once: 8 in every run. Most orders by the floor at once: 3 in every run. Orders named to go for
room: 11, 11, 43, 66. Spends refused by the game: 0 in every run.

What the numbers are not:
- The made-up look round is mine: 600 ticks at the table, 170 degrees to the player's left at 8 degrees a tick, 60
  ticks away, and back, over and over. It is not a played head. How often a player's head turns: UNKNOWN. The waits of
  that row are as long as that made-up head makes them.
- The nine buys of a night spend the night's money on 6 or 7 orders (MEASURED: 7, 6, 7, 7, 7, 6, 7, 7, 7, 7); the ninth
  thing that needs room comes late or not at all. The whole-menu run presses 23 to 197 times a night; a press with
  the dollars short makes no order.
- The two lighters of the look-round run left the queue while `waiting`, in the middle of their nights (ticks 17,500
  of 24,263 and 19,611 of 26,660), with no serve, and the peanuts of seed 4 left it while `queued` (tick 30,520 of
  33,425). Why: UNKNOWN (not read). STATED by the code: an order whose dollars
  are short when its wait ends is dropped (B870, 2). The table's words "(the night over)" in the tool's own line
  say only that the night was played to its end.

## 2. The card through a wait (the lead's B877, 3)

Tool: `pipeline/look/bench/shop_tools/capstrip.mjs --tier rough --yaw -170 --jpeg --card --name r`. One take
(`shop.lighter`, seed 1987): eight things bought, then the instant camera on tick 2,610; the head looks at the table
until tick 3,029, turns 170 degrees to the player's right and comes back. Both pictures are by the free camera at the
seat's eye place, aimed at the middle of the house card, the 70 degrees of view narrowed three times (3x), 1280 x 720,
JPEG at quality 90 (no pixel count is read from them).

| file | tick | the take's row of the shop at that tick |
|---|---|---|
| `r/r_1c.jpg` | 3,028 | orders not yet served: the camera (bought.9, pressed on tick 2,610); `card.dollars` 60; bought: 8 |
| `r/r_4c.jpg` | 3,774 | orders not yet served: none; `card.dollars` 60; bought: 9, the camera among them |

MEASURED, read from the two pictures: the card's face in both is the camera's own page (the name, a struck "$35", "$40",
BUY, BACK). In `r_4c` a small badge reading OWNED stands right of the price; in `r_1c` it does not. No number of the
player's dollars is on this face in either picture, and nothing on the card in `r_1c` says that an order is waiting.
`card.dollars` is a number of the world (60 on both rows; in the test of B877 (e), `tests/shop.cap.test.ts`, it is the
game's dollars outside the pot less the price on every waiting tick); where the page draws it, if anywhere, was not
looked for: UNKNOWN.

The rest of the strip (the player's eyes and the place the thing stood) is as in `shop_pass48/8d231bc8/r/` and is not
drawn again here; `r/r.json` holds this take's ticks (first tick a thing is away 3,046: the peanuts, bought.4).

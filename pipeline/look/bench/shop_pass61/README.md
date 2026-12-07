# The giving back at the leave, on the page's own clock (B1379)

No picture. One record and its frames, read on the desktop page of the scratch merge
d63fa624a0085086dceb8f9ac4d68b3f0561b18d (the shop's 03c97e37c1f95297a8ca1a37a1cde6f1af2c88d1 with the join's batch
tree d3d8166d326ac0c1f464604fa0b1a7f6ae163890; committed in a scratch tree, clean, never pushed).

    TREE=<the clean tree> VRPOKER_AGENT=shop_builder_thirtyone node tools/nightend.mjs --out <folder> --name desk_1280x720_nolimit --limit 0

The tool is shop_pass60's with one field added to what it reads of the world (`held: world.shop.held`).
`?mode=live&tier=rough&seed=1`, window 1280 x 720, the pinned headless browser with its frame limit off, the
page's own button "Sit down" clicked (the click came back after 39.57 s), the page's own clock (it follows real
time). The buy `shop.buy:lighter` is pressed by name on the first frame at or past tick 200, the leave on the first
frame at or past the buy's tick + 60. The same night is then stepped (`vrPoker.step(1)`) on a second page with the
two presses at the same ticks.

MEASURED (desk_1280x720_nolimit.record.json, `row`):

| | the page's own clock | the stepped clock at the same tick |
|---|---|---|
| buy pressed, leave pressed | ticks 200, 260 | 200, 260 |
| price taken | | tick 242 in the game's count (world tick 243), 1 stack, 10 dollars |
| `player_left` | | world tick 261: dollars 200, givenBack 10 |
| the night's end (first tick `world.ui.screen` is "over") | between frames at ticks 260 and 264 | tick 261 |
| the page's last tick | 264, 0 ticks in the 6 s after | 264 |
| `world.shop.card.dollars` | 200 | 200 |
| `world.game.view.seats.You.dollars` (the game's own count) | 200 | 200 |
| `world.shop.held` | 0 rows | 0 rows |
| `world.shop.bought` | 0 rows | 0 rows |
| `world.shop.serve`, `world.shop.orders` | null, 0 rows | null, 0 rows |

In shop_pass60 (the shop's 9ebc8b60) the game's own count on this row read 190 beside the card's 200.

The card's dollars by frame on the page: 200 from tick 0, 190 from the frame at tick 204, 200 from the frame at
tick 264. The serve by tick on the stepped clock: none, an order waiting from 201, taking_payment 242,
reaching_under 243, none from 261. Stepped 400 ticks on: the same (card 200, game 200, held 0 rows, bought 0 rows,
serve null). The two worlds at tick 264 are the same field by field (`sameAsSteppedAtF` true).

The page ran at 0.3 frames a second, 4 ticks a frame (66 seated frames in 216.61 s): this machine's software
drawing. The headset is UNKNOWN.

Not read here: the night_ended happening of this night (the tool stops 400 ticks after the page's last tick; the
test row of tests/shop.heldback.test.ts reads it), and any end other than a leave.

The frames file: one row per frame, columns stamp ms, tick, ui.screen, seated, the game's dollars, serve,
bought rows, the card's dollars.

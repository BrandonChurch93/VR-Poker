# The giving back at the night's end, on the page's own clock (B1345, 2)

No picture. One record and its frames, read on the desktop page of the scratch merge
6789f834082a4da5645caec014623df08c1e8c54 (the heads' tip 8178149763bbb3e8d69c456c1b2534fc1375fbd2 with the shop's
9ebc8b601f942a80048d62e21f735565f73611aa; committed in a scratch tree, clean, never pushed).

    TREE=<the clean tree> VRPOKER_AGENT=shop_builder_thirtyone node tools/nightend.mjs --out <folder> --name desk_1280x720_nolimit --limit 0

`?mode=live&tier=rough&seed=1`, window 1280 x 720, the pinned headless browser with its frame limit off, the
page's own button "Sit down" clicked (the click came back after 38.97 s), the page's own clock (it follows real
time). The buy `shop.buy:lighter` is pressed by name on the first frame at or past tick 200, the leave on the first
frame at or past the buy's tick + 60. The same night is then stepped (`vrPoker.step(1)`) on a second page with the
two presses at the same ticks.

MEASURED (desk_1280x720_nolimit.record.json, `row`):

| | the page's own clock | the stepped clock at the same tick |
|---|---|---|
| buy pressed, leave pressed | ticks 200, 260 | 200, 260 |
| price taken | | tick 242 in the game's count (world tick 243) |
| the night's end (first tick `world.ui.screen` is "over") | between frames at ticks 260 and 264 | tick 261 |
| the page's last tick | 264, 0 ticks in the 6 s after | 264 |
| `world.shop.card.dollars` | 200 | 200 |
| `world.shop.bought` | 0 rows | 0 rows |
| `world.shop.serve`, `world.shop.orders` | null, 0 rows | null, 0 rows |
| `world.game.view.seats.You.dollars` (the game's own count) | 190 | 190 |

The card's dollars by frame on the page: 200 from tick 0, 190 from the frame at tick 204, 200 from the frame at
tick 264. The serve by tick on the stepped clock: none, an order waiting from 201, taking_payment 242,
reaching_under 243, none from 261. Stepped 400 ticks on: the same (card 200, bought 0 rows, serve null).
The two worlds at tick 264 are the same field by field (`sameAsSteppedAtF` true).

The page ran at 0.3 frames a second, 4 ticks a frame (66 seated frames in 209.81 s): this machine's software
drawing. The headset is UNKNOWN.

What still differs from the ruling's words: the dollars "shown and kept" by the game's own count stay 190; that
line is in src/game (not the shop's; named to the joiner and the lead).

The frames file: one row per frame, columns stamp ms, tick, ui.screen, seated, the game's dollars, serve,
bought rows, the card's dollars.

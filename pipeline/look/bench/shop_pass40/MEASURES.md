# The shop's draws on the rough tier, on the join's counted frame (the lead's B586, Dec 5, 2026)

Every number here is MEASURED on this machine (software WebGL), at 1280x720, the take `hand.before-draw`, frame 33, the view `room.v1`.

## The three commits

| Folder | Full commit | What it is |
| --- | --- | --- |
| `cbaad2d5/` | `cbaad2d54c0dd8b98923d1f5a52c453e72a51ad7` | the join's tip (`agent/whole-game`) |
| `895e68bf/` | `895e68bf1985f42c1b116288fdce6882b91d93ed` | the join's tip plus the bench tool `pipeline/look/bench/shop_tools/seat3x.mjs` alone; the page's code is the join's tip's |
| `39d73ab8/` | `39d73ab8cb3325f030e7d8184144b11049b79f16` | two commits further: the house card as one material (`fcefe61de1bbce1e4e2726c0910d011c5dda5aa0`), then its edges and back given their old colour within that material |

Each file has a `.record.json` beside it naming its full commit; none has `+changes`.

## The count, by line (`node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough`)

| Commit | The shop's line | Draws | Main pass | Shadow pass | Triangles | Materials | The whole frame |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `cbaad2d5` | `shop: shop.scene/shop.house-card.lit` | 12 | 6 | 6 | 24 | 6 | 129 draws, 209,716 triangles |
| `39d73ab8` | `shop: shop.scene/shop.house-card.lit` | 1 | 1 | 0 | 12 | 1 | 118 draws, 209,704 triangles |

The shop has one line on this frame in both. Its share is 10 draws and 8,000 triangles (`config/showcase.json`, `budgets.rough.shares`). The count's command still exits 1 on `39d73ab8`: the room, the table, Sal and the whole frame are over their shares; the shop is within.

## The pair of pictures (`VRPOKER_AGENT=... node pipeline/look/bench/shop_tools/seat3x.mjs --tier rough --out <folder>`)

| Picture | Pixels that differ between `895e68bf/` and `39d73ab8/` | Of |
| --- | --- | --- |
| `shop_seat_rough.png` (the seat's own still) | 0 (the two files have the same sha256) | 921,600 |
| `shop_card_3x_rough.png` (the seat's eye, aimed at the card's middle, 3 times the size) | 1, at column 750, row 71, on the pot's bead rope | 921,600 |

That one pixel also differed between two runs of `seat3x.mjs` on the same page code (the join's tip, the tool not yet committed, against `895e68bf`), so it is not laid to the card. No pixel on or beside the card differs.

At the first of the two commits (`fcefe61d`, the edges reading the picture's card stock `#c4b28d` where their own material was `0xd8c8a8`) 241 pixels differed at the seat and 838 at 3 times, all on the card's near edge, each by 16 of 255. The second commit removed that.

## The tests on `39d73ab8`

- `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/shop. --project unit`: 37 files, 434 tests, 0 failed (`39d73ab8/shop_tests.txt`). The 38th `tests/shop.*` file is a helper, not a test file. No shop test file is in the browser list.
- `npx vitest run tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts`: 3 files, 14 tests, 0 failed; 87.2 s, 105.4 s and 49.6 s by file, 107.2 s by the clock (`39d73ab8/three_whole_night_files.txt`).
- The whole `npm test` was not run (B586: it is the joiner's).

## Not measured here

- The film tier on this frame. The card is one material there too and still casts its shadow; no film picture was drawn in this pass.
- A frame with a bought thing in the room. On this frame nothing is bought, and the house card is the shop's only shape.

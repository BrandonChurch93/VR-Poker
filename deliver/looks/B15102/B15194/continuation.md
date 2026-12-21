# B15194 · First player decision in the existing guest visit

MEASURED: Continuation of B15102 in the same unmodified guest tab. No new navigation, reload or seat. Night 2, hand 1. All times MT, December 20, 2026.

| Observed tick | Live game observation |
| --- | --- |
| 1373 | First betting round, Donnie to act, $40 pot. |
| 1493 | Last move Donnie check at 1491. You to act, five cards, $0 to call, player $190, pot $40, total $800. |
| 1513 | Donnie caption “Check, I'm setting a trap — forget I said that.” Player turn confirmed before pressing K once at 19:18:56. |
| 1542 | Last move You check at 1538. Vince now to act; five player cards, player $190, pot $40, total $800. |

The caption is Donnie's line, not proof of the player's move. The player's check was verified from the in-game read-only last move, amount and changed turn. These are adjacent observations, not exact tick-synchronized screenshots.

| Original Chrome JPEG | Time | Size | Git blob | SHA256 |
| --- | --- | --- | --- | --- |
| first-turn.jpg | 19:18:56 | 858×458 | f3760fe4e288a79c9dc015f9f8afb51861aa52e5 | 94a5c31dc91d156f815dbe571530afe1d21cb9cee2ef3b8fffa8bfddaf503310 |
| check.jpg | 19:19:16 | 858×458 | 5090b0c1e1d8e9e138c2960f449d1606619809df | 99cd1796702c8c2c263941131ca014adad28340e33416e6430aec181e76e59d0 |
| ten-to-call.jpg | 19:25:53 | 858×458 | cd64dd762ec1b5e3cf839224418d0cc537b52cdd | 550e460e5d9f27dfec5e250aea94103b6c21e1497dbc796c503c74dbb053b521 |
| call.jpg | 19:27:23 | 858×458 | 876268dbdf763487d7adc318ca08059e4c01030b | 992d54445d21d9d0589a2daf2ff8a4ccec530076e5646469ccc439d01fa84ae0 |
| draw.jpg | 19:35:04 | 858×458 | 16061801ace540a2ad3bec1a9058bc9836986881 | 15c9da436d8c26a516dcf27b2b73ef1042532ab107d0a2c5d6bd8675981ff2c8 |
| kept.jpg | 19:35:25 | 858×458 | ea56cb8db574d2c0a8e9fe2365829ec76c5e076a | 03b79cdc9c029adbb5f42a2975946a2abdf72eee65e230da4a54209ec62bab32 |

## The next wager

MEASURED: Vince checked at 1797, Sal bet at 1901, Donnie called at 2003. At tick 2006, $60 pot, the player's turn again with $190 behind and $10 to call. The natural mouse press at (289,375) put stack.You.14 in the left hand by tick 2038. Dragged through (305,371), (326,363), (348,356), (371,348), (391,342), (410,337), still held at 2110. Released once at (410,337); the hand was empty by tick 2131. The caption on call.jpg belongs to Donnie, not the player.

MEASURED: At tick 2211, 19:28:45 MT, the last move was the player's call at tick 2208. Vince was next. The player had $180, five cards, the pot had $70, and total cash remained $800. No reload, debug action or second visit.

## Keeping all five

MEASURED: Vince called at tick 2377; the pot rose to $80. By 2479 it was Donnie's draw. At tick 2651 the pending draw was the player's, with five cards, $180 behind and $80 pot. Pressed K once at 19:35:04 as the keep-all-five move. At 19:35:21 tick 2677, the player had exchanged zero cards and still held five, Vince was next to draw, the pot was $80 and the player had $180. Total cash remained $800. The 98 frame resource timings had no HTTP status at or above 400 and the game's failure flag was absent. No claim of complete browser log coverage.

The same session was left seated after this action. No showdown or payout was observed during B15194. No programmatic game input, timer change, new seat or network retry was used.

# B15170 · L bankroll and service

Clean 77744960e84f712b58a7f8d3af8bb9789b1d02b8 tree f68a03791206c5a835b3e041dae07288944e29f9 before and after. Job 87198, 190/380 s, 141.446 s elapsed, exit 0. One stock worker, no concurrent capture or other unit job. c.log preserves the command, measurements, timings and all 16 passing rows; working path, trailing spaces and terminal colors normalized.

- held-bankroll/purchase 8/8. In the crossing-line case a purchased roll did not become a bet. Both timeout and leave refunded $50, no order handed over. A $10 purchase returned $40 physical change. Paying the ante instead gave a single short response, $40 cash and $40 pot. No first lost hold, mismatched owner, early change or accounting drift in the eight traces.
- shop.buying-fair 8/8. First card at 1542 without buying, 2094 with one press and 1921 with repeated presses (bound 2700). Service did not prevent the tested game steps. The tests use presses; these numbers do not measure actual menu navigation time.

Group C is separate from the unresolved B15156 desktop-lean timeouts. No changed product, fixtures, gates or thresholds.

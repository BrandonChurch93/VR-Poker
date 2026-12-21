# B15946 — one mouse at the table

The focused check stopped at the first player ante. A paid cassette Play event is established, not a completed hand, a sound mix or a release decision. There were two process starts and one engine start. Neither process changed the product, observer, seed or baseline.

## Provenance

Both starts used clean b067b3b9aa78cc7284922575dd187e229deb4124, tree f362e3f6d480c4aaebdeb8548e1e1d54440b6242. The only change from 6dac2d125d31a215f4a4eb8b8c71c683f4d5cc31 is [the observer](continuous.mjs), SHA-256 26d4f5dc043040df3e2e1a976d0f9f21b10ab131255e37b45ba8eff8dfc19a8b. The parent tree, scoped path history and project log showed no prior run of this combined input path.

Both commands: `timeout -s KILL 360s node --max-old-space-size=4096 --import tsx tests/B15946/continuous.mjs`. Estimated 180 seconds each. Times below are December 21, 2026, Mountain Time.

| Process | Start | End | Seconds | Exit | Engines | Stop |
| --- | --- | --- | ---: | ---: | ---: | --- |
| [1](start-1.md) | 01:13:37.749 | 01:13:38.564 | 0.815 | 1 | 0 | Missing local audio format input |
| [2](start-2.json) | 01:14:17.728 | 01:14:36.960 | 19.232 | 1 | 1 | Zero matching player ante rows, one expected |

Start 1 is retained in the [sanitized error log](start-1-sanitized.txt). Before the last authorized start, the seven previously omitted paths were checked out from the same commit and verified against Git, including the 3,350-byte audio/FORMAT.json. Static checks covered 490 paths and two additional bundled fonts. All 3,163 production audio paths matched Git, including public/audio/manifest.json SHA-256 60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a. The separate reference copy passed 15/15 again. Free disk before and after start 2: 16,806,666,240 and 16,797,908,992 bytes. Peak process RSS 588,052 KiB. Raw combined output SHA-256: aa1a29641b10627498b0f4c48a63f7154798002a9239448614a5b240028a3df4. The JSON receipt only normalizes error paths and formatting.

## What happened

Single live-mode night.first, seed 1987, 60 ticks/s. One mouse supplied 264 inputs, no autoplay. All 5,751 observed ticks passed stack conservation and 52 distinct card ID and rank/suit checks. The production list reported 772 items and file timing for 635 of 657 lines.

- The three other seats anted $10 each at ticks 3508, 3538 and 3568. The player still held $200 and the pot held $30.
- The Buy contact was observed at 4226. The single $50 charge to the house was logged at 4316, leaving $150. The matching bought.1 was at rest at 4849. No other debit, player ante or refund was observed.
- The right hand held bought.1 at 5117. The Play row was non-looping tape.donnie, key boombox.tape, source thing:bought.1. The use event followed at 5118. The box was released and the game still indicated playback by 5437.
- The ante gesture began at 5509. The selected stack passed the held-ID assertion. The button was released at 5691 and the check at 5751 found no player ante_paid row. Both hands were empty, the player still had $150, the pot remained $30, and the pending action was still You / ante. No move_refused row was observed.
- This is the limit of the observation, not proof of permanent rejection. No later tick was sampled. The observer's lateInputs counter concerns input after releasing Leave; that boundary was never reached. It does not measure a late ante.

No draw, payout, watch exit or farewell was reached. The mixer never ran: used and missing counts are unknown, not zero. No concurrent speech or sound output is established, and no prior B15937 overlap exclusion changes. No render, generation, paid call or external fee occurred.

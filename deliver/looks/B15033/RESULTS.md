# B15033 · Using earlier purchases during the keys decision

Measured on private C `0400f69da12acf40f970f99134dcc52422129481` with only [this test](../../../tests/B15033/keys.test.ts) added in `fc584f69ca0b72723818bb9d681cf475b4ca7e04` (blob `bac22091b21e758b9c7d0bb3b5b0066d47a969f5`). No production changes. [Final verbose output (trailing blank line removed)](matrix.log) has 15 KEYS33 records and 15 REPLIES records. SHA-256: `99aa7d455327c7316d4f7481cfd667f50b31007c101042a12964802293113e56`.

## What passed

16/16: catalog guard and 15 full joined streams. Five three-item groups rotate targets three ways. Joining each KEYS33 hit to its REPLIES row by run, event and tick yielded 45 distinct item/man pairs. All 45 orders were served before the offer and all 45 uses reached the game exactly one tick after dispatch, still during the broke decision. Boombox, flare and bottle rocket have no aimed target in this matrix. Boombox purchases help spend the stock $200.

- Live seed 1, byHands on, autoplay off. Scripted shop.buy, usePress and pokerKeys y/d/s via normal inputs. Not physical controller evidence, not a wager replay, not proof of a particular projectile path or a rendered gesture. No game-state edits, direct engine use/buy calls, fabricated cash, timer changes or injected views. The existing joined comeback matrix covered four other stages; shop-last-chance exercised tank and camera here. B15003 not repeated.
- At the offer and until y: [pot, Sal, Vince, Donnie, You] = [3,19,19,19,0] in $10 stacks. Men had anted one each. Uses at +2, +6, +10 seconds from the first input tick after keys_offered; y at +15 s, not an expired decision. Each man added four to match five. The ring settled in the middle. Every night reached showdown, 15-stack pot, keys_lost, hand_ended and night_ended (lost_keys_hand), not a second deal. Final stacks [0,30,15,15,0], same single ring asleep with Sal; last world ticks ranged 11624–13092. Each viewed tick checks 52 card ids and faces, single ring, nonnegative stack conservation including purchases. End checks include physical stacks and empty physical pot.
- KEYS33 hits: [item, target, order, delivery tick, event, dispatch tick, game receipt tick]. Offer and middle are post-step world counters; route uses event ticks. Action-specific checks include print subject, wet/frost, lighter, firecracker startle state, hair, tonic and conversion of the only roll into quarters. Event and response receipts are not assertions that every stroke was drawn.

## Replies at 60 Hz

32 aimed uses had a scripted moment and all 32 started; 13 had no moment. Longest aimed waits (event to first line, including time after stake):

| Run and event | First line | Ticks | Seconds | In progress or ahead |
|---|---|---:|---:|---|
| tonic/0 darts at Vince | G3.05 | 6465 → 7902 | 23.95 | B12.04–08, G5.13, G5.r02, G5.14 |
| extinguisher/2 beer on Sal | H1.10 | 6161 → 7316 | 19.25 | G4.24, B12.04–08, A2.03 |
| tonic/0 growth on Sal | G5.13 | 6225 → 7356 | 18.85 | G2.01, B12.04–08 |

Across all shop records the longest was buy.card, 200 → 3710 (58.5 s), with E1.01–14, E1.19–23, E2.01 and G3.17 ahead in camera/0. The three whiskey_bottle rotations also record buy.again at 6614 with no words: G1.m03 note at 6615 says no line left or chance went the other way. These were repeat purchases, not aimed misses. Intervals overlap; they do not establish the cause of every tick of wait.

## Reproduction and failures

Use the regular installed checkout, a verified separate reference copy and Node 20.20.2. From the repository root with VRPOKER_REFERENCE_COPY already exported:

```sh
timeout 60 node_modules/.bin/tsc --noEmit --pretty false
timeout 220 node_modules/.bin/vitest run --project unit tests/B15033 --no-color --reporter=verbose
```

15 GiB free before runs. Setup job 96136 copy/install 1.81/5.22 s. Test attempts including the two harness errors:

1. 27784 typecheck 9.52 s, 85434 Vitest 45.32 s: catalog passed, 15 stopped at offer. I had required zero pot despite the three already paid antes. Corrected to check both antes and remaining match increments (src/game/game.ts nextAnte/manMatchesKeys).
2. 17739 typecheck 8.53 s, Vitest 88.99 s: 10 passed, six failed. Three checked intact roll after crack_roll had converted it to quarters (src/shop/engine.ts); three requested an unsupported scripted lighter shut at 6765 (src/shop/gags.ts). Checked conversion and omitted invalid cleanup, retaining the no-refusal assertion.
3. 82430 typecheck 8.42 s, Vitest 99.62 s (101.86 s wall), 16 passed. No further attempts. This is focused coverage, not the full suite or a product change.

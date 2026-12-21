# B16171 — AF player inputs

Six unchanged files, 38/38 passed, zero skipped, exit 0. Tested [AF](https://github.com/BrandonChurch93/VR-Poker/commit/e81f0da73b5a07b8015e124b4c3e63c38ba238c3), tree c090a69ad1d312dec61ebeb7e6fa9be58c4710d4, sole parent d801855e8157c25184f2fd7193deef620707de57. No tracked changes before or after the run. Receipt only, added afterward.

| File under tests | Passed | What entered the game and what it did |
| --- | ---: | --- |
| hands.mouse-rising-dial-b16122.test.ts | 10 | Mouse source: W, projected pointer down/up on the rising dial at 22. One watch.help at 89, matching the H control, then a fresh click closes. A bezel miss did not queue Help. |
| hands.watch-tracked-tap.test.ts | 7 | Hands-system bench: paired simulated joint arrays, not controllers. One event per new tap, none for missed tip or false reconnect. |
| hands.watch-reconnect.test.ts | 15 | Two emulated controller grips through sessionInputs and headsetSource, trigger and squeeze zero. Both dwell cases recorded Help at 504 and Leave at 735 only. Interrupted holds required fresh contact. |
| B16148/full-fan.test.ts | 2 | Both controller grips, then a separate run with tracked joints on both hands. Pose planner, no named holds or presses. In both runs: draw 1962, lift 2054, all five released 2085, last home 2145, lifted again 2263. Same $40 pot, $190 each and $800 total. |
| B16155/draw-slide.test.ts | 3 | Mouse and keyboard through mouseHands. One player slide at card.42 on 6618; one at the centre of card.42 and card.15 on 6875, identical live and capture. Throw at Vince returned without exchange or player slide. Separate fallback probes operate on copies, not the live game. |
| headset.b10731-offer.test.ts | 1 | Stock keys.offer preset, left controller and tracked joints in sequence, right absent. Loss and closed source switch did not commit. Deliberate release gave one stake_keys and one keys_staked; Vince to match. No shake-sound assertion. |

1. Sparse preparation: 12,984,983,552 bytes free, 1.406 s wall (90/180 s estimate/limit). Package and lock unchanged; reused installed dependencies. Checked 15/15 hashes on exported copies.
2. Serial Vitest 4.1.12: 12,906,708,992 bytes free, 132.39 s Vitest, 134.808 s wall (180/360 s estimate/limit). No retry or third start.

```sh
VRPOKER_REFERENCE_COPY="$PWD/out/AFpins" NO_COLOR=1 timeout 360 npm test -- --maxWorkers=1 --no-file-parallelism tests/hands.mouse-rising-dial-b16122.test.ts tests/hands.watch-tracked-tap.test.ts tests/B16148/full-fan.test.ts tests/B16155/draw-slide.test.ts tests/headset.b10731-offer.test.ts tests/hands.watch-reconnect.test.ts
```

This checks simulated input and engine events, not browser activation, public hosting, headset hardware, stereo images, shader compilation or audible playback. No build or deployment.

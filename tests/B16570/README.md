# B16570 — held tonic opening: isolated candidate, typecheck failed

Candidate a86c5629f82ba1be2e8d7c65b271e6ccc01269cd directly above 3b257458e3fafa1b0c8d85255aaf470ec4b51d70. It preserves the exact tested bytes; this child adds only evidence. Not a development join. Logs omit terminal colors and replace the origin URL and local checkout root. No tests were rerun for packaging.

## Three starts, all consumed

- Setup (60 s estimate / 120 s cap, +512 MiB): exit 127, missing /usr/bin/time, no test launch.
- Checkout and intended red (180/360 s, +1 GiB): exit 129 after 2.412 s. Verified all 16 copies and 15 manifest entries; switched to the exact parent. Optional git sparse-checkout add --no-cone was rejected before Vitest launched. No baseline run.
- Combined (240/480 s, +1 GiB): 117.688 s, overall exit 1. Free 17151254528 bytes before tests and 17151229952 before tsc. Vitest 7/7 files, 45/45 tests passed, exit 0. Full npm run typecheck exit 1.

    node_modules/.bin/vitest run --project unit tests/B16570/tonic.test.ts tests/shop.tonic-seam.test.ts tests/shop.tonic-recut.test.ts tests/tonic-replies/queued.test.ts tests/B16343/repair.test.ts tests/shop.hands-combinations.test.ts tests/B16539/touch-sound.test.ts --maxWorkers=1 --retry=0 --no-color
    npm run typecheck

Typecheck: 27 TS2307, 9 TS7006 and 2 TS7053 in stock tests. No diagnostics named either changed file. These four imports were missing locally but present in the parent tree:

- pipeline/look/bench/hands_tools/card_fit.ts
- pipeline/look/bench/hands_tools/hold_fit.ts
- pipeline/faces/lips_gap.ts
- kit/notes/third_reader/backed22.ts

## What was measured

Seed 41, live game with scripted purchase and pickup inputs then controller grips and triggers. Two $30 charges, $200 to $140. Tick 2030: bought.2 opened at [0.2876278, 1.0586115, 0.399064], event matched exactly. The unchanged generic resolver on the same frame selected bought.1, 0.5681517016553678 m away. This is a counterfactual, not a red run. Tick 2050: bought.1 opened, generic distance 0. Takes/gains 0/0.86274 and 1/1 matched the separate nominal random stream, including final states. No repeats on second squeezes. Unplaced anonymous opening kept the seat fallback and unity gain. Event-log checks only, not audible playback or a persistence round trip.

The binding is a transient existing weak-map entry on physical tonic.open only. No new hook fields or changes to the recorded format, RNG, captions, splash/grow or scripted handling.

## SHA-256

    9dbc6527012001d408b5a6dc7feede65f32433af813efeedfb802377b41aa942  src/shop/engine.ts
    27c55f38e0b264a135fb4d80d5103cceb31fbec8279b07d7f5f1f6f446650c8a  tests/B16570/tonic.test.ts
    3e737f6a9117cec194b02103b357f8668fae9adb86a8a8cd0bf25efab8948548  setup.log
    c196e8ffb546b051b4c902135d42549e0e5ec69162d22087f8d1c52b4f218d23  checkout.log
    7525f36a10af7e6d49732d1aa4bad165a7cc55e30aabfc95662ce930c52228e0  combined.log

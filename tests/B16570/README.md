# B16570 — second tonic cap: evidence only

Parent 3b257458e3fafa1b0c8d85255aaf470ec4b51d70. No production change or executable test committed. The provisional edit and the exact test run are archived here as text. No red run took place. No fourth start.

## Measured

With the provisional one-line hook-identity binding, 45/45 tests passed in 7/7 files. Full typecheck failed. Combined exit 1. This is a game event log, not recorded playback.

At live seed 41, two $30 orders reduced $200 to $140. Scripted purchase presses and grips, then controller wrist and trigger inputs. The right hand opened bought.2 at tick 2030: the logged position matched [0.2876278, 1.0586115, 0.399064]. In the same frame the unmodified generic resolver returned bought.1 at [-0.2805143, 1.0589733, 0.4023472], 0.5681517016553678 m away. This is a counterfactual lookup, not a pre-change run. The left opened bought.1 at tick 2050, delta 0. The two take/gain pairs (0, 0.86274) and (1, 1) matched an independent seeded nominal playback stream, including final piece/level states. No repeated opening from squeezing again. Without a placed bottle, anonymous opening kept the seat fallback and unity gain.

The provisional binding uses the existing transient noiseThing map only for a non-scripted held tonic opening. Source remains tonic. No hook or recording schema edits, no new random draws in production, no changes to shake, scalp cues, captions or action scheduling. Persistence was not independently round-trip tested.

## Starts and limits

- 1: estimate 60 s, cap 120 s, +512 MiB. Missing /usr/bin/time prevented the timed shell from launching (127). No repository setup or tests ran. See setup.log.
- 2: revised estimate 180 s, cap 360 s, +1 GiB. Reused sparse clone. Verified all 16 by blob ID and all 15 manifest entries in fresh ignored copies, fetched and switched to the exact parent. Package and lock unchanged. Optional sparse-checkout add --no-cone rejected (129, 2.412 s); the existing noncone pattern already included test TypeScript. No Vitest launch. See checkout.log.
- 3: estimate 240 s, cap 480 s, +1 GiB. One combined run 117.688 s. Free bytes immediately before tests 17151254528 and before tsc 17151229952. See combined.log. No reinstall or repinning.

    node_modules/.bin/vitest run --project unit tests/B16570/tonic.test.ts tests/shop.tonic-seam.test.ts tests/shop.tonic-recut.test.ts tests/tonic-replies/queued.test.ts tests/B16343/repair.test.ts tests/shop.hands-combinations.test.ts tests/B16539/touch-sound.test.ts --maxWorkers=1 --retry=0 --no-color
    npm run typecheck

Typecheck reported 27 TS2307, 9 TS7006 and 2 TS7053 in stock tests. Four imported modules existed in the parent tree but were outside the sparse checkout: pipeline/look/bench/hands_tools/card_fit.ts and hold_fit.ts, pipeline/faces/lips_gap.ts and kit/notes/third_reader/backed22.ts. No diagnostics named the changed files. This is not a passing typecheck.

## SHA-256

    3e737f6a9117cec194b02103b357f8668fae9adb86a8a8cd0bf25efab8948548  setup.log
    79ab89a7b0843094111e36f220347fa84e024ffb367ca7f56d6ec2014e786eb4  checkout.log
    4769993ec24fe1330bd8afec853f671d36ae660f88810b342b6a1e1ba4667691  combined.log
    644b1081235a702a74055c93f5162dd2e57a369adfb17ad0512036379fc1e6cc  provisional.diff
    27c55f38e0b264a135fb4d80d5103cceb31fbec8279b07d7f5f1f6f446650c8a  tonic.test.ts.txt
    9dbc6527012001d408b5a6dc7feede65f32433af813efeedfb802377b41aa942  provisional src/shop/engine.ts

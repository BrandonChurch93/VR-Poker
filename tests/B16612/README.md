# B16612: room shaders and voice integration

On 21 December 2026 the stock unit suite selected below passed 61 of 61 tests; the stock browser file passed both tiers. No selected test was skipped. This is a limited join check, not a whole-game release verdict.

Base: `lead/join-b16610` at `09ee0272421342e934072463ec9db3eefa5e431a`, tree `25e4a2e272023dbb3fc24118217aee67a09b5412`. This receipt is separate from the measured checkout. The tracked tree was clean before and after the runs. No source, fixtures, checks, tests, timeouts or pins were changed.

## Room results

| Tier | Compiles | Links | Wall RGB | Print slots | Developed / drawn | Shader / console shader / GL errors | Test time |
| --- | ---: | ---: | --- | ---: | --- | --- | ---: |
| Rough | 142 | 71 | 117, 84, 60 | 6 | print_1, share 1, drawn 1 | 0 / 0 / 0 | 32.300 s |
| Film | 216 | 108 | 116, 83, 59 | 6 | print_1, share 1, drawn 1 | 0 / 0 / 0 | 184.110 s |

One browser-project invocation ran the two stock rows serially, each in its own Chromium instance with software WebGL2. The stock test uses the room views, the wall sample and the developed camera print. The build warning about deprecated inlineDynamicImports was present; the test did not report a shader failure.

## Voice and listener results

| Stock file | Passed |
| --- | ---: |
| tests/livesound.loader.test.ts | 26 |
| tests/livesound.demand.test.ts | 10 |
| tests/livesound.engine.test.ts | 14 |
| tests/engine.wordtimes.test.ts | 2 |
| tests/B16598/line-recovery.test.ts | 7 |
| tests/B16564/listener.test.ts | 2 |

The loader read 635 timed lines with 3,488 words and zero failed timing flags. The caption path kept 597 rows on both reads. The engine cases use 9,000-tick stretches, not a full night. B16598 covers recovery and refusal after eviction; B16564 covers the current viewer and a repeat draw without advancing the world or replaying starts. These unit tests use test audio and simulated conditions; they do not demonstrate native playback or hearing.

Excluded: heldlines and full-night runs, the rest of the unit and browser suites, the separate join shader-console test, any new native-voice or XR seat, hardware headset or GPU testing, independent production build, and typecheck. The browser file uses its own frozen build. No custom measurements were added to either test.

## Execution record

| UTC | Action | Time | Available bytes before → after | Result |
| --- | --- | ---: | --- | --- |
| 15:27:27–15:27:54 | Scoped checkout, same package and lockfile, existing dependency copy | 27 s | 11,876,909,056 → 10,682,548,224 | Exact commit and tree |
| 15:28:02–15:29:12 | Unit project | 70 s | 10,682,552,320 → 10,682,527,744 | Vitest 0, 6 files |
| 15:29:17–15:33:03 | Browser project | 226 s | 10,682,527,744 → 10,675,355,648 | Vitest 0, 1 file |

Each direct test exit came from Bash PIPESTATUS[0] before any follow-up command. The outer polling wrapper separately displayed 1 for both completed calls, inconsistent with the direct statuses, complete pass summaries and successful post-run checks. No retries. All 12 measured input hashes matched before and after browser work and after unit work. The detached working copy's manifest verified 15/15 at each gate.

```sh
node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/livesound.loader.test.ts tests/livesound.demand.test.ts tests/livesound.engine.test.ts tests/engine.wordtimes.test.ts tests/B16598/line-recovery.test.ts tests/B16564/listener.test.ts --reporter verbose
node_modules/.bin/vitest run --project browser --maxWorkers=1 tests/room.shaders.test.ts --reporter verbose
```

## SHA-256

First two rows are the private unabridged logs (not the sanitized text files). Following rows identify the stock inputs.

```text
29f7d9aced251a6cfe5e3d7253726030938f482e4422e7b969146e048d922e43  out/work/unit.log
231bdc66a493e3e06d5c85108447db65f70d83ab9bd4a1bcf14f8fdd71125e9d  out/work/shaders.log
1fab3b58b9c1a8583d7b08aadcf71efc66381db4c931efa87c7ae5219b3f0fe9  tests/livesound.loader.test.ts
82da70d94e3b4e8b55e662d4bafde675413162092569e42eb391488c0c427b5e  tests/livesound.demand.test.ts
2f8ee804f560e751d0266a2dd1d9cd66cd04bc1e67a297b036bf9e93f77ed810  tests/livesound.engine.test.ts
c400942edf8c00d60e58f6f184c97b8f9faca84117d167d56cd8f84464130474  tests/engine.wordtimes.test.ts
d8057787c86d10c189341e764568530a024f4a9a29c45af22671311ac683b07a  tests/B16598/line-recovery.test.ts
8d6a113dafd3046fd465f2237f15c33cfd703277fbb6265730642abfe4635e61  tests/B16564/listener.test.ts
8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
bc0f222fffecf4deac4a3bf6bb6a1639a2cbfcfb1dc55c36c0f771761538650a  src/sound/loader.ts
3e0b92230163a302b1d2d8f82ac01f1e2956fe00fb2613b5206092fb16d719a5  src/sound/player.ts
d0348ebbfe1f20c001cd107d845a24f245f49f0bfe6002b0c0d9c69a9c04e1d3  src/sound/index.ts
6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  vite.config.ts
```

The adjacent [unit](unit.txt) and [shader](shaders.txt) transcripts omit the local checkout path and trim whitespace.

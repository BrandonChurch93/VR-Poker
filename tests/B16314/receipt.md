# B16314 · Joined rocket and fold checks

The requested serial selection passed **588/588 in 14 files** and the stock typecheck exited 0. This is selected unit evidence, not a whole-game gate or a headset, release or rendering check.

Source: [lead/join-b16314](https://github.com/BrandonChurch93/VR-Poker/commit/9bf95752767eeee7c333549b71748c4058ce982a), tree `e9f83a35462459f4ed7ea8f9092af105da6e190c`, sole parent `e021abdcc50dc6de3d84a903b261fc0502514b12`. The fetched Git object matched the remote metadata. No changes or untracked files in the tested tree. The evidence files were copied in only afterwards.

| Start, 21 Dec 2026 UTC | Estimate / limit | Free bytes before | Result |
| --- | --- | ---: | --- |
| [1 · Checkout](setup.log) 11:42:13.622 | 120 / 240 s | 17,179,615,232 | Exit 0, 2.31 s between ISO stamps |
| [2 · Serial Vitest](suite.log) 11:42:18.594 | 320 / 640 s | 17,119,059,968 | Exit 0, 204.27 s reported, 206.856 s wall |
| [3 · Typecheck](type.log) 11:45:47.795 | 30 / 60 s | 17,118,965,760 | Exit 0, 9.237 s wall |

All three starts spent. Floor 5,368,709,120 bytes. The setup log's final `elapsed_ms` label is wrong: this environment printed nine fractional digits for both `%3N` and `%N`, so 2318760802 counts nanoseconds, not milliseconds. The original log is preserved; its ISO timestamps bound the operation. Later logs explicitly label nanoseconds.

The 15 SHA-256 manifest entries passed on a fresh external copy made directly from the pinned Git blobs, selected by `VRPOKER_REFERENCE_COPY`. Package and lockfile were unchanged, so installed dependencies were reused. All 14 selected test files, the third-reader input and G5.15 face data matched their Git blob IDs before testing; setup lists byte hashes. No fixture, timing or code changes.

```sh
npm test -- --no-file-parallelism --maxWorkers=1 tests/B16308 tests/B16309 tests/B16299 tests/B16281 tests/B16267 tests/B16251 tests/B16180/rocket-sound.test.ts tests/livesound.player.test.ts tests/livesound.places.test.ts
npm run typecheck
```

Vitest 4.1.12, stock unit timing. The selected files covered B16308 flight (3), B16309 mixed fold (377), B16299 settled cards (80), B16281 split fold (31), B16267 touch fold (23), B16251 fold price (24), B16180 rocket sound (5), live player (44) and sound placement (1).

| Unmodified log | SHA-256 |
| --- | --- |
| setup.log | `17dca6d08a70d5b353ddaf865ec1a393014411e83e538b765a926b7b9f4638e1` |
| suite.log | `54dd6613e928b77e508e4edb3a25ab5c99aa494adc07d80443d8eabac06bdbef` |
| type.log | `0b8d1ff0d91ff2bec1996ce8c8229db1dde41b23f042658afdfddf37f2992cd1` |

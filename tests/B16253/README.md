# B16253 — a moving cassette player in replay

The [persistent six tests](tape.test.ts) and [six stock comparisons](comparison.ts.txt) passed alongside 64 regressions in one serial run. Dry in-memory fixture mixes use existing shipped Opus, not a live listening trial or media export. The second start failed before Vitest; there was no stand-alone behavioral red.

| Revision | Commit | Tree |
|---|---|---|
| Staged B16248 | 039fb4a8c0dd2a8eb7a02b35fe7e2ee12e2f8386 | dc947e30a1f07d6a89018332153cbc9da8ca6f0e |
| Tests | 20b9a78ac39b85e7b295b789951705738011da41 | 422a2d19aad912b0e774423862a4c215fd8e280f |
| Fix | 1eb2bbbbfd56c0e1ed6163d5758264541586bc2b | 2d96556b4517ab020303642988e4dc016f914600 |

The [physical controls](../../src/shop/engine.ts#L234) name the purchased machine on [both speaker rows](../../src/shop/items.ts#L471). The [live player](../../src/sound/player.ts#L1456) updates the source. [World recording](../../src/capture/worldtake.ts#L268) preserves changed things on local ticks. The [offline reader](../../tools/mix.mjs#L322) now follows only those two exact keyed rows with a matching purchased deck. Missing, ambiguous, broken, malformed, away or unrelated positions do not replace the last good position. A new play gets its own cursor.

## Paired readings

At local ticks 4 and 20, normalized right-minus-left energy was about −0.646114 twice in the staged reader, for music and hiss separately. Both changed from −0.646114 to +0.646114 with the fix. Both readers used the same files and reported identical played rows. Left-then-right Float32 controls in the [run log](final.log) matched byte for byte:

| Staged and fixed control | SHA-256 |
|---|---|
| Stationary music | 045224856cc1037477dba331b8c5eccf6c3f6530d9a59c4d898a33e6a0a35251 |
| Stationary hiss | b452259a19a46489258253341f74ec5bb9189f79cb345df98930fc0f2151bd8f |
| Radio static | 2d8c624fa3bfba4a8e5091bfa5dcf66af390bb70a50e696c66441eeb8b13b704 |
| Button | f5888bf0856cdee7a04be9e008f43cf0c75c71a5a494e8ddf3ee9c273377fc82 |

In the permanent fixture, doubling distance gave amplitude ratios 1 for music and 0.50000000016 for hiss. The stop at 34 left a fading signal at tick 35 and silence at 37. Both static-delayed starts were sample 7200. Replacement ID, clip interior, peak, speaker band, wrong key, generic source and malformed controls passed. The different-duration stationary pair hash in this fixture was 63af23a44f5ab26d583c5fbc61bf59405f29f5bc5fe0ea150902c59c3c0fd526.

## December 21, 2026 MT

Three starts, no retries. Process groups had a one-second kill grace. The logs omit terminal colors and trailing spaces.

| Start | Free bytes at last guard | Estimate / limit (s) | Result |
|---|---:|---:|---|
| [04:03:26 setup](prep.log) | 6832631808 | 60 / 120 | Exact staged checkout; external 15/15 twice |
| [04:03:56 attempted red](red.log) | Not reached | 75 / 150 | Optional checksum named tape.buttons.ogg instead of tape.buttons.1.ogg, exit 1 before guard or test launch |
| [04:04:36 comparison](final.log) | 6832467968 | 150 / 300 | External 15/15 twice, 76/76 across 12 files in 55.06 s Vitest, exit 0 |

Before committing the implementation, checkout-index extracted the unmodified staged tools/mix.mjs to out/work/b16253, with lib linked to the same unchanged tools/lib. Its Git blob was 0ab5edb634a703221710627207f2e5bfb647859a, SHA-256 3dd9840081449d4d327c8933d0373f3c7fa90a9ba804388e09e0df8c31d6e9cd. The permanent fixture hash stayed d3242d6352dbd6c8c05b5932ca7a8e1c49f561fb3c59442ad6db83ede12a568b. Neither the product nor the permanent tests depend on the temporary comparison files.

To reproduce from the proof branch in a fresh checkout with locked dependencies and the staged object available, reinstate comparison.ts.txt as tests/B16253/comparison.test.ts, require the verified external copy and over 5 GiB free, and use the same 300 s group limit:

```bash
mkdir -p out/work/b16253
git show 039fb4a8c0dd2a8eb7a02b35fe7e2ee12e2f8386:tools/mix.mjs > out/work/b16253/mix.mjs
test "$(git hash-object out/work/b16253/mix.mjs)" = 0ab5edb634a703221710627207f2e5bfb647859a || exit 1
ln -s "$PWD/tools/lib" out/work/b16253/lib
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16253/{tape,comparison}.test.ts tests/B16246/flare.test.ts tests/B16235/ears.test.ts tests/B16231/flame.test.ts tests/B16217/listener.test.ts tests/tools.{mix,mixsilent,places,room,duck,duckfurther}.test.ts
```

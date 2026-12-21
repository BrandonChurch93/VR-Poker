# B16246 — the named flare in offline replay

The [same controlled world take fixture](flare.test.ts) uses the shipped flare.burn Opus loop, 0.5 to 10.5 seconds. It compares the dry ears in memory, not a live session, listening trial or media export.

| Revision | Commit | Tree |
|---|---|---|
| B16243 | 7b08cf0143d63c1616388ca70a2c566a25a15517 | f7b4fa73ca9354a9cd29448bd9195dd25f34f0be |
| Red fixture | 9a33926693709873fa280577fbc9a7a6b4bba9b7 | 73115326e0d38a1c6f0f728135b21fd6f597ee2f |
| Implementation | ffe2c39f6ab4ed4f206dbc1ebd8cb2fe0132c730 | 8a74dac3afabbffbc441156def0fd56b3790dc1f |

The [shop](../../src/shop/items.ts#L592) writes one keyed loop and [names the burning thing](../../src/shop/engine.ts#L2052). The [live player](../../src/sound/player.ts#L1420) tracks named things. The [offline reader](../../tools/mix.mjs#L322) now follows a flare of the same ID while in the room, including after release. The existing lighter still needs a hand. No change to event history, live code, levels, assets or interpolation.

## Measurements

Normalized right-minus-left energy in ticks 2, 6, 10, 14, 17, 19, 21, 25 stayed near −0.646114 on red. On green it was left, right, left, then right through the remaining five windows, magnitude 0.646114. The cursor kept the last position through missing and invalid data, an away position and a stop fade. The test checks silence after the fade and exact clip interior samples.

For separate keyed plays, left/right/right became right/right/left as the new purchase moved. Stationary left-then-right Float32 SHA-256 stayed 50e356f11852a45a490394959ae2a7a5751d22f800d2dc2a80cfb7eb3a648484. Wrong IDs, wrong kind, wrong key, anonymous sources and non-loop controls match absent motion.

## Three starts, December 21, 2026 MT

Each start required 15/15 external checksums and more than 5 GiB free. Group timeouts had a one-second kill grace. The logs omit terminal coloring and trailing spaces.

| Start | Free bytes at last guard | Estimate / limit (s) | Result |
|---|---:|---:|---|
| [03:57:29 setup](prep.log) | 6833512448 | 60 / 120 | Exit 128: missing sparse blob, no test |
| [03:58:02 recovery and red](red.log) | 6833385472 | 60 / 120 | 2 movement failures, 1 control passed, 5.93 s Vitest, exit 1 |
| [03:58:27 green](green.log) | 6833348608 | 130 / 260 | 64/64 in 10 files, 42.53 s Vitest, exit 0 |

Lazy fetching stayed disabled. Start two fetched only the three missing B16243 blobs for src/shop/system.ts, src/sound/PLAYED-SHOP-MUSIC.md and src/sound/PLAYED.md. Non-overwriting checkout-index recovered the previous proof files. Sparse inclusion of tests/B16235 restored the regression suite. Before red, the B16243 index tree was verified, the new fixture was the only untracked change, and its commit left a clean worktree.

```bash
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16246/flare.test.ts
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16246/flare.test.ts tests/B16235/ears.test.ts tests/B16231/flame.test.ts tests/B16217/listener.test.ts tests/tools.{mix,mixsilent,places,room,duck,duckfurther}.test.ts
```

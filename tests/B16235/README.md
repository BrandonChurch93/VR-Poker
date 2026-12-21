# B16235 — recorded head turns in offline stereo

The [same four tests](ears.test.ts) ran on both revisions. Dry mixTake reads existing shipped Opus in controlled world-take fixtures, not a headset or a listening trial. No live changes, media production, browser, HRTF equivalence claim or full export.

| Revision | SHA | Tree |
|---|---|---|
| B16231 | 80e827fab2c4a5e5d71fa7c59907467ee7d76c73 | 0942d302109307624c062ee4135077f997fdbb5b |
| Test | 911f0c7021b8b5ec18be237d6a26a807bfb97c06 | 3d74b2a4ca653951715f972e691313f38a4ea0ed |
| Fix | e8e20de5c9cd705988f09dbd0a09dbe757ca532b | 0ee661fbce0be391466e8241722046b00378454a |

[The live listener](../../src/sound/player.ts#L1199) turns forward and up. [Phase 7](../../tools/phase7take.mjs#L381) directs the head and stores sparse local slices. [mixTake](../../tools/mix.mjs#L554) now requests the world pose; [placeOf](../../tools/lib/mixer.mjs#L322) projects the world offset onto head right and back before the existing equal-power split. The world distance, trims, room feed, and gain interpolation remain unchanged. The mix CLI listener description was updated by inspection; the CLI was not launched.

## Results

- E2.04, preroll 60 ticks: normalized right-minus-left energy at local ticks 3, 8, 16 changed from 0/0/0 to +1/−1/+1. Per-channel true peak rose from −5.91 to −2.90 dB, within cap. The cut interior matches the full mix sample for sample.
- Moving flame: 0/0/0/0 became +1/−1/+1/−1 across ticks 3, 8, 12, 17. Midpoint left/right RMS ratio 0.99666. Compound rotation changed right gain from 0.51159 to 0.95106 with distance 13 m and fall 1/13. Both signs of q, centered vertical and both no-place modes are checked.
- The fixed line and unplaced room-tone Float32 stereo SHA-256 values match across logs. Invalid/identity rotations and legacy tracks match missing rotation. M40 nine-place, B16217 and B16231 controls passed.

## Three starts, December 21, 2026 MT

Each start checked the external reference copy (15/15) and free bytes against 5 GiB. Commands ran in timeout groups with a one-second kill grace. Logs remove terminal coloring and trailing spaces.

| Start | Free bytes | Estimate / limit (s) | Result |
|---|---:|---:|---|
| [03:52:45 setup](prep.log) | 6912638976 | 75 / 150 | Local branch from B16231, existing locked stack |
| [03:53:16 red](red.log) | 6834458624 | 60 / 120 | 3 failed, 1 passed; 5.27 s Vitest, exit 1 |
| [03:53:37 green](green.log) | 6834384896 | 120 / 240 | 9 files, 61 passed; 40.24 s Vitest, exit 0 |

```bash
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16235/ears.test.ts
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16235/ears.test.ts tests/B16231/flame.test.ts tests/B16217/listener.test.ts tests/tools.{mix,mixsilent,places,room,duck,duckfurther}.test.ts
```

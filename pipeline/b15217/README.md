# B15217 · The five paid lighter misses

Diagnostic, not a green suite. Base O, 51cc0f74089e92aee776461e6fcd7aab741c9f4b. The probe adds an observer around the real stepGesture to B15090's tests/B15090/flame.test.ts (6666a102e120c61baff70aade243db02312d5af6). It calls the original once; all inputs and assertions remain as written. No earlier lean is a palm. B15099 (1fb65b1804e6a9c3dbdbcb17a95368b9f60a75b9) exercised only the stock cutter, not a lighter change.

Sparse checkout: npm ci --ignore-scripts --no-audit --no-fund then npm run prepare, estimated 60 s / cap 120 s. The focused Vitest job was estimated at 100 s / capped at 200 s. Run from this sparse checkout without vite.config.ts, since the normal project excludes pipeline TS tests:

    timeout 200 node_modules/.bin/vitest run pipeline/b15217/flame.test.ts -t 'paid flame ((deal|before_draw) Vince|(deal|after_draw|showdown) Donnie)$' --maxWorkers=1

Scoped TypeScript check (estimate 30 s / cap 60 s) passed using --ignoreConfig, project compiler flags, this file and src/core/facts.d.ts. The initial invocation used a non-matching src/*.d.ts glob (TS6053).

Rough Tripo assets with the original seated reach option false. Measured in Node, not a render or headset test. At 60 ticks/s, one puppet step is 4 ticks. The trace rows use [first inclusive tick, last inclusive tick, snapshot] and collapse identical samples. The scheduler's deadline is knownNextTick with scheduled=true and cutByLine=false. The flags include additional conservative guards not all consulted by the original scheduler. The after/start fields are sampled on return; all others precede the call.

## MEASURED · original failures preserved

5 failed, 16 skipped, 80.27 s. Every failure was the strict final assertion at flame.test.ts:217:36, expected 0 to be greater than 0.5. No other assertion failed. The five B15090 data rows in physical.jsonl match every field of the corresponding rows on F; the additional scheduler observations are in timing.jsonl. No timings changed from F to O on these readings.

| Man / phase | Contact | First free with cue | Deadline | Need / room (ticks) | Expiry | Next opportunity |
|---|---:|---:|---:|---:|---:|---|
| Vince deal | 1424 | 1796 | 1873 | 132 / 77 | 1810 | 1816 turn, 255 ticks |
| Vince before_draw | 1430 | 1796 | 1873 | 132 / 77 | 1816 | 1816 turn, 255 ticks |
| Donnie deal | 1510 | 1876 | 1959 | 144 / 83 | 1896 | 1900 turn, 197 ticks |
| Donnie after_draw | 3359 | 3364 | 3503 | 144 / 139 | 3745 | no full window before expiry |
| Donnie showdown | 4272 | 4276 | 4386 | 144 / 110 | 4658 | no full window before expiry |

The first three wait for cards, then a card look. The lower bound is conservative before the betting round opens, but the first puppet step with an actual turn comes at or just past strict expiry. The other two are already free on the lean, but the full palm cannot return before the next possible turn or show. A delayed spoken line cannot justify using the extra time retrospectively. Donnie's C9.01 is the general flick, not a targeted reply. B15214 final a3783dc55e13914021334831deea31ef38e05cd2 and P 552e08463ec93f41eaee5fa28526944e5fdf09c2 have identical scheduler and clipper files; the new clipper path keys off distinct events and fanCheck. This is a code comparison, not another run.

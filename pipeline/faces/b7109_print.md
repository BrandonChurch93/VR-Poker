# B7109 (2)-(3): Back-to-Back Laugh Boundary Fix Tally Print (`41a190042`)

- Tree commit (`src/faces/face.ts`-only commit): `41a1900423538755b591e62c280bd6ead781d370` (forecast commit: `540dca24dd621f477a21685bb60b4654fd8de1ac`)
- `src/faces/face.ts` sha256: `undefined`
- Script file: `pipeline/faces/b7099_manifest_step_tally.ts`, sha256 `undefined`
- Manifest file: `public/audio/manifest.json`, sha256 `undefined`
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `ca8375b75` and the other four held/closed branches untouched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## 1. Type Check & Run Summary (MEASURED)

- Type check (`./node_modules/.bin/tsc --noEmit` on `src/` + `vite.config.ts`): **PASS** (`0` errors; full `tsconfig.json` fails only on sparse-excluded `tests/hands.*.test.ts` missing `pipeline/look/bench/hands_tools/*`).
- Single Node start (`./node_modules/.bin/tsx pipeline/faces/b7099_manifest_step_tally.ts`): `235.26 s` against `236.5 s` forecast (`320 s` bound, inside forecast and bound), `0 MB` scratch disk (`/` free `2,400 MB` before and after; lowest free `2,400 MB`; `/dev/shm` `1,797 MB`).
- Scope: `12` nights, `288061` 4-tick steps, `77` Sal laughs (`73` cut/re-entered, `4` uncut), `maxVerifyErrDeg = 0`.
- Boundary check: `off = -96t` `laugh-cap's ramp alone` steps = `0` (down from `23`; only `8` pre-existing `look-target turn alone` steps remain at `off = -96t`), matching `off = -80t` re-ramp-in `laugh-cap's ramp alone` steps = `0` (down from `23`), trailing end `off >= -16t` steps = `0` (unchanged at `0`), remaining `laugh-cap's ramp alone` in `uncutEndGt2` = `2` (down from `48`, both are genuine first-laugh ramp-ins: `night.first:9 t=113296 off=-92 (-3 deg)`, `night.first:9 t=113300 off=-88 (-11 deg)`).

## 2. Base (`0743e0b4e`) vs `ca8375b75` vs `41a190042` (MEASURED)

| Metric | Base (`0743e0b4e`) | `ca8375b75` (`b7099`) | `41a190042` (`b7109`) | Forecast | Delta vs Base |
| :--- | ---: | ---: | ---: | ---: | ---: |
| `allGt2` | 27549 | 27496 | 27450 | 27450 | -99 |
| `laughEndOrCutGt2` (`cutTail + uncutEnd`) | 201 | 172 | 126 | 126 | -75 |
| `cutTailGt2` | 41 | 14 | 14 | 14 | -27 |
| `uncutEndGt2` | 160 | 158 | 112 | 112 | -48 |
| `cutTailBeforesLongGt2` | 150 | 126 | 126 | 126 | -24 |
| `nonLaughGt2` | 27348 | 27324 | 27324 | 27324 | -24 |

Cause split on `41a190042` vs Base (`MEASURED`):

| Bucket | Side | Total | `look-target turn alone` | `laugh-cap's ramp alone` | `both` |
| :--- | :--- | ---: | ---: | ---: | ---: |
| `laughEndOrCutGt2` | Base (`0743e0b4e`) | 201 | 50 | 69 | 82 |
| `laughEndOrCutGt2` | `41a190042` | 126 | 47 | 2 | 77 |
| `cutTailGt2` | Base (`0743e0b4e`) | 41 | 16 | 21 | 4 |
| `cutTailGt2` | `41a190042` | 14 | 13 | 0 | 1 |
| `uncutEndGt2` | Base (`0743e0b4e`) | 160 | 34 | 48 | 78 |
| `uncutEndGt2` | `41a190042` | 112 | 34 | 2 | 76 |
| `cutTailBeforesLongGt2` | Base (`0743e0b4e`) | 150 | 150 | 0 | 0 |
| `cutTailBeforesLongGt2` | `41a190042` | 126 | 112 | 0 | 14 |

## 3. Per-Step Table: All `126` `laughEndOrCutGt2` Steps on `41a190042` (MEASURED)

| # | Night | Tick | Bucket | Off | Cause | Step (deg) | Raw (deg) | Cap share (deg) | Prev -> Curr (deg) | Cap prev -> curr |
| ---: | :--- | ---: | :--- | ---: | :--- | ---: | ---: | ---: | :--- | :--- |
| 1 | `night.first:2` | 9608 | `uncutEnd` | -88 | both | -5.3523 | -1.4111 | -3.9412 | 19.3523 -> 14 | 25 -> 14 |
| 2 | `night.first:2` | 9612 | `uncutEnd` | -84 | both | -11 | -2.7212 | -8.2788 | 14 -> 3 | 14 -> 3 |
| 3 | `night.first:2` | 9616 | `uncutEnd` | -80 | both | -5 | -3.7449 | -1.2551 | 3 -> -2 | 3 -> -2 |
| 4 | `night.first:2` | 50468 | `uncutEnd` | -88 | both | -10.8624 | -0.8245 | -10.0379 | 24.8624 -> 14 | 25 -> 14 |
| 5 | `night.first:2` | 50472 | `uncutEnd` | -84 | both | -11 | -1.854 | -9.146 | 14 -> 3 | 14 -> 3 |
| 6 | `night.first:2` | 50476 | `uncutEnd` | -80 | both | -5 | -3.0779 | -1.9221 | 3 -> -2 | 3 -> -2 |
| 7 | `night.first:2` | 50548 | `cutTail` | 60 | look-target turn alone | 2.3344 | 2.3344 | 0 | 0.8698 -> 3.2042 | 17.963 -> 19.875 |
| 8 | `night.first:2` | 50552 | `cutTail` | 64 | look-target turn alone | 3.4088 | 3.4088 | 0 | 3.2042 -> 6.613 | 19.875 -> 21.7037 |
| 9 | `night.first:2` | 50556 | `cutTail` | 68 | look-target turn alone | 4.6193 | 4.6193 | 0 | 6.613 -> 11.2323 | 21.7037 -> 23.4213 |
| 10 | `night.first:2` | 50560 | `cutTail` | 72 | look-target turn alone | 5.5555 | 5.5555 | 0 | 11.2323 -> 16.7877 | 23.4213 -> 25 |
| 11 | `night.first:2` | 50564 | `cutTail` | 76 | look-target turn alone | 5.4573 | 5.4573 | 0 | 16.7877 -> 22.2451 | 25 -> 26.412 |
| 12 | `night.first:2` | 50568 | `cutTail` | 80 | look-target turn alone | 3.9756 | 3.9756 | 0 | 22.2451 -> 26.2207 | 26.412 -> 27.6296 |
| 13 | `night.first:2` | 57632 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 14 | `night.first:2` | 57636 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 15 | `night.first:2` | 57640 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 16 | `night.first:3` | 58612 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 17 | `night.first:3` | 58616 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 18 | `night.first:3` | 58620 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 19 | `night.first:3` | 58624 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 20 | `night.first:3` | 58628 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 21 | `night.first:3` | 68968 | `uncutEnd` | -96 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 30 |
| 22 | `night.first:3` | 68972 | `uncutEnd` | -92 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 30 -> 25 |
| 23 | `night.first:3` | 68976 | `uncutEnd` | -88 | look-target turn alone | -3.0937 | -3.0937 | 0 | 8.8121 -> 5.7184 | 25 -> 14 |
| 24 | `night.first:3` | 68980 | `uncutEnd` | -84 | both | -2.7184 | -2.2044 | -0.5139 | 5.7184 -> 3 | 14 -> 3 |
| 25 | `night.first:3` | 68984 | `uncutEnd` | -80 | both | -5 | -1.3324 | -3.6676 | 3 -> -2 | 3 -> -2 |
| 26 | `night.first:3` | 81640 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 27 | `night.first:3` | 81644 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 28 | `night.first:3` | 81648 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 29 | `night.first:3` | 81652 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 30 | `night.first:3` | 89384 | `uncutEnd` | -92 | both | -3 | -2.7594 | -0.2406 | 28 -> 25 | 30 -> 25 |
| 31 | `night.first:3` | 89388 | `uncutEnd` | -88 | both | -11 | -4.5276 | -6.4724 | 25 -> 14 | 25 -> 14 |
| 32 | `night.first:3` | 89392 | `uncutEnd` | -84 | both | -11 | -5.5309 | -5.4691 | 14 -> 3 | 14 -> 3 |
| 33 | `night.first:3` | 89396 | `uncutEnd` | -80 | both | -5 | -5.1529 | 0.1529 | 3 -> -2 | 3 -> -2 |
| 34 | `night.first:5` | 16272 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 35 | `night.first:5` | 16276 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 36 | `night.first:5` | 16280 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 37 | `night.first:5` | 16284 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 38 | `night.first:5` | 18036 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 39 | `night.first:5` | 56032 | `uncutEnd` | -96 | look-target turn alone | 3.4088 | 3.4088 | 0 | 3.2042 -> 6.613 | 30 -> 30 |
| 40 | `night.first:5` | 56044 | `uncutEnd` | -84 | both | -3.4657 | -1.0119 | -2.4538 | 6.4657 -> 3 | 14 -> 3 |
| 41 | `night.first:5` | 56048 | `uncutEnd` | -80 | both | -5 | -1.5583 | -3.4417 | 3 -> -2 | 3 -> -2 |
| 42 | `night.first:5` | 86360 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 43 | `night.first:7` | 55280 | `uncutEnd` | -88 | both | -11 | -0.2175 | -10.7825 | 25 -> 14 | 25 -> 14 |
| 44 | `night.first:7` | 55284 | `uncutEnd` | -84 | both | -11 | -1.7015 | -9.2985 | 14 -> 3 | 14 -> 3 |
| 45 | `night.first:7` | 55288 | `uncutEnd` | -80 | both | -5 | -3.3505 | -1.6495 | 3 -> -2 | 3 -> -2 |
| 46 | `night.first:9` | 22908 | `uncutEnd` | -80 | both | -3.2727 | 0.25 | -3.5227 | 1.2727 -> -2 | 3 -> -2 |
| 47 | `night.first:9` | 44408 | `uncutEnd` | -92 | look-target turn alone | -2.7212 | -2.7212 | 0 | 17.9412 -> 15.22 | 30 -> 25 |
| 48 | `night.first:9` | 44412 | `uncutEnd` | -88 | look-target turn alone | -3.7449 | -3.7449 | 0 | 15.22 -> 11.475 | 25 -> 14 |
| 49 | `night.first:9` | 44416 | `uncutEnd` | -84 | both | -8.475 | -4.0957 | -4.3794 | 11.475 -> 3 | 14 -> 3 |
| 50 | `night.first:9` | 44420 | `uncutEnd` | -80 | both | -5 | -3.6748 | -1.3252 | 3 -> -2 | 3 -> -2 |
| 51 | `night.first:9` | 77540 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 52 | `night.first:9` | 77544 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 53 | `night.first:9` | 77548 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 54 | `night.first:9` | 77552 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 55 | `night.first:9` | 77556 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 56 | `night.first:9` | 110876 | `uncutEnd` | -92 | both | -3 | -2.7594 | -0.2406 | 28 -> 25 | 30 -> 25 |
| 57 | `night.first:9` | 110880 | `uncutEnd` | -88 | both | -11 | -4.5276 | -6.4724 | 25 -> 14 | 25 -> 14 |
| 58 | `night.first:9` | 110884 | `uncutEnd` | -84 | both | -11 | -5.5309 | -5.4691 | 14 -> 3 | 14 -> 3 |
| 59 | `night.first:9` | 110888 | `uncutEnd` | -80 | both | -5 | -5.1529 | 0.1529 | 3 -> -2 | 3 -> -2 |
| 60 | `night.first:9` | 113296 | `uncutEnd` | -92 | laugh-cap's ramp alone | -3 | 0 | -3 | 28 -> 25 | 30 -> 25 |
| 61 | `night.first:9` | 113300 | `uncutEnd` | -88 | laugh-cap's ramp alone | -11 | 0 | -11 | 25 -> 14 | 25 -> 14 |
| 62 | `night.first:9` | 113304 | `uncutEnd` | -84 | both | -11 | -2.7594 | -8.2406 | 14 -> 3 | 14 -> 3 |
| 63 | `night.first:9` | 113308 | `uncutEnd` | -80 | both | -5 | -4.5276 | -0.4724 | 3 -> -2 | 3 -> -2 |
| 64 | `night.first:9` | 113452 | `cutTail` | 100 | look-target turn alone | 2.258 | 2.258 | 0 | 1.1522 -> 3.4103 | 30 -> 30 |
| 65 | `night.first:1987` | 14556 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 66 | `night.first:1987` | 14560 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 67 | `night.first:1987` | 14564 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 68 | `night.first:1987` | 24536 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 69 | `night.first:1987` | 24540 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 70 | `night.first:1987` | 24544 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 71 | `night.first:1987` | 24548 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 72 | `night.first:1987` | 24552 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 73 | `night.first:1987` | 46916 | `uncutEnd` | -80 | both | -3.5148 | -0.3539 | -3.161 | 1.5148 -> -2 | 3 -> -2 |
| 74 | `night.first:1987` | 103604 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 75 | `night.first:1987` | 103608 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 76 | `night.first:1987` | 103612 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 77 | `night.first:1987` | 103616 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 78 | `night.first:1987` | 103620 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 79 | `night.first:1987` | 117460 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 80 | `night.first:1987` | 117604 | `cutTail` | 96 | look-target turn alone | 2.6284 | 2.6284 | 0 | 1.3296 -> 3.958 | 29.838 -> 30 |
| 81 | `night.first:1987` | 117608 | `cutTail` | 100 | look-target turn alone | 3.9706 | 3.9706 | 0 | 3.958 -> 7.9286 | 30 -> 30 |
| 82 | `night.later:2` | 21608 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 83 | `night.later:2` | 21612 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 84 | `night.later:2` | 21616 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 85 | `night.later:2` | 21620 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 86 | `night.later:2` | 23608 | `uncutEnd` | -80 | both | -2.572 | -0.1355 | -2.4365 | 0.572 -> -2 | 3 -> -2 |
| 87 | `night.later:2` | 53932 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 88 | `night.later:2` | 53936 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 89 | `night.later:2` | 53940 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 90 | `night.later:3` | 54408 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 91 | `night.later:3` | 54412 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 92 | `night.later:3` | 54416 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 93 | `night.later:3` | 54420 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 94 | `night.later:3` | 77512 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 95 | `night.later:3` | 77516 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 96 | `night.later:3` | 77520 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 97 | `night.later:3` | 77524 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 98 | `night.later:3` | 77528 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 99 | `night.later:3` | 79980 | `uncutEnd` | -88 | both | -9.5479 | -3.3507 | -6.1972 | 23.5479 -> 14 | 25 -> 14 |
| 100 | `night.later:3` | 79984 | `uncutEnd` | -84 | both | -11 | -4.5332 | -6.4668 | 14 -> 3 | 14 -> 3 |
| 101 | `night.later:3` | 79988 | `uncutEnd` | -80 | both | -5 | -4.8163 | -0.1837 | 3 -> -2 | 3 -> -2 |
| 102 | `night.later:3` | 82220 | `cutTail` | 100 | look-target turn alone | 2.6284 | 2.6284 | 0 | 1.3296 -> 3.958 | 30 -> 30 |
| 103 | `night.later:5` | 41932 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 104 | `night.later:5` | 41936 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 105 | `night.later:5` | 41940 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 106 | `night.later:5` | 41944 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 107 | `night.later:5` | 46644 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 108 | `night.later:5` | 46648 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 109 | `night.later:5` | 46652 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 110 | `night.later:7` | 64920 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 111 | `night.later:7` | 64924 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 112 | `night.later:7` | 64928 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 113 | `night.later:7` | 64932 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 114 | `night.later:7` | 64936 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 115 | `night.later:9` | 19736 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 116 | `night.later:9` | 92372 | `uncutEnd` | -88 | both | -3.9771 | -2.6589 | -1.3182 | 17.9771 -> 14 | 25 -> 14 |
| 117 | `night.later:9` | 92376 | `uncutEnd` | -84 | both | -11 | -3.6386 | -7.3614 | 14 -> 3 | 14 -> 3 |
| 118 | `night.later:9` | 92380 | `cutTail` | 0 | both | -5 | -3.9329 | -1.0671 | 3 -> -2 | 3 -> -2 |
| 119 | `night.later:9` | 94276 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 120 | `night.later:9` | 117904 | `uncutEnd` | -80 | both | -3.9607 | -0.1294 | -3.8313 | 1.9607 -> -2 | 3 -> -2 |
| 121 | `night.later:1987` | 5808 | `uncutEnd` | -80 | both | -3.161 | -0.5304 | -2.6306 | 1.161 -> -2 | 3 -> -2 |
| 122 | `night.later:1987` | 5948 | `cutTail` | 92 | look-target turn alone | 2.4718 | 2.4718 | 0 | 2.0794 -> 4.5512 | 29.3704 -> 29.838 |
| 123 | `night.later:1987` | 5952 | `cutTail` | 96 | look-target turn alone | 3.2753 | 3.2753 | 0 | 4.5512 -> 7.8265 | 29.838 -> 30 |
| 124 | `night.later:1987` | 5956 | `cutTail` | 100 | look-target turn alone | 3.9779 | 3.9779 | 0 | 7.8265 -> 11.8044 | 30 -> 30 |
| 125 | `night.later:1987` | 11988 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 126 | `night.later:1987` | 74412 | `uncutEnd` | -80 | both | -3.2727 | 0.25 | -3.5227 | 1.2727 -> -2 | 3 -> -2 |

# B7099 (2)-(4): Manifest-Loaded 12-Night Step Tally Print & Paper Estimates

- Tree commit (forecast & script): `8fa9b2ade6af0ed771c30e8b8fc222ba9940667f`
- Script file: `pipeline/faces/b7099_manifest_step_tally.ts`, sha256 `undefined`
- Manifest file: `public/audio/manifest.json`, sha256 `undefined`
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `ca8375b75` and the other four held/closed branches untouched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; no `src` file changed.

## 1. Run Summary (MEASURED)

- Single Node start (`./node_modules/.bin/tsx pipeline/faces/b7099_manifest_step_tally.ts`): `236.5 s` against `225–245 s` forecast (`320 s` bound, inside forecast and bound), `0 MB` scratch disk (`/` free `2,400 MB` before and after; lowest free `2,400 MB`; `/dev/shm` `1,798 MB`).
- Scope: `12` nights, `288061` 4-tick steps, `77` Sal laughs (`73` cut/re-entered, `4` uncut), `maxVerifyErrDeg = 0`.

## 2. Base (`0743e0b4e`) vs `ca8375b75` Totals & Cause Split (MEASURED)

| Metric | Base (`0743e0b4e`) | `ca8375b75` | Delta |
| :--- | ---: | ---: | ---: |
| `allGt2` (all 12 nights) | 27549 | 27496 | -53 |
| `laughEndOrCutGt2` (`cutTail + uncutEnd`) | 201 | 172 | -29 |
| `cutTailGt2` (`wm.cut && cutOf.laugh`, `0..+100t`) | 41 | 14 | -27 |
| `uncutEndGt2` (active laugh `until-100..+4t`) | 160 | 158 | -2 |
| `cutTailBeforesLongGt2` (post-cut `0..+100t` after action change) | 150 | 126 | -24 |
| `nonLaughGt2` (rest of night incl. `beforesLong` tail) | 27348 | 27324 | -24 |
| `maxCutTailDeg` | `5.5555 deg` (night.first:2 t=50560 (cut+72t)) | `5.5555 deg` (night.first:2 t=50560 (cut+72t)) | `0.0000 deg` |
| `maxUncutEndDeg` | `11 deg` (night.first:2 t=9612 (off=-84t)) | `11 deg` (night.first:2 t=9612 (off=-84t)) | `0.0000 deg` |

Cause split across `laughEndOrCutGt2` (`cutTail` / `uncutEnd`) and `cutTailBeforesLongGt2` (`MEASURED`):

| Bucket | Side | Total | `look-target turn alone` | `laugh-cap's ramp alone` | `both` |
| :--- | :--- | ---: | ---: | ---: | ---: |
| `laughEndOrCutGt2` | Base (`0743e0b4e`) | 201 | 50 | 69 | 82 |
| `laughEndOrCutGt2` | `ca8375b75` | 172 | 47 | 48 | 77 |
| `cutTailGt2` | Base (`0743e0b4e`) | 41 | 16 | 21 | 4 |
| `cutTailGt2` | `ca8375b75` | 14 | 13 | 0 | 1 |
| `uncutEndGt2` | Base (`0743e0b4e`) | 160 | 34 | 48 | 78 |
| `uncutEndGt2` | `ca8375b75` | 158 | 34 | 48 | 76 |
| `cutTailBeforesLongGt2` | Base (`0743e0b4e`) | 150 | 150 | 0 | 0 |
| `cutTailBeforesLongGt2` | `ca8375b75` | 126 | 112 | 0 | 14 |

## 3. Key Findings Inside `cutTailGt2` and `uncutEndGt2` (MEASURED)

- **`cutTailGt2` (`41 -> 14`, `-27`)**: `ca8375b75` eliminates **all `21` `laugh-cap's ramp alone` steps (`21 -> 0`)**. Of the `14` remaining steps on `ca8375b75`, `13` are `look-target turn alone` (peak `5.5555 deg` at `night.first:2 t = 50560`, `cut+72t`) and `1` is `both` (`night.later:9 t = 92380`, `offset = 0`, the ramp-in landing on the cut tick of a 16-tick laugh).
- **`cutTailBeforesLongGt2` (`150 -> 126`, `-24`)**: across post-cut action transitions within `100` ticks of a cut laugh, `ca8375b75` drops `24` more steps (`-29` in `laughEndOrCutGt2` plus `-24` here accounts for all `-53` of `allGt2`: `27,549 -> 27,496`), with `0` `laugh-cap's ramp alone` (`112` `look-target turn alone`, `14` `both`).
- **`uncutEndGt2` (`160 -> 158`, `-2`)**:
  - In the trailing end (`off >= -16t`), `ca8375b75` drops **`25 -> 0`** (`23` `laugh-cap's ramp alone` and `2` `both` on base all go to `0`).
  - Inside `off < -16t` (earlier inside the active laugh window `actionUntil - 100`), `135` steps on base are the `16`-tick laugh ramp-in (`since..since+16`, `76` `both`, `34` `look-target turn alone`, `25` `laugh-cap's ramp alone`). On `ca8375b75`, **`23` new `laugh-cap's ramp alone` steps (`+3.7174 deg`, `prevCap = -2` -> `currCap = +30`)** appear at `off = -96t` (`tick === winSince` of a back-to-back 96-tick laugh), where `src/faces/face.ts:68` (`tick > winSince && tick < winUntil ? ... : 0`) briefly resets `ease = 0` (`cap = +30 deg`) on the boundary tick between consecutive laughs before ramping back in.

## 4. Per-Step Table: Every `laughEndOrCutGt2` Step on `ca8375b75` (`172` steps) and `base` (`201` steps) (MEASURED)

### `ca8375b75` `laughEndOrCutGt2` Steps (172 steps)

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
| 21 | `night.first:3` | 58708 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 22 | `night.first:3` | 58724 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 23 | `night.first:3` | 68968 | `uncutEnd` | -96 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 30 |
| 24 | `night.first:3` | 68972 | `uncutEnd` | -92 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 30 -> 25 |
| 25 | `night.first:3` | 68976 | `uncutEnd` | -88 | look-target turn alone | -3.0937 | -3.0937 | 0 | 8.8121 -> 5.7184 | 25 -> 14 |
| 26 | `night.first:3` | 68980 | `uncutEnd` | -84 | both | -2.7184 | -2.2044 | -0.5139 | 5.7184 -> 3 | 14 -> 3 |
| 27 | `night.first:3` | 68984 | `uncutEnd` | -80 | both | -5 | -1.3324 | -3.6676 | 3 -> -2 | 3 -> -2 |
| 28 | `night.first:3` | 81640 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 29 | `night.first:3` | 81644 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 30 | `night.first:3` | 81648 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 31 | `night.first:3` | 81652 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 32 | `night.first:3` | 81732 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 33 | `night.first:3` | 81748 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 34 | `night.first:3` | 89384 | `uncutEnd` | -92 | both | -3 | -2.7594 | -0.2406 | 28 -> 25 | 30 -> 25 |
| 35 | `night.first:3` | 89388 | `uncutEnd` | -88 | both | -11 | -4.5276 | -6.4724 | 25 -> 14 | 25 -> 14 |
| 36 | `night.first:3` | 89392 | `uncutEnd` | -84 | both | -11 | -5.5309 | -5.4691 | 14 -> 3 | 14 -> 3 |
| 37 | `night.first:3` | 89396 | `uncutEnd` | -80 | both | -5 | -5.1529 | 0.1529 | 3 -> -2 | 3 -> -2 |
| 38 | `night.first:5` | 16272 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 39 | `night.first:5` | 16276 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 40 | `night.first:5` | 16280 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 41 | `night.first:5` | 16284 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 42 | `night.first:5` | 18036 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 43 | `night.first:5` | 56032 | `uncutEnd` | -96 | look-target turn alone | 3.4088 | 3.4088 | 0 | 3.2042 -> 6.613 | 30 -> 30 |
| 44 | `night.first:5` | 56044 | `uncutEnd` | -84 | both | -3.4657 | -1.0119 | -2.4538 | 6.4657 -> 3 | 14 -> 3 |
| 45 | `night.first:5` | 56048 | `uncutEnd` | -80 | both | -5 | -1.5583 | -3.4417 | 3 -> -2 | 3 -> -2 |
| 46 | `night.first:5` | 86360 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 47 | `night.first:7` | 55280 | `uncutEnd` | -88 | both | -11 | -0.2175 | -10.7825 | 25 -> 14 | 25 -> 14 |
| 48 | `night.first:7` | 55284 | `uncutEnd` | -84 | both | -11 | -1.7015 | -9.2985 | 14 -> 3 | 14 -> 3 |
| 49 | `night.first:7` | 55288 | `uncutEnd` | -80 | both | -5 | -3.3505 | -1.6495 | 3 -> -2 | 3 -> -2 |
| 50 | `night.first:9` | 22908 | `uncutEnd` | -80 | both | -3.2727 | 0.25 | -3.5227 | 1.2727 -> -2 | 3 -> -2 |
| 51 | `night.first:9` | 44408 | `uncutEnd` | -92 | look-target turn alone | -2.7212 | -2.7212 | 0 | 17.9412 -> 15.22 | 30 -> 25 |
| 52 | `night.first:9` | 44412 | `uncutEnd` | -88 | look-target turn alone | -3.7449 | -3.7449 | 0 | 15.22 -> 11.475 | 25 -> 14 |
| 53 | `night.first:9` | 44416 | `uncutEnd` | -84 | both | -8.475 | -4.0957 | -4.3794 | 11.475 -> 3 | 14 -> 3 |
| 54 | `night.first:9` | 44420 | `uncutEnd` | -80 | both | -5 | -3.6748 | -1.3252 | 3 -> -2 | 3 -> -2 |
| 55 | `night.first:9` | 77540 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 56 | `night.first:9` | 77544 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 57 | `night.first:9` | 77548 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 58 | `night.first:9` | 77552 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 59 | `night.first:9` | 77556 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 60 | `night.first:9` | 77636 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 61 | `night.first:9` | 77652 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 62 | `night.first:9` | 77732 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 63 | `night.first:9` | 77748 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 64 | `night.first:9` | 77828 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 65 | `night.first:9` | 77844 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 66 | `night.first:9` | 77924 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 67 | `night.first:9` | 77940 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 68 | `night.first:9` | 78020 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 69 | `night.first:9` | 78036 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 70 | `night.first:9` | 110876 | `uncutEnd` | -92 | both | -3 | -2.7594 | -0.2406 | 28 -> 25 | 30 -> 25 |
| 71 | `night.first:9` | 110880 | `uncutEnd` | -88 | both | -11 | -4.5276 | -6.4724 | 25 -> 14 | 25 -> 14 |
| 72 | `night.first:9` | 110884 | `uncutEnd` | -84 | both | -11 | -5.5309 | -5.4691 | 14 -> 3 | 14 -> 3 |
| 73 | `night.first:9` | 110888 | `uncutEnd` | -80 | both | -5 | -5.1529 | 0.1529 | 3 -> -2 | 3 -> -2 |
| 74 | `night.first:9` | 113296 | `uncutEnd` | -92 | laugh-cap's ramp alone | -3 | 0 | -3 | 28 -> 25 | 30 -> 25 |
| 75 | `night.first:9` | 113300 | `uncutEnd` | -88 | laugh-cap's ramp alone | -11 | 0 | -11 | 25 -> 14 | 25 -> 14 |
| 76 | `night.first:9` | 113304 | `uncutEnd` | -84 | both | -11 | -2.7594 | -8.2406 | 14 -> 3 | 14 -> 3 |
| 77 | `night.first:9` | 113308 | `uncutEnd` | -80 | both | -5 | -4.5276 | -0.4724 | 3 -> -2 | 3 -> -2 |
| 78 | `night.first:9` | 113452 | `cutTail` | 100 | look-target turn alone | 2.258 | 2.258 | 0 | 1.1522 -> 3.4103 | 30 -> 30 |
| 79 | `night.first:1987` | 14556 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 80 | `night.first:1987` | 14560 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 81 | `night.first:1987` | 14564 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 82 | `night.first:1987` | 24536 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 83 | `night.first:1987` | 24540 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 84 | `night.first:1987` | 24544 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 85 | `night.first:1987` | 24548 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 86 | `night.first:1987` | 24552 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 87 | `night.first:1987` | 24632 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 88 | `night.first:1987` | 24648 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 89 | `night.first:1987` | 24728 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 90 | `night.first:1987` | 24744 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 91 | `night.first:1987` | 24824 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 92 | `night.first:1987` | 24840 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 93 | `night.first:1987` | 24920 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 94 | `night.first:1987` | 24936 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 95 | `night.first:1987` | 25016 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 96 | `night.first:1987` | 25032 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 97 | `night.first:1987` | 46916 | `uncutEnd` | -80 | both | -3.5148 | -0.3539 | -3.161 | 1.5148 -> -2 | 3 -> -2 |
| 98 | `night.first:1987` | 103604 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 99 | `night.first:1987` | 103608 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 100 | `night.first:1987` | 103612 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 101 | `night.first:1987` | 103616 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 102 | `night.first:1987` | 103620 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 103 | `night.first:1987` | 103700 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 104 | `night.first:1987` | 103716 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 105 | `night.first:1987` | 103796 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 106 | `night.first:1987` | 103812 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 107 | `night.first:1987` | 103892 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 108 | `night.first:1987` | 103908 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 109 | `night.first:1987` | 103988 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 110 | `night.first:1987` | 104004 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 111 | `night.first:1987` | 104084 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 112 | `night.first:1987` | 104100 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 113 | `night.first:1987` | 117460 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 114 | `night.first:1987` | 117604 | `cutTail` | 96 | look-target turn alone | 2.6284 | 2.6284 | 0 | 1.3296 -> 3.958 | 29.838 -> 30 |
| 115 | `night.first:1987` | 117608 | `cutTail` | 100 | look-target turn alone | 3.9706 | 3.9706 | 0 | 3.958 -> 7.9286 | 30 -> 30 |
| 116 | `night.later:2` | 21608 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 117 | `night.later:2` | 21612 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 118 | `night.later:2` | 21616 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 119 | `night.later:2` | 21620 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 120 | `night.later:2` | 23608 | `uncutEnd` | -80 | both | -2.572 | -0.1355 | -2.4365 | 0.572 -> -2 | 3 -> -2 |
| 121 | `night.later:2` | 53932 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 122 | `night.later:2` | 53936 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 123 | `night.later:2` | 53940 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 124 | `night.later:3` | 54408 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 125 | `night.later:3` | 54412 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 126 | `night.later:3` | 54416 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 127 | `night.later:3` | 54420 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 128 | `night.later:3` | 54500 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 129 | `night.later:3` | 54516 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 130 | `night.later:3` | 77512 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 131 | `night.later:3` | 77516 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 132 | `night.later:3` | 77520 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 133 | `night.later:3` | 77524 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 134 | `night.later:3` | 77528 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 135 | `night.later:3` | 79980 | `uncutEnd` | -88 | both | -9.5479 | -3.3507 | -6.1972 | 23.5479 -> 14 | 25 -> 14 |
| 136 | `night.later:3` | 79984 | `uncutEnd` | -84 | both | -11 | -4.5332 | -6.4668 | 14 -> 3 | 14 -> 3 |
| 137 | `night.later:3` | 79988 | `uncutEnd` | -80 | both | -5 | -4.8163 | -0.1837 | 3 -> -2 | 3 -> -2 |
| 138 | `night.later:3` | 82220 | `cutTail` | 100 | look-target turn alone | 2.6284 | 2.6284 | 0 | 1.3296 -> 3.958 | 30 -> 30 |
| 139 | `night.later:5` | 41932 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 140 | `night.later:5` | 41936 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 141 | `night.later:5` | 41940 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 142 | `night.later:5` | 41944 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 143 | `night.later:5` | 46644 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 144 | `night.later:5` | 46648 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 145 | `night.later:5` | 46652 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 146 | `night.later:7` | 64920 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 147 | `night.later:7` | 64924 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 148 | `night.later:7` | 64928 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 149 | `night.later:7` | 64932 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 150 | `night.later:7` | 64936 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 151 | `night.later:7` | 65016 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 152 | `night.later:7` | 65032 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 153 | `night.later:7` | 65112 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 154 | `night.later:7` | 65128 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 155 | `night.later:7` | 65208 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 156 | `night.later:7` | 65224 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 157 | `night.later:7` | 65304 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 158 | `night.later:7` | 65320 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 159 | `night.later:7` | 65400 | `uncutEnd` | -96 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 30 |
| 160 | `night.later:7` | 65416 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 161 | `night.later:9` | 19736 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 162 | `night.later:9` | 92372 | `uncutEnd` | -88 | both | -3.9771 | -2.6589 | -1.3182 | 17.9771 -> 14 | 25 -> 14 |
| 163 | `night.later:9` | 92376 | `uncutEnd` | -84 | both | -11 | -3.6386 | -7.3614 | 14 -> 3 | 14 -> 3 |
| 164 | `night.later:9` | 92380 | `cutTail` | 0 | both | -5 | -3.9329 | -1.0671 | 3 -> -2 | 3 -> -2 |
| 165 | `night.later:9` | 94276 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 166 | `night.later:9` | 117904 | `uncutEnd` | -80 | both | -3.9607 | -0.1294 | -3.8313 | 1.9607 -> -2 | 3 -> -2 |
| 167 | `night.later:1987` | 5808 | `uncutEnd` | -80 | both | -3.161 | -0.5304 | -2.6306 | 1.161 -> -2 | 3 -> -2 |
| 168 | `night.later:1987` | 5948 | `cutTail` | 92 | look-target turn alone | 2.4718 | 2.4718 | 0 | 2.0794 -> 4.5512 | 29.3704 -> 29.838 |
| 169 | `night.later:1987` | 5952 | `cutTail` | 96 | look-target turn alone | 3.2753 | 3.2753 | 0 | 4.5512 -> 7.8265 | 29.838 -> 30 |
| 170 | `night.later:1987` | 5956 | `cutTail` | 100 | look-target turn alone | 3.9779 | 3.9779 | 0 | 7.8265 -> 11.8044 | 30 -> 30 |
| 171 | `night.later:1987` | 11988 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 172 | `night.later:1987` | 74412 | `uncutEnd` | -80 | both | -3.2727 | 0.25 | -3.5227 | 1.2727 -> -2 | 3 -> -2 |

### Base (`0743e0b4e`) `laughEndOrCutGt2` Steps (201 steps)

| # | Night | Tick | Bucket | Off | Cause | Step (deg) | Raw (deg) | Cap share (deg) | Prev -> Curr (deg) | Cap prev -> curr |
| ---: | :--- | ---: | :--- | ---: | :--- | ---: | ---: | ---: | :--- | :--- |
| 1 | `night.first:2` | 9608 | `uncutEnd` | -88 | both | -5.3523 | -1.4111 | -3.9412 | 19.3523 -> 14 | 25 -> 14 |
| 2 | `night.first:2` | 9612 | `uncutEnd` | -84 | both | -11 | -2.7212 | -8.2788 | 14 -> 3 | 14 -> 3 |
| 3 | `night.first:2` | 9616 | `uncutEnd` | -80 | both | -5 | -3.7449 | -1.2551 | 3 -> -2 | 3 -> -2 |
| 4 | `night.first:2` | 50468 | `uncutEnd` | -88 | both | -10.8624 | -0.8245 | -10.0379 | 24.8624 -> 14 | 25 -> 14 |
| 5 | `night.first:2` | 50472 | `uncutEnd` | -84 | both | -11 | -1.854 | -9.146 | 14 -> 3 | 14 -> 3 |
| 6 | `night.first:2` | 50476 | `uncutEnd` | -80 | both | -5 | -3.0779 | -1.9221 | 3 -> -2 | 3 -> -2 |
| 7 | `night.first:2` | 50492 | `cutTail` | 4 | both | 5 | -3.0812 | 8.0812 | -2 -> 3 | -2 -> 3 |
| 8 | `night.first:2` | 50548 | `cutTail` | 60 | look-target turn alone | 2.3344 | 2.3344 | 0 | 0.8698 -> 3.2042 | 30 -> 30 |
| 9 | `night.first:2` | 50552 | `cutTail` | 64 | look-target turn alone | 3.4088 | 3.4088 | 0 | 3.2042 -> 6.613 | 30 -> 30 |
| 10 | `night.first:2` | 50556 | `cutTail` | 68 | look-target turn alone | 4.6193 | 4.6193 | 0 | 6.613 -> 11.2323 | 30 -> 30 |
| 11 | `night.first:2` | 50560 | `cutTail` | 72 | look-target turn alone | 5.5555 | 5.5555 | 0 | 11.2323 -> 16.7877 | 30 -> 30 |
| 12 | `night.first:2` | 50564 | `cutTail` | 76 | look-target turn alone | 5.4573 | 5.4573 | 0 | 16.7877 -> 22.2451 | 30 -> 30 |
| 13 | `night.first:2` | 50568 | `cutTail` | 80 | look-target turn alone | 3.9756 | 3.9756 | 0 | 22.2451 -> 26.2207 | 30 -> 30 |
| 14 | `night.first:2` | 57632 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 15 | `night.first:2` | 57636 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 16 | `night.first:2` | 57640 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 17 | `night.first:2` | 57664 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 18 | `night.first:3` | 57352 | `uncutEnd` | -12 | both | 3.2727 | 0.3571 | 2.9156 | -2 -> 1.2727 | -2 -> 3 |
| 19 | `night.first:3` | 58612 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 20 | `night.first:3` | 58616 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 21 | `night.first:3` | 58620 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 22 | `night.first:3` | 58624 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 23 | `night.first:3` | 58628 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 24 | `night.first:3` | 58696 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 25 | `night.first:3` | 58724 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 26 | `night.first:3` | 58788 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 27 | `night.first:3` | 68968 | `uncutEnd` | -96 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 30 |
| 28 | `night.first:3` | 68972 | `uncutEnd` | -92 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 30 -> 25 |
| 29 | `night.first:3` | 68976 | `uncutEnd` | -88 | look-target turn alone | -3.0937 | -3.0937 | 0 | 8.8121 -> 5.7184 | 25 -> 14 |
| 30 | `night.first:3` | 68980 | `uncutEnd` | -84 | both | -2.7184 | -2.2044 | -0.5139 | 5.7184 -> 3 | 14 -> 3 |
| 31 | `night.first:3` | 68984 | `uncutEnd` | -80 | both | -5 | -1.3324 | -3.6676 | 3 -> -2 | 3 -> -2 |
| 32 | `night.first:3` | 69032 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 33 | `night.first:3` | 81640 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 34 | `night.first:3` | 81644 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 35 | `night.first:3` | 81648 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 36 | `night.first:3` | 81652 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 37 | `night.first:3` | 81720 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 38 | `night.first:3` | 81748 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 39 | `night.first:3` | 81812 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 40 | `night.first:3` | 89384 | `uncutEnd` | -92 | both | -3 | -2.7594 | -0.2406 | 28 -> 25 | 30 -> 25 |
| 41 | `night.first:3` | 89388 | `uncutEnd` | -88 | both | -11 | -4.5276 | -6.4724 | 25 -> 14 | 25 -> 14 |
| 42 | `night.first:3` | 89392 | `uncutEnd` | -84 | both | -11 | -5.5309 | -5.4691 | 14 -> 3 | 14 -> 3 |
| 43 | `night.first:3` | 89396 | `uncutEnd` | -80 | both | -5 | -5.1529 | 0.1529 | 3 -> -2 | 3 -> -2 |
| 44 | `night.first:5` | 16272 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 45 | `night.first:5` | 16276 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 46 | `night.first:5` | 16280 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 47 | `night.first:5` | 16284 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 48 | `night.first:5` | 16308 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 49 | `night.first:5` | 18036 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 50 | `night.first:5` | 18060 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 51 | `night.first:5` | 56032 | `uncutEnd` | -96 | look-target turn alone | 3.4088 | 3.4088 | 0 | 3.2042 -> 6.613 | 30 -> 30 |
| 52 | `night.first:5` | 56044 | `uncutEnd` | -84 | both | -3.4657 | -1.0119 | -2.4538 | 6.4657 -> 3 | 14 -> 3 |
| 53 | `night.first:5` | 56048 | `uncutEnd` | -80 | both | -5 | -1.5583 | -3.4417 | 3 -> -2 | 3 -> -2 |
| 54 | `night.first:5` | 86360 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 55 | `night.first:7` | 55280 | `uncutEnd` | -88 | both | -11 | -0.2175 | -10.7825 | 25 -> 14 | 25 -> 14 |
| 56 | `night.first:7` | 55284 | `uncutEnd` | -84 | both | -11 | -1.7015 | -9.2985 | 14 -> 3 | 14 -> 3 |
| 57 | `night.first:7` | 55288 | `uncutEnd` | -80 | both | -5 | -3.3505 | -1.6495 | 3 -> -2 | 3 -> -2 |
| 58 | `night.first:7` | 55312 | `cutTail` | 4 | both | 2.4094 | -1.451 | 3.8605 | -2 -> 0.4094 | -2 -> 3 |
| 59 | `night.first:9` | 22908 | `uncutEnd` | -80 | both | -3.2727 | 0.25 | -3.5227 | 1.2727 -> -2 | 3 -> -2 |
| 60 | `night.first:9` | 22944 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 61 | `night.first:9` | 44408 | `uncutEnd` | -92 | look-target turn alone | -2.7212 | -2.7212 | 0 | 17.9412 -> 15.22 | 30 -> 25 |
| 62 | `night.first:9` | 44412 | `uncutEnd` | -88 | look-target turn alone | -3.7449 | -3.7449 | 0 | 15.22 -> 11.475 | 25 -> 14 |
| 63 | `night.first:9` | 44416 | `uncutEnd` | -84 | both | -8.475 | -4.0957 | -4.3794 | 11.475 -> 3 | 14 -> 3 |
| 64 | `night.first:9` | 44420 | `uncutEnd` | -80 | both | -5 | -3.6748 | -1.3252 | 3 -> -2 | 3 -> -2 |
| 65 | `night.first:9` | 44488 | `uncutEnd` | -12 | both | 2.9169 | 0.6081 | 2.3088 | -2 -> 0.9169 | -2 -> 3 |
| 66 | `night.first:9` | 77540 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 67 | `night.first:9` | 77544 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 68 | `night.first:9` | 77548 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 69 | `night.first:9` | 77552 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 70 | `night.first:9` | 77556 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 71 | `night.first:9` | 77624 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 72 | `night.first:9` | 77652 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 73 | `night.first:9` | 77720 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 74 | `night.first:9` | 77748 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 75 | `night.first:9` | 77816 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 76 | `night.first:9` | 77844 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 77 | `night.first:9` | 77912 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 78 | `night.first:9` | 77940 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 79 | `night.first:9` | 78008 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 80 | `night.first:9` | 78036 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 81 | `night.first:9` | 78052 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 82 | `night.first:9` | 110876 | `uncutEnd` | -92 | both | -3 | -2.7594 | -0.2406 | 28 -> 25 | 30 -> 25 |
| 83 | `night.first:9` | 110880 | `uncutEnd` | -88 | both | -11 | -4.5276 | -6.4724 | 25 -> 14 | 25 -> 14 |
| 84 | `night.first:9` | 110884 | `uncutEnd` | -84 | both | -11 | -5.5309 | -5.4691 | 14 -> 3 | 14 -> 3 |
| 85 | `night.first:9` | 110888 | `uncutEnd` | -80 | both | -5 | -5.1529 | 0.1529 | 3 -> -2 | 3 -> -2 |
| 86 | `night.first:9` | 113296 | `uncutEnd` | -92 | laugh-cap's ramp alone | -3 | 0 | -3 | 28 -> 25 | 30 -> 25 |
| 87 | `night.first:9` | 113300 | `uncutEnd` | -88 | laugh-cap's ramp alone | -11 | 0 | -11 | 25 -> 14 | 25 -> 14 |
| 88 | `night.first:9` | 113304 | `uncutEnd` | -84 | both | -11 | -2.7594 | -8.2406 | 14 -> 3 | 14 -> 3 |
| 89 | `night.first:9` | 113308 | `uncutEnd` | -80 | both | -5 | -4.5276 | -0.4724 | 3 -> -2 | 3 -> -2 |
| 90 | `night.first:9` | 113452 | `cutTail` | 100 | look-target turn alone | 2.258 | 2.258 | 0 | 1.1522 -> 3.4103 | 30 -> 30 |
| 91 | `night.first:1987` | 14556 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 92 | `night.first:1987` | 14560 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 93 | `night.first:1987` | 14564 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 94 | `night.first:1987` | 14616 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 95 | `night.first:1987` | 24536 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 96 | `night.first:1987` | 24540 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 97 | `night.first:1987` | 24544 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 98 | `night.first:1987` | 24548 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 99 | `night.first:1987` | 24552 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 100 | `night.first:1987` | 24620 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 101 | `night.first:1987` | 24648 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 102 | `night.first:1987` | 24716 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 103 | `night.first:1987` | 24744 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 104 | `night.first:1987` | 24812 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 105 | `night.first:1987` | 24840 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 106 | `night.first:1987` | 24908 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 107 | `night.first:1987` | 24936 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 108 | `night.first:1987` | 25004 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 109 | `night.first:1987` | 25032 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 110 | `night.first:1987` | 25048 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 111 | `night.first:1987` | 46916 | `uncutEnd` | -80 | both | -3.5148 | -0.3539 | -3.161 | 1.5148 -> -2 | 3 -> -2 |
| 112 | `night.first:1987` | 103604 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 113 | `night.first:1987` | 103608 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 114 | `night.first:1987` | 103612 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 115 | `night.first:1987` | 103616 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 116 | `night.first:1987` | 103620 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 117 | `night.first:1987` | 103688 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 118 | `night.first:1987` | 103716 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 119 | `night.first:1987` | 103784 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 120 | `night.first:1987` | 103812 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 121 | `night.first:1987` | 103880 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 122 | `night.first:1987` | 103908 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 123 | `night.first:1987` | 103976 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 124 | `night.first:1987` | 104004 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 125 | `night.first:1987` | 104072 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 126 | `night.first:1987` | 104100 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 127 | `night.first:1987` | 104116 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 128 | `night.first:1987` | 117460 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 129 | `night.first:1987` | 117604 | `cutTail` | 96 | look-target turn alone | 2.6284 | 2.6284 | 0 | 1.3296 -> 3.958 | 30 -> 30 |
| 130 | `night.first:1987` | 117608 | `cutTail` | 100 | look-target turn alone | 3.9706 | 3.9706 | 0 | 3.958 -> 7.9286 | 30 -> 30 |
| 131 | `night.later:2` | 21608 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 132 | `night.later:2` | 21612 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 133 | `night.later:2` | 21616 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 134 | `night.later:2` | 21620 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 135 | `night.later:2` | 21668 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 136 | `night.later:2` | 23608 | `uncutEnd` | -80 | both | -2.572 | -0.1355 | -2.4365 | 0.572 -> -2 | 3 -> -2 |
| 137 | `night.later:2` | 53932 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 138 | `night.later:2` | 53936 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 139 | `night.later:2` | 53940 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 140 | `night.later:2` | 53964 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 141 | `night.later:3` | 54408 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 142 | `night.later:3` | 54412 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 143 | `night.later:3` | 54416 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 144 | `night.later:3` | 54420 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 145 | `night.later:3` | 54488 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 146 | `night.later:3` | 54516 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 147 | `night.later:3` | 54580 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 148 | `night.later:3` | 77512 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 149 | `night.later:3` | 77516 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 150 | `night.later:3` | 77520 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 151 | `night.later:3` | 77524 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 152 | `night.later:3` | 77528 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 153 | `night.later:3` | 77576 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 154 | `night.later:3` | 79980 | `uncutEnd` | -88 | both | -9.5479 | -3.3507 | -6.1972 | 23.5479 -> 14 | 25 -> 14 |
| 155 | `night.later:3` | 79984 | `uncutEnd` | -84 | both | -11 | -4.5332 | -6.4668 | 14 -> 3 | 14 -> 3 |
| 156 | `night.later:3` | 79988 | `uncutEnd` | -80 | both | -5 | -4.8163 | -0.1837 | 3 -> -2 | 3 -> -2 |
| 157 | `night.later:3` | 82220 | `cutTail` | 100 | look-target turn alone | 2.6284 | 2.6284 | 0 | 1.3296 -> 3.958 | 30 -> 30 |
| 158 | `night.later:5` | 41932 | `uncutEnd` | -92 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 25 |
| 159 | `night.later:5` | 41936 | `uncutEnd` | -88 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 25 -> 14 |
| 160 | `night.later:5` | 41940 | `uncutEnd` | -84 | both | -9.6217 | -3.8096 | -5.8121 | 12.6217 -> 3 | 14 -> 3 |
| 161 | `night.later:5` | 41944 | `uncutEnd` | -80 | both | -5 | -3.0937 | -1.9063 | 3 -> -2 | 3 -> -2 |
| 162 | `night.later:5` | 41968 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 163 | `night.later:5` | 46644 | `uncutEnd` | -88 | both | -5.1421 | -2.6522 | -2.49 | 19.1421 -> 14 | 25 -> 14 |
| 164 | `night.later:5` | 46648 | `uncutEnd` | -84 | both | -11 | -3.8682 | -7.1318 | 14 -> 3 | 14 -> 3 |
| 165 | `night.later:5` | 46652 | `uncutEnd` | -80 | both | -5 | -3.8096 | -1.1904 | 3 -> -2 | 3 -> -2 |
| 166 | `night.later:5` | 46680 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 167 | `night.later:7` | 64920 | `uncutEnd` | -96 | look-target turn alone | -2.6522 | -2.6522 | 0 | 19.1421 -> 16.49 | 30 -> 30 |
| 168 | `night.later:7` | 64924 | `uncutEnd` | -92 | look-target turn alone | -3.8682 | -3.8682 | 0 | 16.49 -> 12.6217 | 30 -> 25 |
| 169 | `night.later:7` | 64928 | `uncutEnd` | -88 | look-target turn alone | -3.8096 | -3.8096 | 0 | 12.6217 -> 8.8121 | 25 -> 14 |
| 170 | `night.later:7` | 64932 | `uncutEnd` | -84 | both | -5.8121 | -3.0937 | -2.7184 | 8.8121 -> 3 | 14 -> 3 |
| 171 | `night.later:7` | 64936 | `uncutEnd` | -80 | both | -5 | -2.2044 | -2.7956 | 3 -> -2 | 3 -> -2 |
| 172 | `night.later:7` | 65004 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 173 | `night.later:7` | 65032 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 174 | `night.later:7` | 65100 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 175 | `night.later:7` | 65128 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 176 | `night.later:7` | 65196 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 177 | `night.later:7` | 65224 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 178 | `night.later:7` | 65292 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 179 | `night.later:7` | 65320 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 180 | `night.later:7` | 65388 | `uncutEnd` | -12 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 181 | `night.later:7` | 65416 | `uncutEnd` | -80 | laugh-cap's ramp alone | -3.7174 | 0 | -3.7174 | 1.7174 -> -2 | 3 -> -2 |
| 182 | `night.later:7` | 65432 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 183 | `night.later:9` | 19736 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 184 | `night.later:9` | 19788 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 185 | `night.later:9` | 92372 | `uncutEnd` | -88 | both | -3.9771 | -2.6589 | -1.3182 | 17.9771 -> 14 | 25 -> 14 |
| 186 | `night.later:9` | 92376 | `uncutEnd` | -84 | both | -11 | -3.6386 | -7.3614 | 14 -> 3 | 14 -> 3 |
| 187 | `night.later:9` | 92380 | `cutTail` | 0 | both | -5 | -3.9329 | -1.0671 | 3 -> -2 | 3 -> -2 |
| 188 | `night.later:9` | 92384 | `cutTail` | 4 | laugh-cap's ramp alone | 5 | 0 | 5 | -2 -> 3 | -2 -> 3 |
| 189 | `night.later:9` | 92388 | `cutTail` | 8 | both | 4.8992 | 0.1526 | 4.7466 | 3 -> 7.8992 | 3 -> 14 |
| 190 | `night.later:9` | 92400 | `cutTail` | 20 | look-target turn alone | 2.3861 | 2.3861 | 0 | 10.9325 -> 13.3186 | 30 -> 30 |
| 191 | `night.later:9` | 92404 | `cutTail` | 24 | look-target turn alone | 2.4082 | 2.4082 | 0 | 13.3186 -> 15.7268 | 30 -> 30 |
| 192 | `night.later:9` | 92408 | `cutTail` | 28 | look-target turn alone | 2.0091 | 2.0091 | 0 | 15.7268 -> 17.7359 | 30 -> 30 |
| 193 | `night.later:9` | 94276 | `uncutEnd` | -80 | both | -3.6078 | -0.1964 | -3.4114 | 1.6078 -> -2 | 3 -> -2 |
| 194 | `night.later:9` | 117904 | `uncutEnd` | -80 | both | -3.9607 | -0.1294 | -3.8313 | 1.9607 -> -2 | 3 -> -2 |
| 195 | `night.later:1987` | 5808 | `uncutEnd` | -80 | both | -3.161 | -0.5304 | -2.6306 | 1.161 -> -2 | 3 -> -2 |
| 196 | `night.later:1987` | 5948 | `cutTail` | 92 | look-target turn alone | 2.4718 | 2.4718 | 0 | 2.0794 -> 4.5512 | 30 -> 30 |
| 197 | `night.later:1987` | 5952 | `cutTail` | 96 | look-target turn alone | 3.2753 | 3.2753 | 0 | 4.5512 -> 7.8265 | 30 -> 30 |
| 198 | `night.later:1987` | 5956 | `cutTail` | 100 | look-target turn alone | 3.9779 | 3.9779 | 0 | 7.8265 -> 11.8044 | 30 -> 30 |
| 199 | `night.later:1987` | 11988 | `uncutEnd` | -80 | both | -2.3088 | 0.6081 | -2.9169 | 0.3088 -> -2 | 3 -> -2 |
| 200 | `night.later:1987` | 12012 | `cutTail` | 4 | laugh-cap's ramp alone | 3.7174 | 0 | 3.7174 | -2 -> 1.7174 | -2 -> 3 |
| 201 | `night.later:1987` | 74412 | `uncutEnd` | -80 | both | -3.2727 | 0.25 | -3.5227 | 1.2727 -> -2 | 3 -> -2 |

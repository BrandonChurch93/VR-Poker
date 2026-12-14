# B7815 Item 2(i)–(iii) Pre-Start Paper — Startup Check Paths, Sparse Restore, & Corrected Film Forecasts

- **Timestamp (MT)**: `2026-12-14 11:14 MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` (no repo file edited; `.git` kept whole).

---

## 2(i) Every Path Asked For by `config/showcase.json` Startup Check (`MEASURED`)

Chain: `src/main.ts:59` (`assertConfig(config, { files: facts.files, look: lookFile })`) -> `src/core/validate.ts:163–173` -> `vite.config.ts:4,8–11,310` -> `tools/lib/facts.mjs:11–14,38–44`:

1. `references/approved/VR Poker - R4 P1 - 2400x1792.png`
2. `references/approved/VR Poker - R4 P2 - 2400x1792.png`
3. `references/approved/VR Poker - R4 P3 - 2400x1792.png`
4. `references/approved/VR Poker - R4 F1 - 2400x1792.png`
5. `references/approved/VR Poker - R4 F2 - 2400x1792.png`
6. `references/approved/VR Poker - R4 F3 - 2400x1792.png`
7. `references/approved/VR Poker - R4 L - 2400x1792.png`
8. `references/approved/VR Poker - R4 V1 - 2720x1530.png`
9. `references/approved/VR Poker - R4 V2 - 2720x1530.png`
10. `references/approved/VR Poker - R4 V3 - 2720x1530.png`
11. `references/approved/VR Poker - R4 T - 2720x1530.png`
12. `references/approved/VR Poker - R5 H3 - 2752x1536.png`
13. `references/approved/VR Poker - R5 H4 - 2752x1536.png`
14. `references/approved/VR Poker - R5 H5 - 2720x1530.png`
15. `config/look.json` (`look.file`, present)
16. `script/review_set.json` (`talk.reviewSet`, present)
- Plus `config/showcase.json` (`tools/lib/facts.mjs:41`) and `node_modules/@iwsdk/core/package.json` (`tools/lib/facts.mjs:43`), both present. (`facts.musicFiles` at `tools/lib/facts.mjs:21` is used only by `diskFacts`, not `pageFacts`.)

---

## 2(ii) Sparse-Checkout Restore & Readings (`MEASURED`)

- Added `/references/`, `!/references/*/`, `/references/approved/` to `git sparse-checkout set --no-cone` in `/dev/shm/work_bfa3d3fa` alone (`git` laid the folder from `.git`; home copy untouched; zero files opened for writing).
- Working copy `git status --short`: **`0` lines**.
- Working copy `references/approved`: **`MANIFEST 15 OK`**.
- Home copy `/home/user/workspace/VR-Poker/references/approved`: `git status --short references/approved` prints nothing, **`MANIFEST 15 OK`**.
- `/dev/shm/work_bfa3d3fa`: **`1,005 MB`** (`references/approved` `75 MB`).
- `/dev/shm` free: **`2,734 MB`**; `/` free: **`1,838 MB`**; `MemAvailable`: **`5,953 MB`**; `0` Chromium.
- **Film sum (`MemAvailable - 2,610`)**: **`3,343 MB`** (`+343 MB` above `3,000 MB`).

---

## 2(iii) Corrected Forecast — 15 Film Forecasts (as in `f495fbac70`) + Film Sum (`RECKONED`)

- **Forecasted film sum at start**: **`~3,330–3,350 MB`** (`> 3,000 MB`), `memLeast` during 2-still film start **`>= 3,000 MB`**.
- **15 Film Box Forecasts (`scratch - base`, `1280x720` `room.v1`, `tier=film`, `hand.before-draw`, `seed 1987`, `tick 33`)**:
  1. `donnie_neck [1090, 315, 1126, 328]`: `[-46..-30, -46..-34, -46..-34]`
  2. `donnie_throat [1095, 321, 1111, 336]`: `[-42..-28, -62..-46, -68..-52]`
  3. `donnie_chin [1060, 290, 1085, 308]`: `[0.0, 0.0, 0.0]` (`max_px_diff = 0.0`)
  4. `donnie_jaw [1115, 285, 1155, 305]`: `[0.0, 0.0, 0.0]` (`max_px_diff = 0.0`)
  5. `donnie_band_wrist [800, 420, 860, 450]`: `[-4..0, 0..+2, -2..0]`
  6. `donnie_band_arm [960, 415, 1030, 455]`: `[0.0, 0.0, 0.0]`
  7. `donnie_R_hand [820, 430, 895, 480]`: raw `[-8..-1, 0..+4, -4..0]`
  8. `donnie_R_hand_outer_wrist [835, 445, 895, 470]`: raw `[-18..-8, +1..+6, -6..-1]`
  9. `donnie_L_hand [895, 465, 970, 520]`: raw `[-24..-11, +2..+9, -5..0]`, skin `[-25..-11, +2..+9, -5..0]`
  10. `vince_R_hand [312, 518, 375, 545]`: `[0.0, 0.0, 0.0]`
  11. `vince_L_hand [415, 420, 445, 444]`: `[0.0, 0.0, 0.0]`
  12. `sal_R_hand [556, 368, 594, 384]`: `[0.0, 0.0, 0.0]`
  13. `sal_L_hand [734, 392, 760, 408]`: `[0.0, 0.0, 0.0]`
  14. `L_hand minus donnie_neck [1090, 315, 1126, 328]`: delta `[+10..+32, +36..+55, +29..+46]` (`R_hand minus donnie_neck`: `[+24..+44, +34..+50, +31..+46]`)
  15. `L_hand minus donnie_throat [1095, 321, 1111, 336]`: delta `[+8..+28, +48..+71, +47..+68]` (`R_hand minus donnie_throat`: `[+22..+40, +46..+66, +49..+68]`)

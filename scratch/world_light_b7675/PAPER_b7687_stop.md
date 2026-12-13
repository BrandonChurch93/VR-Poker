# B7687 Result & Stop Paper — Outcome D (600 s Bound at Still 6) + Measured `F4` Out-of-Band Finding + Item 7 Memory Forecasts

- **Time (MEASURED)**: `2026-12-13 07:46 AM MST`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch` (off `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
- **Pre-narrowing list commit (MEASURED)**: `f79b706948c420f08c0dd1620e1f06a44ee5f9ec`
- **Runner outcome (MEASURED)**: **D** — `exit 124` (`600 s` bound reached during 6th still `over_film_chg`), `FOUND NOT MENDED`, zero retries.
- **Additional measured finding on the 5 completed stills (MEASURED)**: **`F4` (`film.donnie_L_hand`) leaves its `+-10.0 / 255` band (`[174.1, 105.5, 72.5]`, `delta_v1 = [-10.9, -9.6, -19.4]`, `maxAbs = 19.4`)** — even had `over_film_chg` finished, Gate 1 would have stopped on **Outcome B** (`FOUND NOT MENDED`).

## 1. Narrowing & Gate Results (MEASURED)

- **Narrowing (`skip-worktree`, no commit carries any removal)**: narrowed ONLY `audio/voice` (`356 MB`), `audio/sfx` (`231 MB`), `audio/music` (`33 MB`) = `620 MB`, keeping `audio/FORMAT.json` (`src/sound/index.ts:21`).
- **`MemAvailable` before / after narrowing**: `5,629 MB -> 6,265 MB` (`+636 MB`).
- **Pre-launch gates**:
  - 15-picture `MANIFEST.sha256` gate: **PASS (`gate=15_OK`)**.
  - Gate (i) (`>= 5,600 MB` inside Node): **PASS (`mem=6,175 MB`)**.
  - Gate (ii) (`PX_GATE` new `v1_film_base.png` vs `v1_film_base_kept.png`): **PASS (`diff_px=0 max_diff=0`)** — proves the audio-narrowed scratch tree draws the exact same pixels bit-for-bit.
- **Per-still timings & memory (all `>= 3,555 MB`, never breached `3,000 MB` floor at `l.105`)**:
  - `v1_film_base` (`1280x720`, film, tick `4416`): `dt=99.56 s`, `elapsed=108.88 s`, `mem=3,596 MB`, `root=1,863 MB`, `shm=3,016 MB`
  - `over_film_base` (`2720x1530`, film, tick `38936`): `dt=206.03 s`, `elapsed=319.00 s`, `mem=3,695 MB`, `root=1,863 MB`, `shm=3,011 MB`
  - `src/world/lights.ts` `l.1641-1653` edited at `321.40 s` (reverted cleanly after stop; working tree clean at `07307998`).
  - `v1_rough_chg` (`1280x720`, rough, tick `4416`): `dt=25.36 s`, `elapsed=362.36 s`, `mem=4,812 MB`, `root=1,867 MB`, `shm=3,002 MB`
  - `over_rough_chg` (`2720x1530`, rough, tick `38936`): `dt=28.80 s`, `elapsed=392.48 s`, `mem=4,687 MB`, `root=1,867 MB`, `shm=2,997 MB`
  - `v1_film_chg` (`1280x720`, film, tick `4416`): `dt=86.74 s`, `elapsed=480.20 s`, `mem=3,555 MB`, `root=1,863 MB`, `shm=2,996 MB`
  - `over_film_chg` (`2720x1530`, film, tick `38936`): hit `timeout 600s` (`exit 124`, `~120 s` into `~206 s` draw).

## 2. Read-Only Measurement of `F1-F5` on the Completed Stills (MEASURED, Zero Browser / Zero Retry)

| Line | Box (YOUR boxes `skin_mask_stats`) | Old written (`tests/world.body.skin.test.ts`) | As-is `07307998` | Changed `l.1641-1653` | V1 target | Delta vs V1 | `maxAbs` | Status |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `F1` | `rough.donnie_R_hand` (`n=2461`) | `[154.2, 101.2, 73.9]` | `[145.6, 100.5, 75.3]` | **`[152.1, 105.0, 78.9]`** | `[152.0, 97.4, 78.1]` | `[+0.1, +7.6, +0.8]` | `7.6` | **PASS** |
| `F2` | `rough.donnie_L_hand` (`n=3745`) | `[178.7, 116.9, 92.5]` | `[202.8, 125.4, 95.1]` | **`[183.6, 115.9, 84.4]`** | `[185.0, 115.1, 91.9]` | `[-1.4, +0.8, -7.5]` | `7.5` | **PASS** |
| `F3` | `film.donnie_R_hand` (`n=2474`) | `[155.9, 103.6, 73.9]` | `[140.8, 94.5, 68.3]` | **`[147.0, 98.5, 71.5]`** | `[152.0, 97.4, 78.1]` | `[-5.0, +1.1, -6.6]` | `6.6` | **PASS** |
| `F4` | `film.donnie_L_hand` (`n=3707`) | `[176.4, 111.5, 84.8]` | `[191.2, 111.7, 79.0]` | **`[174.1, 105.5, 72.5]`** | `[185.0, 115.1, 91.9]` | **`[-10.9, -9.6, -19.4]`** | **`19.4`** | **FAIL (> 10.0)** |

- **`F5` (all 5 other boxes, rough & film)**: `vince_R_hand` `0.0 / 0.0`, `vince_L_hand` `0.0 / 0.0`, `sal_R_hand` `0.0 / 0.0`, `sal_L_hand` `0.0 / 0.0`, `donnie_neck` `0.0 / 0.0` -> **PASS**.
- **`F6` (`record-film-lab.mjs` + 3 test files)**: **NOT RUN** (stopped at `600 s` during still 6; would also have been halted by `F4` at Gate 1).
- **Root cause of `F4` (`film.donnie_L_hand` blue `-19.4`) (MEASURED in code)**: `src/world/lights.ts:875-878` (`MEN_HAND_SPECS`) sets film `donnie.built.clay` / `donnie_clay_skin` to `vec3(0.760, 0.645, 0.525)` vs rough `donnie_painted` `vec3(0.760, 0.675, 0.605)` (`15.2%` higher blue on rough), and `src/world/lights.ts:1639` multiplies rough hands by `vec3(1.16, 1.02, 1.02)`. Because film `donnie_L_hand` blue was already `79.0` (`-12.9` below V1 `91.9`) at as-is `07307998`, removing `bsDonnieLScale (2.08, 1.26, 1.58)` dropped it to `72.5` (`-19.4` below V1 `91.9`) and red to `174.1` (`-10.9` below V1 `185.0`).

## 3. B7687 Item 7 — Memory Forecasts for Both Named Starts (Grounded in This Start's Own Readings, Paper Only)

Measured memory costs from this B7687 start (`startMem = 6,175 MB`, `shell = 6,265 MB`, Node/Vite/Playwright import overhead `~90 MB`):
- Rough `room.v1` (`1280x720`): `6,175 -> 4,812 MB` = **`1,363 MB` peak cost** (`25.36 s`).
- Rough `over` (`2720x1530`): `6,175 -> 4,687 MB` = **`1,488 MB` peak cost** (`28.80 s`).
- Film `room.v1` (`1280x720`): `6,175 -> 3,555 MB` = **`2,620 MB` peak cost** (`86.74-99.56 s`).
- Film `over` (`2720x1530`): `6,175 -> 3,695 MB` = **`2,480 MB` peak cost** (`206.03 s`).

### Forecast A — Vince `capStart`/`capKnee` + `shadowHi` Start (Rough `1280x720`, 1 still, bound `180 s`)
- **Pre-launch `MemAvailable`**: `~6,220 MB` shell / `~6,130 MB` inside Node.
- **Peak memory cost (FORECAST)**: `~1,363 MB` (matches `v1_rough_chg` `1280x720` rough).
- **Lowest `MemAvailable` during draw (FORECAST)**: **`~4,767 MB`** (`3,167 MB` above the `1,600 MB` rough floor).
- **Runtime (FORECAST)**: `~35-45 s` (inside `180 s` bound).

### Forecast B — Night Headroom 4-Pose Rough Sweep (`1280x720`, 4 rough stills, bound `180 s`)
- **Pre-launch `MemAvailable`**: `~6,220 MB` shell / `~6,130 MB` inside Node.
- **Peak memory cost (FORECAST)**: `~1,400-1,500 MB` (one Chromium at a time, fresh context closed between stills; matches `1,363-1,488 MB` rough readings).
- **Lowest `MemAvailable` during draw (FORECAST)**: **`~4,630-4,730 MB`** (`3,030-3,130 MB` above the `1,600 MB` rough floor).
- **Runtime (FORECAST)**: `~110-140 s` (4 rough stills at `~25-30 s` each, inside `180 s` bound).

## 4. Hygiene (MEASURED)

- `src/world/lights.ts` reverted cleanly to `07307998`; `git status --short` clean (`?? node_modules` only).
- `git status --short references/approved` prints nothing; home `MANIFEST 15 OK`; scratch `MANIFEST 15 OK`.
- `pgrep -fc 'chromium|chrome|vite|vitest'` = `0`.
- Free MB: `MemAvailable 6,220 MB`, `/` free `1,869 MB`, `/dev/shm` free `2,996 MB`.
- Guard check: all hashes, counts, and lines in B7687 match our papers.

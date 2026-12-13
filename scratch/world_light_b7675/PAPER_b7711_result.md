# B7711 Item 6 & 7 — Stop Report & Measured Readings (`donnie_painted` Sheen=0 Alone)

- **Timestamp (MT)**: `2026-12-13 09:44 AM MST` (`MEASURED`)
- **Item 5 Commit**: `7c6bd55098be1733e557b572e6b5c494c2844604` on `agent/world-light-b7675-scratch` (`MEASURED`)
- **Outcome**: **STOPPED at `50.00 s`** (`exit 1`, `Error: oldBlock not found` in `run_b7711.mjs:217` — string-match typo when copying `oldBlock` from `run_b7695.mjs`) after completing the first 2 of 4 stills (`v1_rough_base_nosheen` and `over_rough_base_nosheen`) (`MEASURED`).
- **No retry run**; `src/world/lights.ts` was never modified (`git diff` empty); temporary scratch GLB `/tmp/donnie-body.rough.painted_nosheen.glb` removed at `50.00 s` (`MEASURED`).

---

## 1. Gates, Runtime, and Floor Readings (`MEASURED`)

- **15-file gate**: `15_OK` (`MEASURED`)
- **Gate (i) pre-start memory**: `MemAvailable = 6,154 MB` (check 1 of 10, `>= 5,600 MB`, PASS); `6,067 MB` at runner start (`MEASURED`)
- **Scratch GLB verification**: `ZEROED_SHEEN mat=donnie_painted` (`changed = 1`); `KEPT_SHEEN mat=donnie_cloth_satin_cream` (`0.32`) and `KEPT_SHEEN mat=donnie_clay_standin_head` (`0.50`) (`MEASURED`)
- **Completed stills (2 of 4)**:
  - `v1_rough_base_nosheen`: `routed = 1`, `dt = 18.47 s`, `elapsed = 21.31 s`, `mem = 4,718 MB`, `root = 1,865 MB`, `shm = 2,930 MB` (`MEASURED`)
  - `over_rough_base_nosheen`: `routed = 1`, `dt = 28.30 s`, `elapsed = 49.79 s`, `mem = 4,510 MB`, `root = 1,865 MB`, `shm = 2,925 MB` (`MEASURED`)
- **Un-drawn stills (2 of 4)**: `v1_rough_chg_nosheen` and `over_rough_chg_nosheen` (stopped at `50.00 s` before editing `lights.ts`; no retry) (`MEASURED`)
- **Lowest memory**: `4,510 MB` (`+1,510 MB` above `3,000 MB` floor) (`MEASURED`)

---

## 2. Measured Readings from Completed `07307998` `donnie_painted` Sheen=0 Alone Stills (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

### Seat Rough Rows (`v1_rough_base_nosheen`, `07307998`)
- **`seat rough R` (`n = 2,461`)**: **`[139.3, 93.0, 67.5]`**, `delta_v1 = [-12.7, -4.4, -10.6]`, `maxAbs = 12.7` (OUT; vs with-sheen `[145.6, 100.5, 75.3]`, shift `[-6.3, -7.5, -7.8]`; compare film `07307998` `[140.8, 94.5, 68.3]` — only `1.5 / 255` apart from film!) (`MEASURED`).
- **`seat rough L` (`n = 3,745`)**: **`[193.6, 112.0, 81.5]`**, `delta_v1 = [+8.6, -3.1, -10.4]`, `maxAbs = 10.4` (OUT; vs with-sheen `[202.8, 125.4, 95.1]`, shift `[-9.2, -13.4, -13.6]`; compare film `07307998` `[191.2, 111.7, 79.0]` — only `2.5 / 255` apart from film!) (`MEASURED`).
- **Key finding**: Zeroing sheen on `donnie_painted` alone removes the white knuckle stripes visible in `SEAT | ROUGH` (confirmed visually in `b7711_kept_sheet.jpg`) AND collapses the rough-vs-film split on both Donnie hands from `~12–16 / 255` down to `~1.5–2.5 / 255` (`MEASURED`).

### Overhead `over_rough_base_nosheen` (`07307998`)
- **`R_box [1080, 300, 1380, 560]`**: `[148.98, 81.31, 53.65]`, `p95 [150.0, 83.0, 55.0]`, `p99 [150.0, 83.0, 55.0]` (`MEASURED`).
- **`L_box [2360, 330, 2600, 450]`**: `[237.32, 137.11, 104.71]`, `p95 [245.0, 149.0, 116.0]`, `p99 [245.0, 151.0, 117.0]` (`MEASURED`).
- **`L / R` linear**: `[2.8337, 3.0462, 3.8969]` (`MEASURED`).
- **Comparison vs B7708 `over_rough_nosheen` (which zeroed all 3 sheen materials)**: `diff_px = 0` across the entire `2720x1530` frame — confirming that in `over_rough`, `donnie_painted` alone accounted for 100% of the `1,119,383` changed pixels (including the top-edge `donnie_body` jacket highlight; `donnie_cloth_satin_cream` is not in the `over` crop) (`MEASURED`).

---

## 3. Item 7 Sheet (`b7711_kept_sheet.jpg`)

- File: `scratch/world_light_b7675/b7711_kept_sheet.jpg` (`1562x2056`), showing `SEAT` and `OVER` rough stills: `WITH SHEEN` (left) vs `donnie_painted SHEEN=0 ALONE` (right), with the two un-drawn `chg nosheen` cells left empty and explicitly labeled (`EMPTY — NO KEPT STILL (B7711 start stopped at 50.00 s: oldBlock not found; no retry)`) (`MEASURED`).
- For the lead's eye and Brandon only; goes to no reader; key logged in `/tmp/world_light_sheet_keys.txt` and not pushed (`STATED`).

---

## 4. Post-Run Hygiene (`MEASURED`)

- `pgrep -fc 'chromium|chrome|vite|vitest'` = `0` (`MEASURED`)
- `/tmp/donnie-body.rough.painted_nosheen.glb` removed (`NO`) (`MEASURED`)
- Home `/home/user/workspace/VR-Poker`: `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Scratch `/dev/shm/work_bfa3d3fa`: `git diff -- src/ config/ tests/ public/ pipeline/` empty; `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Free MB: `/` `1,869 MB`, `/dev/shm` `2,925 MB`, `MemAvailable` `6,136 MB` (`MEASURED`)

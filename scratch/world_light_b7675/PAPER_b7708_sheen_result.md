# B7708 Item 5 — Sheen Reading Result (`over_rough_nosheen`, Scratch Copy Only)

- **Timestamp (MT)**: `2026-12-13 09:35 AM MST` (`MEASURED`)
- **Item 4 Commit**: `1d10e58bf0aeeecf09b7b84d4ebbe986fcbd801d` on `agent/world-light-b7675-scratch` (`MEASURED`)
- **Base State**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`src/`, `config/`, `tests/`, `public/`, `pipeline/` untouched; `git diff` empty) (`MEASURED`)
- **Reading Only**: No change to `pipeline/blender/donnie/rough_pack.json` or `public/assets/men/donnie-body.rough.glb`; scratch copy `/tmp/donnie-body.rough.nosheen.glb` removed at `34.04 s`; nothing sent to men's builder (`MEASURED`).

---

## 1. Gate, Runtime, and Floor Readings (`MEASURED`)

- **15-file gate**: `15_OK` (`MEASURED`)
- **Gate (i) pre-start memory**: `MemAvailable = 6,172 MB` (check 1 of 10, `>= 5,600 MB`, PASS); at runner start `6,074 MB` (`MEASURED`)
- **Scratch GLB override**: `KHR_materials_sheen.sheenColorFactor` set to `[0, 0, 0]` on all 3 sheen materials in temporary copy `/tmp/donnie-body.rough.nosheen.glb` (`donnie_painted` `sheenRoughnessFactor 0.28`, `donnie_cloth_satin_cream` `0.32`, `donnie_clay_standin_head` `0.50`), served via Playwright `page.route` (`routed = 1`) (`MEASURED`)
- **Bound & elapsed**: `90 s` bound; `dt = 29.28 s` draw, `elapsed = 32.34 s` (`57.66 s` under bound), `bytes = 4,898,455` (`MEASURED`)
- **Lowest memory & disk (before `ctx.close()`)**: `MemAvailable = 4,549 MB` (`+1,549 MB` above `3,000 MB` floor), `/` free `1,866 MB`, `/dev/shm` free `2,939 MB` (`MEASURED`)
- **Cleanup**: `/tmp/donnie-body.rough.nosheen.glb` removed at `34.04 s` (`test -e` = `NO`) (`MEASURED`)

---

## 2. Pale Ridge, Knuckle Stripes, and Rough Left/Right Hand Readings (`MEASURED`)

Compared `over_rough_nosheen.png` against kept `/dev/shm/b7623_out/over_base.png` (`2720x1530`, tick `38936`, both at `07307998` lights).

### Whole Frame (`2720x1530`)
- `diff_px > 0`: `1,119,383` (`> 5`: `365,070`, `> 20`: `238,370`), `bbox = [877, 0, 2719, 1156]` (`MEASURED`).
- `R_side (x < 1800)`: `659,997` px, `bbox = [877, 0, 1799, 1156]`, `max = 247` at `(1045, 109)` (`[255, 229, 222] -> [8, 5, 4]`, upper sleeve/jacket highlight where `donnie_cloth_satin_cream` sheen was also zeroed) (`MEASURED`).
- `L_side (x >= 1800)`: `459,386` px, `bbox = [1800, 0, 2719, 740]`, `max = 239` (`MEASURED`).

### Inside Donnie's Two Hand Boxes (`donnie_painted` Skin Only)
- **`L_box [2360, 330, 2600, 450]` (`28,800` px — pale ridge & knuckle stripes)**:
  - `diff_px > 0`: **`28,794 / 28,800`** (`> 5`: `14,497`, `> 20`: `10,811`) (`MEASURED`).
  - Largest channel diff: **`112`** at `(2474, 366)` on the pale ridge (`[248, 214, 200]` with sheen -> `[224, 119, 88]` without sheen: `-24 R, -95 G, -112 B`) (`MEASURED`).
  - Ridge / knuckle percentiles:
    - `p95`: `[245.0, 197.0, 177.0]` -> `[245.0, 149.0, 116.0]` (`0.0 R, -48.0 G, -61.0 B`) (`MEASURED`).
    - `p99`: `[251.0, 217.0, 203.0]` -> `[251.0, 151.0, 117.0]` (`0.0 R, -66.0 G, -86.0 B`) (`MEASURED`).
  - **Does the rough left row move?** **YES — substantially**:
    - Mean RGB: `[239.14, 154.33, 124.82]` -> `[237.32, 137.11, 104.71]` (`delta = [-1.82, -17.22, -20.11]`) (`MEASURED`).
    - Linear `L / R` ratio: `[2.8826, 3.9960, 5.8796]` -> **`[2.8337, 3.0462, 3.8969]`** (`MEASURED`).
- **`R_box [1080, 300, 1380, 560]` (`78,000` px)**:
  - `diff_px > 0`: `67,768 / 78,000` (`> 5`: `2,143`, `> 20`: `184`), `max_ch = 32` at `(1379, 300)` (`[171, 111, 82] -> [147, 79, 52]`) (`MEASURED`).
  - `p99`: `[157.0, 92.0, 64.0]` -> `[150.0, 83.0, 55.0]` (`-7 R, -9 G, -9 B`) (`MEASURED`).
  - Mean RGB barely moves: `[148.89, 81.47, 53.80]` -> `[148.98, 81.31, 53.65]` (`delta = [+0.09, -0.16, -0.15]`) (`MEASURED`).

**Conclusion**: `KHR_materials_sheen` (`[1, 1, 1]`, `roughness 0.28`) on `donnie_painted` directly produces the white pale ridge and pale knuckle stripes on Donnie's rough left hand (up to `-112 B / -95 G` at peak, `-66 G / -86 B` at `p99`) and shifts the `over_rough` left-hand box mean by `[-1.82, -17.22, -20.11]` (`MEASURED`).

---

## 3. Post-Run Hygiene (`MEASURED`)

- `pgrep -fc 'chromium|chrome|vite|vitest'` = `0` (`MEASURED`)
- `/tmp/donnie-body.rough.nosheen.glb` removed (`NO`) (`MEASURED`)
- Home `/home/user/workspace/VR-Poker`: `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Scratch `/dev/shm/work_bfa3d3fa`: `git diff -- src/ config/ tests/ public/ pipeline/` empty; `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Free MB: `/` `1,869 MB`, `/dev/shm` `2,939 MB`, `MemAvailable` `6,141 MB` (`MEASURED`)

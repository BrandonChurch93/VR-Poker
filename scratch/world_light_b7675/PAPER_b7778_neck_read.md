# B7778 Item 4 Paper — Film `donnie_neck` Material/Pass, Pixel Sum, and Forecast Miss (On Paper Only, No Start)

- **Timestamp (MT)**: `2026-12-14 09:26 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`). Rough stays `UNKNOWN`.
- **Reads named first (`MEASURED`)**: `public/assets/men/donnie-head.film.glb`, `public/assets/men/donnie-body.film.glb`, `src/world/lights.ts:1449–1488`, `/dev/shm/b7744_out/v1_film_base.png`, `/dev/shm/b7768_out/v1_film_neck.png`.

---

## Lead's Read Check (Item 3) (`MEASURED`)
- **Right on the first branch ("reach few px of that box"), not the second ("another material draws it")**: on film, `donnie_clay_face` (the head mesh) draws the bare neck box `[1090, 315, 1126, 328]`; our four lines reached only `102` of `468` px (`21.8%`) along the rightmost edge `x = 1116..1125` because the `vHeadRestPos.z <= -0.025` bound clipped off the front throat.

---

## 4(i) — Which Material and Pass Draw `donnie_neck` `[1090, 315, 1126, 328]` on Film (`MEASURED` by file read)

- **Body (`public/assets/men/donnie-body.film.glb`)**: holds **NO neck**. Its skin primitive `mesh[8]=donnie_skin` (material `donnie_clay_skin`, `1,450` vertices) spans `y in [0.7105, 0.8063]` (hands only; `mesh[1]=donnie_standin_head` is hidden when the head GLB mounts).
- **Head (`public/assets/men/donnie-head.film.glb`)**: `mesh[3]=head` (material **`donnie_clay_face`**, `12,499` vertices) spans `y in [-0.2200, +0.1711]`, `z in [-0.2455, +0.0579]`.
- **Material & pass on film**: `donnie_neck` `[1090, 315, 1126, 328]` is drawn by the **head's mesh (`donnie-head.film.glb` `mesh[3]=head`, material `donnie_clay_face`)** in pass **`world.lights:headSkinGrade`** (`src/world/lights.ts:1449–1480`), NOT by the body's `donnie_clay_skin` pass.

---

## 4(ii) — Pixel Sum on the Two Kept Film Stills (`v1_film_base.png` vs `v1_film_neck.png`) (`MEASURED`)

- **Box `[1090, 315, 1126, 328]` (`36 x 13 = 468` px total)**:
  - **Pixels moved by `max(|dR|, |dG|, |dB|) > 2`**: **`102` px** (`21.8%` of the box; `129` px moved `> 0`; `339` px `== 0`).
  - **Mean move of those `102` px**: **`[-9.21, -12.27, -12.84]`** (from base `[183.5, 120.6, 89.2]` to with4 `[174.3, 108.4, 76.3]`, `max_px_diff = 35.0` at `y = 325`).
  - **Mean move of the remaining `366` px (`max|d| <= 2`)**: **`[-0.06, -0.08, -0.08]`** (base `[173.1, 113.3, 84.5]`).
  - **Where in the box they lie**: strictly along the **rightmost 6–10 columns `x = 1116..1125` across all 13 rows `y = 315..327`** (`x = 1120..1125` at `y = 315`, widening left to `x = 1116..1125` at `y = 326`, `x = 1116..1121` at `y = 327`). The entire left `72%` of the box (`x = 1090..1115`, `26` of `36` columns) was **untouched (`0.0`)**.
- **Full-frame check**: all `598` px moving `> 2` lie in `x = 1088..1168, y = 303..338` (back/side of Donnie's neck behind the `z = -0.025` plane).

---

## 4(iii) — What Our Forecast Leaned On That Did Not Hold (`MEASURED` & `STATED`)

- Our forecast assumed `dnNeckMask = dnNeckY * dnNeckZ * sgMask` evaluated to `1.0` across all `468` px of `[1090, 315, 1126, 328]` (so `diffuseColor.rgb * vec3(0.554, 0.410, 0.299)` would shift the box mean by `~[-41.6, -39.7, -38.5]`).
- That did not hold because of the **`z <= -0.025` bound** (`dnNeckZ = 1.0 - smoothstep(-0.045, -0.025, vHeadRestPos.z)`):
  - In `donnie-head.film.glb`, `head` vertices with `y <= -0.145` (`518` vertices) extend forward to **`z = +0.0251`**, with **`23.4%`** having `z > -0.025` (`dnNeckZ = 0`) and `7.3%` in the ramp `-0.045 < z <= -0.025`. Even deep on the neck (`y <= -0.165`, `317` vertices), `z` reaches `-0.0039`.
  - In `room.v1`, Donnie faces viewer-left (`+z` forward = `-x` on screen), so the visible front throat occupying the left `72%` of `[1090, 315, 1126, 328]` (`x = 1090..1115`) sits forward of `z = -0.025` (`dnNeckZ = 0`), and the rightmost `102` px (`x = 1116..1125`) sit mostly inside the `-0.045..-0.025` ramp rather than at `dnNeckZ = 1.0`.

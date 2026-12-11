# B6206 (2)–(3) Film Blind Sheet Plan & Disk Forecast (`0743e0b4e` vs `aa08566ce`)

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b2844-lower-lid` (tip `aa08566ce`, base `0743e0b4e`)
Tier: `film` (`public/assets/men/sal-head.film.glb`)

## Sheet Design (B6206 (2), B4714 (5), B5193)
- One PNG sheet committed alone to `sheets/head_try2_depth_six` (`sheets/head_try2_depth_six/sal_film_5row_20261211.png`), with neutral row labels (`R01`–`R05`) and cell labels (`A`, `B`).
- Each cell (`A` or `B`) holds two 1:1 unscaled renders side by side:
  - Left: close-up (`fov = 16 deg`, `440x320`, aimed at eye midpoint).
  - Right: seat's eye (`fov = 70 deg`, `320x320` 1:1 center crop from `1760x990`, aimed at eye midpoint).
- Five rows (non-uniform A/B lot drawn by `secrets`, key sent to `/root/sheet_clerk` alone per B6206 (2), never pushed):
  1. `R01` — `rest` (`0.000000 mm` identical): **same-twice control** (`A` and `B` hold the exact same render, `0 px` diff).
  2. `R02` — `smile` (`mouthSmile=0.72, cheekSquint=0.45`).
  3. `R03` — `laugh_peak` (`F1.03` frame 124 weights: `mouthSmile=0.78, cheekSquint=0.60`, plus laugh `jawOpen`).
  4. `R04` — `squeeze` (`D2.10` f35 weights: `mouthSmile=0.78, cheekSquint=1.00, eyeSquint=0.39, eyeBlink=0.20`).
  5. `R05` — `laugh_peak` repeat: **swapped-repeat control** (same pair as `R03` with `A` and `B` swapped).
- Sheet dimensions: `~1600 x 1800 px`.

## Pixel-Diff Forecast
- `R01` (`rest`, same-twice control): `0 px` diff in both close and seat.
- `R02` (`smile`): `> 0 px` diff concentrated along both lower lids in close (`~800–4,000 px`) and smaller count at seat (`~40–300 px`); `0 px` diff on mouth/jaw/collar/rest of scene.
- `R03` (`laugh_peak`): `> 0 px` diff concentrated along both lower lids in close (`~1,000–5,000 px`) and at seat (`~50–350 px`).
- `R04` (`squeeze`): `> 0 px` diff along lower lids in close (`~800–4,500 px`) and at seat (`~40–300 px`).
- `R05` (`laugh_peak` swapped-repeat): exact same pixel diff count as `R03`, with sides swapped.

## Disk Forecast (B6206 (3))
- Current `/` free: `1,235 MB` (run-low floor `1,225 MB`, hard stop `1,200 MB`).
- Current `/dev/shm` free: `2,261 MB` (floor `600 MB`).
- All browser caches, temp files, individual stills, and sheet assembly write strictly under `/dev/shm/brandon_sal/b6206/` (`0 MB` written to `/`).
- Sheet PNG forecast size: `1.5–2.8 MB` (hard cap `< 4.0 MB`).
- Git commit of the single PNG on `sheets/head_try2_depth_six`: adds `~2–3 MB` to `/`.
- **Forecast low on `/` after draw and commit**: **`1,231 MB`** (`>= 1,225 MB` floor; `6 MB` above floor).

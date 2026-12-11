# B6565 (3) Forecast: Exact-Judge Control One (Reader Untouched at `712d5127b`)

- **Tree / scope**: `scratch/faces-b6368-sal-laugh-iris`, `0743e0b4` GLBs, single Playwright process (`render_b6565_exact_judge.mjs`).
- **Stills captured in one process** (to `/dev/shm/b6565_exact_judge_draw/`):
  - Vince (`432x324`, `FOV=13.3 deg`, `DIST=0.918`): `vince_{rough,film}_{rest,c621}.png` + unseen holdout `vince_{rough,film}_holdout.png` (`C6.21` frame 12).
  - Donnie (`476x357`, `FOV=13.3 deg`, `DIST=0.918`): `donnie_{rough,film}_{rest,f133}.png` + unseen holdout `donnie_{rough,film}_holdout.png` (`F1.33` frame 78).
  - Sal (`398x298`, `FOV=13.3 deg`, `DIST=0.918`): `sal_{rough,film}_{rest,f103,d210}.png`.
- **Exact judge inputs logged per still**: all 52 `morphTargetInfluences` by name, `headWorld` (4x4), `eyeLWorld` (4x4), `eyeRWorld` (4x4), `camPos`, `camTarget`, `camUp`, `fov`, `W`, `H` (and `camWorld` if exposed).
- **Reader**: untouched `712d5127b` (`pipeline/faces/b6536_sclera_iris_reader.py`).
- **Forecast**:
  - Sal's 6 copy-size stills (12 cells): expected `>= 11/12` PASS within `<= 1` whole px (consistent with `12/12` on 2x Sal stills).
  - Vince & Donnie's 8 copy-size stills (16 cells): exact head-turn & 52-weight ray will remove the `y`-shift/pose drift on `vince_film_c621` and `donnie_film_rest`, isolating the reader's own true failures (forecast: `vince_film_rest R` and `vince_rough_rest R/L` still fail by `>= 2 px` due to the sclera-border `is_skin_px` stop and 4-px shaded upper lid).

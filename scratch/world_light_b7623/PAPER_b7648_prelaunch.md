# B7648 Pre-Launch Paper: Item 4 Memory Print & Floor + Start 5 Patterns & Forecast

- Branch: `agent/world-light-b7623-paper`, base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`.
- Guard check on B7648 (STATED): all hashes (`4e024613f4`, `07307998`), box coordinates (`(852, 446, 878, 465)`), pixel counts (`467` of `494`), and numbers in B7648 match our pushed papers.

## Item 4 — Which memory print holds, with its line, and which floor is ours

- **The 4:57 AM print holds (MEASURED from `/dev/shm/b7623_out/run.log` and `db75edc2e1:PAPER_b7636_result_world_light.md`)**:
  - `/dev/shm/b7623_out/run.log` line `21`:
    `SHOT[over_changed] tick=38936/38936 bytes=5298209 shotSec=27.52s totalSec=57.36s mem=4388MB root=1867MB`
  - `/dev/shm/b7623_out/run.log` line `361`:
    `B7623 SUMMARY exit=0 sec=92.97s memBefore=5920MB memLeast=4388MB rootBefore=1869MB rootAfter=1863MB aborted=null`
  - `db75edc2e1:PAPER_b7636_result_world_light.md` line `14`:
    `Memory before / least / after: before 5,920 MB (5,989 MB at gate check), least 4,388 MB (FALLEN LOW vs 1348288f29's ~5,200 MB forecast; 2,788 MB above the 1,600 MB stop floor), after 5,980 MB.`
- **Correction to `4e024613f4`**: the `5,152 MB / 5,500 MB / 3,000 MB` figures in `4e024613f4` came from an unverified mid-session summary rather than `/dev/shm/b7623_out/run.log` and are retracted.
- **Which floor is ours (STATED)**:
  - **`1,600 MB`** is our rough-tier stop floor (`run_b7623.mjs:40`, `run_b7648.mjs:40`), with `>= 1,800 MB` required at pre-launch gate (`B7623`).
  - **`3,000 MB`** (`B5339 (2)`) is the film-draw floor ("No film draw with under about 3,000 MB of memory available"); this start is rough-tier, not film.

## Item 5 — Pre-launch pattern check (`B7636 (4)(a)`)

Verified against `/dev/shm/b7623_tree/src/world/lights.ts` (`07307998`): all 6 patterns occur **exactly once** (`count = 1`):
1. `OLD_UP` (line `1643`, `count = 1`): `"float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"` -> `"float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;"`
2. `OLD_BOUNCE` (line `1645`, `count = 1`): `const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";` -> `const bounceSide = "";`
3. `OLD_DONNIE_L` (line `1652`, `count = 1`): `    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n` -> `""`
4. `OLD_CAP_START` (line `220`, `count = 1`): `capStart: 0.04,` -> `capStart: 0,`
5. `OLD_CAP_KNEE` (line `221`, `count = 1`): `capKnee: 0.068,` -> `capKnee: 0,`
6. `OLD_LAMP_SHADOW` (line `908`, `count = 1`): `lamp.castShadow = true;` -> `lamp.castShadow = false;`

`B7636 (4)(b)-(c)`: `run_b7648.mjs` fetches `http://127.0.0.1:5199/src/world/lights.ts` before launching Chromium, verifies `n1 === 1 && n2 === 1 && n3 === 1 && n4 === 1 && n5 === 1 && n6 === 1`, and on any miss dumps the served text, draws nothing, and exits `3`.

## Item 5 — Locked Outcomes & Resource Forecast (written before start)

- **Start**: 1 Vite + 1 Chromium, rough, `2720 x 1530`, `night.first`, seed `1987`, tick `38,936`, 2 fresh-load `over` stills:
  1. `over_nocap`: patterns 1-5 applied by `page.route`.
  2. `over_nocap_noshadow`: patterns 1-6 applied by `page.route`.
- **Outcomes**:
  - **Outcome A** (`capSnippet` is dominant): on `over_nocap`, `over_R` jumps from `(151, 83, 55)` into `(185-230, 115-150, 80-115)`, `over_L` rises modestly (`p10` lifts off `147`), and linear L/R (`lin_px`) drops from `(1.700, 2.577, 3.544)` to `<= (1.25, 1.35, 1.45)` in all three channels, with `over_nocap_noshadow` moving L/R by `< 0.15`.
  - **Outcome B** (overhead lamp shadow is a major cause alongside `capSnippet`): `over_nocap` leaves L/R `> 1.35` in at least one channel, and `over_nocap_noshadow` drops L/R by `>= 0.25` into `<= (1.25, 1.25, 1.25)`.
  - **Outcome C** (neither): `over_nocap_noshadow` still leaves L/R `> 1.35` in any channel.
- **Seconds**: `48 s` low / `75 s` high; hard bound `94 s` (`timeout 94`).
- **Lows forecast** (as worded in our 5:09 AM mail and locked by B7648 (5)): memory low `4,900 MB` (stop floor `1,600 MB`), root `/` free low `1,800 MB` (stop floor `1,000 MB`).

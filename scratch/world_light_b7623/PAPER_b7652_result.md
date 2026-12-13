# B7652 Post-Run Paper — Outcome A (`over_nocap` & `over_nocap_noshadow`)

- Pre-launch commit: `61ab6b477e3d895d82cac44a5d1051f49f9c1337` (`agent/world-light-b7623-paper`).
- Run log: `/dev/shm/b7648_out/run_b7652.log` (`exit = 0`, `58.13 s`, 1 Vite + 1 Chromium, 2 fresh-load `2720 x 1530` rough stills, `night.first`, seed `1987`, tick `38,936`).
- Pre-still served-text guard (MEASURED): `PRECHECK served /src/world/lights.ts len=265542 n1=1 n2=1 n3=1 n4=1 n5=1 n6=1`.
- Page readbacks (MEASURED):
  - `over_nocap`: `routeHits=2`, `hasBsDonnieL=false`, `hasWorldPosZ=false`, `hasCap04=false`, `hasKnee068=false`, `hasLampCastTrue=true`, `hasLampCastFalse=false`.
  - `over_nocap_noshadow`: `routeHits=2`, `hasBsDonnieL=false`, `hasWorldPosZ=false`, `hasCap04=false`, `hasKnee068=false`, `hasLampCastTrue=false`, `hasLampCastFalse=true`.

## Outcome by letter (checked D first)

- **Outcome D check**: **NOT D** (MEASURED). `over_R` rose sharply from `(151.44, 83.26, 55.09)` on `over_changed` to `(245.10, 177.75, 139.23)` on `over_nocap`; `black_px = 0` in every box on every still.
- **Outcome**: **Outcome A** (`capSnippet` at `src/world/lights.ts:220-221, 1644, 1646-1649` is the dominant cause of the remaining `over_changed` L > R gap).
  - Note on `over_nocap` R level: `over_R` jumped even higher than our `(185-230, 115-150, 80-115)` range — to `(245.10, 177.75, 139.23)` — and linear L/R (`lin_px`) dropped from `(1.700, 2.577, 3.543)` to `(0.862, 0.806, 0.836)` (well below `(1.25, 1.35, 1.45)`, with R slightly brighter than L).
  - **Honest caveat on `over_nocap_noshadow` (MEASURED + STATED)**: `diff_nocap_vs_nocap_noshadow = 0 px` (`max_abs = 0`) because `src/world/lights.ts:1052` runs `lamp.castShadow = live.lamp > 0;` inside `lights.set()` on every frame, overwriting our line-`908` `lamp.castShadow = false;` patch. Thus the shadow-off leg was NOT actually shadow-off at draw time (`UNKNOWN`), while `over_nocap` ALREADY proves that with `lamp.castShadow` ON, removing `capStart/capKnee` alone eliminates the entire L > R gap (`L/R = (0.862, 0.806, 0.836)`).

## Measured box readings (`over_R (1080,300)-(1380,560)`, `over_L (2360,330)-(2600,450)`)

| Still | `over_R` RGB | `over_R` `p10/p50/p90` (R) | `over_L` RGB | `over_L` `p10/p50/p90` (R) | L/R (`lin_px`) | L/R (`lin_mean`) |
| --- | --- | --- | --- | --- | --- | --- |
| `over_changed` (ref) | `(151.44, 83.26, 55.09)` | `148 / 149 / 159` | `(189.84, 124.19, 94.32)` | `147 / 194 / 227` | `(1.700, 2.577, 3.543)` | `(1.650, 2.323, 2.942)` |
| `over_nocap` | `(245.10, 177.75, 139.23)` | `243 / 246 / 247` | `(229.41, 159.70, 124.77)` | `222 / 229 / 238` | `(0.862, 0.806, 0.836)` | `(0.861, 0.789, 0.788)` |
| `over_nocap_noshadow` | `(245.10, 177.75, 139.23)` | `243 / 246 / 247` | `(229.41, 159.70, 124.77)` | `222 / 229 / 238` | `(0.862, 0.806, 0.836)` | `(0.861, 0.789, 0.788)` |

- **Pixels of each box outside the hands (MEASURED)**:
  - `over_R (1080,300)-(1380,560)`: **`0 / 78,000 px`** (`0.00%`) outside Donnie's hand (`non_skin_px = 0`, `black_px = 0`, all `78,000 px` moved under the Donnie-hand-only shader patch).
  - `over_L (2360,330)-(2600,450)`: **`0 / 28,800 px`** (`0.00%`) outside Donnie's hand (`non_skin_px = 0`, `black_px = 0`, all `28,800 px` moved under the Donnie-hand-only shader patch).
- **Diff `over_changed` vs `over_nocap` (MEASURED)**: `650,402 px`, `max_abs = 105`.

## Exit, seconds, and lows beside their forecasts (MEASURED)

| Metric | Forecast (`61ab6b477e`) | Measured (`run_b7652.log`) | Status |
| --- | --- | --- | --- |
| Exit code | `0` | `0` | WITHIN |
| Seconds | `48–75 s` (bound `94 s`) | `58.13 s` (`29.90 s` + `27.56 s`) | WITHIN |
| Memory low | `~4,400 MB` (`4,200–4,650 MB`, floor `1,600 MB`) | `4,309 MB` (`memBefore=5,884`, `memAfter=5,642`) | WITHIN (`2,709 MB` above floor) |
| Root `/` free low | `>= 1,860 MB` (floor `1,000 MB`) | `1,867 MB` (`rootBefore=1,869`, `rootAfter=1,869`) | WITHIN (`867 MB` above floor) |
| `/dev/shm` free low | — | `2,767 MB` (`shmBefore=2,785`) | — |
| `pgrep` before / after | `0` / `0` | `0` / `0` | CLEAN |

## Working Look JPG sheet

- Path on `agent/world-light-b7623-paper`: `scratch/world_light_b7623/b7652_donnie_over_trio.jpg`
- Generator (no page started): `scratch/world_light_b7623/make_sheet_b7652.py`
- Size & dims (MEASURED): `741,667` bytes (`724.3 KB`, `< 1 MB`), `5642 x 1080` (`over_changed`, `over_nocap`, `over_nocap_noshadow`, each cropped `[850, 180, 2720, 1180]` at 1:1 drawn size, labeled on the picture; visually inspected before push).
- SHA-256 (MEASURED): `0ce5169079a1501cbc3fd57dd558dee1d27fd185770161d61cda9026c4c3bbe3`
- Read only; nothing chosen, nothing changed under `src/`, `config/`, `tests/`, or `references/approved/`. No bar MET.

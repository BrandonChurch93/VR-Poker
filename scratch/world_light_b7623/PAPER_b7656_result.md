# B7656 Post-Run Paper — Outcome B (3-Still Cap Sweep: `asis`, `soft1`, `soft2`)

- Pre-launch commit (Items 3, 4(i)-(iv), 6, served-text counts, Outcomes A-D & forecast): `1c65e52c9a9cb72e70ecdf93913db24b87428abf` (`agent/world-light-b7623-paper`).
- Run log: `/dev/shm/b7656_out/run.log` (`exit = 0`, `88.98 s`, 1 Vite + 1 Chromium, 3 fresh-load `2720 x 1530` rough stills, `night.first`, seed `1987`, tick `38,936`).
- Pre-still served-text guard (MEASURED): `PRECHECK served /src/world/lights.ts len=265542 n1=1 n2=1 n3=1 n4=1 n5=1`.

## Outcome by letter (checked D and C first)

- **Outcome D**: **NOT D** (`over_R` rose on both `soft1` and `soft2`; `black_px = 0` in every box).
- **Outcome C**: **NOT C** (`over_cap_asis` matched Start 4's `over_changed` byte-for-byte at `5,298,209` bytes, `0.00/255` delta).
- **Outcome**: **Outcome B** (by our pre-launch wording):
  - `over_cap_soft1` (`0.12 / 0.22`) keeps `over_R` `p50 = 217 <= 230` and brings R/G L/R to `1.030 / 1.204`, with B `lin_px = 1.477` (`0.027` above the `1.45` threshold of Outcome A) and `over_R` spread `= 2` (`216/217/218`).
  - `over_cap_soft2` (`0.18 / 0.36`) brings L/R (`lin_px`) to `(0.945, 1.001, 1.148)` (well inside `(1.25, 1.35, 1.45)`), with `over_R` `p50 = 232 > 230` and `over_R` spread `= 2` (`231/232/233`).
  - **Key physical finding (MEASURED)**: changing `capStart/capKnee` moves the level where `over_R` sits (`149 -> 217 -> 232 -> 246`), and brings the two hands into close balance (`L/R ≈ 1.0`), **but cannot create a tone spread on `over_R`** (`spread = 2` on both `soft1` and `soft2`, `4` uncapped, vs `106` on the curved anatomical hand in approved `R5 H5`), because the `rough` right-hand back inside `over_R` is a nearly planar quad receiving uniform overhead irradiance.

## Measured box readings (`over_R (1080,300)-(1380,560)`, `over_L (2360,330)-(2600,450)`)

| Still (`capStart / capKnee`) | `over_R` RGB | `over_R` `p10/p50/p90` (spread) | `over_L` RGB | `over_L` `p10/p50/p90` (spread) | L/R (`lin_px`) | L/R (`lin_mean`) |
| --- | --- | --- | --- | --- | --- | --- |
| `over_cap_asis` (`0.04 / 0.068`) | `(151.44, 83.26, 55.09)` | `148 / 149 / 159` (`11`) | `(189.84, 124.19, 94.32)` | `147 / 194 / 227` (`80`) | `(1.700, 2.577, 3.543)` | `(1.650, 2.323, 2.942)` |
| `over_cap_soft1` (`0.12 / 0.22`) | `(217.02, 138.86, 99.29)` | `216 / 217 / 218` (`2`) | `(219.57, 148.73, 114.51)` | `209 / 218 / 234` (`25`) | `(1.030, 1.204, 1.477)` | `(1.027, 1.162, 1.353)` |
| `over_cap_soft2` (`0.18 / 0.36`) | `(232.28, 157.80, 117.40)` | `231 / 232 / 233` (`2`) | `(226.37, 156.01, 121.26)` | `220 / 224 / 237` (`17`) | `(0.945, 1.001, 1.148)` | `(0.943, 0.975, 1.072)` |
| Approved `R5 H5` copy `(1680,1190)-(1940,1300)` | `(214.50, 153.28, 128.19)` | `139 / 230 / 245` (`106`) | — | — | — | — |

- `non_skin_px = 0` and `black_px = 0` in both `over_R` (`78,000 px`) and `over_L` (`28,800 px`) on all three stills.

## Exit, seconds, and lows beside forecasts (MEASURED)

| Metric | Forecast (`1c65e52c9a`) | Measured (`/dev/shm/b7656_out/run.log`) | Status |
| --- | --- | --- | --- |
| Exit code | `0` | `0` | WITHIN |
| Seconds | `80–91 s` (bound `94 s`) | `88.98 s` (`32.44 / 60.78 / 88.71 s`) | WITHIN |
| Memory low | `~4,300 MB` (`4,100–4,550 MB`, floor `1,600 MB`) | `4,296 MB` (`memBefore=5,881`, `memAfter=5,605`) | WITHIN (`2,696 MB` above floor) |
| Root `/` free low | `>= 1,860 MB` (floor `1,000 MB`) | `1,867 MB` (`rootBefore=1,869`, `rootAfter=1,869`) | WITHIN |
| `/dev/shm` free low | — | `2,730 MB` (`shmBefore=2,753`) | — |
| `pgrep` before / after | `0` / `0` | `0` / `0` | CLEAN |

## Working Look JPG sheet

- Path on `agent/world-light-b7623-paper`: `scratch/world_light_b7623/b7656_donnie_cap_sweep.jpg`
- Generator (no page started): `scratch/world_light_b7623/make_sheet_b7656.py`
- Size & dims (MEASURED): `749,132` bytes (`731.6 KB`, `< 1 MB`), `5642 x 1080` (`over_cap_asis`, `over_cap_soft1`, `over_cap_soft2`, each cropped `[850, 180, 2720, 1180]` at 1:1 drawn size, labeled on the picture; visually inspected before push).
- SHA-256 (MEASURED): `6dc8202b755694c297753b48ab3061926bf0321b2eb5835b1ed27ebe9d6adbd5`
- Reading only; nothing chosen, nothing changed under `src/`, `config/`, `tests/`, or `references/approved/`. No bar MET.

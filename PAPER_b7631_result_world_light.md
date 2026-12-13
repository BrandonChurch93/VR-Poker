# B7631 — World Light Builder Post-Run Paper (1 OF 4 STILLS DRAWN, EXIT 1 AT STILL 2 — NO RETRY)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-launch commit**: `412d87151f0855db73e6fdd8db18dc1577c1c37a` (`agent/world-light-b7623-paper`)
- **Status**: **ENDED AT EXIT 1 ON STILL 2 (`over_changed`), NO RETRY** per B7631 (4). 1 of 4 stills drawn (`over_base.png` stays on `/dev/shm/b7623_out/over_base.png`); nothing under `src`, `config`, or `tests` edited; no build; no film; nothing named, offered, or laid; no bar MET; nothing inside `references/approved` touched.
- **Guard check** (MEASURED): All hashes, counts, and names in B7631 match `da4e4c6d45` and `728d5ed731`.

## Run Facts (MEASURED)
- **Pre-launch gates**: `pgrep = 0`, `mem = 6,009 MB` (`>= 1,800 MB`), `/` free `1,869 MB` (`>= 1,000 MB`).
- **Exit code**: `1`
- **Seconds**: `29.61 s` to `over_base` completion (`shotSec = 28.38 s`, Vite up `0.11 s`), exited immediately on `over_changed` route intercept (~`30 s` total).
- **Memory before / least / after**: before `5,936 MB` (`6,009 MB` at gate check), least **`4,464 MB`** (at end of `over_base`), after `5,983 MB`.
- **`pgrep` after**: `0`.
- **Root free after**: `/` `1,869 MB` (`1,867 MB` at `over_base`), `/dev/shm` `2,795 MB`.
- **Served text readback**:
  - `over_base` (baseline, `routeHits=0`): `hasBsDonnieL=true hasWorldPosZ=true` (CONFIRMED baseline `lights.ts`).
  - `over_changed` (served): **NOT PROVEN** — `patchLightsJs` threw `ROUTE_PATCH_MISS c1=true c2=true c3=false` before fulfilling the route.

## Still 1 (`over_base.png`, `2720x1530`, tick `38,936`) MEASURED vs Forecast & Men's Builder
- **`over_R` `(1080, 300, 1380, 560)`**: MEASURED **`(148.89, 81.47, 53.80)`** vs forecast `(149, 82, 54)` (±4) and men's builder `(148.9, 81.5, 53.8)` — matches to `<= 0.03` sRGB (WITHIN FORECAST).
- **`over_L` `(2360, 330, 2600, 450)`**: MEASURED **`(239.14, 154.33, 124.82)`** vs forecast `(239, 154, 125)` (±4) and men's builder `(239.1, 154.3, 124.8)` — matches to `<= 0.04` sRGB (WITHIN FORECAST).
- **Linear L/R ratio (`lin_px`)**: MEASURED **`(2.884, 3.997, 5.882)`** vs forecast `(2.88, 4.00, 5.88)` (±0.15) — matches men's builder within **`0.14%`** (well inside the 3% check in B7629 item 6). (`lin_mean`: `(2.880, 3.899, 5.582)`.)
- **`over_changed`, `v1_base`, `v1_changed`, diff px**: **NOT MEASURED** (not drawn after exit 1).
- **Note on non-`07307998` heads**: Sal's and Vince's heads/assets in `/dev/shm/b7623_tree/public` are from local `9724e903` (listed in `PAPER_b7623_prelaunch_world_light.md`), while Donnie's rough body & head GLBs match `07307998` by blob hash; reading is on Donnie's two hands alone.

## Root Cause of Exit 1 (MEASURED)
`c1` (`OLD_UP`) and `c2` (`OLD_BOUNCE`) matched Vite's served `/src/world/lights.ts` JS output (`c1=true c2=true`), while `c3` (`OLD_DONNIE_L`) missed (`c3=false`) because `src/world/lights.ts:1652` writes literal two-character `\n` escapes inside a single-line template literal (`\n    float bsDonnieL = ...;\n    vec3 bsDonnieLScale = ...;\n`), whereas `OLD_DONNIE_L` in `run_b7623.mjs` used actual newline characters (`"\n"`) instead of `"\\n"`. Changing `"\n"` to `"\\n"` in `OLD_DONNIE_L` (4 escapes on lines 49–52 of `run_b7623.mjs`) fixes `c3` (which can be verified statically against `src/world/lights.ts` with zero browser launch). We did NOT retry.

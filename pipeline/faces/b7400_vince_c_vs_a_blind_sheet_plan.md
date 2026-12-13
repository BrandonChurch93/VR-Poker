# B7400 (6)–(7) Paper — Blind Sheet by Lot (`C` vs `A`) & Proposed Reader Note

- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and all tests of record untouched; zero starts).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Source stills (already rendered and pushed at `705c494d593db95e830732c2a34bd0f284c291e1` on `origin/scratch/faces-b7357-vince-chin-teeth-read`): `pipeline/faces/b7376_stills/vince_laugh_{A,C}_{film,rough}_{seat,close}.png` (`320x240`, `13.3 deg` FOV, `C6.21` frame 40).

## 1. Blind-Reader Sheet by Lot (`C` vs `A`) — B7400 (6)

- **Cells included**: all four camera/tier views (`film seat`, `film close`, `rough seat`, `rough close`), `320x240` each, reusing the `705c494d5` stills with zero new WebGL renders.
- **Six blind rows** (labeled `Row 1` through `Row 6`, with columns `Left` and `Right` only; row order and Left/Right placement assigned by cryptographic lot):
  1. `film seat`: `C` vs `A`
  2. `film close`: `C` vs `A`
  3. `rough seat`: `C` vs `A`
  4. `rough close`: `C` vs `A`
  5. **Same-picture-twice row** (catch row): `film close A` vs `film close A`
  6. **Repeated row with sides swapped** (mirror catch row): `film close` shown a second time with Left and Right reversed relative to its first appearance.
- **Copy of F2's laughing face**:
  - Cropped strictly to the top-right laughing face from `/tmp/b7376_f2_copy.png` (never handing `references/approved/` to any tool) at `672x717` (face-only crop, mouth `~188 px` wide) and placed at the top of the sheet at `448x478` (or beside the rows at `320x341`), giving an F2 mouth **`~125 px` wide** (`~90 px` at `320x341`), matching the `~120–135 px` mouth width of the `close` cells so every reader can inspect F2's mouth clearly.
  - **Own eye on F2's laughing face (no proof)**: **yes, a lower row of teeth shows** — a thin, slightly recessed white strip along the inner rim of the lower lip beneath the dark cavity/tongue, much thinner than `B`'s bared lower band and closer to `C`'s thin lower-rim line than `A`'s absent lower row.
- **Lot's key isolation**:
  - Zero letters (`A`/`C`), weights, or tier/camera tags appear on the PNG or in any repo file a reader can open.
  - The lot key is written exclusively outside the repo to `/tmp/b7400_blind_key.txt` (never committed to git).
- **Forecast for the ONE start** (single Python PIL stitch of the `705c494d5` stills + cropped F2 copy):
  - Wall time: **`1.0` to `4.0 s`**.
  - Bound (25% over top of `4.0 s`): **`5.0 s`**.

## 2. Proposed Reader Change for `0.028 IOD` Rough-vs-Film Opening Split — B7400 (7) (Proposed, Not Made)

- **Lines that would change**: `tests/faces.sheet-reader.ts:520-525, 536-538` — replace discrete rest-vertex averages `uOuter`/`lOuter` with triangle-interpolated `x = 0` middle-column surface-profile sampling of the outer upper and lower vermilion crests at fixed vertical offsets from `uRestY`/`lRestY`.
- **Tests of record that read `dMouthOpenIod` and could move**:
  - `tests/faces.laugh-shapes.test.ts` (lines `98`, `164`, `184`: Vince `>= 0.213`, Donnie `>= 0.295`, Sal `>= 0.176`).
  - `tests/faces.laugh-squeeze.test.ts` (lines `428`, `446`, `459`: Sal `>= 0.176`, Vince `>= 0.213`, Donnie `>= 0.295`).
  - `tests/faces.smile-scowl.test.ts` (line `348`: Sal smile `>= 0.176`).
  - `tests/faces.vince-laugh-v1.test.ts` (line `53`: Vince `<= 0.22`).
- **Forecast for the three men's numbers (`STATED`, zero starts)**:
  - **Sal** (`>= 0.176` bar; today `0.2274` film / `0.2249` rough): forecast `~0.22–0.23` on both tiers (well above `0.176`, `+0.045` margin).
  - **Donnie** (`>= 0.295` bar; today `0.4450` film / `0.4443` rough): forecast `~0.44–0.45` on both tiers (well above `0.295`, `+0.145` margin).
  - **Vince** (`>= 0.213` bar and `<= 0.22` cap in `vince-laugh-v1`; today `0.2008` film / `0.1725` rough on `A`): forecast `film` stays `~0.195–0.205`, while `rough` rises by `~+0.020–0.028` toward `film` (`~0.193–0.201` on `A`, still under `0.213`; on `C`, `rough` would rise from `0.1951` to `~0.215–0.223`, crossing `0.213` and potentially touching `vince-laugh-v1`'s `<= 0.22` cap!).
- **Recommendation**: hold this reader change until after the `C`-vs-`A` blind read so no test of record moves mid-decision.

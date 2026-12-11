# B6521 (2a)–(2d): Vince & Donnie Control, `0743e0b4` Mesh/Weight Paper, Quantization & Sal Slit Audit

Status: **MEASURED** (scratch and by file; no head file, weight, test of record, or `src/` line changed; no head's builder mailed).
Repo: `agent/tripo-heads-in-game` (`c6afede2f05a744a56fac20bff3817c676bd317c`); line: `tests/faces.shapes-left-out`.

## Files Read (B6523 (1) provenance — commit & sha256 before first number)
- Tree commit: **`0743e0b4`** (`/dev/shm/b6327_repo`).
- `public/assets/men/vince-head.film.glb`: sha256 `29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843`
- `public/assets/men/vince-head.rough.glb`: sha256 `cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f`
- `public/assets/men/donnie-head.film.glb`: sha256 `db9ba1f1825a62233e2c8e0c11eb32d89365c7c15c6792a8d37e5f8784ba332c`
- `public/assets/men/donnie-head.rough.glb`: sha256 `6d6ee6fb1cdd56d6de90305269b436b399fecad50c2a57348468c5f88f35ea8a`

## (2a) Control: Unchanged `measure_boundary_span` (`7b1325673`) on F2 & F3 Resized to Built Still IODs
- **FAIL on 3 of 16 cells** (all 3 on Donnie F3; Vince F2 passed 8/8):
  - `vince rest L`: film_IOD `124.76` -> `14.32` (err `+0.26`) PASS; rough_IOD `123.47` -> `14.47` (err `+0.41`) PASS (`[13.16, 14.96]`).
  - `vince rest R`: film_IOD `124.76` -> `13.56` (err `+0.07`) PASS; rough_IOD `123.47` -> `13.70` (err `+0.21`) PASS (`[12.59, 14.39]`).
  - `vince c621 L`: film_IOD `119.97` -> `7.84` (err `+0.46`) PASS; rough_IOD `119.20` -> `7.89` (err `+0.51`) PASS (`[6.48, 8.28]`).
  - `vince c621 R`: film_IOD `119.97` -> `8.62` (err `+0.11`) PASS; rough_IOD `119.20` -> `7.89` (err `-0.62`) PASS (`[7.38, 9.65]`).
  - `donnie rest L`: film_IOD `103.14` -> `15.49` (err `-0.41`) PASS; rough_IOD `103.51` -> `16.35` (err `+0.45`) PASS (`[15.00, 16.80]`).
  - `donnie rest R`: **FAIL** at film_IOD `103.14` -> **`16.40`** (`span 18`, `+0.22` over `16.18`); **FAIL** at rough_IOD `103.51` -> **`16.35`** (`span 18`, `+0.17` over `16.18`) (`[14.38, 16.18]`).
  - `donnie f133 L`: film_IOD `102.94` -> `10.96` (err `-0.19`) PASS; **FAIL** at rough_IOD `103.62` -> **`9.98`** (`span 11`, `-0.27` under `10.25`) (`[10.25, 12.05]`).
  - `donnie f133 R`: film_IOD `102.94` -> `10.96` (err `-0.19`) PASS; rough_IOD `103.62` -> `10.89` (err `-0.26`) PASS (`[10.25, 12.05]`).
- **Row-by-row edge comparison on failing cells**:
  - `donnie rest R` (`scale = 0.6708`): native `y = 351..375` (`span 25`, `cut 57.7`) vs scaled `y = 235..252` (`span 18`, `cut 60.2`, mapped back to native `350.3..375.7`, `-0.7 / +0.7` nat px).
  - `donnie f133 L` (`scale = 0.6830`): native `y = 346..363` (`span 18`, `cut 53.9`) vs scaled `y = 237..247` (`span 11`, `cut 53.5`, mapped back to native `347.0..361.6`, `+1.0 / -1.4` nat px).
  - Both read the same rim transition (within ~1 native px), but at Donnie's `~103 px` built IOD, `1` whole pixel = `0.91 px @ 94` (wider than the `0.90 px` half-width), so a 1-px quantization/resampling flip kicks the copy outside its own band.

## (2b) Exact Front `-Z` Raycast on `0743e0b4` (Rest Mesh vs Frame-0 `eyeBlink` vs Laugh Peak)
- **Vince (`C6.21`, frame 18)**: `node_IOD = 100.703 mm`, `bbox_IOD = 100.699` (film) / `100.694 mm` (rough), `1 mm = 0.9335 px @ 94`.
  - Film L/R: rest mesh (`w = 0`) **`13.950 / 13.950 mm`** (`13.02 / 13.02 px`); frame 0 (`eyeBlink 0.0676`) **`13.050 / 13.050 mm`** (`12.18 / 12.18 px`, delta `-0.900 mm / -0.84 px`); `C6.21` peak **`5.750 / 5.100 mm`** (`5.37 / 4.76 px`, delta vs `w = 0`: `-8.200 / -8.850 mm` = `-7.65 / -8.26 px`).
  - Film `C6.21` drivers (alone vs `w = 0`): `eyeSquint 0.57` `-3.300 / -3.800 mm` (`-3.08 / -3.55 px`); `cheekSquint 0.50` `-2.900 / -3.050 mm` (`-2.71 / -2.85 px`); `mouthSmile 1.00` `-1.100 / -0.850 mm` (`-1.03 / -0.79 px`); `eyeBlink 0.074` `-1.000 / -0.950 mm` (`-0.93 / -0.89 px`); `jawOpen 0.36` `+0.100 / +0.100 mm` (`+0.09 / +0.09 px`).
  - Rough L/R: rest mesh (`w = 0`) **`13.850 / 13.950 mm`** (`12.93 / 13.02 px`); frame 0 (`eyeBlink 0.0676`) **`12.950 / 12.950 mm`** (`12.09 / 12.09 px`, delta `-0.900 / -1.000 mm` = `-0.84 / -0.93 px`); `C6.21` peak **`5.200 / 5.100 mm`** (`4.85 / 4.76 px`, delta vs `w = 0`: `-8.650 / -8.850 mm` = `-8.07 / -8.26 px`).
  - Rough `C6.21` drivers (alone vs `w = 0`): `eyeSquint 0.57` `-3.450 / -3.650 mm` (`-3.22 / -3.41 px`); `cheekSquint 0.50` `-2.950 / -2.950 mm` (`-2.75 / -2.75 px`); `mouthSmile 1.00` `-1.100 / -0.850 mm` (`-1.03 / -0.79 px`); `eyeBlink 0.074` `-1.000 / -1.100 mm` (`-0.93 / -1.03 px`); `jawOpen 0.36` `+0.100 / +0.050 mm` (`+0.09 / +0.05 px`).
- **Donnie (`F1.33`, frame 84)**: film `node_IOD = 86.895 mm`, `bbox_IOD = 86.164 mm` (`1 mm = 1.0909 px @ 94`); rough `node_IOD = bbox_IOD = 86.895 mm` (`1 mm = 1.0818 px @ 94`).
  - Film L/R: rest mesh (`w = 0`) **`13.350 / 13.400 mm`** (`14.56 / 14.62 px` @ bbox); frame 0 (`eyeBlink 0.1655`) **`10.700 / 10.700 mm`** (`11.67 / 11.67 px`, delta `-2.650 / -2.700 mm` = `-2.89 / -2.95 px`); `F1.33` peak **`7.250 / 7.100 mm`** (`7.91 / 7.75 px`, delta vs `w = 0`: `-6.100 / -6.300 mm` = `-6.65 / -6.87 px`).
  - Film `F1.33` drivers (alone vs `w = 0`): `cheekSquint 0.7254` `-4.500 / -4.300 mm` (`-4.91 / -4.69 px`); `eyeBlink 0.0804` `-1.300 / -1.300 mm` (`-1.42 / -1.42 px`); `mouthSmile 0.9754` `-0.350 / -0.150 mm` (`-0.38 / -0.16 px`); `jawOpen 0.60` `+0.000 / +0.100 mm` (`+0.00 / +0.11 px`).
  - Rough L/R: rest mesh (`w = 0`) **`13.050 / 13.150 mm`** (`14.12 / 14.23 px`); frame 0 (`eyeBlink 0.1655`) **`10.950 / 10.800 mm`** (`11.85 / 11.68 px`, delta `-2.100 / -2.350 mm` = `-2.27 / -2.54 px`); `F1.33` peak **`7.400 / 7.200 mm`** (`8.01 / 7.79 px`, delta vs `w = 0`: `-5.650 / -5.950 mm` = `-6.11 / -6.44 px`).
  - Rough `F1.33` drivers (alone vs `w = 0`): `cheekSquint 0.7254` `-4.150 / -4.300 mm` (`-4.49 / -4.65 px`); `eyeBlink 0.0804` `-1.050 / -1.150 mm` (`-1.14 / -1.24 px`); `mouthSmile 0.9754` `-0.450 / -0.550 mm` (`-0.49 / -0.59 px`); `jawOpen 0.60` `+0.050 / +0.050 mm` (`+0.05 / +0.05 px`).
- **Zero-`eyeBlink` rendered rest cells**: **NOT READ by name** — on `night.first` with no `src/` change, Vince and Donnie look slightly downward at the table/seat (`lidPitch > 0`), so `src/faces/face.ts:267` and `src/faces/lids.ts:80–81` drive `eyeBlinkLeft/Right = pitchLid * shut` (`0.0676` on Vince, `0.1655` on Donnie) at rest; `window.vrPoker` exposes no zero-`eyeBlink` rest override.

## (2c) Whole-Pixel Quantization Step (Confirmed)
- Confirmed: `1` whole pixel = `0.753–0.789 px @ 94` on Vince (`IOD 119.20–124.76 px`) and `0.907–0.913 px @ 94` on Donnie (`IOD 102.94–103.62 px`), as wide as the `0.90 px` half-width.
- Exactly **two** of the 15 reds lie within one step of the mark: `vince_film_rest_R` (`-0.54 px` vs step `0.753 px`) and `vince_rough_rest_L` (`-0.21 px` vs step `0.761 px`). All other 13 reds exceed `1` step (`1.26×` to `4.41×` step).

## (2d) Sal F1 Laugh Rows — What the Reader Takes and Whether It Can Read a Slit
- `F1 laugh L` (`x = 1895`, `cy = 337`, `IOD = 180.47`, `cut = 58.8`): reader takes upper edge **`y = 330`** (dark upper lash line, `RGB=(29,8,3)`, `R-B=26`) through lower edge **`y = 346`** (shadowed lower-lid skin, `RGB=(86,45,35)`, `R-B=51`), `span = 17 px = 8.85 px @ 94`. Rows `y = 344..346` (`3 px`) are shadowed brown lower-lid rim skin (`R-B = 26..51`, `lum = 39..56`).
- `F1 laugh R` (`x = 1714`, `cy = 340`, `IOD = 180.47`, `cut = 57.7`): reader takes upper edge **`y = 332`** (upper lash/lid shadow, `RGB=(95,52,41)`, `R-B=54`) through lower edge **`y = 349`** (shadowed lower-lid fold skin, `RGB=(101,63,51)`, `R-B=50`), `span = 18 px = 9.38 px @ 94`. Only **`y = 334..342`** (`9 px = 4.69 px @ 94`) are sclera (`y=334..337`) + dark iris (`y=338..342`); **`y = 332..333` (`2 px`)** are upper lash/shadow and **`y = 343..349` (`7 px`)** are shadowed brown lower-lid skin (`R-B = 25..50`, `lum = 51..73`).
- **Can this reader read a slit? NO.** Under `(R - B) < 0.70 * skin`, dark lashes and shadowed lid-fold skin (`R-B = 25..54`) fall below `cut` (`~58`) and are counted as eye opening; even a `0 px` squeezed-shut slit reads `~4–5 px @ 94` from lashes + fold shadow alone.

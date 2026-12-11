# B6543 (3)–(6) + B6559 — Trial Results, Px-by-Class Counts, Standing Reds, and Blind Sheet Recipe

## 1. Unforecast Miss & Standing Test Reds (B6416 — run before pushing `7cbc5c26c`)
All three standing lid test files ran on the weights-only trial (`LAUGH_MIX_BY_MAN.Sal.hold`: `eyeSquintLeft: 0.15`, `eyeSquintRight: 0.55`, `cheekSquintLeft: 0.90`, `cheekSquintRight: 0.65`, zero head/shape/test changes):
- **UNFORECAST MISS**: `tests/faces.sal-laugh-eye-arch.test.ts:331` — **RED** on `rough eyeL` (`archShare=0.626 < 0.65`, `sag/w=0.078 > 0.05`, `core=307px`). Forecast had expected `sal-laugh-eye-arch` to stay green; `film` stayed green (`eyeR share=0.855, sag/w=0.014, core=365px`; `eyeL share=0.667, sag/w=0.039, core=280px`) and `rough eyeR` stayed green (`share=0.828, sag/w=0.026, core=293px`).
- **FORECAST RED**: `tests/faces.laugh-squeeze.test.ts:397` — **RED** (`film L=0.462`, `film R=0.462`, `rough R=0.500` all `< 0.536`; `rough L=0.542` inside).
- **FORECAST RED**: `tests/faces.laugh-shapes.test.ts:179` — **RED** (same ratios).

## 2. B6559 Sharpening — Px-Classes Against Px-Classes at Copy Size (`708x532`, `IOD ≈ 184–185 px`)
All stills drawn at `708x532` (`camera [0, 1.32, 0.85] -> [0, 1.24, -0.82], fov 13.3°`, matching `F1_laugh` `IOD = 185.8 px`, `1 px ≈ 0.506–0.511 px@94`). Copy reference (`VR Poker - R4 F1 - 2400x1792.png` laugh face):
- `F1_laugh` `WHITE+IRIS`: VL (`x=1714`) `9 px` (`4.67 px@94`), VR (`x=1895`) `13 px` (`6.75 px@94`).
- `F1_laugh` `lid-to-lid` (first row under upper lid skin to last row of white/iris): VL `13 px` (`6.75 px@94`), VR `15 px` (`7.79 px@94`).

| Named still (`708x532`) | IOD (px) | VL col `x` (pupil `y`) | VL `WHITE+IRIS+PUPIL` | VL `lid-to-lid` | VR col `x` (pupil `y`) | VR `WHITE+IRIS+PUPIL` | VR `lid-to-lid` | Gap vs `F1_laugh` `WHITE+IRIS` (px@94 / whole F1 px) | Gap vs `F1_laugh` `lid-to-lid` (px@94 / whole F1 px) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `close_film_F103_base.png` (`0743e0b4`) | 185.0 | `x=253` (`y=140`) | `13 px` (`6.61@94`) | `18 px` (`9.15@94`) | `x=438` (`y=138`) | `14 px` (`7.11@94`) | `16 px` (`8.13@94`) | VL `+1.94` (`+3.7 px`), VR `+0.36` (`+0.7 px`) | VL `+2.40` (`+4.6 px`), VR `+0.34` (`+0.7 px`) |
| `close_rough_F103_base.png` (`0743e0b4`) | 184.0 | `x=252` (`y=140`) | `13 px` (`6.64@94`) | `13 px` (`6.64@94`) | `x=436` (`y=138`) | `12 px` (`6.13@94`) | `12 px` (`6.13@94`) | VL `+1.97` (`+3.8 px`), VR `-0.62` (`-1.2 px`) | VL `-0.11` (`-0.2 px`), VR `-1.66` (`-3.2 px`) |
| `close_film_F103_trial.png` (`7cbc5c26c`) | 184.0 | `x=254` (`y=138`) | `8 px` (`4.09@94`) | `13 px` (`6.64@94`) | `x=438` (`y=138`) | `12 px` (`6.13@94`) | `13 px` (`6.64@94`) | VL `-0.58` (`-1.1 px`), VR `-0.62` (`-1.2 px`) | VL `-0.11` (`-0.2 px`), VR `-1.15` (`-2.2 px`) |
| `close_rough_F103_trial.png` (`7cbc5c26c`) | 185.0 | `x=252` (`y=140`) | `11 px` (`5.59@94`) | `11 px` (`5.59@94`) | `x=437` (`y=138`) | `12 px` (`6.10@94`) | `13 px` (`6.61@94`) | VL `+0.92` (`+1.8 px`), VR `-0.65` (`-1.3 px`) | VL `-1.16` (`-2.2 px`), VR `-1.18` (`-2.3 px`) |
| `close_film_rest_base.png` (`0743e0b4`) | 245.0 | `x=224` (`y=153`) | `26 px` (`9.97@94`) | `26 px` (`9.97@94`) | `x=469` (`y=150`) | `23 px` (`8.82@94`) | `23 px` (`8.82@94`) | — | — |
| `close_rough_rest_base.png` (`0743e0b4`) | 246.0 | `x=226` (`y=152`) | `34 px` (`12.99@94`) | `34 px` (`12.99@94`) | `x=472` (`y=148`) | `34 px` (`12.99@94`) | `34 px` (`12.99@94`) | — | — |

View line for all `F1.03` rays in `21943c4a6`: camera direction `[0.0187, -0.0575, 0.9982]` (`roll -0.07°`, `yaw -1.07°`, `pitch +3.30°`, chin up); base weights `eyeSquintL/R = 0.00/0.00`, `cheekSquintL/R = 0.65/0.65`, `mouthSmileL/R = 0.35/0.35`, `jawOpen = 0.34`, `browInnerUp = 0.00`; trial weights `eyeSquintL/R = 0.15/0.55`, `cheekSquintL/R = 0.90/0.65` (rest identical). Note: `git ls-remote` confirmed `agent/tripo-heads-in-game` sits at `c6afede2f05a744a56fac20bff3817c676bd317c` (`B2511 (3)`, Dec 7).

## 3. Blind Sheet Recipe (No Approved Pixels Committed)
- Sheet path (on `/dev/shm`, sent to lead alone, never committed): `/dev/shm/brandon_sal/b6543/b6543_sal_weights_blind_sheet.png` (`1128x2988`, `2.78 MB`, 10 rows).
- Left-column reference crop recipe: `references/approved/VR Poker - R4 F1 - 2400x1792.png`, box `(1450, 90, 2158, 622)`.
- Controls included: same-twice control row (Row 2) and swapped-repeat control pair (Rows 5 & 10). Key mailed separately to `/root` alone, never committed.

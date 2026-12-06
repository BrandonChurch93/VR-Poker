# Shop Pass 4 — Live WebGL / Three.js Verification inside Join 37 Room Scene

## Purpose
Closes Pass 3's stated caveat (standing order M160 / Call 251): instead of modeling Join 37's lighting and G3 grade analytically over a 2D sheet, Pass 4 builds and renders the live Three.js/WebGL shop house card (`src/shop/draw3d.ts`) and 12 3D miniature shop props (`src/shop/props3d.ts`) directly inside the game's real `room.v1` scene (`src/world/lights.ts` + `src/world/look.ts`, `config/look.json`: `liveScale: 0.43`, `bounce.strength: 0.49`, G3 grade `[1.13, 0.93, 0.93]`, ACES tone mapping, `lens.focusM: 1.25 m`) on both `film` (16 spp) and `rough` (1 spp) tiers.

## Code Changes
- `src/shop/props3d.ts`: 12 multi-part PBR clay-style 3D miniature shop props (`tonic`, `boombox`, `extinguisher`, `flare`, `ball`, `darts`, `camera`, `hairspray`, `clippers`, `quarters`, `firecrackers`, `bottle_rocket`) with `castShadow = true`, `receiveShadow = true`, and canvas-printed labels (`CROWN TONIC`, `SAFE-CO B · C`).
- `src/shop/draw3d.ts`: Live HTML5 Canvas house card renderer (`1024x674` on `film`, `512x337` on `rough`) mapped onto a PBR `MeshStandardMaterial` card mesh tracking `house_card` in `world.things.list`, driven by `HouseCardState`, `getVisibleTiles`, and `getExpandedDetailView`. Includes `?shopbench=1` verification hook (`window.vrPokerShopBench`) with a lit PBR walnut-rimmed green-felt presentation tray for the 12 props.
- `src/shop/system.ts`: Wired `build(stage, ctx)` (dynamic import of `./draw3d` so Node unit tests remain Three.js-free) and `draw(world, frame)` passing `engine.menu` and `engine.availableDollars`.

## Defects Caught & Fixed via Live WebGL Inspection
1. **Flat card red-channel clipping under Join 37 overhead lamp + G3 `1.13` red gain**: When lying flat on the table (`N · L = 1.0`) in `seat_front_grid`, the initial warm stock (`#dfcea9`, `roughness: 0.58`) clipped its red channel (`52.09% >= 250`). Calibrated `PALETTE` (`cardBg: #c4b28d`, `tileBg: #bca985`, `creamText: #dbd0b6`, `roughness: 0.72`), reducing `seat_front_grid` `>= 250` from `52.09%` to `0.79%` (only the tiny amber lighter/whiskey icons) and `0.00%` blown white (`Y >= 0.92`).
2. **Upward-facing 3D prop highlight clipping**: Under `N · L = 1.0` + G3 `1.13` red gain, the initial `extinguisher` dome, `ball`, `hairspray` cap, `camera` photo border, `clippers` top, and `bottle_rocket` band hit `250–255`. Calibrated their PBR albedos and roughness (`0.72–0.80`), reducing blown white highlights (`Y >= 0.92`) on the 12-prop showcase to `0.00%` (`0.0004%`, 2 glint pixels on a steel dart tip).
3. **Pen-corrected price contrast under warm G3 grade**: Deepened `penBlue` to `#0c2464`, achieving `7.28:1` (`film`) / `7.69:1` (`rough`) live rendered contrast on card stock.
4. **Thin-lens DoF focus & prop-tray clearance**: Positioned close-up cameras at `~1.22 m` (matching `lens.focusM = 1.25 m`) for tack-sharp 16-sample `film` focus, raised the bench felt tray to `TABLE.feltY + 0.036` to clear stand-in ashtray/pot/dice clutter, and separated `firecrackers` and `darts` with clean breathing room.

## Measured Live WebGL Metrics (`metrics.json`)
| Metric | Film (16 spp) | Rough (1 spp) |
| --- | ---: | ---: |
| Item title ink on card stock | **8.32 : 1** | 8.55 : 1 |
| Pen-corrected blue price on card stock | **7.28 : 1** | 7.69 : 1 |
| BACK button ink on card stock | **6.29 : 1** | 7.19 : 1 |
| Affordable BUY cream text on crimson | **5.04 : 1** | 4.77 : 1 |
| Active tab cream text on crimson | **4.64 : 1** | 4.63 : 1 |
| Short-funds struck BUY text/strike on muted | **3.08 : 1** | 3.09 : 1 |
| Affordable vs short-funds BUY bg luminance delta | **0.2212** | 0.2212 |
| Max blown white (`Y >= 0.92`) across all 5 subject ROIs | **0.0004%** | 0.0006% |
| Max Film vs Rough subject CIE Delta-E 76 | **1.08** | — |

## Artifacts
- `shop_pass4_sheet.jpg`: 5-row Film vs Rough side-by-side comparison sheet.
- `raw/*.png`: 10 raw 1280×720 live WebGL captures (`seat_front_grid`, `card_front_grid`, `card_detail_affordable`, `card_detail_short`, `props_closeup` × `film`/`rough`).
- `metrics.json` & `capture_manifest.json`: Full per-view CIE L\*a\*b\*, luminance, contrast, and render-stat telemetry.
- `capture_shop_pass4.mjs` & `analyze_and_sheet.py`: Reproducible capture and analysis scripts.

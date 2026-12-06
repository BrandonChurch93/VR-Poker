# Shop Pass 5 — Hand Clearance, Grid Price Legibility & Lamp-Out Proof

Live WebGL/Three.js verification inside the real Join 37 `room.v1` scene (`src/world/lights.ts` + `src/world/look.ts`, G3 `[1.13, 0.93, 0.93]`, ACES, `lens.focusM = 1.25 m`) on both `film` (16 spp) and `rough` (1 spp) tiers.

## Changes Verified

1. **Open house card clearance from resting hands (`src/shop/draw3d.ts`)**:
   - Added `OPEN_CARD_FELT_POSE` (`p = [0.0, TABLE.feltY + 0.026, 0.24]`, `rot = [0.36, 0, 0]`, `scale = 0.86`) applied when the buy menu is open on the felt (`state.open && hc.heldBy === null`), and hid the underlying `"every house_card"` stand-in mesh whenever `shop.house-card.lit` is visible.
   - Row 1 (`seat_front_grid`) confirms the open house card sits dead-center between both resting hands with clean margin on both left and right edges while remaining comfortably reachable and readable from the player seat.
2. **6-tile grid price legibility (`src/shop/draw3d.ts`)**:
   - Bumped grid price font size via `GRID_PRICE_FONT_RATIO = 0.0315` (+21% over Pass 4's `0.026`, `32 px` vs `27 px` at 1024 px film width) with deepened typewriter ink (`#0d0805`) and ballpoint blue (`#041038`) plus light anti-aliasing stroke compensation.
   - Row 2 (`card_front_grid`) confirms zero tile overflow and live WebGL contrast on `film` of **8.54:1** (ink price) and **8.11:1** (repriced blue-pen price), well above the `>= 7:1` target under Join 37 G3 grade (`8.59:1` / `8.36:1` on `rough`).
3. **Lamp-out proof (`?lamp=0`)**:
   - Row 6 (`lamp_out`) captures the house card and all 12 3D miniature shop props together with `?lamp=0`.
   - On `film`: house card mean luminance drops to **0.0079** (P99 **0.0096**, **46.24x darker** than lit; max RGB `[70, 36, 22]`), and the 12-prop tray ROI drops to mean luminance **0.0112** — proving genuine PBR lighting response with zero unlit/emissive glow.

## Artifacts

- `shop_pass5_sheet.jpg` — 6-row film (16 spp) vs rough (1 spp) visual comparison sheet
- `raw/*.png` — 12 raw 1280×720 PNG renders (6 views × 2 tiers)
- `metrics.json` — live pixel luminance, contrast, film-vs-rough ΔE, and lamp-out metrics
- `capture_manifest.json` — exact capture timings, sample counts, and zero page errors
- `capture_shop_pass5.mjs` & `analyze_and_sheet.py` — reproducible bench capture & analysis scripts

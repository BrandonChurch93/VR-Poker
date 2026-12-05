# Phase 4 `hands` Unit — Sculpted Player Hands & Wristwatch

Deterministic Blender 5.3.0 builder (`build_hands.py`) for the player's left and right sculpted clay hands, indigo denim cuffs with outer-wrist tack buttons, and 1980s wristwatch on the left wrist.

## Rebuild

```bash
./pipeline/blender/hands/make_hands.sh both
# or individually:
./pipeline/blender/hands/make_hands.sh film
./pipeline/blender/hands/make_hands.sh rough
```

Outputs under `public/models/hands/`:
- `left-hand.film.glb`, `right-hand.film.glb`, `build.film.json`
- `left-hand.rough.glb`, `right-hand.rough.glb`, `build.rough.json`

## Skeleton & Coordinate Contract (`src/hands/skeleton.ts`)

- Exported with `export_yup=True` into the engine's exact WebXR wrist-local frame:
  - Origin `(0, 0, 0)` at `wrist`
  - Fingers point along `-Z`, forearm along `+Z`, dorsal `+Y`, palm `-Y`, thumb `+X` (left) / `-X` (right)
- Exact 25-joint hierarchy matching `src/hands/skeleton.ts`:
  - `wrist`
  - `thumb-metacarpal`, `thumb-phalanx-proximal`, `thumb-phalanx-distal`, `thumb-tip`
  - `{index,middle,ring,pinky}-finger-{metacarpal,phalanx-proximal,phalanx-intermediate,phalanx-distal,tip}`
- Watch placement centered on `DRAWN.watchAtM = [0, 0.018, 0.035]` (with top of crystal/bezel near `handsTuning.watchButton = [0, 0.022, 0.035]`), weighted 100% to `wrist`.
- No rings on either hand (settled rule S9). No real brands or logos on the watch dial.
- All procedural PBR textures use explicit IEC 61966-2-1 sRGB-to-linear conversion before linear mixing and encode back to sRGB for albedo maps (roughness/normal maps are linear `Non-Color`).

## Bench & Comparison Sheet

```bash
node pipeline/look/bench/hands_pass1/run_hands_pass1.mjs
python3 pipeline/look/bench/hands_pass1/make_sheet.py
```

Writes `pipeline/look/bench/hands_pass1/hands_pass1_vs_H1_H5.jpg` rendered in the live Three.js scene under live `L3` lighting (zero overrides), comparing `film` and `rough` at rest, `film` at `lamp.knock` far point (`+0.153983 rad`), close-ups, and grip poses against read-only copies of `H3`–`H5` (no `H1`/`H2` exist in `references/approved/`).

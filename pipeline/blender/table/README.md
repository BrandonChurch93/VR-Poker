# Phase 4 `table` Unit — Pass 1 & Pass 2 Builders

Deterministic Blender 5.x pipelines for:
- **Pass 1 (table structure & felt)**: `table.table`, `table.felt`, `table.rail`, `table.rail.tape`, `table.the-line`
- **Pass 2 (all 18 `table.thing.*` loose props)**: 20 named single-material meshes (`cards`, `banded-stack`, `roll`, `whiskey-glass`, `liquid`, `whiskey-bottle`, `beer-bottle`, `beer-case`, `ashtray`, `lighter`, `dice`, `car-keys`, `peanut-bowl`, `peanut`, `cigars`, `cigar-box`, `cigar-cutter`, `matchbook`, `bottle-opener`, `bottle-caps`) built for single-draw `InstancedMesh` rendering.

## Files

### Pass 1
- `table.layout.json` — Exact dimensions mirrored from `src/scenes/table/layout.ts` and `config/showcase.json` (`diameter 1.200 m`, `feltY 0.740 m`, `railTop 0.752 m`, `lineRadius 0.160 m`).
- `textures.py` — Pure `numpy` deterministic procedural PBR texture generator (albedo, tangent-space normal, roughness) for baize felt, padded leather rail, crinkled duct-tape patches, aged hardwood rim/apron/pedestal, and cream-gold stitched betting line.
- `build_table.py` — Blender 5.x script exporting `table.film.glb` or `table.rough.glb`.
- `make_table.sh` — Rebuilds both `public/models/table/table.rough.glb` and `public/models/table/table.film.glb` plus `.stats.json`.
- `PASS2-PROP-AUDIT.md` — Complete `MEASURED` audit of all loose props and furniture in the `table` unit.

### Pass 2
- `props.layout.json` — Exact stand-in local origins/bounding sizes mirrored from `src/scenes/table/kinds.ts` and live f33 instance counts.
- `prop_textures.py` — Pure `numpy` deterministic procedural PBR texture generator (direct screen-space sRGB write without double-linearization; `KHR_materials_transmission` + `KHR_materials_ior` for clear glass/bottle/ashtray) for all 20 loose-prop meshes.
- `build_props.py` — Blender 5.x script exporting `table_props.film.glb` or `table_props.rough.glb` (1 material per mesh to preserve 17 single-draw `InstancedMesh` draws in f33).
- `make_props.sh` — Rebuilds both `public/models/table/table_props.rough.glb` and `public/models/table/table_props.film.glb` plus `.stats.json`.

## Rebuild

```bash
bash pipeline/blender/table/make_table.sh
bash pipeline/blender/table/make_props.sh
```

## Render Comparison Sheets (Live L3)

```bash
# Pass 1 (table structure)
node pipeline/look/bench/table_pass1/render_pass1.mjs
python3 pipeline/look/bench/table_pass1/make_sheet.py

# Pass 2 (Pass 1 table + Pass 2 loose props, rest + lamp.knock + 4 close-up contact strips)
node pipeline/look/bench/table_pass2/render_pass2.mjs
python3 pipeline/look/bench/table_pass2/make_sheet.py
```

Outputs:
- `pipeline/look/bench/table_pass1/table_pass1_vs_V1_T.jpg`
- `pipeline/look/bench/table_pass2/table_pass2_props_vs_V1_T.jpg`

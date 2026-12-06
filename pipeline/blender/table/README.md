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

### After a rebuild of the rough files: the pictures cut small (the lead's B1685 (3), Dec 6, 2026)

The two build scripts write every picture at its full size. Eight pictures of the rough files are then made
smaller by `far_pictures.py` (the packer's tool, `pipeline/look/bench/table_pack/` on `agent/table-pack`; the
mean of each block of points, the picture's own format), and the two stats files' `sizeBytes` and `sizeMb` are
restated by `restate_stats.py` of the same place. A rebuild without this step fails `tests/table.pictures.test.ts`,
which names every picture's size and the sum.

```bash
python3 far_pictures.py table.rough.glb out.glb --half "table.side-table.mat:mr;table.table.mat:mr;table.rail.tape.mat:mr;table.side-crate.mat:mr"
python3 far_pictures.py table_props.rough.glb out.glb --half "prop.keys.mat@4;prop.glass.mat:mr@4"
# then, on the first one's output (the lead's B1722 (1), Dec 6, 2026: the felt's roughness picture, 1024 to 256):
python3 far_pictures.py out.glb out2.glb --half "table.felt.mat:mr@4"
```

MEASURED Dec 6, 2026, each run twice with the same bytes: `table.rough.glb` sha256 cb9d6beb... (1,615,008 bytes)
to aae62fbf955e6b1e37ab8a04f0ced5a9633fb133b50927baab8f9c20426ffc3d (1,583,240 bytes); `table_props.rough.glb`
sha256 2975c5a6... (2,389,724 bytes) to bdf2eba0ff4f2dd4455f4ac0a584a185c534f4cec77016b645bfaf305ee9e474
(2,355,900 bytes). The film files are not touched.
The felt's step, run twice with the same bytes: `table.rough.glb` aae62fbf... (1,583,240 bytes) to
44ed2d233d059d47959ce6c036f7a8bec0a32601b3066da7dee332750d8ddf35 (1,508,532 bytes).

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

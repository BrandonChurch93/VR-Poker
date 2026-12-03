# Phase 4 `table` Unit — Pass 1 Builder

Deterministic Blender 5.x pipeline for the poker table structure and felt (`table.table`, `table.felt`, `table.rail`, `table.rail.tape`, `table.the-line`).

## Files

- `table.layout.json` — Exact dimensions mirrored from `src/scenes/table/layout.ts` and `config/showcase.json` (`diameter 1.200 m`, `feltY 0.740 m`, `railTop 0.752 m`, `lineRadius 0.160 m`).
- `textures.py` — Pure `numpy` deterministic procedural PBR texture generator (albedo, tangent-space normal, roughness) for baize felt (burns, drink rings, stitch bed), padded reddish-brown leather rail (12 stitched panel seams, wear), crinkled silver/tan duct-tape patches, dark aged hardwood rim/apron/pedestal, and cream-gold stitched betting line.
- `build_table.py` — Blender 5.x script exporting `table.film.glb` or `table.rough.glb` (Y-up, glTF 2.0 core JPEG textures, packed materials receiving live `L3` lighting and shadows).
- `make_table.sh` — Rebuilds both `public/models/table/table.rough.glb` and `public/models/table/table.film.glb` plus `.stats.json`.
- `PASS2-PROP-AUDIT.md` — Complete `MEASURED` audit of all loose props and furniture in the `table` unit for Pass 2.

## Rebuild

```bash
bash pipeline/blender/table/make_table.sh
```

## Render Pass 1 Comparison Sheet (Live L3)

```bash
node pipeline/look/bench/table_pass1/render_pass1.mjs
python3 pipeline/look/bench/table_pass1/make_sheet.py
```

Output: `pipeline/look/bench/table_pass1/table_pass1_vs_V1_T.jpg`.

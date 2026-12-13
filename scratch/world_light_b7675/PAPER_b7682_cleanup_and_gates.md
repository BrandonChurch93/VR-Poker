# B7682 Pre-Cleanup List & Pre-Launch Gates

- **Time (MEASURED)**: `2026-12-13 07:26 AM MST`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch` (off `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)

## 1. Cleanup List (Pushed Before Any Removal, B7682 Item 2)

### Old `/dev/shm` Out Folders to Remove (Our Own `b5135..b7656` + Prior Vite Cache)
- `/dev/shm/b5135`: `20 MB` (MEASURED)
- `/dev/shm/b5159_flare`: `8 MB` (MEASURED)
- `/dev/shm/b5177`: `5 MB` (MEASURED)
- `/dev/shm/b7623_tree`: `87 MB` (MEASURED; superseded scratch clone)
- `/dev/shm/b7648_out`: `18 MB` (MEASURED)
- `/dev/shm/b7656_out`: `23 MB` (MEASURED)
- `/dev/shm/b7656_ref_copy`: `14 MB` (MEASURED)
- `/dev/shm/b7675_out/vite_film_base`: `8 MB` (MEASURED; stale Vite cache from stopped B7680 run)
- **Subtotal**: `183 MB`

### Scratch Tree Narrowing Under `public/` Only (Every Other Path Stays)
- `/dev/shm/work_bfa3d3fa/public/audio/mp3`: `52 MB` (MEASURED; sound files draw nothing)
- `/dev/shm/work_bfa3d3fa/public/audio/opus`: `44 MB` (MEASURED; sound files draw nothing)
- **Kept under `public/`**: `public/audio/manifest.json` (`4 MB`), `public/faces` (`5 MB`), `public/assets` (`51 MB`), `public/models` (`52 MB`), `public/baked` (`24 MB`).
- **Kept outside `public/`**: every path stays untouched (including `audio/` `637 MB`, `references/approved/` `75 MB`, `b7623_out/` `21 MB`, `b7665_out/` `14 MB`).
- **Kept base still under a second name**: `/dev/shm/b7675_out/v1_film_base.png` copied to `/dev/shm/b7675_out/v1_film_base_kept.png` (`1.6 MB`).
- **Total RAM freed**: `279 MB` (`5,348 MB + 279 MB ≈ 5,627 MB` forecast `MemAvailable`).

## 2. Two New Gates Added to `scratch/world_light_b7675/run_b7675.mjs` (B7682 Item 4)

- **Gate (i) (`MemAvailable >= 5,600 MB`)**: Checked at launch before Vite/Chromium starts; if `< 5,600 MB`, prints `NOT STARTED` and exits `10`.
- **Gate (ii) (`v1_film_base` px-for-px equality)**: Immediately after Step 1 (`drawBatch` for `v1_film_base` and `over_film_base`), compares `/dev/shm/b7675_out/v1_film_base.png` against `/dev/shm/b7675_out/v1_film_base_kept.png` pixel-for-pixel; if any pixel differs (`diff_px > 0`), prints `diff_px` and `max_diff` and stops with `OUTCOME_D` (`exit 2`).
- **Unchanged floor check (B7682 Item 3)**: `checkFloors(shot.tier === "film")` stays at `l.105` (before `ctx.close()`) and at `3,000 MB`.

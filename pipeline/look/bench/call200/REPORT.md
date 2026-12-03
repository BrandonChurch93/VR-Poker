# Call 200 — Skin Clay Colour Trial (M111 pt 3)

## Summary

- **STATED** (per `kit/notes/mgr/M111.txt` pt 3): Trial skin clay colour alone (`S1`) on base `B` (`96483569`), with zero light changes (`main`'s r44 light untouched) and zero geometry changes, rendered beside `main` two ways (Look 93 seat beside V1; Sal on `bench.page.ts` beside F1) at both `rough` and `film`, using one shared blind key (`call200_skin.key.txt`).
- **STATED**: Trial-only branch `agent/world-skin` (branched from `origin/main` `82e89655`). `config/look.json` is reverted/untouched on this branch; the exact one-line trial patch is saved at `pipeline/look/bench/call200/s1_skin.patch`.

## How Skin Clay Colour Is Set on Base `B` (`96483569`)

- **MEASURED** (inspected `96483569:pipeline/blender/look/build_head.py` and `origin/main:config/look.json`):
  - `config/look.json` sets `materials.clay.colourA = "#d9a08e"` (and `colourB = "#a8604c"`, `roughness = [0.74, 0.86]`).
  - Under `ONE CLAY` in `build_head.py`, `CLAY["skin"] = hex_linear(LOOK["materials"]["clay"]["colourA"])`, which drives Sal's head clay base colour in Blender when exporting `sal-head.{film,rough}.glb`.
- **MEASURED** (base `B` `96483569` verification):
  - `out/work/head_B/sal-head.film.glb` sha256: `489d6fe37b74498ee1ecfa38a87d02a6673360720cfb9ad06ea56abb85b37f10`
  - `out/work/head_B/sal-head.rough.glb` sha256: `0319deb62f874c60343065f0c8b65e59de56d0ba51d148d00bcbfaa9bab66ada`
  - `out/work/head_S1/sal-head.film.glb` sha256: `f502231b1e5b23b49865f162504803b586b3512e2be16611cf30065a4c840022`
  - `out/work/head_S1/sal-head.rough.glb` sha256: `17339e888ebc55fafc10fbdc0ad73f8d7da4c72f7176860771844fe029509719`

## Skin Clay Values (`main` vs `S1`)

- **MEASURED** (reference copies `out/work/refs/F1.png` and `out/work/refs/P1.png`, per `kit/03-METHOD.md` line 73):
  - F1 lit cheek (`cheek_L_lit`): `#b47966`, linear `(0.4584, 0.1896, 0.1326)`, HSV Sat `0.435`
  - P1 front cheek (`front_cheek_L`): `#c4846d`, linear `(0.5507, 0.2300, 0.1541)`, HSV Sat `0.441`
- **MEASURED** (`config/look.json` `materials.clay.colourA`):
  - `main`: `#d9a08e` — sRGB `(217, 160, 142)`, linear `(0.6939, 0.3515, 0.2705)`, HSV Sat `0.3456`, linear R/G `1.974`, R/B `2.565`
  - `S1`: `#c67668` — sRGB `(198, 118, 104)`, linear `(0.5647, 0.1812, 0.1384)`, HSV Sat `0.4747`, linear R/G `3.116`, R/B `4.080`

## MEASURED Look 93 Seat Cheek Saturation (`look_builder_ten` Exact Method)

- **MEASURED** using `d3ba098d:pipeline/look/bench/m107/make_sheets.py` exact crop boxes (`SAL_BOX=(1603,520,1963,880)` in `3566x2006`; `V1_BOX=(1188,395,1548,755)` in `2720x1530`), exact sub-boxes (`cheek.L`, `cheek.R`, `forehead`), and exact formulas (`Sat = (max - min) / max` on mean sRGB; `Luma = 0.2126*R + 0.7152*G + 0.0722*B`):

| Target | cheek.L Sat | cheek.L R/B | cheek.L Luma | cheek.R Sat | cheek.R R/B | cheek.R Luma | forehead Sat | forehead Luma |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| V1 copy | 0.692 | 3.25 | 99.8 | 0.655 | 2.90 | 120.8 | 0.488 | 179.3 |
| `main` (`#d9a08e`) rough | 0.430 | 1.76 | 153.5 | 0.389 | 1.64 | 182.8 | 0.436 | 169.7 |
| `S1` (`#c67668`) rough | 0.566 | 2.30 | 130.2 | 0.554 | 2.24 | 150.7 | 0.596 | 135.6 |
| `main` (`#d9a08e`) film | 0.431 | 1.76 | 155.9 | 0.388 | 1.64 | 183.3 | 0.436 | 169.6 |
| `S1` (`#c67668`) film | 0.568 | 2.31 | 131.7 | 0.554 | 2.24 | 151.0 | 0.596 | 135.5 |

- **MEASURED**: On Look 93 seat (`film`), `S1` lifts cheek saturation from `0.431 / 0.388` (`main`) to `0.568 / 0.554` (`+0.137` on cheek.L, `+0.166` on cheek.R), closing more than half the gap to V1 (`0.692 / 0.655`) using clay colour alone without altering any light or pushing the lit F1 bench view into orange-tan.

## Deliverables on `agent/world-skin`

- `pipeline/look/bench/call200/call200_seat_heads.jpg` — Way 1A: 1:1 native 360x360 Look 93 seat heads (`M`, `N`, `V1`; `rough` above, `film` below).
- `pipeline/look/bench/call200/call200_seat_full.jpg` — Way 1B: Full Look 93 seat view (`M`, `N`, `V1`; `rough` above, `film` below; scaled to 1568px wide).
- `pipeline/look/bench/call200/call200_bench_film_faces.jpg` — Way 2A: Sal on `bench.page.ts` (`film`, `grade=page`, player's eye) 4 faces `R`/`X`/`C`/`S` beside F1 (including F1 lower-left scowl).
- `pipeline/look/bench/call200/call200_bench_rough_faces.jpg` — Way 2B: Sal on `bench.page.ts` (`rough`, `grade=page`, player's eye) 4 faces `R`/`X`/`C`/`S` beside F1.
- `pipeline/look/bench/call200/call200_skin.key.txt` — Shared blind key (`M` vs `N`) stored apart from the sheets.
- `pipeline/look/bench/call200/s1_skin.patch` — Reproducible 1-line diff against `config/look.json`.
- `pipeline/look/bench/call200/metrics.json` — Full measured metrics, boxes, colour conversions, and GLB SHA256s.
- `pipeline/look/bench/call200/make_sheets.py`, `sal_bench.html`, `sal_bench.ts`, `render_bench.mjs` — Reproducible bench and sheet scripts.

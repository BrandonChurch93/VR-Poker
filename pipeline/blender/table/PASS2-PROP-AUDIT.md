# Phase 4 `table` Unit — Pass 2 Loose-Prop & Furniture Audit

All current counts below are **MEASURED** directly from the live Three.js scene (`preset: hand.before-draw`, `seed: 1987`, `frame: 33`, `tier: rough`, `room.v1`) and cross-checked against `parts/PARTS.json` (30 total `table` unit rows) and `src/scenes/table/{layout,kinds,draw}.ts`.

## 1. Pass 1 Structure Baseline (Replaced by `table.{film,rough}.glb`)

| `PARTS.json` ID | Stand-in Draws (MEASURED) | Stand-in Tris (MEASURED) | Pass 1 `rough` GLB (MEASURED) | Pass 1 `film` GLB (MEASURED) |
| --- | ---: | ---: | ---: | ---: |
| `table.table` | 1 | 192 | 1 draw / 2,440 tris | 1 draw / 4,728 tris |
| `table.felt` | 2 | 112 | 1 draw / 1,216 tris | 1 draw / 6,016 tris |
| `table.rail` (+ `table.rail.tape`) | 2 | 256 | 2 draws / 1,896 tris | 2 draws / 7,168 tris |
| `table.the-line` | 4 | 432 | 1 draw / 288 tris | 1 draw / 576 tris |
| **Subtotal** | **9** | **992** | **5 draws / 5,840 tris (0.867 MB)** | **5 draws / 18,488 tris (2.813 MB)** |

## 2. Pass 2 Loose Props (`table.thing.*` — 18 IDs in `PARTS.json`)

Every loose prop in `src/scenes/table/draw.ts` is already rendered as a single `THREE.InstancedMesh` (`1` draw call per prop kind). Pass 2 should preserve single-draw instancing per prop kind (1 material/atlas per GLB) so the entire loose-prop set stays at **17–18 draw calls**.

| `PARTS.json` ID | Live Instances (MEASURED) | Current Draws (MEASURED) | Current Tris (MEASURED) | Recommended Pass 2 `rough` Budget (STATED) | Recommended Pass 2 `film` Budget (STATED) | Pass 2 Notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `table.thing.cards` | 52 | 1 | 624 | 1 draw / ~1,248 tris (24/card) | 1 draw / ~2,496 tris (48/card) | Rounded corners, subtle slight paper curl; UV face/back atlas |
| `table.thing.banded-stack` | 60 | 1 | 720 | 1 draw / ~2,400 tris (40/stack) | 1 draw / ~4,800 tris (80/stack) | Slightly ruffled bill edges + paper currency band |
| `table.thing.roll` | 4 | 1 | 320 | 1 draw / ~480 tris (120/roll) | 1 draw / ~1,200 tris (300/roll) | Spiraled bill roll + rubber band |
| `table.thing.whiskey-glass` | 4 | 1 | 320 | 1 draw / ~1,024 tris (256/glass) | 1 draw / ~2,560 tris (640/glass) | Heavy-bottomed rocks tumbler; thick glass rim |
| `table.thing.liquid` | 5 | 1 | 400 | 1 draw / ~400 tris (80/vol) | 1 draw / ~960 tris (192/vol) | Amber whiskey meniscus + ice-cube silhouette inside glasses/bottle |
| `table.thing.whiskey-bottle` | 1 | 1 | 80 | 1 draw / ~360 tris | 1 draw / ~900 tris | Vintage label, shoulder curve, neck + cork/cap (V1 right-back) |
| `table.thing.beer-bottle` | 1 | 1 | 12 | 1 draw / ~240 tris | 1 draw / ~600 tris | Beer case / brown longneck bottles on left wooden crate (`T` #18) |
| `table.thing.ashtray` | 1 | 1 | 80 | 1 draw / ~320 tris | 1 draw / ~800 tris | Heavy fluted glass/amber ashtray with cigar notches + ash bed (V1 front-left) |
| `table.thing.lighter` | 1 | 1 | 12 | 1 draw / ~180 tris | 1 draw / ~450 tris | Flip-top brass/gold Zippo-style lighter (V1 front-right) |
| `table.thing.dice` | 2 | 1 | 24 | 1 draw / ~288 tris (144/die) | 1 draw / ~720 tris (360/die) | Beveled ivory/cream cubes with recessed dark pips |
| `table.thing.car-keys` | 1 | 1 | 80 | 1 draw / ~260 tris | 1 draw / ~650 tris | Split keyring + 3 notched brass/steel keys + worn leather fob (V1 front-left) |
| `table.thing.peanut-bowl` | 1 | 1 | 80 | 1 draw / ~280 tris | 1 draw / ~700 tris | Small wooden/ceramic bar snack bowl on side table (`T` #17) |
| `table.thing.peanut` | 0 | 0 | 0 | 1 draw / ~96 tris/peanut (when spawned) | 1 draw / ~240 tris/peanut | Registered in `PARTS.json`; not instantiated in `hand.before-draw` frame 33 |
| `table.thing.cigars` | 1 | 1 | 12 | 1 draw / ~260 tris | 1 draw / ~650 tris | Open wooden cigar box + rolled cigars on side table (`T` #14) |
| `table.thing.cigar-cutter` | 1 | 1 | 12 | 1 draw / ~160 tris | 1 draw / ~400 tris | Metal double-guillotine cutter on side table (`T` #15) |
| `table.thing.matchbook` | 1 | 1 | 12 | 1 draw / ~96 tris | 1 draw / ~240 tris | Folded paper matchbook on side table (`T` #16) |
| `table.thing.bottle-opener` | 1 | 1 | 12 | 1 draw / ~120 tris | 1 draw / ~300 tris | Flat steel bar churchkey opener on left crate (`T` #19) |
| `table.thing.bottle-caps` | 3 | 1 | 240 | 1 draw / ~240 tris (80/cap) | 1 draw / ~540 tris (180/cap) | Crimped metal bottle caps on left crate (`T` #20) |
| **Loose Props Subtotal** | **139** | **17** | **3,040** | **17–18 draws / ~8,352 tris** | **17–18 draws / ~19,006 tris** | Fits comfortably inside `config/showcase.json` `rough` budget (200k tris / 100 draws) |

## 3. Side Furniture & Words Owned by `table` Unit (Remaining 8 IDs in `PARTS.json`)

| `PARTS.json` ID | Current Draws (MEASURED) | Current Tris (MEASURED) | Pass 2 / Later Notes |
| --- | ---: | ---: | --- |
| `table.chairs` | 4 | 48 | 4 wooden bar chairs (1 per seat); candidate for instancing to 1 draw call in Pass 2/3 |
| `table.side-table` | 1 | 12 | Small wooden side table at player right (`T` right) |
| `table.side-crate` | 1 | 12 | Wooden beer crate at player left (`T` left) |
| `table.words.ranking-card` | 2 | 14 | Printed poker hand-ranking card on felt |
| `table.words.captions` | 3 (0 vis @ f33) | 6 | Dynamic subtitle planes |
| `table.words.watch-help` | 2 (0 vis @ f33) | 4 | Watch help overlay planes |
| `table.words.watch` | 0 (canvas/hand) | 0 | Rendered on player wrist watch face |
| `table.words.caption-face-pictures` | 0 (canvas) | 0 | Speaker portrait sprites for captions |

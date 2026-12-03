# M107 (Call 197): 0.125 m shadow dots, Vince/Donnie side edge, skin colour diagnosis, M87 tiers, and M105 candidate Look 93 sheets

Written December 3, 2026, by the tenth builder of the look (`look_builder_ten`), on `agent/world` (merged `origin/main` `7336e1ae` -> `907db084`). Every number is **MEASURED** on this machine (Linux sandbox, 4 cores, Chromium SwiftShader software WebGL; Blender 5.3.0) unless marked **STATED** or **UNKNOWN**. **Headset cost is UNKNOWN** until a Quest 3 runs the game. `config/look.json` was not modified and no colour was changed (M107 pt 3(e)). All approved-reference reads used copies under `out/work/refs/`; `references/approved/` was never touched.

## (c) The dots at `upM = 0.125 m` (`2048` map): `shadow.radius = 1.5` vs `0`

MEASURED on Sal's close still (`1280x1280`, `men.mjs --clear-face 1 --men sal`, `grain.py`, main's head `2a7f5f47` film / `a4c2103e` rough for continuity with `m102/HEIGHTS.md`):

| tier | `shadow.radius` | `shadowDots` | `dots` | `shadowPx` | reduction in `shadowDots` |
|---|---:|---:|---:|---:|---:|
| film | `1.5` (current) | **2,319** | 1,634 | 10,345 | — |
| film | `0` | **204** | 124 | 9,674 | **-91.2%** |
| rough | `1.5` (current) | **3,370** | 3,441 | 9,450 | — |
| rough | `0` | **648** | 1,548 | 8,685 | **-80.8%** |

At Look 93 native 1:1 player's-eye size (`3566x2006`, `360x360` crop around Sal's head on M105 candidate head `9295e179`), see `sheet-c-dots-0125.png` (and `.jpg`), which shows both exact 1:1 native crops and 2x nearest-neighbor crops of the brow and nose shadow edge for `r = 1.5` vs `r = 0` on both `rough` and `film`. Brow-gap luma at Look 93 native 1:1 is unchanged (`130.28` rough, `128.44` film; `seat_dots` `377 -> 374` rough, `306 -> 304` film).

## (d) Hard edge of shade across the side of Vince's and Donnie's heads

**One-line diagnosis:** Nothing casts it — `main` already has the exact same edge: it is the head mesh's painted dark hair/sideburn vertex-colour border (`CLAY["hair"]` in `build_head.py`) meeting the `N·L = 0` shading terminator of the central wide light on the side of Vince's and Donnie's heads (MEASURED: turning off all shadows changes `nowide_shad` vs `noall_shad` by `0.00` mean abs diff, and the edge persists unchanged on `main` `7336e1ae` where `wide.castShadow = false`).

Side-by-side comparison (`main` `7336e1ae` vs `agent/world` at `0.125 m` and `0.50 m`, film, `1280x1280` same framing as `sheet-places-film`): `sheet-d-vince-donnie.png` and `.jpg`.

## (e) Skin cooler and paler than V1 on every letter (no colour changed)

**One-line diagnosis:** The primary cause is **the skin's own colour** (`CLAY["skin"]` = linear `(0.62, 0.34, 0.27)` / `#ce9e8e` in `build_head.py` vertex colours, which overrides `clay.colourA` in `bench.ts` and has linear `R/G = 1.82`, `R/B = 2.30`, `Sat = 0.31` vs V1 cheek `R/G = 5.05–5.31`, `R/B = 9.82–11.71`, `Sat = 0.65–0.69`), compounded by **the wide light's strength** (`strength = 3.0, decay = 0`) pushing cheeks ~55 luma brighter than V1 (`159–176` vs `100–121`) into ACES Filmic's highlight desaturation (the neutral grade `gain [1,1,1]`, `lift [0,0,0]`, `saturation 1` itself adds no cooling).

MEASURED patches (sRGB 0–255, `sheet-seat-heads.png` `0.125 m` film vs `out/work/refs/V1.png` copy):
- Rendered cheek.L / cheek.R: `(200.4, 151.6, 115.9)` Luma `159.4` (`R/B 1.73, Sat 0.42`) / `(215.0, 168.4, 130.8)` Luma `175.6` (`R/B 1.64, Sat 0.39`).
- V1 cheek.L / cheek.R: `(177.3, 81.4, 54.6)` Luma `99.8` (`R/B 3.25, Sat 0.69`) / `(208.8, 99.5, 72.0)` Luma `120.8` (`R/B 2.90, Sat 0.65`).
- Rendered forehead vs V1 forehead: `(209.2, 159.3, 121.2)` Luma `167.1` (`Sat 0.42`) vs `(242.9, 166.0, 124.3)` Luma `179.4` (`Sat 0.49`).

## (f) M87 conditions recorded in `pipeline/look/bench/TIERS.md`

Updated `pipeline/look/bench/TIERS.md` with the M87 conditions summary recording the MEASURED rough draw counts against `budgets.rough.drawCalls` = **100** (STATED aim in `config/showcase.json`): `main` **233** (+133), `agent/world` **255** (+155), built Sal **270** (`vrPoker.stats()` calls / 268 wrapped draws, +170), with Quest 3 headset cost **UNKNOWN** and no other light, pass, or draw added on rough.

## (a) Blind Look 93 seat sheets on M105 candidate head (`9295e179`)

Head asset: Call 194 / M105(b) candidate head built from `origin/agent/blender-look` `9295e179`:
- `sal-head.film.glb` sha256: `52f2aaa88b32673bdb1c86cfaabcb5d0c9d24e363b40d725353a0ab3db95414d` (MEASURED, exact match)
- `sal-head.rough.glb` sha256: `1279bc691191bc4f6aebd0d9c40ad97a3eb5ba6bb40654babd69ab3a1db2cbd9` (MEASURED, exact match)

All three blind sheets share **ONE SHARED KEY** kept apart in `pipeline/look/bench/m107/SHARED-KEY.txt`:
- `sheet-a-seat-heads.png` (and `.jpg`): Exact 1:1 native Look 93 (`3566x2006`) `360x360` crops of `A`, `B`, and `V1` (copy cut to `360x360`), `rough` above / `film` below.
- `sheet-a-seat-full.jpg`: 1568 px scaled copy (with scale notice) of full `3566x2006` Look 93 seat stills for `A` (left) and `B` (right), `rough` above / `film` below (full 1:1 PNG in `out/work/m107/sheet-a-seat-full.png`).
- `sheet-a-places.png` (and `.jpg`): Sal, Vince, and Donnie close stills (`1280x1280` scaled to `360x360` tiles) for `A` vs `B` on both `rough` and `film`.

MEASURED Look 93 `360x360` seat-crop metrics (`metrics.json`):
- `A` rough: brow gap `130.28`, `seat_dots` `377`; film: brow gap `128.44`, `seat_dots` `306`.
- `B` rough: brow gap `142.42`, `seat_dots` `295`; film: brow gap `141.13`, `seat_dots` `244`.
- `V1` (ref copy): brow gap `145.56`, `seat_dots` `739`.

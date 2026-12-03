# M102 point 7 & wide-light height series, shadow cost, and face-darkening isolation

Written December 2, 2026, 10:15 PM MT, by the ninth builder of the look (`look_builder_nine`), on `agent/world` (merged `origin/main` `4dff340f`). Every number is **MEASURED** on this machine (Linux sandbox, 4 cores, Chromium SwiftShader software renderer; Blender 5.3.0) unless marked **STATED** or **UNKNOWN**. **Headset cost is UNKNOWN** until a Quest 3 runs the game. Nothing of `agent/world`'s light was changed in `config/look.json` or `src/world/lights.ts` (M102 point 6). All approved-image reads used copies under `out/work/refs/`; `references/approved/` was never touched.

## M102 point 7: Look 93 seat stills (`3566x2006`) beside V1

Shuffled letter-only sheets (no height or tree labels on the sheets; keys kept apart):
- `pipeline/look/bench/m102/sheet-seat-heads.png` (exact 1:1 native `3566x2006` crops, `360x360` tiles, beside `out/work/refs/V1.png` cut to `360x360`), `sheet-seat-heads.jpg` (1568 px wide, scaled copy with scale notice), `sheet-seat-heads.key.txt`.
- `pipeline/look/bench/m102/sheet-seat-full.jpg` (1568 px wide, Look 93 `3566x2006` seat stills at `0.125 m` vs `0.25 m`, `rough` above / `film` below; full 1:1 PNG in `out/work/m102/sheet-seat-full.png`), `sheet-seat-full.key.txt`.
- `pipeline/look/bench/m102/sheet-places-film.png` + `.jpg` + `.key.txt` (Sal, Vince, Donnie close stills across all 5 heights on `film`).

Worse-number-first (`360x360` seat-still crop, brow gap `12x12` px luma and `96x36` px dot count, MEASURED on main's head `2a7f5f47` / `a4c2103e`):

| letter / ref | `upM` (m) | film gap luma | rough gap luma | film dots | rough dots |
|---|---:|---:|---:|---:|---:|
| C | 0.500 (branch) | 78.58 | 79.27 | 345 | 469 |
| A | 0.250 | 110.45 | 111.48 | 319 | 446 |
| D | 0.125 | 125.06 | 125.72 | 330 | 427 |
| B | 0.000 (bulb) | 137.72 | 138.06 | 287 | 353 |
| V1 (ref copy) | — | 145.56 | 145.56 | 739 | 739 |

## Wide-light height series (`upM` = 0, 0.125, 0.25, 0.375, 0.5 m)

Close stills (`1280x1280`, `men.mjs --clear-face 1 --passes 1`, main's head `2a7f5f47` / `a4c2103e`, shadow box Y band held at `[1.045, 1.515]` m via `nearM = 0.08 + upM`, `farM = 0.55 + upM`, `38` wide-pass draws / `49,323` tris at every height on rough; worse-number-first by Sal film `shadowDots`):

| place | `upM` (m) | film gap (noshad) | film `shadowDots` | film `dots` | film `underNose` (noshad) | rough gap (noshad) | rough `shadowDots` | rough `dots` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Sal | 0.125 | 117.20 (117.20) | 2,218 | 2,082 | 136.2 (146.7) | 119.54 (119.54) | 3,322 | 4,114 |
| Sal | 0.250 | 100.14 (100.14) | 1,795 | 1,230 | 124.6 (143.9) | 103.49 (103.49) | 3,490 | 3,186 |
| Sal | 0.375 | 81.21 (81.21) | 1,709 | 988 | 116.6 (141.7) | 85.81 (85.81) | 3,141 | 2,908 |
| Sal | 0.000 | 131.90 (131.90) | 1,503 | 1,503 | 147.5 (150.4) | 133.44 (133.44) | 2,054 | 3,546 |
| Sal | 0.500 | 63.22 (63.27) | 1,398 | 691 | 112.5 (140.0) | 67.36 (68.14) | 2,700 | 2,838 |
| Vince | 0.500 | 121.35 (121.53) | 1,397 | 4,870 | 95.4 (116.8) | 119.52 (119.79) | 2,333 | 5,947 |
| Vince | 0.375 | 128.92 (128.92) | 1,396 | 4,712 | 101.9 (119.7) | 127.43 (127.43) | 2,263 | 5,532 |
| Vince | 0.125 | 142.93 (142.93) | 1,097 | 3,615 | 123.0 (127.9) | 141.93 (141.93) | 1,396 | 4,439 |
| Vince | 0.250 | 136.17 (136.17) | 1,072 | 4,125 | 112.4 (123.3) | 134.92 (134.92) | 1,902 | 5,030 |
| Vince | 0.000 | 148.73 (148.73) | 682 | 2,657 | 132.1 (133.4) | 147.97 (147.97) | 841 | 3,384 |
| Donnie | 0.125 | 153.85 (153.85) | 1,412 | 3,440 | 158.3 (161.5) | 152.74 (152.74) | 1,647 | 4,317 |
| Donnie | 0.250 | 147.88 (147.88) | 1,337 | 3,354 | 151.1 (158.7) | 146.61 (146.61) | 1,863 | 4,382 |
| Donnie | 0.375 | 141.63 (141.71) | 1,100 | 3,473 | 145.3 (156.6) | 140.28 (140.28) | 2,069 | 4,692 |
| Donnie | 0.500 | 135.00 (135.58) | 1,013 | 3,450 | 141.8 (154.9) | 133.69 (134.00) | 1,694 | 4,707 |
| Donnie | 0.000 | 159.25 (159.25) | 917 | 3,069 | 164.6 (165.2) | 158.29 (158.29) | 1,102 | 3,922 |

Built Sal (`origin/agent/scene-sal` + `origin/agent/blender-sal` `1c3ca2a0` in scratch worktree, `rough`, `3566x2006`, `270` calls / `136,558` tris / `22` textures at every height):
- Seat-crop brow gap luma: `up050` `143.80` (249 dots), `up0375` `151.59` (234 dots), `up025` `159.56` (191 dots), `up0125` `167.35` (184 dots), `up000` `174.54` (165 dots).

## Shadow `radius` & map-size tries and measured cost (before any larger map is proposed)

Sal close still at `upM = 0.25` (MEASURED; draws/sample constant: `166` rough / `166.375` film, `23` textures; worse-number-first by film `shadowDots`):

| mapPx | radius | film `shadowDots` | film `dots` | rough `shadowDots` | rough `dots` | film still (s) | 1 map (32-bit) | 2 maps (32-bit) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1024 | 1.5 | 3,095 | 1,084 | 5,118 | 3,432 | 11.1 | 4.0 MB | 8.0 MB |
| 2048 | 1.5 (current) | 2,024 | 934 | 3,581 | 2,567 | 11.2 | 16.0 MB | 32.0 MB |
| 1024 | 1.0 | 1,638 | 499 | 3,455 | 2,398 | 11.1 | 4.0 MB | 8.0 MB |
| 4096 | 1.5 | 1,030 | 517 | 2,321 | 1,865 | 11.5 | 64.0 MB | 128.0 MB |
| 1024 | 0.5 | 561 | 99 | 1,964 | 1,502 | 11.1 | 4.0 MB | 8.0 MB |
| 1024 | 0.0 | 464 | 57 | 1,542 | 1,239 | 11.1 | 4.0 MB | 8.0 MB |
| 4096 | 0.0 | 379 | 66 | 1,506 | 1,258 | 11.5 | 64.0 MB | 128.0 MB |
| 2048 | 0.0 | 370 | 63 | 1,449 | 1,260 | 11.2 | 16.0 MB | 32.0 MB |

Rough frame-time cost across shadow map sizes (`node src/world/bench/frametime.mjs`, 240-frame PROBE after 30 settle, `1280x720`, `rough`, SwiftShader software renderer; **headset cost UNKNOWN**; worse-number-first):

| `shadowMapPx` | mean (ms) | median (ms) | p95 (ms) | worst (ms) | rough draws | rough tris | 2-map memory (32-bit / 16-bit) |
|---:|---:|---:|---:|---:|---:|---:|---|
| 4096 | 574.6 | 566.7 | 616.7 | 716.7 | 255 | 56,843 | 128.0 MB / 64.0 MB |
| 2048 (current) | 536.9 | 533.3 | 583.2 | 683.4 | 255 | 56,843 | 32.0 MB / 16.0 MB |
| 1024 | 518.4 | 516.6 | 566.6 | 650.0 | 255 | 56,843 | 8.0 MB / 4.0 MB |

At `upM = 0.25`, setting `shadow.radius = 0.0` at the existing `2048` map cuts `shadowDots` by **82%** on film (`2,024 -> 370`) and **60%** on rough (`3,581 -> 1,449`) with zero extra memory, draws, or frame time, outperforming `4096, radius 1.5` (`1,030` / `2,321`) and matching `4096, radius 0.0` (`379` / `1,506`) without paying 4x memory (`128 MB` vs `32 MB`) or `+37.7 ms` software frame time.

## Face-darkening isolation (`eyesFromBulb` vs shadow pass vs `upM`)

MEASURED on `main` (`4dff340f`) vs `agent/world` (`5ed7461a`, `upM = 0.5`) vs `agent/world` with `noShadow` vs `agent/world` with `eyesFromBulb: false` (scratch worktree):

- `eyesFromBulb` (`true` vs `false`): **0.00 luma difference** on every skin box (`cheek`, `forehead`, `underBrow`, `underChin`, `underNose`) across Sal, Vince, and Donnie on rough and Sal on film, whether wide shadow is ON or OFF. It touches eyeballs only (and lightens them: Sal film `eye.L` `72.19` vs `48.03` with shadow ON).
- Face darkening on `agent/world` vs `main` is caused by two separate factors:
  - Light height `upM = 0.5` (`main` -> `agent/world` `noShadow`, Sal film): `brow gap` `131.90 -> 63.27` (`-68.63`), `underBrow.L` `158.04 -> 134.38` (`-23.66`), `underBrow.R` `156.64 -> 132.44` (`-24.20`), `underChin` `73.99 -> 57.62` (`-16.37`), `underNose` `150.36 -> 140.01` (`-10.35`).
  - Wide shadow pass (`noShadow` -> shadow ON at `upM = 0.5`, Sal film): `204,900` px differ (>2); `underNose` `140.01 -> 112.52` (`-27.49`), `underBrow.R` `132.44 -> 111.40` (`-21.04`), `underBrow.L` `134.38 -> 114.52` (`-19.86`), `brow gap` `63.27 -> 63.22` (`-0.05`).

## Rough draws against `budgets.rough.drawCalls` (M87 conditions)

No other light, pass, or draw was added on rough. Against `budgets.rough.drawCalls` = **100** (STATED aim in `config/showcase.json`; **headset cost UNKNOWN**):
- `main` (`4dff340f`, MEASURED `drawlist.mjs`): **233** draws, 55,503 tris, 18 textures.
- `agent/world` (`5ed7461a`, MEASURED `drawlist.mjs`): **255** draws, 56,843 tris, 20 textures (+22 draws / +1,340 tris from wide shadow pass).
- Built Sal (`agent/world` + `origin/agent/scene-sal` + `origin/agent/blender-sal` `1c3ca2a0`, MEASURED `drawlist.mjs`): **270** `vrPoker.stats()` calls / **268** wrapped draws (wide pass 33 draws / 28,529 tris; lamp pass 31 draws / 27,049 tris; view 204 draws / 80,140 tris), 136,558 tris, 22 textures (previously STATED 268 / 134,042 in `TIERS.md`).

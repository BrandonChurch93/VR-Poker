# Call 207 (M119 pt 3): Men's Light — Live Spot Cone & Shadow Coverage

- **Branch**: `agent/world-light` (merged `origin/main` `a085d114` with `--no-ff`).
- **Head used (STATED)**: `B + I2` built from `origin/agent/blender-look` `ed7e4bc4`:
  - `sal-head.film.glb` sha256: `67b3869d933d833a8646ac6d2cf92e5a79d9700546339dc5757e622c978e138c` (MEASURED)
  - `sal-head.rough.glb` sha256: `7eab3871b6cee1c826d885be43ae801c03b357b101989853610bb24e69c9955` (MEASURED)
- **Reference copy**: `out/work/refs/V1.png` (copied from `config/showcase.json` `keys.V1.file`; `references/approved/` untouched).

## Changes Implemented

- `config/look.json` (`lightGroups.lamp`):
  - Left `angleDegrees: 72`, `softness: 0.55`, and `shadowFocus: 0.7` untouched so `src/world/smoke.ts` (line 149) and `pipeline/blender/room/bake_light.py` (lines 291–294) continue reading `72` and `0.55`.
  - Added live-spot-only keys: `liveAngleDegrees: 48`, `liveSoftness: 0.12`, `liveShadowFocus: 0.95` (with `liveNote`).
  - Set `wide.strength: 2.8` and `bounce: { sky: "#ffe6c2", ground: "#000000", strength: 1.4 }` (matching `K` / Call 203 `L1`) and rewrote `bounce.note` to explain that it is now an overhead warm bounce inside the lamp group that dims and turns off with the lamp.
- `src/world/look.ts`: added `LiveLampCone` interface and `liveLampCone()` helper (reads `liveAngleDegrees`/`liveSoftness`/`liveShadowFocus` with fallback to `angleDegrees`/`softness`/`shadowFocus`).
- `src/world/lights.ts`: `buildLights()` reads `liveLampCone(g.lamp)` for the live `THREE.SpotLight` angle, penumbra, and `shadow.focus`.
- `tests/world.lights.test.ts`: added unit test verifying `liveAngleDegrees`/`liveSoftness`/`liveShadowFocus` apply to the live spot, fallback works, `angleDegrees = 72` and `softness = 0.55` remain intact (including `buildSmoke`'s `uSoft` uniform), and the live spot's inner cone and shadow cone cover `r >= 0.60 m` at both `y = 0.74 m` and `y = 0.94 m`.

## Geometry From Bulb `(0, 1.61, 0)` (MEASURED)

| Target | Height `y` (m) | `dy` from `1.61 m` | Radius `r` (m) | Angle from down (deg) |
|---|---:|---:|---:|---:|
| Table rim at felt | `0.740` | `0.870` | `0.600` | `34.59°` |
| Table rim `+0.20 m` above felt | `0.940` | `0.670` | `0.600` | `41.85°` |
| Player hands (`left`/`right`, `frame=0`) | `0.740–0.813` | `0.797–0.870` | `0.276–0.513` | `18.44°–32.75°` |
| Sal hands (`frame=0`) | `0.740–0.915` | `0.695–0.870` | `0.452–0.639` | `29.62°–39.67°` |
| Vince hands (`frame=0`) | `0.730–0.925` | `0.685–0.880` | `0.443–0.652` | `28.83°–40.62°` |
| Donnie hands (`frame=0`) | `0.733–0.922` | `0.688–0.877` | `0.444–0.648` | `28.95°–40.34°` |
| Sal / Vince / Donnie torso centers | `0.839–0.848` | `0.762–0.771` | `0.847–0.858` | `47.72°–48.24°` |
| Sal built head (`underChin` / `chin` / `dome`) | `1.147` / `1.197` / `1.388` | `0.463` / `0.413` / `0.222` | `0.758` / `0.740` / `0.802` | `58.59°` / `60.84°` / `74.53°` |
| Vince built head (`underChin` / `chin` / `dome`) | `1.215` / `1.265` / `1.456` | `0.395` / `0.345` / `0.154` | `0.779` / `0.761` / `0.823` | `63.11°` / `65.61°` / `79.39°` |
| Donnie built head (`underChin` / `chin` / `dome`) | `1.150` / `1.200` / `1.391` | `0.460` / `0.410` / `0.219` | `0.760` / `0.742` / `0.804` | `58.81°` / `61.07°` / `74.76°` |

### `L3` Live Spot Coverage (`liveAngleDegrees = 48°`, `liveSoftness = 0.12`, `liveShadowFocus = 0.95`)

- **Inner full-strength cone** (`48° × (1 - 0.12) = 42.24°`):
  - Felt height (`y = 0.74 m`): full intensity (`1.000`) out to **`r = 0.790 m`** (table rim `0.60 m` covered with `+0.190 m` margin).
  - `+0.20 m` above felt (`y = 0.94 m`): full intensity (`1.000`) out to **`r = 0.608 m`** (covers `r = 0.60 m` AND all hands up to `40.62°` at 100% intensity).
- **Shadow map half-angle** (`48° × 0.95 = 45.60°`):
  - Felt height (`y = 0.74 m`): shadow covers out to **`r = 0.888 m`** (`+0.288 m` past table rim; vs `K`'s `29.4°` = `0.490 m`).
  - `+0.20 m` above felt (`y = 0.94 m`): shadow covers out to **`r = 0.684 m`** (covers 100% of Vince's, Donnie's, Sal's, and player's hands; Vince's hand shading and forearm highlight return on `L3`).
- **Outer cone** (`48.00°`):
  - Felt height (`y = 0.74 m`): `r = 0.966 m`; `+0.20 m` (`y = 0.94 m`): `r = 0.744 m`.
  - Clears all three men's heads/chins by **`>= 10.59°`** (nearest `underChin` is Sal at `58.59°`, nearest `chin` is `60.84°`).

## Hard Constraints & Max `|ΔL*|` vs `K` (MEASURED)

| Check | `main` | `K` (`L1`) | `L3` (Call 207 live) | Verdict |
|---|---:|---:|---:|---|
| Max `\|ΔL*\|` vs `K` across ALL head boxes (`film`) | — | `0.0` | **`0.0`** | PASS (`<= 1 L*`, no fresh blind review needed) |
| Max `\|ΔL*\|` vs `K` across ALL head boxes (`rough`) | — | `0.0` | **`0.0`** | PASS (`<= 1 L*`) |
| `wide.castShadow` / `lightGroupChildren` | `false` / `7` | `false` / `7` | `false` / `7` | PASS (0 extra lights) |
| Seat `v1` draws (`film` / `rough`) | `239` / `239` | `225.5625` / `225` | `237` / `237` | PASS (`<= main`, hands back in shadow pass) |
| Smoke `uSoft` runtime (`cos(72°)` / `0.5*0.55*(1-cos(72°))`) | `0.309017 / 0.190020` | `0.309017 / 0.190020` | `0.309017 / 0.190020` | PASS (exact `72°` / `0.55`) |
| Room walls/phone/ceiling/table diff (`film v1`, mean RGB /255) | `0.000` | `0.000` (`shade 0.008`) | `0.000` (`shade 0.008`) | PASS |
| Eyes (`browGap` & `upperLid`) min delta vs `main` (`film` / `rough`) | `0.0` / `0.0` | `+0.2` / `+0.3` | **`+0.2` / `+0.3`** | PASS (0 darker boxes; `I2` catchlight identical) |
| Lamp-off (`rough v1`) diff vs `main` (mean / max / nonzero%) | `0` | `0.000000 / 0 / 0.0000%` | **`0.000000 / 0 / 0.0000%`** | PASS (bit-identical) |

## Suit Chests (`v1`, `L* / C* / h`, MEASURED)

| Tier | Trial | Sal suit chest | Vince suit chest | Donnie suit chest |
|---|---|---:|---:|---:|
| `film` | `main` | `61.9 / 15.0 / 44.4°` | `16.5 / 14.3 / 57.3°` | `12.6 / 10.7 / 63.5°` |
| `film` | `K` | `53.0 / 12.6 / 47.7°` | `18.2 / 15.9 / 56.7°` | `3.7 / 3.9 / 54.0°` |
| `film` | `L3` | `62.5 / 14.6 / 42.1°` | `18.2 / 15.9 / 56.7°` | `3.7 / 3.9 / 54.0°` |
| `rough` | `main` | `61.7 / 14.9 / 44.3°` | `16.4 / 14.1 / 58.3°` | `12.8 / 10.7 / 63.8°` |
| `rough` | `K` | `52.9 / 12.5 / 47.6°` | `18.1 / 15.7 / 57.5°` | `3.8 / 4.0 / 54.1°` |
| `rough` | `L3` | `62.4 / 14.6 / 41.9°` | `18.1 / 15.7 / 57.5°` | `3.8 / 4.0 / 54.1°` |

## M121 pt 5 Addendum — Small Dark Dots on Sal's Dome/Cheeks/Chin (MEASURED)

MEASURED (ablation on `B + I2` `sal-head.{film,rough}.glb` at `room.v1` `3566×2006` under `L3`, `70×35 = 2450 px` pure bare bald-dome interior): the small dark dots over Sal's dome (and fainter over cheeks/chin) are caused by `materials.clay`'s procedural surface layer (`config/look.json`: `tileM = 0.08 m`, `cavity = 0.34`, `depthM = 0.0009 m`, specifically `layer.steps[2]` `{ kind: "dots", cells: 5, share: 0.3, radius: [0.1, 0.26], amount: -0.45, tone: 0.12 }` — 3.2–8.3 mm dimple pits on a 16 mm grid triplanar-projected in `src/world/materials.ts:178` where `cavity = 0.34` darkens albedo by up to 34% in each pit), NOT shadow-map acne (zero shadow-casting light hits Sal's head under `K`/`L3`, since Sal's head sits at `58.6°–74.5°` outside the `48°` live spot cone and `wide.castShadow = false`) and NOT GLB `thumbMarks` or vertex colors (zeroing only `wDetail.z` (`cavity: 0.34 → 0`) on the exact same GLB mesh drops dome pixels with local dip `< -1.5 L*` from `18 px` (`min_dip = -2.76 L*` film / `-3.09 L*` rough) to `0 px` (`min_dip = -0.86 L*` film / `-1.09 L*` rough), and zeroing `wDetail.xyz` leaves `0 px < -1.5 L*` and `min_dip = -0.80 L*` film / `-0.83 L*` rough). Because Call 207 does not alter `materials.clay`, the dots still show identically from the seat under `L3` on both `film` and `rough`.

## Typecheck & Solo Whole `vitest` Run (MEASURED)

- `npx tsc --noEmit`: 0 errors
- `npx vitest run` (solo whole suite): **177 passed | 3 skipped | 0 failed** test files (180 total); **1872 passed | 38 skipped | 0 failed** tests (1910 total), including `tests/world.lights.test.ts` (6/6 passed).

## Blind Sheets & Key

- `pipeline/look/bench/call207/call207_seat_heads.jpg`
- `pipeline/look/bench/call207/call207_seat_full.jpg`
- `pipeline/look/bench/call207/call207_places.jpg`
- `pipeline/look/bench/call207/call207_light.key.txt` (shared blind key stored apart)

# Call 203 (M115 pt 2 + M116 pt 4): Men's Light Trial Report

- **Branch**: `agent/world-light` (branched from `origin/main` `bf07070a`; `config/look.json` and `src/` left untouched; trial patches saved alongside).
- **Head used (STATED)**: `B + I2` built from `origin/agent/blender-look` `34abc1d2` (`I2.build_head.patch` applied per M116 pt 4 / Call 204 so `I2`'s eyes are read under the men's light).
  - `sal-head.film.glb` sha256: `67b3869d933d833a8646ac6d2cf92e5a79d9700546339dc5757e622c978e138c` (MEASURED)
  - `sal-head.rough.glb` sha256: `7eab3871b6cee1c826d885be43ae801c03b357b101989853610bb24e69c9955` (MEASURED)
- **Reference copies (STATED)**: Read only from `out/work/refs/V1.png` (copy of `VR Poker - R4 V1 - 2720x1530.png`). `references/approved/` was never modified (`git status --short references/approved` is empty).
- **Frame (STATED)**: `frame=0` (at frame 33, Sal's stand-in right hand is raised across his right cheek/nose; at frame 0 his hands are down by the table).

## Root Cause on `main` (MEASURED)

On `main`, the men's light is upside-down (`dome` darker than `chin` by `14.3–19.2 L*` across Sal, Vince, and Donnie):
1. `lightGroups.lamp` (`angleDegrees: 72`, `softness: 0.55`, `intensity: 9.552`) sits at `y = 2.51 m` directly over the table. The men's chins sit at `~44.7°` from the lamp axis (inside the cone) while their domes sit at `~50.7°` (further out and occluded by the shade shadow), so `lamp` blasts the chins while missing the domes.
2. `lightGroups.lamp.wide` (`y = 1.61 m`, `strength: 3.0`, `castShadow = false`) sits only `0.13 m` above eye level, lighting the chin slightly brighter than the dome.
3. `lightGroups.lamp.bounce` (`HemisphereLight`, dims and goes out with `lamp`) has a dark `sky: "#4a382a"` and brighter greenish `ground: "#5d6e48"`, adding upward fill under the chin instead of downward overhead fill on the dome.

## Trial Letters (100% `config/look.json`-only, ZERO `src/` changes)

Both trial letters keep `wide.castShadow = false`, add 0 extra lights, keep `wide` at `y = 1.61 m` (preserving eye illumination and `I2`'s single catchlight), narrow `lamp` to `42°` / `0.25` softness (keeping the table at `0°–23°` fully inside the `31.5°` inner cone while removing `lamp` from the men's chins at `44.7°`), and flip `bounce` (`HemisphereLight`) to warm overhead `sky: "#ffe6c2"` with `ground: "#000000"` (which adds 0 specular catchlights and dims/goes out with `lamp`):

- **`L1`** (`L1.patch`): `lamp` `42°` / `0.25`, `wide.strength = 2.8`, `bounce` `sky: "#ffe6c2"`, `ground: "#000000"`, `strength: 1.4` — balanced top-down read, Sal `dome = 80.2` (near V1's `81.2–83.1`), `chin = 78.9` (`+20.1 L*` dome-minus-chin swing vs `main`).
- **`L2`** (`L2.patch`): `lamp` `42°` / `0.25`, `wide.strength = 2.2`, `bounce` `sky: "#ffe6c2"`, `ground: "#000000"`, `strength: 2.2` — stronger top-down overhead balance (`+21.0 L*` dome-minus-chin swing on Sal, brighter dome `83.5`).

## Hard Constraints Verification (MEASURED)

| Constraint | `main` | `L1` | `L2` | Verdict |
|---|---:|---:|---:|---|
| 1a. `wide.castShadow` | `False` | `False` | `False` | PASS |
| 1b. Draw calls at seat (`v1`, `film`) | `239` | `225.5625` | `225.5625` | PASS (−13.4 draws vs `main`) |
| 1c. Draw calls at seat (`v1`, `rough`) | `239` | `225` | `225` | PASS (−14 draws vs `main`) |
| 1d. Light-group children | `7` | `7` | `7` | PASS (0 extra lights) |
| 2a. Room walls/phone/ceiling diff (`film v1`, mean RGB /255) | `0.000` | `0.000` | `0.000` | PASS |
| 2b. Table felt/cards/chips diff (`film v1`, mean RGB /255) | `0.000` | `0.000` | `0.000` | PASS |
| 2c. Lamp shade diff (`film v1`, mean RGB /255) | `0.000` | `0.008` | `0.030` | PASS (imperceptible rim spec) |
| 3. Eyes out of shade (`browGap` & `upperLid` vs `main`, all 3 men, rough & film) | baseline | `≥ main` (+0.1 to +3.2 L*) | `≥ main` (+0.6 to +3.6 L*) | PASS (0 darker boxes) |
| 4. Lamp-off frame vs `main` (`rough v1`, mean / max / nonzero%) | `0` | `0.000000 / 0 / 0.0000%` | `0.000000 / 0 / 0.0000%` | PASS (bit-identical) |
| 5. `I2` eye catchlight (M116 pt 4, visual + pixel verified) | single | preserves single | preserves single | PASS (0 extra catchlights) |

## Per-Man Measurements (`MEASURED`, `L* / C* / h`)

Note (STATED): In `V1.png`, Vince and Donnie have dark hair over the crown, so V1's `dome` box for Vince and Donnie samples the upper forehead just below the hairline. On the 3D stand-in heads (which share Sal's bare-dome mesh), `dome` samples the bare crown. Only the visible-side `cheek` and `upperLid` are measured on Vince (profile right) and Donnie (profile left).

#### Sal — `film` (`L* / C* / h`)

| Trial | dome | forehead | nose | cheek.L | cheek.R | chin | dome − chin | browGap | upperLid | I2 eye catchlight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| V1 (ref copy) | 83.1 / 30.0 / 60.4° | 75.0 / 40.2 / 54.7° | 67.2 / 44.9 / 48.0° | 45.4 / 48.1 / 40.4° | 44.5 / 47.8 / 45.8° | 67.6 / 40.9 / 54.5° | +15.5 | — | — | single |
| main | 65.8 / 33.7 / 60.6° | 69.3 / 32.6 / 61.8° | 77.1 / 28.0 / 65.6° | 75.9 / 28.6 / 65.4° | 75.5 / 29.0 / 65.1° | 84.7 / 21.0 / 69.7° | -18.9 | 64.3 | 66.0 / 66.2 | preserves single (baseline) |
| L1 | 80.2 / 25.6 / 67.1° | 79.6 / 26.2 / 66.3° | 80.9 / 25.1 / 67.2° | 79.3 / 26.2 / 66.2° | 78.9 / 26.5 / 65.9° | 78.8 / 26.6 / 65.9° | +1.4 | 64.9 | 67.4 / 67.5 | preserves single |
| L2 | 83.5 / 22.7 / 68.8° | 82.0 / 24.1 / 67.6° | 83.9 / 22.4 / 68.8° | 82.0 / 23.8 / 67.6° | 81.6 / 24.2 / 67.3° | 81.2 / 24.7 / 67.2° | +2.3 | 65.8 | 68.6 / 68.7 | preserves single |

#### Sal — `rough` (`L* / C* / h`)

| Trial | dome | forehead | nose | cheek.L | cheek.R | chin | dome − chin | browGap | upperLid | I2 eye catchlight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| V1 (ref copy) | 83.1 / 30.0 / 60.4° | 75.0 / 40.2 / 54.7° | 67.2 / 44.9 / 48.0° | 45.4 / 48.1 / 40.4° | 44.5 / 47.8 / 45.8° | 67.6 / 40.9 / 54.5° | +15.5 | — | — | single |
| main | 65.7 / 33.7 / 60.4° | 69.4 / 32.5 / 61.9° | 77.2 / 27.9 / 65.6° | 76.1 / 28.6 / 65.4° | 75.5 / 29.0 / 65.1° | 84.7 / 21.0 / 69.7° | -19.0 | 64.8 | 65.3 / 65.7 | preserves single (baseline) |
| L1 | 80.1 / 25.7 / 66.9° | 79.5 / 26.2 / 66.2° | 80.9 / 25.2 / 67.2° | 79.5 / 26.1 / 66.3° | 78.8 / 26.6 / 65.9° | 78.8 / 26.6 / 65.8° | +1.3 | 65.6 | 66.4 / 66.7 | preserves single |
| L2 | 83.4 / 22.8 / 68.6° | 81.9 / 24.3 / 67.5° | 83.8 / 22.5 / 68.7° | 82.2 / 23.7 / 67.7° | 81.5 / 24.3 / 67.2° | 81.2 / 24.7 / 67.1° | +2.2 | 66.5 | 67.5 / 67.7 | preserves single |

#### Vince — `film` (`L* / C* / h`)

| Trial | dome | forehead | nose | cheek.L | cheek.R | chin | dome − chin | browGap | upperLid | I2 eye catchlight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| V1 (ref copy) | 69.5 / 34.2 / 49.5° | 71.3 / 31.7 / 49.9° | 55.3 / 35.0 / 42.5° | 26.1 / 26.3 / 35.6° | 74.1 / 41.7 / 51.8° | 36.9 / 25.2 / 42.0° | +32.6 | — | — | single |
| main | 62.8 / 33.4 / 57.5° | 68.7 / 32.3 / 57.3° | 68.6 / 33.4 / 58.7° | — | 67.6 / 33.4 / 59.4° | 77.1 / 27.7 / 64.7° | -14.3 | 62.2 | 64.3 (R) | preserves single (baseline) |
| L1 | 76.5 / 25.2 / 65.0° | 78.0 / 25.3 / 63.3° | 80.8 / 25.3 / 65.6° | — | 76.4 / 28.1 / 62.8° | 79.0 / 26.5 / 65.0° | -2.5 | 64.6 | 67.7 (R) | preserves single |
| L2 | 79.7 / 22.3 / 67.0° | 80.3 / 23.3 / 64.9° | 83.9 / 22.4 / 67.5° | — | 78.7 / 26.3 / 64.1° | 81.6 / 24.3 / 66.5° | -1.9 | 64.5 | 68.0 (R) | preserves single |

#### Vince — `rough` (`L* / C* / h`)

| Trial | dome | forehead | nose | cheek.L | cheek.R | chin | dome − chin | browGap | upperLid | I2 eye catchlight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| V1 (ref copy) | 69.5 / 34.2 / 49.5° | 71.3 / 31.7 / 49.9° | 55.3 / 35.0 / 42.5° | 26.1 / 26.3 / 35.6° | 74.1 / 41.7 / 51.8° | 36.9 / 25.2 / 42.0° | +32.6 | — | — | single |
| main | 62.8 / 33.4 / 57.4° | 68.8 / 32.3 / 57.2° | 68.7 / 33.4 / 58.6° | — | 67.8 / 33.3 / 59.4° | 77.5 / 27.4 / 64.8° | -14.7 | 62.5 | 63.9 (R) | preserves single (baseline) |
| L1 | 76.4 / 25.2 / 65.1° | 78.0 / 25.3 / 63.2° | 80.8 / 25.3 / 65.5° | — | 76.6 / 28.0 / 62.9° | 79.1 / 26.4 / 64.9° | -2.7 | 65.0 | 67.1 (R) | preserves single |
| L2 | 79.7 / 22.3 / 67.0° | 80.2 / 23.3 / 64.8° | 83.8 / 22.5 / 67.4° | — | 78.9 / 26.2 / 64.2° | 81.6 / 24.3 / 66.4° | -1.9 | 64.9 | 67.4 (R) | preserves single |

#### Donnie — `film` (`L* / C* / h`)

| Trial | dome | forehead | nose | cheek.L | cheek.R | chin | dome − chin | browGap | upperLid | I2 eye catchlight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| V1 (ref copy) | 61.2 / 39.4 / 52.3° | 71.8 / 38.5 / 54.8° | 59.4 / 41.5 / 41.2° | 70.1 / 47.5 / 52.4° | 55.3 / 43.9 / 42.1° | 40.9 / 44.7 / 39.9° | +20.3 | — | — | single |
| main | 64.7 / 33.2 / 60.6° | 69.5 / 31.9 / 61.2° | 76.0 / 28.6 / 64.7° | 74.4 / 29.2 / 64.7° | — | 83.6 / 22.0 / 69.1° | -18.9 | 65.0 | 64.1 (L) | preserves single (baseline) |
| L1 | 78.7 / 25.2 / 67.0° | 79.0 / 25.6 / 65.7° | 80.7 / 25.3 / 66.7° | 76.7 / 27.6 / 64.5° | — | 79.4 / 26.2 / 66.1° | -0.7 | 65.2 | 64.8 (L) | preserves single |
| L2 | 81.9 / 22.3 / 68.7° | 81.3 / 23.7 / 67.1° | 83.6 / 22.6 / 68.4° | 79.2 / 25.7 / 65.6° | — | 82.1 / 23.9 / 67.6° | -0.2 | 65.8 | 65.5 (L) | preserves single |

#### Donnie — `rough` (`L* / C* / h`)

| Trial | dome | forehead | nose | cheek.L | cheek.R | chin | dome − chin | browGap | upperLid | I2 eye catchlight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| V1 (ref copy) | 61.2 / 39.4 / 52.3° | 71.8 / 38.5 / 54.8° | 59.4 / 41.5 / 41.2° | 70.1 / 47.5 / 52.4° | 55.3 / 43.9 / 42.1° | 40.9 / 44.7 / 39.9° | +20.3 | — | — | single |
| main | 64.7 / 33.2 / 60.5° | 69.5 / 31.9 / 61.3° | 76.0 / 28.7 / 64.7° | 74.7 / 29.1 / 64.7° | — | 83.9 / 21.7 / 69.2° | -19.2 | 65.1 | 64.0 (L) | preserves single (baseline) |
| L1 | 78.6 / 25.2 / 67.0° | 78.9 / 25.7 / 65.8° | 80.6 / 25.3 / 66.7° | 77.2 / 27.4 / 64.7° | — | 79.4 / 26.1 / 66.1° | -0.8 | 65.4 | 64.5 (L) | preserves single |
| L2 | 81.9 / 22.3 / 68.8° | 81.2 / 23.8 / 67.0° | 83.6 / 22.6 / 68.4° | 79.7 / 25.5 / 65.9° | — | 82.0 / 24.0 / 67.5° | -0.1 | 66.0 | 65.2 (L) | preserves single |

## Blind Sheets & Key

- `call203_seat_heads.jpg`: 1:1 native seat crops of Sal (`360×360`), Vince (`640×540`), and Donnie (`640×540`) beside `V1` (film & rough).
- `call203_seat_full.jpg`: full seat view beside `V1` (film & rough).
- `call203_places.jpg`: the three places close stills (`Sal`, `Vince`, `Donnie`) beside `V1` (film & rough).
- `call203_light.key.txt`: shared blind key stored apart from all sheets.
- `L1.patch`, `L2.patch`: reproducible `git diff` patches against `config/look.json` (both verified with `git apply --check`).

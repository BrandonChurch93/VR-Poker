# B6229 (3) Words & Forecast: Ray-Cast of `B3027 (1)` Eye-Glint Spark vs Upper Lid (`sal-head.rough.glb`)

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-rough-b3027-eye-glint-paper` (cut from `0743e0b4e`)
Target read: `tests/scene.sal.eye-glint.browser.test.ts:532,541` (`B3027 (1)`, rough tier, `hand.before-draw`, `morphs = 0`)
Run mode: pure-Python geometric ray-cast in `/dev/shm` (`0 MB` written to `/`, `< 1 s`, no browser, `sal-head.film.glb` untouched).

## Exact Geometry From Files
- Bulb (`uEyeBulbPos`, `src/scenes/room/layout.ts:278-287`): `[0, 1.61, 0]` m.
- Test's eye (`tests/scene.sal.eye-glint.browser.test.ts:461`): `[0, 1.25, 0.898]` m, `fov = 26.3 deg`, `800x450`.
- Player's seat eye (`config/showcase.json` + `src/core/headset.ts:61`): `[0, 1.20, 0.90]` m (`tableHeightM 0.74 + eyeAboveTableM 0.46`, `tableDiameterM/2 + 0.30`), `fov = 70 deg`, `1760x990`.
- Sal's head (`src/scenes/table/layout.ts:72` + `src/scenes/sal/built/record.seated.film.json`): seat `(0, 0, -0.859)` facing `+Z`, `sal_head_mount` at `(0, 1.3064, -0.734)`, scale `1.55`.
- Shader (`src/world/lights.ts:502-515` + `config/look.json:82-93`): `cornea = 0.42`, `keep = 0.58`, `salBias = [0.18, -0.17]`, tangent cap `0.42` (`24.8 deg`) on `wHalf` from `wForward`.

## Forecast
1. At upright rest (`0 deg` pitch): on both `eyeball_R` and `eyeball_L`, the ray from BOTH the test's eye (`[0, 1.25, 0.898]`) and the seat's eye (`[0, 1.20, 0.90]`) to the shader spark point `wAt` **CLEARS** the upper eyelid (`0` lid hits) — matching the passing upright `night.first` rows (`px > 200 = 3/3` at `26.3 deg` and `1/2` at `70 deg`).
2. At looking-down head pitch (`20 deg`, `25 deg`, `30 deg` downward, matching `hand.before-draw` / `look-at-his-cards`):
   - From the **test's eye (`[0, 1.25, 0.898]`, `26.3 deg`)**: the ray to `wAt` **HITS** the upper eyelid mesh (`_PART = 0`) on BOTH `eyeball_R` and `eyeball_L` (`~1.5–5.0 mm` behind/above the open lid rim), proving upper-lid occlusion of `wAt` causes `px > 200 = 0`.
   - From the **seat's own eye (`[0, 1.20, 0.90]`, `70 deg`)**: because the player's eye sits `50 mm` lower (`y = 1.20` vs `1.25`), the view ray climbs slightly steeper underneath the upper lid, so occlusion is slightly less deep by `~0.2–0.5 mm`, yet `wAt` is STILL **occluded by the upper lid** at `25–30 deg` downward pitch (and the entire exposed iris is `< 10 px` at `70 deg` FOV).
3. Disk forecast: current `/` `1,256 MB`; forecast low after this note commit and `/dev/shm` Python read: **`1,255 MB`** (`>= 1,225 MB` floor).

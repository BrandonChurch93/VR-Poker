# B6472 (3)–(4) — Forecast Before Read-Only File & History Run (Tip `0743e0b4`)

Forecast pushed BEFORE running any script or history lookup. By file alone, no head file changed, no draw.

## (3) Origin of Film `mouthSmileRight` Upper-Lid Rim Lift (`+1.196 mm` on 29/30 Points)

- **Method**: Inspect `git log -- public/assets/men/sal-head.film.glb` and the committed mend/build scripts (`scripts/`, `pipeline/`) to find the exact step (script name, line number, and commit) that introduced the `+1.196 mm` upward delta on film's right upper-lid rim in `mouthSmileRight` while leaving film `mouthSmileLeft` and rough `mouthSmileLeft/Right` untouched at the pupil column.
- **Forecast**: The `+1.196 mm` right-only upper-lid lift on film `mouthSmileRight` was introduced either by an asymmetric film-only lid-clearance/glint or eye-arch mend commit (e.g., around `B1830` / `B2814` / `B3384`) or in the original film `sal-head.film.glb` bake/transfer; checking the git history of `sal-head.film.glb` at `v=1929` (`mouthSmileRight`) will pinpoint the exact commit and script line (or confirm if the script is not in git).

## (4) Lower-Lip Rim vs `teeth_lower` Top Room on Both Tiers (`0743e0b4`) at `F1.03` Peak & `D2.10` Hold

- **Sign convention**: `room = teethTop - lipCrest` (positive mm = lower row top stands above the lip rim / visible; negative mm = lip rim stands over the lower row).
- **Places**: `x = -18.0`, `-13.0`, and `+0.5 mm`, at `sal_laughLowerRow` weights `0.50`, `0.75`, `0.90`, and `1.00`.
- **Poses**: `F1.03` peak (`tick=224`) and `D2.10` hold (`LAUGH_MIX_BY_MAN.Sal.hold` with `D2.10` beat squint).
- **Forecast**:
  - At `F1.03` peak on **film**: `x = -13.0 mm` (binding) will move from `-1.00 mm` (`w=0.50`) → `-0.35 mm` (`0.75`) → **`+0.05 mm` (`0.90`)** → **`+0.31 mm` (`1.00`)**; `x = -18.0` and `+0.5 mm` will be positive at `0.75`, `0.90`, and `1.00`.
  - At `F1.03` peak on **rough**: all three places are already positive at `0.75` (`+0.53`, `+0.73`, `+0.79 mm`) and will reach `~+1.1 to +1.8 mm` at `0.90`–`1.00` (rising ~`1.5x` faster per unit weight than film's binding column, or starting higher).
  - At `D2.10` hold (no `pulse` `jawOpen`/`mouthLowerDown`, `sal_laughUpperLip = 0.65` instead of `1.00`): the mouth is more closed than `F1.03` peak, so `room` will shift downward relative to `F1.03` peak on both tiers.
  - **One weight `w` + one scale `s` on rough's `sal_laughLowerRow`** giving both tiers the same room: because rough's lower row currently clears earlier (`w >= 0.615`) than film (`w >= 0.883`), matching film's room at a shared weight `w` (e.g., `w = 0.90` or `1.00`) will require scaling rough's `sal_laughLowerRow` down (`s < 1.0`, roughly `0.60–0.85`).

# Sal's Eyes' Point of Light — Bars in Words (B5444 (4) / B5455 (4))

Words-only specification committed before any build. Every claim is labeled `MEASURED` or `STATED`.

## Reference measurements (R4 F1 copy, 2400x1792)

Normalized iris coordinates `(u, v)` are measured inside each visible iris bounding box (`u = 0` left edge, `u = 1` right edge; `v = 0` top visible edge, `v = 1` bottom visible edge; catchlight centroid of pixels with luma > 225):

- **Rest face (R4 F1 top-left, MEASURED)**:
  - Catchlight sits in the upper-right quadrant (1–2 o'clock) of each visible iris: prior full-iris-top vertical measure `0.098`; tight dark-iris crop `L_eye u = 0.758, v = 0.193`, `R_eye v = 0.152`.
- **Laughing face (R4 F1 top-right, MEASURED)**:
  - Eyelids narrow (`iris_h = 20 px` L_eye, `17 px` R_eye vs `26 / 22 px` at rest), and the catchlight stays in the upper-right quadrant (1–2 o'clock) of each visible iris: `L_eye u = 0.793, v = 0.246`, `R_eye u = 0.713, v = 0.223` (mean `u = 0.753, v = 0.235`). It does not drop into the lower half or onto the lower rim.

## Proposed bars (both rough and film tiers, no build yet)

1. **Sal at rest (both tiers, both eyes)**:
   - A distinct specular point of light is present inside each visible iris (`>= 2 px` at peak luma `>= 180` above surrounding iris median).
   - Vertical position `v` of the catchlight centroid lies in the upper iris (`v <= 0.35`, targeting `~0.10–0.20` as in R4 F1 top-left) and horizontal position `u` lies on the right/lamp side (`u >= 0.50`, targeting `~0.65–0.80`).
2. **Sal at the laugh's peak (both tiers, both eyes)**:
   - A distinct specular point of light remains visible inside each narrowed iris (`>= 2 px` at peak luma `>= 180` above surrounding iris median).
   - Vertical position `v` of the catchlight centroid stays in the upper half of the visible iris (`v <= 0.40`, targeting `~0.20–0.28` as in R4 F1 top-right) and `u >= 0.50` — never dropping to the lower half (`v > 0.50`) or lower iris rim as head pitch-back currently pushes `wHalf` under `biasByMan.sal = [0.18, -0.17]`.
3. **No change on Vince or Donnie (both tiers)**:
   - `0 px` differ on Vince's and Donnie's eye crops (both tiers, rest and laugh) between before and after the change (`biasByMan.vince`, `biasByMan.donnie`, and non-Sal eye shader path untouched).
4. **Lamp out (`uEyeLamp = 0`, both tiers)**:
   - `0 px` of catchlight inside Sal's irises when the room lamp is off (`lamp = 0`, `uEyeBulbColor = (0, 0, 0)`), and `0 px` differ from the lamp-out baseline.
5. **Blind sheet gate before naming**:
   - ONE blind sheet through `/root/sheet_clerk` with a null row (Sal at rest and at the laugh's peak, both tiers, before vs after) before naming to the joiner.

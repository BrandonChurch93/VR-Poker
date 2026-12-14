# B7780 Item 3 Paper — Rewritten Neck Cut (Not Typed) & `[1082, 321, 1111, 336]` Film Reading (On Paper Only, No Start)

- **Timestamp (MT)**: `2026-12-14 09:30 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero files deleted or moved, zero lines typed under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`). Rough stays `UNKNOWN`.
- **Reads named first (`MEASURED`)**: `public/assets/men/donnie-head.film.glb`, `/dev/shm/b7744_out/v1_film_base.png`, `src/world/lights.ts:1463–1473`, `/home/user/workspace/VR-Poker/pipeline/mouth/paint_tone.py:39–46`.

---

## 3(i) — Rewritten Neck Cut (Not Typed), Vertex Counts, and Forecasts

### Fewest-lines diff against our four lines (`src/world/lights.ts:1468–1471`, NOT TYPED) (`STATED`)

```diff
-  float dnNeckY = 1.0 - smoothstep(-0.165, -0.145, vHeadRestPos.y);
-  float dnNeckZ = 1.0 - smoothstep(-0.045, -0.025, vHeadRestPos.z);
-  float dnNeckMask = dnNeckY * dnNeckZ * sgMask;
+  float dnNeckY = 1.0 - smoothstep(-0.170, -0.158, vHeadRestPos.y);
+  float dnNeckMask = dnNeckY * sgMask;
   diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.554, 0.410, 0.299), dnNeckMask);
```

### Vertex counts on `public/assets/men/donnie-head.film.glb` (`mesh[3]=head`, `12,499` vertices total) (`MEASURED`)
- **Why the old `z` cut failed**: In `donnie-head.film.glb`, the chin bulge sits above `y = -0.156` (`z` up to `+0.0274`), then the submental crease steps sharply back (`z_max = +0.0146` at `y = -0.158`, `+0.0044` at `y = -0.163`, `-0.0137` at `y = -0.175`, `-0.0279` at `y = -0.205`). Dropping `dnNeckZ` stops clipping the front throat (`z in [-0.025, +0.010]`), and lowering the `y` top from `-0.145` to `-0.158` clears the chin and jaw edge.
- **Vertices taken (`vHeadRestPos.y <= -0.158`)**: **`366` vertices** (`y in [-0.2200, -0.1580]`, `z in [-0.1766, +0.0099]`, `|x| <= 0.0769`), of which **`278` vertices** sit at `y <= -0.170` (`dnNeckY = 1.0`) and `88` sit in the smoothstep ramp `(-0.170, -0.158]`.
- **Vertices above the neck wrongly taken**: **`0`** chin vertices (`0` in `paint_tone.py` chin `y in (-0.140, -0.118)`; `0` with `z > +0.010`) and **`0`** jaw-width vertices (`0` with `|x| > 0.080`). (Note: `jawOpen` morph target `17` carries small `2–5 mm` skinning falloff all the way down to `y = -0.2200` on `137` neck-cylinder vertices, so `jawOpen` magnitude does not separate chin from neck; `y <= -0.158` separates them cleanly.)

### Forecasts & what each leans on (`RECKONED`)
- **`donnie_neck` `[1090, 315, 1126, 328]`**: moves from `[175.3, 114.9, 85.5]` to **`~[134–142, 73–80, 44–50]`** (`+-8.0 / 255` around V1 `[135.1, 74.2, 45.0]`). *Leans on*: the bright front throat (`y = 319..327` in screen space) sitting at `vHeadRestPos.y <= -0.170` (`dnNeckY = 1.0`), only the top 1–3 shadow-crease rows (`y = 315..317`) sitting in the `-0.170..-0.158` ramp, and `sgMask` (`l.1463`) evaluating to `~1.0` on lit neck skin (if `sgMask < 1.0` inside the dark crease rows `y = 315..317`, those dark rows move less, leaving the mean slightly higher).
- **`donnie_chin` `[1060, 290, 1085, 308]`**: **`[231.5, 168.3, 133.1]` (`0.0` change)**. *Leans on*: all chin pixels sitting at `vHeadRestPos.y > -0.145`, well above `-0.158`.
- **`donnie_jaw` `[1115, 285, 1155, 305]`**: **`[172.8, 109.4, 78.2]` (`0.0` change)**. *Leans on*: lowering the upper ramp from `-0.145` to `-0.158` clearing the `-0.1 G` (`max_px_diff 2.0`) lower-jaw edge graze observed in B7771.

---

## 3(ii) — Reading `[1082, 321, 1111, 336]` on Kept `07307998` Film Still (`MEASURED`)

- **Full box `[1082, 321, 1111, 336]` (`29 x 15 = 435` px) on `/dev/shm/b7744_out/v1_film_base.png`**:
  - **Mean RGB**: **`[225.0, 168.8, 139.0]`** (close to the men's builder's rough reading `[231.0, 169.7, 136.3]` and film chin `[231.5, 168.3, 133.1]`).
- **What its pixels are (by mesh & pixel read)**:
  - **Not chin (`0%`)**: Donnie's chin ends above the dark submental crease at `y ~ 314–317`.
  - **`80.9%` (`352 / 435` px) bare lower front neck / throat** (`donnie-head.film.glb` `donnie_clay_face`): mean **`[220.3, 157.4, 123.8]`** (pure throat sub-box `x = 1095..1111, y = 321..336` reads `[221.3, 158.4, 124.8]`).
  - **`19.1%` (`83 / 435` px) white t-shirt collar** (`donnie-body.film.glb` `donnie_cloth_tee`) along the left edge (`x = 1082..1094`): mean **`[245.0, 216.9, 203.2]`**.
- **Why it reads much brighter than `[1090, 315, 1126, 328]` (`[175.3, 114.9, 85.5]`)**: `[1090, 315, 1126, 328]` includes the dark under-chin shadow crease (`y = 315..320`, `[118, 65, 43]`) and the shadowed side neck (`x = 1112..1125`), whereas `[1082, 321, 1111, 336]` sits entirely below the shadow crease on the lit front throat (`[220.3, 157.4, 123.8]`) plus `19.1%` white tee collar (`[245.0, 216.9, 203.2]`).

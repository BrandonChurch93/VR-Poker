# B7871 Item 4: Which Gate Parameter Leaves the 28 Outer-Brow Pixels Out & Temple Forecast for a Wider Edge

Date: 2026-12-14 (~2:08 PM MST)
Order: B7871 Item 4 ("No further film start is granted by this ruling. Before one is asked, in a later mail, by file, nothing typed: which of zLo, zHi, xHiFull, xHi sets the edge that leaves the 28 px out, and what a wider edge brings back in at the temple, as a forecast with numbers.")
Files read: `/tmp/work_draw/public/assets/men/donnie-head.film.glb`, `/tmp/work_draw/src/world/lights.ts` (`fc769dae7628263f`), kept stills `/dev/shm/b7850_film_out/v1_film_knees.png` and `/dev/shm/b7861_film_out/v1_film_frontgate.png`.

---

## 1. Which of `zLo, zHi, xHiFull, xHi` Sets the Edge Leaving the 28 Outer-Brow Pixels Out (`MEASURED`, by file)

In `fc769dae7628263f`, `DONNIE_MIDFACE_KNEE` used `zLo = -0.005`, `zHi = +0.010`, `xHiFull = 0.064`, `xHi = 0.076`.
Measuring Donnie's upper brow-to-temple surface (`y in [0.005, 0.032]`, anatomical left `+x` = screen-right on Donnie) directly on `donnie-head.film.glb`:

| `vHeadRestPos.x` band | Front verts (`z > -0.05`) | `z` range | Median `z` | `zGate` at median `z` | `xGate` at mid `x` | Product `zGate * xGate` |
|---|---|---|---|---|---|---|
| `[0.030, 0.050)` (inner brow) | `126` | `[-0.0022, +0.0262]` | `+0.0067` | `0.875` | `1.000` | `0.875` |
| `[0.050, 0.064)` (mid brow) | `91` | `[-0.0033, +0.0131]` | `+0.0039` | `0.638` | `1.000` | `0.638` |
| `[0.064, 0.076)` (outer brow ridge) | `105` | `[-0.0110, +0.0089]` | `-0.0021` | `0.100` | `0.500` | `0.050` |
| `[0.076, 0.090)` (front temple) | `119` | `[-0.0348, +0.0021]` | `-0.0130` | `0.000` | `0.000` | `0.000` |
| `[0.090, 0.105)` (mid temple) | `36` | `[-0.0498, -0.0292]` | `-0.0395` | `0.000` | `0.000` | `0.000` |

- **Primary cause (`MEASURED`)**: **`zLo = -0.005` / `zHi = +0.010`**, compounded by **`xHiFull = 0.064` / `xHi = 0.076`**.
  - Because the brow ridge curves rearward in `z` as `x` increases, `zHi = +0.010` already attenuates the mid-brow by ~36% at `x = 0.050..0.064` (median `z = +0.0039`), and on the outer brow ridge (`x = 0.064..0.076`, screen `x = 1105..1128`, where the 28 remaining burnt px sit) `zGate` drops to `0.100` while `xGate` drops to `0.500`, leaving only `5%` of the knee active (`dmfM = 0.050`).

---

## 2. Forecast with Numbers: What a Wider Edge Brings Back at the Temple (`RECKONED`, nothing typed)

On `donnie-head.film.glb` across the full mid-face `y in [-0.074, 0.038]`:
- `hair` mesh (`hat brim / back of head`, screen `x = 1220..1265`, `637` px in `38ed4dcb91`): `z_max = -0.0564`.
- `head` ear/sideburn (`x in [0.100, 0.130]`, screen `x = 1180..1220`, `83` px in `38ed4dcb91`): `z_max = -0.0490`.
- `head` mid-temple (`x in [0.088, 0.100]`, screen `x = 1150..1180`, `345` px in `38ed4dcb91`): `z_max = -0.0172`.
- `head` front-temple / lateral orbital rim (`x in [0.076, 0.088]`, screen `x = 1131..1150`, `477` px in `38ed4dcb91`): `z_max = +0.0021` (`97/198` verts have `z > -0.015`, `18/198` have `z > -0.005`).

**Forecast for widening `(zLo, zHi, xHiFull, xHi)` to `(-0.016, -0.002, 0.074, 0.086)` (nothing typed, no start requested yet)**:
- **`brow_bridge [1040, 220, 1130, 238]`**: `5.3% BURNT -> 0.0%` (`0` of `28` remaining px).
- **`tight_cluster [1044, 221, 1129, 251]`**: `10.6% BURNT -> 0.0%` (`0` of `28` remaining px).
- **Ear, sideburn, hair, and hat-brim (`x >= 1150`, `1,065` px in `38ed4dcb91`)**: **`0` px brought back** (`z_max = -0.0172 < zLo = -0.016` for `x >= 0.088`, and `z_max = -0.0564` for `hair`).
- **Front-temple / lateral orbital rim (`x = 1131..1150`, `477` px in `38ed4dcb91`)**: **`~80–180` px brought back** (soft-tapered across `x = 0.074..0.086` and `z = -0.016..-0.002`, max abs delta `~10–20` vs `53` in `38ed4dcb91`; `0` px at `x >= 1150`).
- **All other boxes** (`sal_R_hand_burnt 0.0%`, `cheek_nose 0.0%`, `left_subpatch 0.0%`, `donnie_fh_upper 0.0%`, Vince `0` px, Donnie `chin`/`jaw`/`neck`/`throat`/`hands` `0` px): unchanged.

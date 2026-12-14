# B7858 Item 5(i)–(ii): Cuff Count Reconciliation, Box Audit, and Exact `bsMask = 0.0` Painted-Skin Count on the Three Men

Date: 2026-12-14 (~1:51 PM MST)
Order: B7858 Item 5(i)–(ii) (on paper, by file and from kept stills, no start, nothing typed)
Kept stills read: `/dev/shm/b7840_rough_out/v1_rough_base.png` (`07307998cb`), `/dev/shm/b7850_film_out/v1_film_base.png` (`07307998cb`)
GLBs read: `/tmp/work_draw/public/assets/men/{donnie-body.rough.glb, vince-body.rough.glb, sal-body.rough.glb, sal-body.film.glb}`
Shader file read: `/tmp/work_draw/src/world/lights.ts` (lines `1625–1706`)

---

## MISS IN OUR ITEM 7 PAPER (`313029460d`) — REPORTED FIRST (`MEASURED`)

In `313029460d` (`PAPER_b7850_item7_cuff_two_spots_and_bsmask.md`), we had not yet parsed the GLB binary `COLOR_0` buffers and hypothesized that `163/78/54` and `173/101/70` might be sRGB-encoded (which after sRGB->linear decoding would give `r = 0.366, 0.418 < 0.54`, `bsMask = 0.0`) and that skin-to-cuff triangles might interpolate `r < 0.54`. Parsing `donnie-body.rough.glb` directly **REFUTES BOTH HYPOTHESES**:
- `COLOR_0` on `donnie_painted` is stored as **FLOAT32 LINEAR** `[0.640, 0.307, 0.211]` (`962` verts, `163/78/54` when multiplied by `255`) and `[0.680, 0.395, 0.275]` (`376` verts, `173/101/70` when multiplied by `255`).
- Both evaluate to **`bsMask = 1.0000`** (`0.640 > 0.60`, `0.640 - 0.307 = 0.333 > 0.25`, `0.640 - 0.211 = 0.429 > 0.36`; `0.680 > 0.60`, `0.680 - 0.395 = 0.285 > 0.25`, `0.680 - 0.275 = 0.405 > 0.36`).
- `donnie_painted` has **`0` mixed skin/dark triangles** (`mixed_skin_dark_tris = 0` out of `8,362` triangles): vertices are split cleanly at the skin/cuff boundary.

---

## Item 5(i): Reconciling the Cuff Counts (`42` vs `2` + `41`) and Which Box Held `4.67%` (`MEASURED`)

1. **Which box held the `4.67%` of B7845**:
   - **`[905, 435, 955, 465]`** (`50 * 30 = 1,500` px) in `v1_rough_base.png` has **`70 / 1,500 = 4.67%`** burnt (`max(R,G,B) == 255`), and **`0 / 1,500 = 0.00%`** in `v1_film_base.png`.
   - All `70` burnt px in `[905, 435, 955, 465]` are **white sleeve cloth** (`mean = [255.0, 231.8..235.0, 224.8..229.4]`, material `donnie_cloth_satin_cream`), split across three connected components: `51` px of `comp[0]` (`bbox=[940, 427, 954, 451]`), `10` px of `comp[4]` (`[910, 455, 912, 462]`), and `9` px of `comp[5]` (`[925, 457, 927, 464]`). **`0` px of skin.**
2. **Which box held Item 7's `43` px (`41` cloth + `2` skin)**:
   - **`[950, 438, 1023, 498]`** (`73 * 60 = 4,380` px) in `v1_rough_base.png` has **`43 / 4,380 = 0.98%`** burnt (`0 / 4,380 = 0.00%` in `v1_film_base.png`):
     - `39` px from the same white-cloth `comp[0]` (`x=950..954, y=438..451`, overlapping `[905, 435, 955, 465]` on `x=950..954`) + `2` isolated white-cloth px at `(969, 463)` (`[255, 228, 213]`) and `(957, 469)` (`[255, 229, 220]`) = **`41` white-cloth px**.
     - `2` bare-wrist skin px at **`(1021, 495)` (`[255, 161, 130]`)** and **`(1021, 496)` (`[255, 161, 129]`)**.
3. **Are the men's builder's `42` px (`[255, 162, 131]`) and our `2` + `41` px the same pixels?**:
   - **Our `41` white-cloth px are NOT his `42` skin px**: they are on `donnie_cloth_satin_cream` (`[255, 228..239, 213..235]`) at `x=950..969, y=438..469`, separated by ~55 px from the bare wrist.
   - **Our `2` skin px at `(1021, 495..496)` (`[255, 161, 130]` / `[255, 161, 129]`) ARE on the same bare-wrist skin spot beside the black cuff**, carrying `donnie_painted` linear vertex color `[0.640, 0.307, 0.211]` (`163/78/54`) / `[0.680, 0.395, 0.275]` (`173/101/70`).
   - In our `1280x720` `room.v1` `v1_rough_base.png` (`hand.before-draw`, `seed 1987`, `tick 4416`), around `(1021, 495)` (`[1005, 480, 1055, 520]`): **`2` px have `R == 255`**, **`20` px have `R >= 254`**, **`146` px have `R >= 250`**, and **`359` px have `R >= 240`**. Nowhere on Donnie below `y = 350` in `v1_rough_base.png` is there a `42` px burnt (`R == 255`) skin spot (only `6` burnt skin-hue px exist in `[800, 350, 1280, 720]`: those `2` wrist px + `4` px at `(813..816, 658..659)`). Why the men's builder counted `42` px at `[255, 162, 131]` is `UNKNOWN` without reading his still/camera (B7792 forbids fetching); a closer/higher-resolution camera or slightly different pose/tick on that same bare-wrist patch (`R >= 254` already has `20` px and `R >= 250` has `146` px at `1280x720`) would account for the larger pixel count.
   - **Why the rough bare wrist hits `R = 255` while film does not (`MEASURED`, `lights.ts:1656-1657`)**: `bsMask = 1.0000` IS active on `donnie_painted` wrist skin, and below `vBodySkinWorldPos.y = 0.94`, `donnieCompExpr` multiplies `bsGrade` by `vec3(1.16, 1.02, 1.02)` on `isDonniePainted` (`donnie-body.rough.glb`), lifting red by `1.16x` relative to film (`donnie_clay_skin`, where `isDonniePainted` is false).

---

## Item 5(ii): How Many Pixels of Painted Skin on the Three Men Read `bsMask = 0.0`, and Where (`MEASURED`)

Evaluated directly on `COLOR_0` float32 vertex buffers of all three rough GLBs against `src/world/lights.ts:1650-1655`:

1. **Donnie (`donnie-body.rough.glb`, material `donnie_painted`, `entry.painted = true`)**:
   - `1,338 / 1,338` skin vertices (`962` at `[0.640, 0.307, 0.211]` + `376` at `[0.680, 0.395, 0.275]`) evaluate to **`bsMask = 1.0000`**.
   - `0` skin vertices read `bsMask = 0.0`; `0` mixed skin/dark triangles exist (`mixed_skin_dark_tris = 0`).
   - **Painted skin pixels reading `bsMask = 0.0` on Donnie at this moment: `0` px** (both rough and film; on film `donnie_clay_skin` has `bsMask = 1.0`).
2. **Vince (`vince-body.rough.glb`, material `vince_painted`, `entry.painted = true`)**:
   - `1,784 / 1,784` skin vertices (`1,308` at `[0.669, 0.352, 0.257]` + `476` at `[0.640, 0.340, 0.230]`) evaluate to **`bsMask = 1.0000`**.
   - `0` skin vertices read `bsMask = 0.0`; `0` mixed skin/dark triangles exist (`mixed_skin_dark_tris = 0`).
   - **Painted skin pixels reading `bsMask = 0.0` on Vince at this moment: `0` px** (both rough and film; on film `vince_clay_skin` has `bsMask = 1.0`).
3. **Sal (`sal-body.rough.glb`, material `sal_clay_skin`, `isSalRough = true` on rough; `bsMask = 1.0` on film)**:
   - Sal's hands (`y = 0.271..0.348, x = -0.520..0.520`, `COLOR_0 ~ [0.394, 0.099, 0.078]`): **`818` verts read `bsMask = 1.0000`** (`58` transition verts in `0 < bsMask < 1`), so Sal's hand cap knee DOES see Sal's hands on both rough and film.
   - Inside `sal_clay_skin` on rough, **`3,719` verts at `[0.700, 0.452, 0.310]`** (`y = 0.832..1.077, x = -0.221..0.221, z = -0.055..0.257` — Sal's upper-torso/collar/shirt region merged into `sal_clay_skin`) have `diffuseColor.g = 0.452 > 0.22`, so `(1.0 - smoothstep(0.16, 0.22, diffuseColor.g))` evaluates to **`bsMask = 0.0000`** by design (so the hand-skin grade does not recolor Sal's shirt/collar). Exact rendered pixel count of that `sal_clay_skin` collar/shirt region at `room.v1` is `UNKNOWN` without a debug-mask draw (no start granted); on Sal's hands themselves (`bsMask = 1.0`), `0` hand skin vertices read `bsMask = 0.0`.
4. **Effect on the two knees (`38ed4dcb91`)**:
   - `DONNIE_MIDFACE_KNEE` (`lights.ts:1439-1443`) runs on Donnie's head shader (`vHeadRestPos.y`), completely independent of `bsMask`.
   - Sal's hand cap (`lights.ts:1665`) runs on `sal_clay_skin` where Sal's hands read `bsMask = 1.0000` on rough and `bsMask = 1.0` on film.
   - **Neither knee is blinded by `bsMask = 0.0` on any painted skin of Donnie, Vince, or Sal's hands.**

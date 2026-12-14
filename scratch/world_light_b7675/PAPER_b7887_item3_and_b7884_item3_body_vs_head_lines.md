# B7887 Item 3 & B7884 Item 3 Paper: Body-Skin vs Head-Skin Lines in `lights.ts`, Per-Man `bsGrade` Numbers, and Sal Raised-Hand Rough Still Cost

Date: 2026-12-14 (~2:25 PM MST)
Order: B7887 Item 3 & B7884 Item 3 (by file, nothing typed, no start)
Files read: `/tmp/lights_base_07307998.ts` (`lines 1625–1675`), `/tmp/work_draw/src/world/lights.ts` (`lines 114–136, 210–251, 1440–1450, 1629–1710`), `/tmp/work_draw/src/scenes/sal/built/record.seated.film.json` (`lines 394–415`).

---

## 1. B7887 Item 3 — Body-Skin vs Head-Skin Lines (`MEASURED`, one line each)

- **`bsDonnieL` and its `vec3(2.08, 1.26, 1.58)` lift** (`base 1650–1652`, `scratch 1672–1674`): **Donnie BODY skin only** (`donnie_clay_skin`, `donnie.built.clay`, `donnie_painted`), near felt where `(1 - bsUp) * bsNearFelt * bsSkinMask > 0`.
- **`vec3(1.16, 1.02, 1.02)` rough multiplier** (`base 1638–1639`, `scratch 1660–1661`): **Donnie rough BODY skin (`donnie_painted`) only**, active at hands (`y <= 0.94`) and blending to `roughComp [0.88, 0.86, 0.82]` at neck (`y >= 1.02`).
- **The three body highlight caps (`capStart / capKnee`)** (`base 1646–1648`, `scratch 1668–1670`): **BODY skin only** (`sal` `0.30 / 0.20` on scratch vs `0 / 0` on base; `vince` `0.120 / 0.055`; `donnie` `0.04 / 0.068`), gated by `bsUp * bsSkinMask`.
- **`bsDonnieNeck` (`DONNIE_NECK_FILL_STRENGTH = 0.4`)** (`base 1652`, `scratch 1674`): **Donnie BODY skin only**, neck (`y >= 1.02`).
- **`DONNIE_FOREHEAD_KNEE` (`lights.ts:114–120`) and `dlp` lip/lower-face knee (`scratch 1441`)**: **Donnie HEAD skin only** (never on body GLBs).
- **`DONNIE_MIDFACE_KNEE` (`scratch 125–136, 1443–1447`, widened gate `(-0.016, -0.002, 0.074, 0.086)`)**: **Donnie HEAD skin only** (never on body GLBs).
- **Vince & Sal head skin**: NO highlight knees on Vince's or Sal's heads (only felt bounce / brow / mouth fills on head meshes; Vince's and Sal's highlight caps are on their BODY meshes only).

## 2. B7887 Item 3 — `bsGrade` at `lights.ts` Base `1639–1640` & `1669` (Scratch `1661–1662` & `1691`) Per Man (`MEASURED`)

Formula: `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * bsGrade, bsMask)`, where `gr, gg, gb = spec.grade * (isRoughTier && !isDonniePainted ? spec.roughComp : 1)`:
- **Sal (`MEN_BODY_SKIN_GRADE.sal`)**: film **`[1.5800, 2.2600, 2.5000]`**; rough (`* roughComp [1.00, 0.96, 0.95]`) **`[1.5800, 2.1696, 2.3750]`**.
- **Vince (`MEN_BODY_SKIN_GRADE.vince`)**: film **`[0.7100, 0.7900, 1.0500]`**; rough (`* roughComp [1.04, 0.96, 0.90]`) **`[0.7384, 0.7584, 0.9450]`**.
- **Donnie (`MEN_BODY_SKIN_GRADE.donnie`)**: film **`[0.6500, 0.7200, 0.7600]`**; rough (`donnie_painted`, `grade * mix([1.16, 1.02, 1.02], [0.88, 0.86, 0.82], smoothstep(0.94, 1.02, y))`) = **`[0.7540, 0.7344, 0.7752]`** at hands (`y <= 0.94`) blending to **`[0.5720, 0.6192, 0.6232]`** at neck (`y >= 1.02`).

---

## 3. B7884 Item 3 — ONE Rough Still of Sal's Raised Hand (`RECKONED`, no start)

- **Moment & Cost**: Draw Sal at his **`puff_reach`** pose (cigar ash-tap idle, `record.seated.film.json:394–400`, `holdNodeAt` world `y = 1.152 m`, `0.132 m` above `1.02 m` where `bsNearFelt` releases Sal's hand cap); ONE rough still would cost **`~20–25 s`** (`90 s` bound), **`memLeast ~5,300 MB`**, `~10 MB` Vite cache under `/tmp` (or reuse `/tmp/b7880_vite_rough`), and `~1.6 MB` (`1` PNG) under `/dev/shm`, removing nothing.

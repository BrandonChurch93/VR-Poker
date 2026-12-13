# B7579 — World Light's Paper (on paper alone; zero starts; nothing typed under src/config; nothing named, offered, or laid)

Date: Dec 13, 2026 (MT)
Base commit read: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`).

## 6(i). Donnie's hand split (`donnieHandLift` / `bsUp`): commit, picture/ruling, and switch (MEASURED)

- **Commit**: `305fcead144891dcd907d2f9babd6ba5f7b23d36` (2026-12-06, `world: carry skin grade to men's hands and Donnie's neck (B1332 (3))`).
- **Picture / ruling**: approved seat still **V1** and ruling **B1332 (3)** (commit message records all 7 V1-visible boxes — Vince L/R hands, Sal L/R hands, Donnie L/R hands, Donnie neck — within 8.6/255 of V1 on both rough and film, with film seat pair before/after proof and `tests/world.body.skin.test.ts`).
- **Switch**: **No dedicated switch** turns off `donnieHandLift` (`src/world/lights.ts:1650-1653`) or `bsUp` (`1641-1644`) alone. The entire `menBodySkinV3` pass (`1594-1695`, covering all three men's hands and Donnie's neck) is gated only by `!MEN_GRADE_OFF` at `src/world/lights.ts:1594` (query `?mengrade=0`, line `854`), which disables **all** men's head and body skin grades together. (`MEN_HANDS_OFF` at line `867` does not gate `1594`.)

## 6(ii). Five place gates and two boxes of B7579 item 3 in `src/world/lights.ts` (MEASURED by file)

There are **5 place-gated head-shader blocks** on Donnie's head in `src/world/lights.ts` (plus a 6th place exclusion, `mouthBox`, at line `168`):

1. **Donnie brow-band fill (`donnieBrowSnippet`)** — `src/world/lights.ts:86-87, 1408-1410`: `vHeadRestPos` box `y` in `[0.008, 0.048]`, `z > -0.005`, `|x| < 0.102` (plus warmth and `hfShadow`).
2. **Donnie lower-lid laugh shade (`DONNIE_LOWER_LID_LAUGH_SHADE` / `donnieLowerLidSnippet`)** — `src/world/lights.ts:94-108, 1412-1415`: `vHeadRestPos` box `|x|` in `[0.014, 0.092]` (`xLo 0.014..xHi 0.022`, `xOutLo 0.078..xOutHi 0.092`), `y` in `[-0.020, 0.012]` (`yLo -0.020..yHi -0.011`, `yTopLo 0.005..yTopHi 0.012`), `z > -0.012` (`zLo -0.012..zHi 0.008`), plus world-normal upward gate `hfN.y` in `[-0.05, 0.28]` and `uDonnieLowerLidGain` (`minScale = 0.30`).
3. **Donnie forehead knee (`DONNIE_FOREHEAD_KNEE` / `donnieForeheadKneeSnippet`)** — `src/world/lights.ts:114-119, 1417-1420`: `vHeadRestPos.y` in `[0.022, 0.038]` (`knee = 0.40`, `slope = 1.5`).
4. **Donnie lip knee (`donnieLipKneeSnippet`)** — `src/world/lights.ts:1422-1424`: `vHeadRestPos` box `|x| < 0.064` (`0.048..0.064`), `y` in `[-0.155, -0.064]` (`-0.155..-0.136` to `-0.074..-0.064`), `z > -0.025` (`-0.025..-0.005`), soft-knee `dlpPeak > 0.550`, `slope = 2.200`.
5. **Donnie hair hue mask (`donnieHairSnippet`)** — `src/world/lights.ts:122, 1426-1427`: `vHeadLocalPos` (post-morph `transformed`, line `1388`), `y > 0.050` (`0.050..0.062`) OR `z < -0.035` (`-0.035..-0.055`), plus `dhL < 0.14` (`DONNIE_HAIR_HUE_SCALE = [0.695, 1.5, 2.08]`, query `?donniehair`).
- *(Plus mouth exclusion ellipsoid `MEN_SKIN_GRADE.donnie.mouthBox = [0.0, -0.084, 0.010, 0.036, 0.012, 0.018]` at line `168`, evaluated in `vHeadRestPos` in `headSkinGrade` at `1453-1454` and `headSkinLight` at `1504`.)*

**Coordinate frame of the two boxes of item 3**:
- Both `donnieLowerLidSnippet` (`1412-1415`) and `donnieLipKneeSnippet` (`1422-1424`) evaluate `vHeadRestPos = position` (`1388`): raw, unmorphed local mesh-space vertex coordinates of `donnie-head.*.glb` (before morph targets and before `modelMatrix` / `headMount` transforms).
- Whether Donnie's head builder's `226` cheek px (lower-lid box) and `273` cheek px (lip-knee box) fall inside these boxes depends on whether his measurement frame matches `donnie-head.*.glb`'s raw `position` space (and additionally `hfN.y > -0.05` for lower-lid and `dlpPeak > 0.550` for lip-knee). Actual pixel overlap in his frame is **UNKNOWN** here (not run; his paper stands for his counts).

## 6(iii). Readers of `seats.donnie`, and which of the 12 rest gates can be read on a still of Donnie's built head (MEASURED by file)

- **Readers of `seats.donnie`**: **Nothing in `src/` besides `men.donnie.top` and `men.donnie.fill`**. The sole production reader is `src/world/lights.ts:1072` (`const seatScale = now.lamp * menCfg.seats[seat] * swingGain;`), which feeds only `placeMenSpot(men[seat].top, ...)` (`1073`) and `placeMenSpot(men[seat].fill, ...)` (`1075`). In tests, `tests/world.lights.test.ts:47, 122` assert `lights.men.donnie.top.intensity` against `menRigConfig().top.strength` (assuming `seats.donnie === 1.0`).
- **Which of the 12 rest gates of M144 point 4 can be read on a still of Donnie's built head**: **`0` of the 12**.
  - MEASURED from `kit/notes/mgr/M144.txt` points 2, 4, and 5 (and `M151.txt` / `M157.txt` pt 1): the 12 rest gates are 5 Sal head boxes (`dome`, `forehead`, `nose`, `chin` within `4` of V1 + `dome minus chin` in `[14, 22]`), 3 Sal jacket boxes (`jacket_upper`, `jacket_mid`, `jacket_lower` within `4` of V1), and 4 table lock boxes (`felt_mid`, `felt_near_R`, `rail_R`, `prop_stack_bills` within `2` of V1). M144 point 5 explicitly sets no numbers on Vince or Donnie (then stand-in eggs). None of the 12 rest gates measure Donnie's head.

# B7929 NEXT 2 and NEXT 3 — Donnie Near-Hand Form, Film Forecast of (a), and Sal Hand Cap (No Start)

## Item 1 Note (MEASURED)
- At seed 1987, preset hand.before-draw starts at tick 4271 in startNight (Node) and tick 4416 in the browser page after window.vrPoker.ready; tick 33 was not hand.before-draw's tick (our while at < 33 loop stepped 0 ticks from 4416).

## NEXT 1 Pointer (MEASURED)
- Branch agent/world-light-b7929-partc-not-offered, commit f7d0b86325, parent 2bfb9f199c (0), numstat 4 / 1 src/world/lights.ts: adds isSalFilm = entry.man === "sal" && !isRoughTier and sets bsMask = (1.0 - bsSalG) / (1.0 + 0.525 * bsSalG) with bsSalG = clamp((diffuseColor.g - 0.096) / (0.231 - 0.096), 0.0, 1.0) for Sal film alone (rough, Vince, Donnie, and tests untouched).

## NEXT 2 — Donnie Near-Hand Form and Film Forecast of (a) (RECKONED, NO START)

### (a) One Form for Donnie's Near Hand in Place of (b)'s Plain Removal
- Keep bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt and bounceSide = "" (so highlight cap stays ON for upward-facing left-hand surfaces), and replace the red-heavy [2.08, 1.26, 1.58] lift with a bounded, nearly neutral foreground lift **[1.35, 1.55, 1.55]** gated by `float bsDonnieL = smoothstep(0.04, 0.24, vBodySkinWorldPos.z) * bsNearFelt * bsSkinMask;`.
- Pre-light linear albedo on Donnie's left hand under (a) [0.658, 0.265, 0.242] * [1.35, 1.55, 1.55] = **[0.888, 0.411, 0.375]** (< 1.0 on all three channels; eliminates base's 1.004 rough red burn).
- Forecast by linear sum from our two measured rough points (lift in [2.08, 1.26, 1.58] at base 230.1/127.0/96.8; lift out at trial 183.4/86.2/64.5):
  - donnie_hand_L [928, 490, 998, 528]: **~209.7 / 106.3 / 80.2 sRGB**, 0.00% burnt (sits right beside Vince's right hand 211.3/111.9/81.4 instead of dark 183.4/86.2/64.5 or red-heavy 230.1/127.0/96.8).
  - donnie_hand_R [902, 448, 926, 464] (z < 0, bsDonnieL = 0): unchanged from trial at **~185.8 / 122.6 / 101.1 sRGB** (~3.1% burnt).
  - donnie_neck [1090, 315, 1126, 328], donnie_throat [1095, 321, 1111, 336], Vince, and Sal: **0 px differ** from (a)+(b).

### (b) Film Forecast of Part (a) for Vince's and Donnie's Hand Boxes
- Paper 672ad4f8e7 did NOT hold a room-lit film sRGB forecast for (a) (only pre-lighting linear albedos).
- Part (a) multiplies 07307998 film grades by **[1.682, 1.395, 1.291]** for Vince (0.71/0.79/1.05 -> 1.194/1.102/1.356) and **[1.863, 1.574, 1.863]** for Donnie (0.65/0.72/0.76 -> 1.211/1.133/1.416). Taking 07307998 V1-matched base hand means as proxy for film base (305fcead14 matched both tiers within 8.6/255 of V1), linear-light uncapped sums reckon:
  - vince_hand_L: base ~215.6/140.8/115.5 -> uncapped **~255.0 / 163.8 / 130.0** (compressed downward on upward faces by capStart 0.120 / capKnee 0.055, but side/non-upward faces risk red clipping).
  - vince_hand_R: base ~194.1/121.7/96.0 -> uncapped **~244.4 / 141.9 / 108.4** (compressed by cap on upward faces).
  - donnie_hand_R: base ~176.2/123.5/99.2 -> uncapped **~232.5 / 152.1 / 132.7** (compressed by capStart 0.04 / capKnee 0.068).
  - donnie_hand_L: **~183.4 / 86.2 / 64.5** with lift out, or **~209.7 / 106.3 / 80.2** with the bounded [1.35, 1.55, 1.55] foreground lift.
- Flag: because (a) raises film grades 1.3 to 1.86 times above 07307998's V1-calibrated film grades, film hands on Vince and Donnie are reckoned brighter and redder than V1 and risk red clipping on non-upward faces unless checked on film.

## NEXT 3 — Smallest Lines to Take Sal's Right Hand Under 5% Burnt (RECKONED, NO START)
- **Smallest lines (2 lines in MEN_BODY_SKIN_GRADE.sal, src/world/lights.ts lines 199–200 of blob 100e9233)**: change `capStart: 0, capKnee: 0` to **`capStart: 0.30, capKnee: 0.20`** (enables the existing soft-knee highlight compressor at lights.ts lines 1646–1648 on Sal's upward-facing near-felt hand; identical to the 2 lines already in 38ed4dcb91).
- **Forecast on sal_hand_R [548, 376, 598, 404]** (computed directly on the 1,400 measured pixels of v1_base_07307998.png, Y_med = 0.457, Y_max = 0.617):
  - Burnt pixels drop from **373 of 1,400 (26.64% BURNT)** to **0 of 1,400 (0.00%, NOT BURNT)** — well under 5%.
  - Mean sRGB moves from 231.2 / 150.1 / 119.4 to **~213.6 / 137.8 / 109.2**; highest channel value drops from 255 to **~231** (maxRGB ~231/166/135).
  - Collateral: **0 px differ** on Vince, Donnie, player hands, room, table, heads, and Sal's neck (bsNearFelt = 0 for y >= 1.02); Sal's left hand (182.9/102.1/91.2, Y below 0.30) moves ~0 sRGB.

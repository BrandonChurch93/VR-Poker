# B7914 Item 4 — Way 2 Pre-Type Analysis by File (Parts a, b, c; No Start)

## Misses First (MEASURED)
1. Our earlier paper 958f58d5e1 (row Sal rough neck) missed that src/world/lights.ts line 1658 (isSalRough) already multiplies bsMask by (1.0 - smoothstep(0.16, 0.22, diffuseColor.g)), which zeroes bsMask on Sal's rough neck (diffuseColor.g = 0.231 >= 0.22). Sal's rough neck effective linear color is already [0.561, 0.231, 0.180] (197.4 / 132.1 / 117.7 sRGB), NOT [0.886, 0.501, 0.427] (241.8 / 187.7 / 174.8 sRGB). Only Sal's FILM neck (isSalRough = false, bsMask = 1.0 at line 1659) still receives [1.58, 2.26, 2.50] -> [0.886, 0.522, 0.450] (241.8 / 191.2 / 178.9 sRGB).
2. In c364d9de02, Way 2 aimed Vince and Donnie at worldMaterial("clay") midpoint [0.543, 0.234, 0.171] rather than L's studio ratios above Sal (1.12 to 1.27 times Sal), which inverted the three-man order to 0.93 / 1.08 / 0.95 on film and 0.87 / 1.01 / 0.92 on rough relative to Sal's graded hand.

---

## (i) Part (c) — Sal's Neck Sum and Reference Comparison (MEASURED / RECKONED)

### Check of the Lead's Rough Sum
- Observed rough neck in sal_sip3_s13_room_rough.png (sal_neck [638, 338, 668, 348], 0/300 = 0.00% burnt): 180.9 / 109.5 / 76.6 sRGB = [0.4615, 0.1544, 0.0734] linear.
- Dividing out rough grade [1.5800, 2.1696, 2.3750] in linear light (cap, bounce, and tone curve not counted): [0.2921, 0.0712, 0.0309] linear = **147.1 / 75.4 / 49.2 sRGB** (matches the lead's ~147/75/49 sum).
- Critical code fact (src/world/lights.ts:1658): because sal_sip3_s13_room_rough.png is rough tier (isSalRough = true) and Sal's neck has stored diffuseColor.g = 0.231, **bsMask was ALREADY 0.0 on Sal's neck in that rough still**. Thus 180.9 / 109.5 / 76.6 sRGB is ALREADY the ungraded neck under room light. On FILM (isSalRough = false, bsMask = 1.0 at line 1659), multiplying by [1.5800, 2.2600, 2.5000] reckons Sal's film neck near **221.8 / 159.5 / 118.7 sRGB** under the same room light (linear sum, cap/bounce/tone not counted).

### Sal's Neck in Approved References (MEASURED, boxes by eye, burnt share beside each)
| Reference | Box (by eye) [x0,y0,x1,y1] | Px | Burnt | Mean sRGB (R/G/B) |
|---|---|---:|---|---|
| V1 (2720x1530) | V1_sal_neck_lit [1335, 648, 1410, 672] | 1800 | 0 (0.00%) | 135.2 / 69.3 / 49.0 |
| V1 (2720x1530) | V1_sal_neck_fold [1345, 672, 1405, 692] | 1200 | 2 (0.17%) | 113.4 / 48.9 / 34.0 |
| V1 (2720x1530) | V1_sal_chin [1330, 625, 1410, 665] | 3200 | 0 (0.00%) | 173.0 / 100.8 / 73.2 |
| P1 (2400x1792) | P1_front_neck [485, 450, 565, 495] | 3600 | 0 (0.00%) | 114.8 / 74.3 / 59.5 |
| P1 (2400x1792) | P1_side_neck [1245, 405, 1345, 460] | 5500 | 0 (0.00%) | 175.2 / 132.5 / 111.0 |
| F1 (2400x1792) | F1_tl_neck [520, 725, 670, 775] | 7500 | 0 (0.00%) | 97.6 / 57.1 / 46.0 |
| F1 (2400x1792) | F1_tr_neck [1735, 725, 1885, 775] | 7500 | 0 (0.00%) | 98.9 / 59.5 / 48.4 |

### Decision for (c)
- **WITHOUT the grade on Sal's neck** (180.9 / 109.5 / 76.6 sRGB on rough, sitting close to V1_sal_chin 173.0/100.8/73.2 and P1_side_neck 175.2/132.5/111.0, and well below the film-graded ~221.8/159.5/118.7) stands **nearer** to V1, P1, and F1 than WITH the grade.
- Therefore **(c) STAYS** — specifically to bring **film** (where line 1659 still sets bsMask = 1.0 and grades Sal's neck) onto the same stored-paint gate as rough, and to eliminate the mid-seam pale band on both tiers.

---

## (ii) Part (c) — Stored-Paint Key on Both Tiers and the 48 Mixed Seam Triangles (MEASURED / RECKONED)

### Can diffuseColor.g Be Read Before the Grade on Both Tiers? (MEASURED by line)
- **YES.** In src/world/lights.ts lines 1682–1694, world.lights:menBodySkinColor is injected immediately after #include <color_fragment>. Three.js's #include <color_fragment> has already multiplied material.color (baseColorFactor) by vColor (COLOR_0), so diffuseColor.rgb holds the exact linear stored skin color on BOTH tiers BEFORE line 1691 applies bsGrade:
  - sal-body.film.glb (baseColorFactor [0.6939, 0.3515, 0.2705]): hands (2,120 verts, |x| > 0.35, y < 0.70) have eff median [0.3674, 0.0963, 0.0762] and **g in [0.0735, 0.1155]**; neck (173 verts, |x| < 0.15, y > 0.90) has eff median [0.5362, 0.2198, 0.1703] and **g in [0.2085, 0.2303]**. Clean gap [0.116, 0.208].
  - sal-body.rough.glb (baseColorFactor [1, 1, 1]): hands (1,261 verts) have eff median [0.3800, 0.0979, 0.0759]; neck has stored [0.561, 0.231, 0.180].

### Where the 48 Mixed Seam Triangles Lie (MEASURED from GLB)
- On sal-body.rough.glb, the **48 mixed seam triangles** (78 on sal-body.film.glb) lie at **x in [-0.476, -0.409] (24 tris) and x in [+0.409, +0.479] (24 tris), y in [0.483, 0.563], z in [-0.010, +0.072]** — **Sal's two wrists (hand-to-forearm/cuff seam), with 0 mixed triangles at his neck (|x| <= 0.10)**.
- Hand on the felt AND raised right hand at sip/puff both carry the same stored hand paint (g in [0.0735, 0.1155]), so a stored-paint key grades both identically regardless of height.

### Shaping the Key to Eliminate the Mid-Seam Pale Band (RECKONED)
- With plain 1.0 - smoothstep(0.16, 0.22, diffuseColor.g), linear interpolation across the wrist seam from hand [0.368, 0.096, 0.076] to pale [0.561, 0.231, 0.180] produces a **pale band peaking at red 0.731 at t = 0.5 (g = 0.164)** (matching the lead's ~0.73 sum) against 0.581 and 0.561 at the ends.
- Shaped hyperbolic key (1 line of GLSL):
  - float bsSalG = clamp((diffuseColor.g - 0.096) / (0.231 - 0.096), 0.0, 1.0);
  - float bsSalKey = (1.0 - bsSalG) / (1.0 + 0.525 * bsSalG);
  - Apply via bsGrade = mix(vec3(1.0), bsGrade, bsSalKey) (which also preserves float bsMask = 1.0 on film for tests/world.sal.bodymask.test.ts line 79).
- Reckoned band across the seam (film grade [1.58, 2.26, 2.50]):

| t | Stored (R, G, B) | Plain smoothstep(0.16,0.22) Out (R, G, B) | Shaped bsSalKey | Shaped Out (R, G, B) |
|---:|---|---|---:|---|
| 0.0 (hand felt/raised) | (0.368, 0.096, 0.076) | (0.581, 0.217, 0.190) | 1.000 | (0.581, 0.217, 0.190) |
| 0.2 | (0.407, 0.123, 0.097) | (0.642, 0.278, 0.242) | 0.724 | (0.577, 0.235, 0.202) |
| 0.4 | (0.445, 0.150, 0.118) | (0.703, 0.339, 0.294) | 0.496 | (0.573, 0.244, 0.205) |
| 0.5 (mid-seam) | (0.465, 0.164, 0.128) | **(0.731, 0.367, 0.318)** | 0.396 | **(0.571, 0.245, 0.204)** |
| 0.6 | (0.484, 0.177, 0.138) | (0.710, 0.356, 0.305) | 0.304 | (0.569, 0.245, 0.202) |
| 0.8 | (0.522, 0.204, 0.159) | (0.576, 0.249, 0.201) | 0.141 | (0.565, 0.240, 0.193) |
| 1.0 (neck) | (0.561, 0.231, 0.180) | (0.561, 0.231, 0.180) | 0.000 | (0.561, 0.231, 0.180) |

- Red stays strictly monotonic from 0.581 to 0.561 (zero pale band, zero dark dip); green stays within [0.217, 0.245] and blue within [0.180, 0.205]. (Anchoring the start of the ramp at g = 0.115 instead of 0.096 keeps every hand vertex at bsSalKey = 1.000 while keeping peak mid-seam red <= 0.605.)

---

## (iii) Part (b) — Donnie's Left-Wrist Lift [2.08, 1.26, 1.58] (MEASURED / RECKONED)
- **Commit that added it**: **305fcead14** (2026-12-06T07:24:50Z, B1332 (3), "world: carry skin grade to men's hands and Donnie's neck"). That commit added bsDonnieL [2.08, 1.26, 1.58], bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt, and the 1.16 rough hand multiplier together.
- **Fault it mended**: in V1, Donnie's left hand (z >= +0.04..+0.24 m, foreground side of his seat, farther from the overhead lamp than his right hand at z < 0) read darker than V1 once Donnie's base grade was pulled down to [0.65, 0.72, 0.76] to tame his brighter right hand; 305fcead14 added [2.08, 1.26, 1.58] to pull all 7 V1-visible boxes within 8.6/255 of V1.
- **Does taking it out bring that fault back?**
  - Under the old [0.65, 0.72, 0.76] grade: YES (Donnie's film left hand would drop from [0.734, 0.213, 0.206] to [0.353, 0.169, 0.130]).
  - Under Way 2 Part (a) with L-ordered grades (below): Donnie's film left hand moves from [0.734, 0.213, 0.206] to **[0.658, 0.265, 0.242]** before light (or [0.543, 0.234, 0.180] under c364d9de02's lower clay-mid target) — green and blue RISE, red drops modestly (-0.076 under L-ordered grades), the 1.004 rough red burn disappears, and switching bsUp to smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt restores normal-based shadow bounce and highlight cap on both hands. Because geometric lamp falloff still leaves Donnie's left hand receiving less direct lamp irradiance than his right hand, it is RECKONED to read somewhat less red/slightly darker than with the 2.08x red boost on V1; exact screen sRGB delta is UNKNOWN until the rough V1 pair is drawn.

---

## (iv) Part (a) — Three-Men Order vs L (MEASURED / RECKONED)
- **Was c364d9de02's inverted order meant?** **NO.** In L (studio light), linear ratios to Sal are Vince **[1.115, 1.189, 1.221]** and Donnie **[1.131, 1.222, 1.275]**. c364d9de02 aimed Vince and Donnie at worldMaterial("clay") midpoint [0.543, 0.234, 0.171], which dropped them to 0.93 / 1.08 / 0.95 (film) and 0.87 / 1.01 / 0.92 (rough) relative to Sal's graded hand [0.581, 0.217, 0.190].
- **Grades that keep L's order between the three men** (referenced to Sal's graded film hand [0.581, 0.217, 0.190], with all effective linear albedos well below 1.0):
  - **Sal** (reference [0.581, 0.217, 0.190]): film grade **[1.580, 2.260, 2.500]**; roughComp **[0.929, 0.906, 0.927]** (aligns rough [0.396, 0.106, 0.082] to film [0.581, 0.217, 0.190], or keep current [1.00, 0.96, 0.95] to avoid moving salBodymask.roughHands).
  - **Vince** (target **[0.648, 0.258, 0.232]**, 1.115 / 1.189 / 1.221 times Sal): film grade **[1.194, 1.102, 1.356]** on world clay [0.543, 0.234, 0.171]; roughComp **[0.812, 0.665, 0.665]** (effective rough grade **[0.969, 0.733, 0.902]** on vince_painted [0.669, 0.352, 0.257]).
  - **Donnie** (target **[0.658, 0.265, 0.242]**, 1.131 / 1.222 / 1.275 times Sal): film grade **[1.211, 1.133, 1.416]** on world clay [0.543, 0.234, 0.171]; roughComp **[0.848, 0.762, 0.810]** (effective rough grade **[1.027, 0.864, 1.148]** on donnie_painted [0.640, 0.307, 0.211], with the hardcoded 1.16 rough hand multiplier removed).

---

## (v) Impact on pipeline/look/film-lab-record.json and the Two Tests (MEASURED by file; none edited or run)

| Artifact / Row / Test Asking | Part (a) (Vince/Donnie grades + roughComp) | Part (b) (Donnie lift out + bsUp) | Part (c) (Sal stored-paint key) |
|---|---|---|---|
| film-lab-record.json: sha256["src/world/lights.ts"] | MOVES | MOVES | MOVES |
| film-lab-record.json: salBodymask.filmLab (tie, shirt, vest, handL, handR) | 0 change | 0 change | 0 change on tie/shirt/vest; 0 change on handL/handR if ramp starts at g = 0.115 (tiny shift if g = 0.096) |
| film-lab-record.json: salBodymask.roughHands (handL, handR) | 0 change | 0 change | 0 change if sal.roughComp unchanged and ramp starts at g = 0.115 (~6–7% if sal.roughComp aligned to film) |
| film-lab-record.json: handSkinSeat.film (left_hand, right_hand, cuffs) | 0 change | 0 change | 0 change |
| tests/world.hand.skin.seat.test.ts: sha256 check (line 261) | MOVES (rebuilt per B3478) | MOVES (rebuilt per B3478) | MOVES (rebuilt per B3478) |
| tests/world.hand.skin.seat.test.ts: left_hand, right_hand, cuffs pixel checks (lines 274–305) | 0 change | 0 change | 0 change |
| tests/world.sal.bodymask.test.ts: line 64/79 expect(filmFrag).toContain("float bsMask = 1.0;") | 0 change | 0 change | **BREAKS line 79** if bsMask = 1.0 is replaced; **0 change** if bsSalKey is applied to bsGrade while keeping float bsMask = 1.0; |
| tests/world.sal.bodymask.test.ts: sha256 check (line 82) | MOVES (rebuilt per B3478) | MOVES (rebuilt per B3478) | MOVES (rebuilt per B3478) |
| tests/world.sal.bodymask.test.ts: LAB_ROW (line 94) and GRADE_ROW (line 96) | 0 change | 0 change | 0 change if ramp starts at g = 0.115 and sal.roughComp kept |

---

## (vi) Forecast for ONE Rough Pair at V1 (NOT STARTED; awaiting ruling)
- **Pair**: V1 (room.v1), preset hand.before-draw, seed 1987, tick 33, tier rough, 1280x720, 2 PNGs under /dev/shm (~3.2 MB total): base (committed 38ed4dcb91) beside Way 2 scratch trial (parts a + b + c, or whichever subset the lead rules), Vite reusing /tmp/b7880_vite_rough.
- **Gates before start**: MemAvailable >= 3,000 MB, / >= 1,000 MB, pgrep = 0, bound 120 s, no retry.
- **Falsifiable Forecasts (RECKONED)**:
  - F1 (wall time): 35 to 50 s total (~41 s, matching B7884's 41.02 s for 2 rough V1 stills), well under 120 s bound.
  - F2 (memory and disk): least MemAvailable >= 4,800 MB (~5,300 MB), / unchanged (~1,375 MB), /dev/shm -3.2 MB, pgrep = 0 after close.
  - F3 (Donnie left hand): removing bsDonnieL [2.08, 1.26, 1.58] and 1.16 while applying L-ordered roughComp eliminates red saturation on Donnie's left hand (0.00% burnt, R drops below base's ~235 sRGB, G and B rise or hold closer to Vince/Donnie family).
  - F4 (Vince and Donnie hand/neck boxes): all 6 boxes plus donnie_throat [1095, 321, 1111, 336] read <= 5.0% burnt (NOT BURNT), and Vince/Donnie hands sit brighter than Sal's hands in linear/sRGB order matching L.
  - F5 (collateral): 0 diff px on room, table, player hands, and all three men's heads/faces (menBodySkinV3 touches only MEN_BODY_SKIN_MATS).
  - F6 (exit): exit 0, 2 PNGs 1280x720, contact sheet JPG < 400 KB.
- **Is a second rough pair at sal.action.sip.3 step 13 wanted?** **NO for rough.** Rough already gates Sal's neck via lights.ts line 1658, so on rough a sip step 13 pair would only re-read the same Vince/Donnie hands already visible in V1 plus Sal's 48 wrist-seam triangles (which are mostly covered by his cuff at room distance). A second pair at sip step 13 is only wanted if a **film** draw is later granted to verify Sal's film neck drop.

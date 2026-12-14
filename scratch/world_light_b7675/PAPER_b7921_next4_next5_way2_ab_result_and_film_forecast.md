# B7921 NEXT 1, 2, 3, 4, and 5 — Way 2 (a+b) V1 Rough Pair Result and Film Pair Forecast

## Misses First (MEASURED)
1. Forecast F3 FELL: removing Donnie's left-wrist lift [2.08, 1.26, 1.58] and 1.16 kept donnie_hand_L at 0.00% burnt and lowered red (230.1 -> 183.4), but green and blue also dropped (127.0/96.8 -> 86.2/64.5), leaving Donnie's foreground left hand markedly darker than Vince's hands (confirming 305fcead14's geometric lamp-falloff darkening returns without a foreground lift).
2. Forecast F4 FELL: while all Vince and Donnie boxes stayed <= 5.0% burnt (max 3.12% on donnie_hand_R), Donnie's hands (183.4/86.2/64.5 and 185.8/122.6/101.1) landed below Sal's right hand (231.2/150.1/119.4, which itself is BURNT at 373/1,400 = 26.64% in both base 07307998 and trial because Sal's cap is 0/0 in 07307998).
3. In B7903 and B7914, we mislabeled our base lights.ts as 38ed4dcb91 when /tmp/lights_base_07307998.ts was actually blob 100e9233 (joined top 07307998), while the line numbers cited in 672ad4f8e7 came from our uncommitted /tmp/work_draw/src/world/lights.ts (blob ba8c5b1b18, 1,838 lines = 07307998 + B7884 widened-gate scratch).

## NEXT 1 — Tree Accounting (MEASURED)
- Paper 672ad4f8e7's line numbers came from /tmp/work_draw/src/world/lights.ts (blob ba8c5b1b18, 1,838 lines, 22 lines longer than 07307998's 1,816 lines): it held 07307998 plus B7884's uncommitted widened-gate DONNIE_MIDFACE_KNEE (17 lines + 5 snippet lines) and Sal capStart 0.30 / capKnee 0.20.
- Preserved first on agent/world-light-b7768-neck at commit 3cf080a89b (1838 / 0 scratch/world_light_b7675/lights_b7884_widegate_scratch.ts) so nothing was dropped.

## NEXT 2 — Three Scratch Commits on agent/world-light-b7768-neck (MEASURED)
- (0) 2bfb9f199c (1 / 8 src/world/lights.ts): reset src/world/lights.ts to joined top 07307998 (blob 100e9233).
- (a) 2697e0a730 (8 / 11 src/world/lights.ts): Vince grade [1.194, 1.102, 1.356] roughComp [0.812, 0.665, 0.665]; Donnie grade [1.211, 1.133, 1.416] roughComp [0.848, 0.762, 0.810]; removed Donnie-only isDonniePainted [1.16, 1.02, 1.02] branch (lines 1609–1612 and 1638–1640 of blob 100e9233; Sal and Vince never entered isDonniePainted). Sal untouched.
- (b) 36b3bda709 (3 / 6 src/world/lights.ts): removed Donnie left-wrist lift [2.08, 1.26, 1.58] (kept bsDonnieNeck) and aligned bsUp to smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt with bounceSide = "" like Vince and Sal.

## NEXT 3 and NEXT 4 — V1 Rough Pair Result (MEASURED, 3:40 PM MST, Dec 14, 2026)
- Forecast commit: 331552ec4f. Contact sheet JPG commit: 543dc15da4c88ff09769de605bb677e1ca5ca9cf (193,955 bytes = 189.4 KB, under 400 KB, base 07307998 beside trial 36b3bda709 beside R4 V1).
- Run: V1 (room.v1), preset hand.before-draw, seed 1987, tick 4416 (33+ preset start), 1280x720, tier rough, 2 PNGs under /dev/shm/b7921_way2_out/ (3.2 MB total).
- Timing, memory, disk: exit 0, wall time 39.24 s (base 19.84 s, trial 16.17 s, bound 120 s), least MemAvailable 5,117 MB, / before 1,372 MB and after 1,372 MB, /dev/shm before 3,705 MB and after 3,702 MB, pgrep 0.
- Full-frame diff: 22,254 diff px total (13,588 on Vince x < 460, 8,666 on Donnie x > 830, 0 on Sal x = 460..830, 0 on player hands/table, 0 on heads y < 270).

### Skin Boxes Base (07307998) Beside Trial (36b3bda709) (MEASURED, boxes by eye, burnt share beside each)
| Box (by eye) | Coords [x0,y0,x1,y1] | Px | Diff Px | Base Mean sRGB | Base Max | Base Burnt | Trial Mean sRGB | Trial Max | Trial Burnt |
|---|---|---:|---:|---|---|---|---|---|---|
| vince_hand_L | [350, 410, 404, 438] | 1512 | 1512 | 215.6 / 140.8 / 115.5 | 237/174/146 | 0 (0.00%) | 231.1 / 133.2 / 102.9 | 247/158/124 | 0 (0.00%) |
| vince_hand_R | [242, 508, 324, 548] | 3280 | 3280 | 194.1 / 121.7 / 96.0 | 233/166/139 | 0 (0.00%) | 211.3 / 111.9 / 81.4 | 247/157/124 | 0 (0.00%) |
| donnie_hand_L | [928, 490, 998, 528] | 2660 | 2660 | 230.1 / 127.0 / 96.8 | 252/177/152 | 0 (0.00%) | 183.4 / 86.2 / 64.5 | 234/170/146 | 0 (0.00%) |
| donnie_hand_R | [902, 448, 926, 464] | 384 | 377 | 176.2 / 123.5 / 99.2 | 255/234/229 | 11 (2.86%) | 185.8 / 122.6 / 101.1 | 255/235/229 | 12 (3.12%) |
| donnie_neck | [1090, 315, 1126, 328] | 468 | 0 | 177.7 / 114.9 / 84.8 | 243/216/203 | 0 (0.00%) | 177.7 / 114.9 / 84.8 | 243/216/203 | 0 (0.00%) |
| donnie_throat | [1095, 321, 1111, 336] | 240 | 0 | 217.1 / 152.3 / 118.2 | 232/175/147 | 0 (0.00%) | 217.1 / 152.3 / 118.2 | 232/175/147 | 0 (0.00%) |
| sal_hand_L | [685, 344, 748, 378] | 2142 | 0 | 182.9 / 102.1 / 91.2 | 222/134/116 | 0 (0.00%) | 182.9 / 102.1 / 91.2 | 222/134/116 | 0 (0.00%) |
| sal_hand_R | [548, 376, 598, 404] | 1400 | 0 | 231.2 / 150.1 / 119.4 | 255/197/158 | 373 (26.64% BURNT) | 231.2 / 150.1 / 119.4 | 255/197/158 | 373 (26.64% BURNT) |
| sal_neck | [622, 332, 658, 344] | 432 | 0 | 199.6 / 127.2 / 91.8 | 226/155/118 | 0 (0.00%) | 199.6 / 127.2 / 91.8 | 226/155/118 | 0 (0.00%) |

### Forecasts (5/7 STOOD, 2/7 FELL)
- F1 (wall time 35 to 50 s): STOOD (39.24 s).
- F2 (least MemAvailable >= 4,800 MB, / unchanged, /dev/shm -3.2 MB, pgrep 0): STOOD (5,117 MB, / 1,372 MB, /dev/shm -3 MB, pgrep 0).
- F3 (Donnie left hand 0.00% burnt, red lower, G/B closer to Vince/Donnie): FELL (G/B dropped to 86.2/64.5).
- F4 (all Vince/Donnie boxes <= 5.0% burnt and brighter than Sal in L order): FELL (Donnie hands below Sal R hand).
- F5 (Sal hands and neck 0 px differ): STOOD (0 diff px).
- F6 (0 diff px on room, table, player hands, heads): STOOD (0 diff px).
- F7 (exit 0, 2 PNGs 1280x720, sheet < 400 KB): STOOD (189.4 KB).

## NEXT 5 — Forecast of ONE Film Pair at V1 for Part (c) (RECKONED, NO START, NOT GRANTED)
- Pair: V1 (room.v1), preset hand.before-draw, seed 1987, tick 4416, tier film, 1280x720, 2 PNGs under /dev/shm (base 07307998 beside Part c stored-paint key trial), reusing Vite cache on /tmp.
- Cost forecast (RECKONED from earlier film stills vs rough ~20 s/still; film loads higher-res GLBs + baked film textures + MSAA): wall time ~110 to 170 s (~55 to 85 s per film still), bound 240 s, least MemAvailable ~4,200 to 4,800 MB (floor 3,000 MB), ~3.6 MB under /dev/shm, / unchanged (~1,372 MB, floor 1,000 MB), pgrep = 0 after close, no retry.
- Look forecast (RECKONED): Sal's film neck drops from ~220/160/119 sRGB toward rough's ungraded ~180–200/110–127/77–92 sRGB; 0 diff px on Vince, Donnie, player hands, room, table, and Sal's head; Sal's hands stay within ~0–2 sRGB if ramp starts at g = 0.115 (or move slightly if g = 0.096).

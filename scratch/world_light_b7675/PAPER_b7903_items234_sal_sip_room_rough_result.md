# B7903 Items 2, 3, and 4 — Sal sal.action.sip.3 Step 13 Room Rough Still Result

## Misses First
- Forecast F4 FELL: while Sal's neck (180.9/109.5/76.6) was brighter than his raised right hand (176.9/87.7/63.3), the warm overhead room lamp pushed red above the bare pre-lighting albedo sRGB equivalents from 958f58d5e1 on Sal's table left hand (217.0 vs 207.3), Vince's hands (215.7 and 194.9 vs 186.5), Donnie's neck (179.2 vs 163.0), and Donnie's throat (218.9/155.7/122.1 vs 163.0/120.7/101.5).
- Horizontal distance to the overhead lamp between idle-at-the-table.2 puff_reach and sal.action.sip is NOT READ in src/scenes/sal/built/record.seated.film.json (only vertical clearances handOverMouthLineM and handOverChinLineM are recorded).

## Run Record (MEASURED, 2:55 PM MST, Dec 14, 2026)
- Forecast commit: 049c7713f5
- JPG commit:  (184,716 bytes = 180.4 KB, under 400 KB)
- Pose and stepping: preset night.first, seed 39, stepped 152 ticks via window.vrPoker.step(152), zero typed code in game tree; Sal action sip variant 2 (sal.action.sip.3), actionSince 100, actionUntil 332, step 13 (cigar.json out 13, peak right-hand height +71.2 mm over mouth line); Vince idle, Donnie idle.
- Code under draw: committed 38ed4dcb91 (src/world/lights.ts sha256 c88f4c34d0bfc055), view room.v1, tier rough, 1280x720, 1 PNG (1,611,007 bytes) in /dev/shm/b7903_sal_sip_out/sal_sip3_s13_room_rough.png.
- Timing, memory, disk: exit 0, wall time 22.13 s (page+step+draw 18.32 s, bound 90 s), least MemAvailable 5,398 MB, / before 1,375 MB and after 1,375 MB, /dev/shm before 3,706 MB and after 3,705 MB, pgrep 0.

## Sal Raised Right Hand vs Bench (ANOTHER POSE) (MEASURED)
- Room still sal.action.sip.3 step 13 (sal_hand_R_raised [655, 302, 690, 325]): 0 burnt of 805 px (0.00%, NOT BURNT), highest channel value 217 (maxRGB 217/172/123). Wider bounding box including cigar band [642, 292, 698, 334]: 0 burnt of 2,352 px (0.00%, NOT BURNT), highest channel value 254 (maxRGB 254/199/133).
- Bench rough still idle-at-the-table.2 puff_reach (f7ed0b10fe, ANOTHER POSE, not the same pose): 0 burnt of 15,481 px (0.00%, NOT BURNT), highest channel value 243 (maxRGB 243/226/202).

## Three Men Hand and Neck Boxes in sRGB vs 958f58d5e1 Rough Reckoned Numbers (MEASURED; near = max channel diff <= 25 sRGB, far = > 25 sRGB; nothing judged)
| Box | Coords [x0,y0,x1,y1] | Px | Burnt | Burnt % | Max RGB | Measured sRGB Mean (in / out) | 958f58d5e1 Rough Reckoned sRGB | Diff (R/G/B) | Near or Far |
|---|---|---:|---:|---:|---|---|---|---|---|
| sal_hand_R_raised | [655, 302, 690, 325] | 805 | 0 | 0.00% | 217/172/123 | 176.9 / 87.7 / 63.3 | 207.3 / 131.8 / 122.0 | -30.4 / -44.1 / -58.7 | far |
| sal_hand_L_table | [748, 400, 788, 430] | 1200 | 0 | 0.00% | 250/164/132 | 217.0 / 125.9 / 103.9 | 207.3 / 131.8 / 122.0 | +9.7 / -5.9 / -18.1 | near |
| sal_neck | [638, 338, 668, 348] | 300 | 0 | 0.00% | 235/183/143 | 180.9 / 109.5 / 76.6 | 241.8 / 187.7 / 174.8 | -60.9 / -78.2 / -98.2 | far |
| vince_hand_L | [350, 410, 404, 438] | 1512 | 0 | 0.00% | 237/174/146 | 215.7 / 140.7 / 115.4 | 186.5 / 141.1 / 135.1 | +29.2 / -0.4 / -19.7 | far |
| vince_hand_R | [242, 508, 324, 548] | 3280 | 0 | 0.00% | 233/166/139 | 194.9 / 122.2 / 96.6 | 186.5 / 141.1 / 135.1 | +8.4 / -18.9 / -38.5 | far |
| vince_neck | [114, 276, 160, 296] | 920 | 0 | 0.00% | 173/124/107 | 127.2 / 86.5 / 72.4 | 186.5 / 141.1 / 135.1 | -59.3 / -54.6 / -62.7 | far |
| donnie_hand_L | [928, 490, 998, 528] | 2660 | 0 | 0.00% | 253/195/175 | 235.3 / 133.1 / 101.9 | 255.0 / 145.2 / 139.1 | -19.7 / -12.1 / -37.2 | far |
| donnie_hand_R | [902, 448, 926, 464] | 384 | 8 | 2.08% | 255/234/228 | 172.2/117.7/93.1 (out 170.4/115.3/90.4) | 184.6 / 130.6 / 112.5 | -12.4 / -12.9 / -19.4 | near |
| donnie_neck | [1090, 315, 1126, 328] | 468 | 0 | 0.00% | 234/172/139 | 179.2 / 116.3 / 86.1 | 163.0 / 120.7 / 101.5 | +16.2 / -4.4 / -15.4 | near |
| donnie_throat | [1095, 321, 1111, 336] | 240 | 0 | 0.00% | 234/174/142 | 218.9 / 155.7 / 122.1 | 163.0 / 120.7 / 101.5 | +55.9 / +35.0 / +20.6 | far |

## B7903 Item 4 — Right Hand Height: idle-at-the-table.2 puff_reach vs sal.action.sip Highest Step (MEASURED by file, no start)
- From src/scenes/sal/built/record.seated.film.json: at sal.action.idle-at-the-table.2 puff_reach, Sal's right hand stands 2.4 mm HIGHER at cigar-close peak (+73.6 mm vs +71.2 mm over mouth line, handOverMouthLineM.R), 5.4 mm HIGHER at held pose (+46.5 mm vs +41.1 mm), and 21.6 mm HIGHER over chin line (+208.6 mm vs +187.0 mm, handOverChinLineM.R) than at the highest step of sal.action.sip.1 (step 12), sal.action.sip.2 (step 14), or sal.action.sip.3 (step 13), which all share the same +71.2 mm peak; horizontal distance to the lamp is NOT READ in that file.

## Forecast Outcome (5/6 STOOD, 1/6 FELL)
- F1 (wall time < 45 s): STOOD (22.13 s).
- F2 (least MemAvailable >= 4,500 MB, / >= 1,350 MB): STOOD (5,398 MB; / 1,375 MB).
- F3 (sal.action.sip.3 step 13 reached; raised right hand <= 5.0% burnt): STOOD (step 13; 0 of 805 = 0.00%, max 217).
- F4 (Sal neck brighter than raised hand AND all room-lit means below bare pre-lighting albedo sRGB): FELL (neck brighter held, but warm lamp pushed red above bare albedo on 5 boxes).
- F5 (all Vince and Donnie hand/neck boxes plus donnie_throat <= 5.0% burnt): STOOD (max 2.08% on donnie_hand_R, 0.00% on all others).
- F6 (exit 0, 1 PNG 1280x720, pgrep 0): STOOD.

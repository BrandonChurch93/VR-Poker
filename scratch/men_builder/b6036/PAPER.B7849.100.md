PAPER.B7849.100: B7849 7, the one question on Donnie's right cuff on rough. By file on 0743e0b4, from the light's builder's two named papers, and from my kept stills. No start. It calls nothing MET. Nothing typed; nothing sent to him.
The men's builder. 01:51 PM MT, Dec 14 (TZ=America/Boise date).

MISSES FIRST
- Four forecast lines (.97, .98, .99 and this) where I named one. Each pushed and read back first.
- A stray line in .97's step ran a fetch in the throwaway store against a name that is no remote; it failed and did nothing.
- I printed his branch's last 12 titles, not named in .97. One, 3130294, is his own later paper on this same question ("two distinct cuff spots (41 white cloth vs 2/42 bare-wrist skin) & where bsMask reads 0.0 on painted skin"). NOT READ by me: not granted. Its title is STATED and agrees with 1 below.
- His papers were read from the throwaway bare store /dev/shm/men_builder-b6106/b7843/top.git (2 MB), by a fetch THERE of his branch (depth 12, blob:none); nothing entered my clone. I took "you may read them by git" as the grant; if it was not, the miss is mine.
- Q3 of .98 NOT JUDGED: my kept files are enlarged crops and half views holding more than the box; my count there (near white px) is not a count in the box. PAPER.B7837.57 stands as it reads: in the box no px has every channel at 250 or more.
- R1 STOOD (lights.ts 356 to 360: a block goes in AFTER its anchor).
- GUARD: B7849 7 carries "donnie_painted (lights.ts 246)"; on 0743e0b4 it is lights.ts 233 and 877; 246 is his tree's line (38ed4dcb91). My paper stands.

1. ONE SPOT OR TWO: TWO, by colour. They cannot be one.
- HIS (STATED, his paper 22, bc4536a): in his still v1_rough_knees.png of his tree 38ed4dcb91, box [905, 435, 955, 465], 70 burnt px of 1,500 (4.67 in 100), mean 255.0 / 234.5 / 228.7: near white. Film 0 of 1,500.
- MINE (MEASURED Dec 14, PAPER.B7837.57, on my own stills of a test process on scratch; the box placed BY EYE): 42 px at tick 68,404 (332 px at tick 38,936), each about 255 / 162 / 131: ONLY red is at 255. The cloth beside it reads 11 / 6 / 4, black.
- A px at 255 / 234 / 229 and a px at 255 / 162 / 131 are not the same paint under the same light. I cannot lay his box on my stills: his camera, tick and frame size are NOT READ, and his tree carries his knees, mine do not.

2. WHAT PAINTS THOSE PX, by file (public/assets/men/donnie-body.rough.glb read in place Dec 14, STATED from PAPER.B7837.57; src/world/lights.ts on 0743e0b4)
- Both lie in the one material donnie_painted, painted by point, 11 paints. That much of his words stands by my read.
- HIS white px: the pale paint 205 / 200 / 190 (312 points) is the only near white paint of the body. By sum the mask on it is 0.0 (below), so the skin's cap and Donnie's hand lift both pass it by. His reading "white cloth, not skin, mask 0.0" STANDS by file and sum. Which points carry that paint (cuff, collar, both) is NOT READ by place.
- MY red px: a skin paint, 163 / 78 / 54 (962 points) or 173 / 101 / 70 (376). FOUND BY FILE, new: lights.ts 1650 to 1653, on Donnie alone, scales the light on a px by up to 2.08 in RED, 1.26 in green, 1.58 in blue, times (1 - bsUp) * bsNearFelt * bsSkinMask. It is a lift of his hands near the felt, on skin only, strongest in red. And the skin's cap (1646 to 1648) acts only where bsUp is over 0.001; for Donnie bsUp falls to 0 where the px stands more than 0.24 m to +z (1643). So by file there is a place, skin near the felt beyond z 0.24, where red is lifted 2.08 times and NO cap acts. That fits a spot where only red is burnt. Whether his wrist stood there at those ticks is NOT READ (bsNearFelt's own line NOT READ).

3. DOES bsSkinMask READ 0.0 ON DONNIE'S PAINTED SKIN ON ROUGH: NO on the skin itself; YES on its rim beside the cloth.
- BY FILE: bsSkinMask is declared 0.0 (1658) and set by px to bsMask (1667), right after the px's colour is made (the block goes in after color_fragment, 1660 to 1672, 356 to 360). For every painted body the mask is line 1634: smoothstep(0.54, 0.60, red) * smoothstep(0.20, 0.25, red - green) * smoothstep(0.30, 0.36, red - blue). No gate by tier there.
- SUM on the 8 most common paints as stored: 163/78/54 gives 1.000; 173/101/70 gives 1.000; 2/2/2, 19/30/58, 2/2/3, 205/200/190, 15/9/3 and 213/180/126 each give 0.000.
- SUM on the rim: a px between a skin point and a black cloth point reads 1.00 at 95 in 100 skin, 0.65 at 90, 0.02 at 85 and 0.00 from 80 down. Toward the pale cloth: 0.97 at 80, 0.17 at 70, 0.00 at 50. So a band of the wrist next to the dark sleeve, still mostly skin by colour, has mask 0.0 and is passed by the cap AND by the lift.
- LIMIT: this holds if the px's colour at that line is the point paint as stored. That three's color_fragment multiplies the point paint in, and that the loader keeps the paint's numbers, are NOT READ (library files); wrist, hands and neck are named by paint, not by place.

4. ON HIS FORECAST KNEE (gated by 1 minus bsSkinMask and by neutral white albedo: smoothstep(0.45, 0.55, the least channel), STATED from his paper c0764b3), by sum, nothing typed:
- It would act on 205/200/190 in full (least channel 0.745) and NOT on either skin paint (least channel 0.21 and 0.27). So it cannot mend MY spot: mine is skin.
- It would also act IN PART on the paint 213/180/126 (179 points; least channel 0.494, weight about 0.4). What that paint is on the body is NOT READ. FOUND, to be told him by the lead if the lead so rules.

NOT DONE, BY NAME: his box laid on my stills; the two spots seen in one still; which points are wrist, cuff, collar; bsNearFelt; the red before the cut; film; a headset.

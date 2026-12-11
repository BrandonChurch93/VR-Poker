# The hands at the first table's listed places (B6333 (2)). By sum; no run. 10:36 MT Dec 11

Scratch paper of the hands' builder; nothing here is offered or laid. Headset: UNKNOWN. A tracked hand: UNKNOWN.
The places are those of the first table's paper kit/notes/table-places-forhands.b6318.md at commit
7ed6fdaf42f554969019d54aac7028268023f66e, both its columns (the game's list e6404835 and the trial 30f88308).
Every number below is BY SUM on my sheet (GRIP_POINT_SUMS.py and TABLE_PLACES_SUMS.py beside this paper), a
re-reckoning in python of src/hands/skeleton.ts, poses.ts and sources/scripted.ts on ad2d9f1e. None is MEASURED.

## What is summed
- A scripted hand, from its rest pose (poses.ts 57-62), takes the thing with the pinch, FROM OVER: a first
  reach to the point over the thing (twice its half height + 40 mm), then straight down (scripted.ts 462-471).
  This is the way of the shop's stand-in f0aca6de (its scripted.ts 326-327). On ad2d9f1e these three kinds are
  reached level, not from over, and that way is not summed here.
- The first reach's draws (scripted.ts 173-178): 26 ticks; lift 0.10 and 0.18 of the way; bow -0.08, 0, +0.08 of
  the way: six ways for each hand at each thing. Each column gives the least over the six.
- The read ahead (scripted.ts 701-720) is reckoned as the source does it: where the first reach comes nearer
  than 14 mm to a standing thing, the least lift of 10 to 80 mm that clears is taken; where none clears, the way
  is kept as drawn. Standing things reckoned: the whiskey bottle (328, 199), radius 46, 280 high; the player's
  glass (238, 328), radius 39, 85 high; the other darts of the same order (radius 6, 12 high). No other thing.
- "grip to bottle round" and "to glass round": how far the grip point at the hold stands outside the push's
  round (45 mm + the thing's radius: 91.0 for the bottle, 84.0 for the glass). Minus is inside.
- "least ball": the least of the hand's balls against the thing over the first reach and the reach down, by
  the source's own rule (scripted.ts 592-610). A ball whose middle is inside the outline reads minus its radius.
- "push on the first reach": the least the grip point stands outside the round on a tick where the push's
  gates would let it push (queries.ts 793 flat motion, 802 height, 807 direction). Minus or 0: it would push.
  "none": no tick passes the gates. The push's easing and speeds are not reckoned.
- "reads": CLEAR where no ball is in the bottle or the glass and the grip point pushes neither.

## Misses and limits first
- NOT SUMMED: the way level (ad2d9f1e); a hand that does not start from rest; the solid's lag behind the
  asked way; any standing thing but the bottle, the glass and the order's own darts (stacks, the men's
  glasses, the keys, the roll); the whole hand; a turned grasp; the hand against the thing it takes.
- Six draws at the ends and the middle of the ranges, not every draw.
- Places with their middle in or near the bottle (flare 7, quarters 10 and 12, darts 10) are, by the first
  table's paper, for a table the bottle has left; they are summed against a bottle that stands.

## Places where a hand does not read CLEAR (the row numbers of the first table's paper)
| order | list | of | right pinch not CLEAR at | left pinch not CLEAR at | neither hand at |
|---|---|---|---|---|---|
| flare | game | 11 | 1, 7, 8 | 1, 7 | 1, 7 |
| flare | trial | 11 | 1, 7, 8 | 7 | 7 |
| quarters | game | 17 | 1, 3, 4, 5, 10, 12 | 10, 12 | 10, 12 |
| quarters | trial | 17 | 1, 2, 3, 4, 10, 12 | 10, 12 | 10, 12 |
| darts | game | 15 | 1, 2, 3, 4, 10, 12, 14 | 3, 4, 10, 14 | 3, 4, 10, 14 |
| darts | trial | 15 | 1, 2, 3, 10, 12, 14 | 2, 3, 10, 14 | 2, 3, 10, 14 |

For the darts a place is counted not CLEAR where any of its three darts is not.

## The first places
- flare, game (250, 160): right, a knuckle in the bottle and the bottle pushed (grip point 34.1 inside the
  round); left, the thumb's tip -6.2. Trial (240, 160): right as before (25.2 inside); left CLEAR, +3.4.
- quarters (250, 120): right, the wrist in the bottle, grip point 6.3 inside; left CLEAR, +12.8.
- darts (220, 150): left CLEAR for all three (+43.7, +24.7, +6.0). Right: the dart at 200 has the grip point
  15.6 outside the round and +5.0 from the bottle, and a ball in the glass (-1.5) on the first reach; the
  darts at 220 and 240 have a ball in the bottle and in the glass and push both.

## The dart start the shop found (TF9), by sum
The right hand to the dart at (200, 150): the first reach ends 9.5 mm from the bottle, under the 14 mm asked,
so no lift clears and the read ahead keeps the way as drawn (scripted.ts 718-720), though a lift would clear
the glass. On the way as drawn the WRIST's ball passes the glass's rim late in the first reach: by the draw,
from +3.1 down to -1.6 mm (lift 0.10 of the way and the bow toward the bottle: -0.3 at 0.04, -1.5 at 0.08;
lift 0.14 or more: +2.8 or more). The shop's MEASURED line is -0.1 mm against glass.You on tick 22, inside the
first reach. Which ball it was on his start stays UNKNOWN until his one-start read; by sum it is the wrist.

## Every row
| order | # | list | place, turn | thing | hand | grip to bottle round | to glass round | least ball: bottle | glass | push on the first reach: bottle | glass | the read ahead, over 6 draws | reads |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| flare | 1 | game | (250, 160) 90 | flare | right | -34.1 | +79.3 | -11.5 | +17.1 | -36.1 | +12.1 | none clears | ball in bottle, pushes bottle |
| flare | 1 | game | (250, 160) 90 | flare | left | +26.5 | +93.4 | -6.2 | +56.1 | +26.5 | +239.3 | none clears | ball in bottle |
| flare | 1 | trial | (240, 160) 90 | flare | right | -25.2 | +77.5 | -11.5 | +16.0 | -26.9 | +13.1 | none clears | ball in bottle, pushes bottle |
| flare | 1 | trial | (240, 160) 90 | flare | left | +35.7 | +94.4 | +3.4 | +57.1 | +35.7 | +240.6 | none clears | CLEAR |
| flare | 2 | game | (200, 160) 105 | flare | right | +12.2 | +76.2 | +4.1 | +13.4 | +10.3 | +17.1 | none clears | CLEAR |
| flare | 2 | game | (200, 160) 105 | flare | left | +73.4 | +103.8 | +42.0 | +66.2 | +73.4 | +245.8 | not needed | CLEAR |
| flare | 3 | game | (180, 150) 90 | flare | right | +34.4 | +89.1 | +22.6 | +20.3 | +28.3 | +17.7 | not needed | CLEAR |
| flare | 3 | game | (180, 150) 90 | flare | left | +95.4 | +120.2 | +62.9 | +77.9 | +95.4 | +247.8 | not needed | CLEAR |
| flare | 4 | game | (170, 70) 90 | flare | right | +86.0 | +170.0 | +28.5 | +18.4 | +34.3 | +21.7 | not needed | CLEAR |
| flare | 4 | game | (170, 70) 90 | flare | left | +140.0 | +196.6 | +100.0 | +110.4 | +134.5 | +244.4 | not needed | CLEAR |
| flare | 5 | game | (170, 150) 90 | flare | right | +43.9 | +91.4 | +31.4 | +20.8 | +37.4 | +18.8 | not needed | CLEAR |
| flare | 5 | game | (170, 150) 90 | flare | left | +105.0 | +124.5 | +72.5 | +82.2 | +105.0 | +249.1 | not needed | CLEAR |
| flare | 6 | game | (-320, 150) 150 | flare | right | +530.9 | +477.6 | +203.6 | +59.0 | +213.4 | +68.1 | not needed | CLEAR |
| flare | 6 | game | (-320, 150) 150 | flare | left | +586.0 | +524.9 | +409.0 | +287.6 | +427.5 | none | not needed | CLEAR |
| flare | 7 | game | (360, 170) 60 | flare | right | -29.9 | +123.3 | -12.0 | +11.5 | -70.6 | +19.8 | none clears | ball in bottle, pushes bottle |
| flare | 7 | game | (360, 170) 60 | flare | left | -50.1 | +109.8 | -19.6 | +32.8 | -64.2 | +225.7 | none clears | ball in bottle, pushes bottle |
| flare | 8 | game | (220, 160) 30 | flare | right | -6.8 | +75.6 | -11.5 | +12.7 | -8.5 | +15.0 | none clears | ball in bottle, pushes bottle |
| flare | 8 | game | (220, 160) 30 | flare | left | +54.4 | +98.0 | +22.7 | +60.6 | +54.4 | +243.2 | not needed | CLEAR |
| flare | 9 | game | (-170, 150) 135 | flare | right | +380.1 | +336.3 | +187.8 | +53.2 | +198.1 | +61.7 | not needed | CLEAR |
| flare | 9 | game | (-170, 150) 135 | flare | left | +438.6 | +386.2 | +360.3 | +264.7 | +389.8 | +291.1 | not needed | CLEAR |
| flare | 10 | game | (-360, 60) 165 | flare | right | +584.5 | +549.1 | +198.3 | +57.2 | +208.5 | +66.2 | not needed | CLEAR |
| flare | 10 | game | (-360, 60) 165 | flare | left | +635.5 | +591.4 | +405.5 | +287.3 | +425.3 | none | not needed | CLEAR |
| flare | 11 | game | (140, 140) 45 | flare | right | +75.6 | +110.6 | +55.5 | +22.4 | +60.6 | +20.8 | not needed | CLEAR |
| flare | 11 | game | (140, 140) 45 | flare | left | +136.4 | +147.6 | +103.2 | +101.0 | +136.4 | +252.4 | not needed | CLEAR |
| quarters | 1 | game | (250, 120) 0 | quarters | right | -6.3 | +118.3 | -16.3 | +13.0 | -28.5 | +6.0 | none clears | ball in bottle, pushes bottle |
| quarters | 1 | game | (250, 120) 0 | quarters | left | +47.3 | +132.6 | +12.8 | +57.9 | +46.8 | +236.9 | not needed; none clears | CLEAR |
| quarters | 2 | game | (180, 100) 0 | quarters | right | +58.6 | +138.6 | +22.0 | +16.0 | +28.3 | +10.7 | not needed | CLEAR |
| quarters | 2 | game | (180, 100) 0 | quarters | left | +115.6 | +165.6 | +80.7 | +89.0 | +115.2 | +244.8 | not needed | CLEAR |
| quarters | 2 | trial | (260, 120) 0 | quarters | right | -11.9 | +120.2 | -24.8 | +12.0 | -36.6 | +5.0 | none clears | ball in bottle, pushes bottle |
| quarters | 2 | trial | (260, 120) 0 | quarters | left | +39.8 | +132.3 | +5.0 | +56.0 | +38.8 | +235.6 | none clears | CLEAR |
| quarters | 3 | game | (260, 120) 0 | quarters | right | -11.9 | +120.2 | -24.8 | +12.0 | -36.6 | +5.0 | none clears | ball in bottle, pushes bottle |
| quarters | 3 | game | (260, 120) 0 | quarters | left | +39.8 | +132.3 | +5.0 | +56.0 | +38.8 | +235.6 | none clears | CLEAR |
| quarters | 3 | trial | (260, 110) 0 | quarters | right | -3.0 | +129.9 | -26.0 | +11.8 | -33.3 | +3.5 | none clears | ball in bottle, pushes bottle |
| quarters | 3 | trial | (260, 110) 0 | quarters | left | +46.6 | +142.1 | +10.1 | +59.4 | +44.1 | +235.0 | not needed; none clears | CLEAR |
| quarters | 4 | game | (260, 110) 0 | quarters | right | -3.0 | +129.9 | -26.0 | +11.8 | -33.3 | +3.5 | none clears | ball in bottle, pushes bottle |
| quarters | 4 | game | (260, 110) 0 | quarters | left | +46.6 | +142.1 | +10.1 | +59.4 | +44.1 | +235.0 | not needed; none clears | CLEAR |
| quarters | 4 | trial | (260, 100) 0 | quarters | right | +6.0 | +139.7 | -26.0 | +11.7 | -33.3 | +1.9 | none clears | ball in bottle, pushes bottle |
| quarters | 4 | trial | (260, 100) 0 | quarters | left | +53.8 | +152.0 | +15.3 | +63.2 | +49.5 | +234.4 | not needed | CLEAR |
| quarters | 5 | game | (260, 100) 0 | quarters | right | +6.0 | +139.7 | -26.0 | +11.7 | -33.3 | +1.9 | none clears | ball in bottle, pushes bottle |
| quarters | 5 | game | (260, 100) 0 | quarters | left | +53.8 | +152.0 | +15.3 | +63.2 | +49.5 | +234.4 | not needed | CLEAR |
| quarters | 5 | trial | (170, 100) 0 | quarters | right | +66.8 | +140.4 | +29.7 | +16.4 | +35.5 | +11.9 | not needed | CLEAR |
| quarters | 5 | trial | (170, 100) 0 | quarters | left | +124.1 | +169.0 | +89.3 | +93.4 | +123.5 | +246.1 | not needed | CLEAR |
| quarters | 6 | game | (170, 90) 0 | quarters | right | +72.8 | +150.2 | +29.4 | +16.4 | +34.9 | +10.6 | not needed | CLEAR |
| quarters | 6 | game | (170, 90) 0 | quarters | left | +129.1 | +178.2 | +93.1 | +97.2 | +127.3 | +245.5 | not needed | CLEAR |
| quarters | 7 | game | (-180, 70) 0 | quarters | right | +405.2 | +384.6 | +177.1 | +49.0 | +186.9 | +57.0 | not needed | CLEAR |
| quarters | 7 | game | (-180, 70) 0 | quarters | left | +460.4 | +429.2 | +351.7 | +261.6 | +381.3 | +287.7 | not needed | CLEAR |
| quarters | 8 | game | (170, 10) 0 | quarters | right | +131.6 | +229.3 | +26.2 | +17.2 | +34.0 | +15.4 | not needed; lifted 10 | CLEAR |
| quarters | 8 | game | (170, 10) 0 | quarters | left | +178.7 | +252.7 | +116.4 | +120.5 | +150.6 | +241.0 | not needed | CLEAR |
| quarters | 9 | game | (-390, 120) 0 | quarters | right | +604.5 | +554.5 | +205.1 | +59.6 | +214.7 | +68.3 | not needed | CLEAR |
| quarters | 9 | game | (-390, 120) 0 | quarters | left | +656.7 | +598.8 | +412.7 | +287.8 | none | none | not needed | CLEAR |
| quarters | 10 | game | (400, 110) 0 | quarters | right | +32.4 | +193.2 | -21.1 | +6.6 | -68.7 | +10.2 | none clears | ball in bottle, pushes bottle |
| quarters | 10 | game | (400, 110) 0 | quarters | left | +18.6 | +181.6 | -26.0 | +44.4 | -53.5 | +216.8 | none clears | ball in bottle, pushes bottle |
| quarters | 11 | game | (-260, 120) 0 | quarters | right | +474.2 | +431.9 | +195.8 | +55.8 | +206.1 | +65.1 | not needed | CLEAR |
| quarters | 11 | game | (-260, 120) 0 | quarters | left | +529.7 | +478.8 | +390.7 | +281.8 | +415.7 | +302.1 | not needed | CLEAR |
| quarters | 12 | game | (290, 120) 0 | quarters | right | -22.7 | +128.5 | -26.0 | +9.7 | -60.9 | +2.2 | none clears | ball in bottle, pushes bottle |
| quarters | 12 | game | (290, 120) 0 | quarters | left | +19.8 | +134.2 | -9.5 | +52.8 | +15.6 | +231.7 | none clears | ball in bottle |
| quarters | 13 | game | (190, 110) 0 | quarters | right | +44.5 | +127.2 | +14.7 | +15.6 | +20.3 | +10.9 | not needed | CLEAR |
| quarters | 13 | game | (190, 110) 0 | quarters | left | +102.1 | +153.2 | +67.8 | +81.0 | +101.9 | +244.1 | not needed | CLEAR |
| quarters | 14 | game | (-180, 80) 0 | quarters | right | +402.7 | +379.1 | +178.7 | +49.5 | +188.5 | +57.7 | not needed | CLEAR |
| quarters | 14 | game | (-180, 80) 0 | quarters | left | +458.3 | +424.4 | +353.2 | +262.2 | +382.8 | +288.3 | not needed | CLEAR |
| quarters | 15 | game | (-460, 60) 0 | quarters | right | +683.6 | +642.0 | +204.5 | +59.5 | +213.8 | +68.1 | not needed | CLEAR |
| quarters | 15 | game | (-460, 60) 0 | quarters | left | +732.1 | +682.4 | +412.8 | +287.9 | none | none | not needed | CLEAR |
| quarters | 16 | game | (-380, 30) 0 | quarters | right | +611.1 | +580.5 | +197.2 | +56.8 | +207.4 | +65.8 | not needed | CLEAR |
| quarters | 16 | game | (-380, 30) 0 | quarters | left | +660.6 | +621.2 | +405.5 | +287.4 | +425.2 | none | not needed | CLEAR |
| quarters | 17 | game | (-170, 70) 0 | quarters | right | +395.5 | +376.1 | +175.4 | +48.2 | +185.2 | +56.3 | not needed | CLEAR |
| quarters | 17 | game | (-170, 70) 0 | quarters | left | +450.8 | +420.8 | +346.9 | +258.9 | +377.0 | +285.9 | not needed | CLEAR |
| darts | 1 | game | (220, 150) 0 | dart -20 | right | +15.6 | +86.2 | +5.0 | -1.5 | +11.2 | +2.2 | none clears | ball in glass |
| darts | 1 | game | (220, 150) 0 | dart -20 | left | +76.5 | +113.0 | +43.7 | +52.7 | +76.5 | +109.8 | not needed | CLEAR |
| darts | 1 | game | (220, 150) 0 | dart +0 | right | -2.7 | +85.6 | -11.5 | -2.1 | -7.1 | -0.6 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 1 | game | (220, 150) 0 | dart +0 | left | +57.9 | +107.6 | +24.7 | +44.2 | +57.9 | +101.8 | not needed | CLEAR |
| darts | 1 | game | (220, 150) 0 | dart +20 | right | -20.2 | +87.3 | -11.5 | -1.0 | -24.9 | -3.3 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 1 | game | (220, 150) 0 | dart +20 | left | +39.7 | +104.1 | +6.0 | +37.6 | +39.7 | +220.3 | none clears | CLEAR |
| darts | 2 | game | (190, 140) 0 | dart -20 | right | +47.3 | +101.2 | +31.1 | +15.7 | +36.7 | +26.1 | not needed; lifted 10; lifted 20 | CLEAR |
| darts | 2 | game | (190, 140) 0 | dart -20 | left | +108.0 | +133.2 | +74.6 | +72.0 | +108.0 | +131.6 | not needed | CLEAR |
| darts | 2 | game | (190, 140) 0 | dart +0 | right | +28.9 | +97.3 | +14.2 | +14.7 | +20.5 | +27.9 | lifted 10; lifted 20; lifted 30; not needed | CLEAR |
| darts | 2 | game | (190, 140) 0 | dart +0 | left | +89.3 | +125.5 | +55.7 | +61.7 | +89.3 | +121.9 | not needed | CLEAR |
| darts | 2 | game | (190, 140) 0 | dart +20 | right | +10.9 | +95.6 | -3.3 | +2.2 | +2.7 | -1.0 | none clears | ball in bottle, pushes glass |
| darts | 2 | game | (190, 140) 0 | dart +20 | left | +70.9 | +119.4 | +37.1 | +52.6 | +70.9 | +113.4 | not needed | CLEAR |
| darts | 2 | trial | (250, 150) 165 | dart -20 | right | -46.4 | +88.9 | -12.0 | +1.6 | -51.5 | -5.9 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 2 | trial | (250, 150) 165 | dart -20 | left | +11.7 | +97.9 | -9.5 | +30.5 | +11.7 | +215.6 | none clears | ball in bottle |
| darts | 2 | trial | (250, 150) 165 | dart +0 | right | -28.4 | +89.0 | -11.5 | +0.4 | -33.8 | -4.6 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 2 | trial | (250, 150) 165 | dart +0 | left | +30.9 | +103.2 | -3.1 | +35.2 | +30.9 | +218.6 | none clears | ball in bottle |
| darts | 2 | trial | (250, 150) 165 | dart +20 | right | -9.4 | +91.4 | -11.5 | +0.2 | -15.1 | -3.0 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 2 | trial | (250, 150) 165 | dart +20 | left | +50.3 | +110.5 | +16.4 | +42.7 | +50.3 | +221.5 | not needed | CLEAR |
| darts | 3 | game | (250, 150) 165 | dart -20 | right | -46.4 | +88.9 | -12.0 | +1.6 | -51.5 | -5.9 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 3 | game | (250, 150) 165 | dart -20 | left | +11.7 | +97.9 | -9.5 | +30.5 | +11.7 | +215.6 | none clears | ball in bottle |
| darts | 3 | game | (250, 150) 165 | dart +0 | right | -28.4 | +89.0 | -11.5 | +0.4 | -33.8 | -4.6 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 3 | game | (250, 150) 165 | dart +0 | left | +30.9 | +103.2 | -3.1 | +35.2 | +30.9 | +218.6 | none clears | ball in bottle |
| darts | 3 | game | (250, 150) 165 | dart +20 | right | -9.4 | +91.4 | -11.5 | +0.2 | -15.1 | -3.0 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 3 | game | (250, 150) 165 | dart +20 | left | +50.3 | +110.5 | +16.4 | +42.7 | +50.3 | +221.5 | not needed | CLEAR |
| darts | 3 | trial | (240, 150) 0 | dart -20 | right | -2.7 | +85.6 | -11.5 | -2.1 | -7.1 | -0.6 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 3 | trial | (240, 150) 0 | dart -20 | left | +57.9 | +107.6 | +24.7 | +44.2 | +57.9 | +101.8 | not needed | CLEAR |
| darts | 3 | trial | (240, 150) 0 | dart +0 | right | -20.2 | +87.3 | -11.5 | -1.0 | -24.9 | -3.3 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 3 | trial | (240, 150) 0 | dart +0 | left | +39.7 | +104.1 | +6.0 | +37.6 | +39.7 | +220.3 | none clears | CLEAR |
| darts | 3 | trial | (240, 150) 0 | dart +20 | right | -36.0 | +91.2 | -12.0 | +2.0 | -42.7 | -5.8 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 3 | trial | (240, 150) 0 | dart +20 | left | +22.2 | +102.8 | -9.5 | +33.5 | +22.2 | +216.8 | none clears | ball in bottle |
| darts | 4 | game | (240, 150) 0 | dart -20 | right | -2.7 | +85.6 | -11.5 | -2.1 | -7.1 | -0.6 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 4 | game | (240, 150) 0 | dart -20 | left | +57.9 | +107.6 | +24.7 | +44.2 | +57.9 | +101.8 | not needed | CLEAR |
| darts | 4 | game | (240, 150) 0 | dart +0 | right | -20.2 | +87.3 | -11.5 | -1.0 | -24.9 | -3.3 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 4 | game | (240, 150) 0 | dart +0 | left | +39.7 | +104.1 | +6.0 | +37.6 | +39.7 | +220.3 | none clears | CLEAR |
| darts | 4 | game | (240, 150) 0 | dart +20 | right | -36.0 | +91.2 | -12.0 | +2.0 | -42.7 | -5.8 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 4 | game | (240, 150) 0 | dart +20 | left | +22.2 | +102.8 | -9.5 | +33.5 | +22.2 | +216.8 | none clears | ball in bottle |
| darts | 4 | trial | (180, 140) 0 | dart -20 | right | +56.7 | +103.8 | +39.6 | +14.4 | +44.8 | +18.6 | not needed; lifted 10 | CLEAR |
| darts | 4 | trial | (180, 140) 0 | dart -20 | left | +117.4 | +137.7 | +84.1 | +77.5 | +117.4 | +136.4 | not needed | CLEAR |
| darts | 4 | trial | (180, 140) 0 | dart +0 | right | +38.0 | +99.0 | +22.7 | +14.4 | +28.6 | +24.7 | not needed; lifted 10; lifted 30 | CLEAR |
| darts | 4 | trial | (180, 140) 0 | dart +0 | left | +98.6 | +129.2 | +65.2 | +66.7 | +98.6 | +126.6 | not needed | CLEAR |
| darts | 4 | trial | (180, 140) 0 | dart +20 | right | +19.8 | +96.2 | +5.6 | +3.1 | +11.3 | +0.4 | lifted 10; none clears; not needed | CLEAR |
| darts | 4 | trial | (180, 140) 0 | dart +20 | left | +80.1 | +122.2 | +46.4 | +57.0 | +80.1 | +117.9 | not needed | CLEAR |
| darts | 5 | game | (170, 50) 0 | dart -20 | right | +114.6 | +193.9 | +40.8 | +14.6 | +46.8 | +8.0 | not needed | CLEAR |
| darts | 5 | game | (170, 50) 0 | dart -20 | left | +167.5 | +221.8 | +122.2 | +114.0 | +156.6 | +228.7 | not needed | CLEAR |
| darts | 5 | game | (170, 50) 0 | dart +0 | right | +100.3 | +189.7 | +27.6 | +16.6 | +34.8 | +18.5 | not needed; lifted 10 | CLEAR |
| darts | 5 | game | (170, 50) 0 | dart +0 | left | +152.0 | +215.1 | +106.2 | +104.8 | +140.8 | +225.2 | not needed | CLEAR |
| darts | 5 | game | (170, 50) 0 | dart +20 | right | +87.1 | +187.0 | +14.4 | +15.5 | +20.3 | +15.4 | not needed; lifted 10 | CLEAR |
| darts | 5 | game | (170, 50) 0 | dart +20 | left | +137.2 | +209.7 | +90.4 | +96.1 | +125.0 | +240.6 | not needed | CLEAR |
| darts | 6 | game | (160, 50) 0 | dart -20 | right | +122.1 | +196.5 | +47.4 | +15.1 | +52.8 | +9.3 | not needed | CLEAR |
| darts | 6 | game | (160, 50) 0 | dart -20 | left | +175.5 | +225.5 | +130.3 | +118.7 | +164.6 | +230.5 | not needed | CLEAR |
| darts | 6 | game | (160, 50) 0 | dart +0 | right | +107.3 | +191.6 | +34.2 | +14.2 | +40.8 | +6.6 | not needed | CLEAR |
| darts | 6 | game | (160, 50) 0 | dart +0 | left | +159.7 | +218.3 | +114.2 | +109.3 | +148.7 | +227.0 | not needed | CLEAR |
| darts | 6 | game | (160, 50) 0 | dart +20 | right | +93.5 | +188.2 | +21.0 | +16.0 | +28.9 | +16.9 | not needed; lifted 10 | CLEAR |
| darts | 6 | game | (160, 50) 0 | dart +20 | left | +144.5 | +212.3 | +98.2 | +100.4 | +132.9 | +241.9 | not needed | CLEAR |
| darts | 7 | game | (160, 60) 165 | dart -20 | right | +82.6 | +173.2 | +22.2 | +16.8 | +27.9 | +18.2 | not needed; lifted 10 | CLEAR |
| darts | 7 | game | (160, 60) 165 | dart -20 | left | +135.5 | +198.2 | +94.0 | +95.4 | +128.2 | +224.6 | not needed | CLEAR |
| darts | 7 | game | (160, 60) 165 | dart +0 | right | +100.3 | +181.8 | +34.8 | +17.7 | +42.1 | +20.8 | not needed; lifted 10 | CLEAR |
| darts | 7 | game | (160, 60) 165 | dart +0 | left | +153.7 | +209.1 | +111.2 | +106.0 | +145.4 | +227.6 | not needed | CLEAR |
| darts | 7 | game | (160, 60) 165 | dart +20 | right | +118.4 | +191.6 | +47.1 | +15.0 | +53.0 | +9.8 | not needed | CLEAR |
| darts | 7 | game | (160, 60) 165 | dart +20 | left | +172.2 | +220.9 | +128.4 | +116.9 | +163.1 | +230.7 | not needed | CLEAR |
| darts | 8 | game | (-180, 40) 0 | dart -20 | right | +433.2 | +418.3 | +176.3 | +48.7 | +185.6 | +56.5 | not needed | CLEAR |
| darts | 8 | game | (-180, 40) 0 | dart -20 | left | +486.7 | +461.1 | +356.1 | +264.8 | +385.1 | +289.3 | not needed | CLEAR |
| darts | 8 | game | (-180, 40) 0 | dart +0 | right | +413.9 | +401.7 | +172.7 | +47.0 | +182.2 | +55.0 | not needed | CLEAR |
| darts | 8 | game | (-180, 40) 0 | dart +0 | left | +467.8 | +444.5 | +347.5 | +259.4 | +377.1 | +285.8 | not needed | CLEAR |
| darts | 8 | game | (-180, 40) 0 | dart +20 | right | +394.8 | +385.5 | +168.8 | +45.4 | +177.0 | +52.1 | not needed | CLEAR |
| darts | 8 | game | (-180, 40) 0 | dart +20 | left | +448.9 | +428.2 | +337.9 | +253.9 | +368.5 | +282.4 | not needed | CLEAR |
| darts | 9 | game | (-350, 150) 45 | dart -20 | right | +574.4 | +516.0 | +207.1 | +60.4 | +216.5 | +68.7 | not needed | CLEAR |
| darts | 9 | game | (-350, 150) 45 | dart -20 | left | +628.6 | +562.9 | +412.7 | +287.8 | none | none | not needed | CLEAR |
| darts | 9 | game | (-350, 150) 45 | dart +0 | right | +561.2 | +506.5 | +205.2 | +59.6 | +215.0 | +68.4 | not needed | CLEAR |
| darts | 9 | game | (-350, 150) 45 | dart +0 | left | +615.4 | +553.0 | +412.6 | +287.7 | none | none | not needed | CLEAR |
| darts | 9 | game | (-350, 150) 45 | dart +20 | right | +548.3 | +497.5 | +203.3 | +58.9 | +213.8 | +68.0 | not needed | CLEAR |
| darts | 9 | game | (-350, 150) 45 | dart +20 | left | +602.4 | +543.7 | +409.9 | +287.7 | +427.8 | none | not needed | CLEAR |
| darts | 10 | game | (360, 150) 135 | dart -20 | right | -15.1 | +137.1 | -12.0 | +4.6 | -65.9 | +1.7 | none clears | ball in bottle, pushes bottle |
| darts | 10 | game | (360, 150) 135 | dart -20 | left | -40.9 | +122.2 | -26.0 | +10.7 | -68.2 | +223.6 | none clears | ball in bottle, pushes bottle |
| darts | 10 | game | (360, 150) 135 | dart +0 | right | -22.1 | +137.8 | -12.0 | +4.7 | -86.7 | +1.5 | none clears | ball in bottle, pushes bottle |
| darts | 10 | game | (360, 150) 135 | dart +0 | left | -30.6 | +127.2 | -26.0 | +16.7 | -50.9 | +224.5 | none clears | ball in bottle, pushes bottle |
| darts | 10 | game | (360, 150) 135 | dart +20 | right | -23.6 | +140.3 | -26.0 | +4.8 | -78.4 | +0.3 | none clears | ball in bottle, pushes bottle |
| darts | 10 | game | (360, 150) 135 | dart +20 | left | -16.3 | +133.7 | -13.0 | +22.9 | -33.3 | +225.4 | none clears | ball in bottle, pushes bottle |
| darts | 11 | game | (-210, 150) 45 | dart -20 | right | +433.2 | +381.3 | +197.2 | +56.4 | +208.0 | +65.8 | not needed | CLEAR |
| darts | 11 | game | (-210, 150) 45 | dart -20 | left | +491.1 | +431.3 | +386.6 | +278.7 | +412.5 | +301.0 | not needed | CLEAR |
| darts | 11 | game | (-210, 150) 45 | dart +0 | right | +420.3 | +373.4 | +193.6 | +55.1 | +204.1 | +64.5 | not needed | CLEAR |
| darts | 11 | game | (-210, 150) 45 | dart +0 | left | +478.0 | +422.7 | +378.4 | +274.6 | +406.0 | +298.1 | not needed | CLEAR |
| darts | 11 | game | (-210, 150) 45 | dart +20 | right | +407.8 | +366.1 | +190.0 | +53.9 | +200.5 | +63.3 | not needed | CLEAR |
| darts | 11 | game | (-210, 150) 45 | dart +20 | left | +465.3 | +414.8 | +370.1 | +269.9 | +398.3 | +294.7 | not needed | CLEAR |
| darts | 12 | game | (220, 140) 120 | dart -20 | right | -15.0 | +78.9 | -11.5 | -4.4 | -17.3 | -0.6 | none clears | ball in bottle, ball in glass, pushes bottle, pushes glass |
| darts | 12 | game | (220, 140) 120 | dart -20 | left | +45.9 | +98.5 | +13.5 | +37.6 | +45.9 | +92.3 | none clears | CLEAR |
| darts | 12 | game | (220, 140) 120 | dart +0 | right | +2.3 | +95.6 | -11.5 | +2.0 | -5.8 | -2.5 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 12 | game | (220, 140) 120 | dart +0 | left | +61.9 | +117.1 | +28.0 | +48.6 | +61.9 | +109.2 | not needed | CLEAR |
| darts | 12 | game | (220, 140) 120 | dart +20 | right | +20.6 | +113.0 | -1.8 | +8.4 | +3.9 | -4.1 | not needed; none clears | ball in bottle, pushes glass |
| darts | 12 | game | (220, 140) 120 | dart +20 | left | +78.7 | +135.8 | +44.5 | +60.9 | +78.7 | +223.4 | not needed | CLEAR |
| darts | 13 | game | (-420, 50) 120 | dart -20 | right | +632.6 | +592.4 | +202.1 | +58.5 | +212.5 | +67.7 | not needed | CLEAR |
| darts | 13 | game | (-420, 50) 120 | dart -20 | left | +682.6 | +634.1 | +412.6 | +287.8 | +428.3 | none | not needed | CLEAR |
| darts | 13 | game | (-420, 50) 120 | dart +0 | right | +645.9 | +608.6 | +201.4 | +58.3 | +211.9 | +67.6 | not needed | CLEAR |
| darts | 13 | game | (-420, 50) 120 | dart +0 | left | +695.2 | +649.4 | +412.4 | +287.8 | +428.3 | none | not needed | CLEAR |
| darts | 13 | game | (-420, 50) 120 | dart +20 | right | +659.6 | +624.9 | +200.6 | +58.0 | +211.3 | +67.4 | not needed | CLEAR |
| darts | 13 | game | (-420, 50) 120 | dart +20 | left | +708.0 | +664.9 | +412.1 | +287.8 | +428.2 | none | not needed | CLEAR |
| darts | 14 | game | (420, 50) 60 | dart -20 | right | +68.5 | +232.0 | -26.0 | +1.9 | -69.7 | -15.7 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 14 | game | (420, 50) 60 | dart -20 | left | +61.4 | +223.3 | -26.0 | +44.4 | -37.8 | +212.9 | none clears | ball in bottle, pushes bottle |
| darts | 14 | game | (420, 50) 60 | dart +0 | right | +87.9 | +251.6 | -26.0 | +1.0 | -81.7 | -19.3 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 14 | game | (420, 50) 60 | dart +0 | left | +81.1 | +243.2 | -26.0 | +50.3 | -31.4 | +210.6 | none clears | ball in bottle, pushes bottle |
| darts | 14 | game | (420, 50) 60 | dart +20 | right | +107.3 | +271.2 | -26.0 | +0.8 | -65.7 | -1.2 | none clears | ball in bottle, pushes bottle, pushes glass |
| darts | 14 | game | (420, 50) 60 | dart +20 | left | +100.8 | +263.1 | -26.0 | +54.0 | -32.9 | +208.3 | not needed; none clears | ball in bottle, pushes bottle |
| darts | 15 | game | (-170, 40) 0 | dart -20 | right | +423.6 | +410.0 | +174.5 | +47.9 | +183.9 | +55.8 | not needed | CLEAR |
| darts | 15 | game | (-170, 40) 0 | dart -20 | left | +477.2 | +452.8 | +351.9 | +262.2 | +381.4 | +287.6 | not needed | CLEAR |
| darts | 15 | game | (-170, 40) 0 | dart +0 | right | +404.4 | +393.6 | +170.9 | +46.2 | +179.2 | +54.3 | not needed | CLEAR |
| darts | 15 | game | (-170, 40) 0 | dart +0 | left | +458.3 | +436.3 | +342.7 | +256.7 | +372.8 | +284.1 | not needed | CLEAR |
| darts | 15 | game | (-170, 40) 0 | dart +20 | right | +385.2 | +377.5 | +166.4 | +44.6 | +174.8 | +50.9 | not needed | CLEAR |
| darts | 15 | game | (-170, 40) 0 | dart +20 | left | +439.5 | +420.1 | +333.0 | +250.7 | +364.2 | +280.6 | not needed | CLEAR |

## The dice and the bottle rocket, the list of ad2d9f1e (src/scenes/table/serve-places.json). By sum, 10:39 MT
The same sum as above (TABLE_PLACES_SUMS_2.py): the pinch from over, from rest, six draws, the read ahead as
the source does it. Two dice of one order lie 24 mm apart along the order's own x (bought.ts 51, 238-242; the
other die reckoned as a standing thing of radius 8, 16 high). The same misses and limits stand.

| order | of | right pinch not CLEAR at | left pinch not CLEAR at | neither hand at |
|---|---|---|---|---|
| dice | 20 | 4, 8, 10, 11, 15, 19, 20 | 11, 15, 19, 20 | 11, 15, 19, 20 |
| bottle rocket | 8 | 6 | 6 | 6 |

First places: dice (180, 90) turn 120, both dice CLEAR for both hands (right least +17.5 from the bottle and
+14.2 from the glass; left +75.4 and +81.9). Bottle rocket (180, 150) turn 90, CLEAR for both hands (right
+22.6 and +20.7; left +62.9 and +79.4).

| order | # | list | place, turn | thing | hand | grip to bottle round | to glass round | least ball: bottle | glass | push on the first reach: bottle | glass | the read ahead, over 6 draws | reads |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| dice | 1 | ad2d9f1e | (180, 90) 120 | die -12 | right | +53.6 | +137.3 | +17.5 | +18.7 | +24.1 | +10.1 | not needed; lifted 10 | CLEAR |
| dice | 1 | ad2d9f1e | (180, 90) 120 | die -12 | left | +110.3 | +163.3 | +75.4 | +81.9 | +109.8 | +226.0 | not needed | CLEAR |
| dice | 1 | ad2d9f1e | (180, 90) 120 | die +12 | right | +76.4 | +159.8 | +25.9 | +14.2 | +32.7 | +8.7 | not needed | CLEAR |
| dice | 1 | ad2d9f1e | (180, 90) 120 | die +12 | left | +131.3 | +186.4 | +93.5 | +95.0 | +127.6 | +226.6 | not needed | CLEAR |
| dice | 2 | ad2d9f1e | (170, 90) 90 | die -12 | right | +65.6 | +138.4 | +29.7 | +14.4 | +35.7 | +12.2 | not needed | CLEAR |
| dice | 2 | ad2d9f1e | (170, 90) 90 | die -12 | left | +123.2 | +167.2 | +88.6 | +88.7 | +122.7 | +228.9 | not needed | CLEAR |
| dice | 2 | ad2d9f1e | (170, 90) 90 | die +12 | right | +80.6 | +162.1 | +28.7 | +14.4 | +35.1 | +9.0 | not needed | CLEAR |
| dice | 2 | ad2d9f1e | (170, 90) 90 | die +12 | left | +135.5 | +189.2 | +97.3 | +97.3 | +131.5 | +227.1 | not needed | CLEAR |
| dice | 3 | ad2d9f1e | (-170, 50) 90 | die -12 | right | +397.7 | +380.7 | +174.2 | +47.6 | +182.9 | +55.8 | not needed | CLEAR |
| dice | 3 | ad2d9f1e | (-170, 50) 90 | die -12 | left | +452.7 | +424.8 | +345.7 | +258.1 | +375.9 | +285.4 | not needed | CLEAR |
| dice | 3 | ad2d9f1e | (-170, 50) 90 | die +12 | right | +405.0 | +394.8 | +170.6 | +46.2 | +178.9 | +54.2 | not needed | CLEAR |
| dice | 3 | ad2d9f1e | (-170, 50) 90 | die +12 | left | +458.9 | +437.4 | +342.4 | +256.8 | +372.5 | +284.0 | not needed | CLEAR |
| dice | 4 | ad2d9f1e | (250, 100) 30 | die -12 | right | +11.4 | +130.8 | -11.5 | +12.3 | -17.8 | +4.9 | none clears | ball in bottle, pushes bottle |
| dice | 4 | ad2d9f1e | (250, 100) 30 | die -12 | left | +64.0 | +147.1 | +28.3 | +59.4 | +62.4 | +237.4 | not needed | CLEAR |
| dice | 4 | ad2d9f1e | (250, 100) 30 | die +12 | right | +11.4 | +145.6 | -25.7 | +9.8 | -33.1 | +1.0 | none clears | ball in bottle, pushes bottle |
| dice | 4 | ad2d9f1e | (250, 100) 30 | die +12 | left | +57.9 | +157.9 | +17.6 | +58.8 | +51.7 | +234.0 | not needed | CLEAR |
| dice | 5 | ad2d9f1e | (170, 10) 90 | die -12 | right | +121.9 | +217.5 | +26.9 | +16.1 | +32.6 | +16.5 | not needed; lifted 10 | CLEAR |
| dice | 5 | ad2d9f1e | (170, 10) 90 | die -12 | left | +170.4 | +241.4 | +113.9 | +113.7 | +148.2 | +241.7 | not needed | CLEAR |
| dice | 5 | ad2d9f1e | (170, 10) 90 | die +12 | right | +141.5 | +241.3 | +26.2 | +15.6 | +32.8 | +14.2 | not needed; lifted 10 | CLEAR |
| dice | 5 | ad2d9f1e | (170, 10) 90 | die +12 | left | +187.3 | +264.1 | +119.4 | +119.9 | +154.5 | +240.3 | not needed | CLEAR |
| dice | 6 | ad2d9f1e | (-170, -10) 0 | die -12 | right | +433.8 | +434.5 | +165.9 | +44.7 | +175.0 | +52.0 | not needed | CLEAR |
| dice | 6 | ad2d9f1e | (-170, -10) 0 | die -12 | left | +485.2 | +474.2 | +341.7 | +258.0 | +371.7 | +283.3 | not needed | CLEAR |
| dice | 6 | ad2d9f1e | (-170, -10) 0 | die +12 | right | +411.6 | +416.2 | +160.9 | +42.7 | +168.3 | +48.1 | not needed | CLEAR |
| dice | 6 | ad2d9f1e | (-170, -10) 0 | die +12 | left | +463.2 | +455.7 | +330.9 | +251.3 | +361.2 | +279.1 | not needed | CLEAR |
| dice | 7 | ad2d9f1e | (-220, 100) 75 | die -12 | right | +438.7 | +401.7 | +190.1 | +53.8 | +200.4 | +63.2 | not needed | CLEAR |
| dice | 7 | ad2d9f1e | (-220, 100) 75 | die -12 | left | +494.8 | +448.6 | +376.9 | +274.7 | +404.0 | +297.9 | not needed | CLEAR |
| dice | 7 | ad2d9f1e | (-220, 100) 75 | die +12 | right | +437.0 | +407.0 | +186.3 | +52.4 | +196.5 | +60.9 | not needed | CLEAR |
| dice | 7 | ad2d9f1e | (-220, 100) 75 | die +12 | left | +492.3 | +452.6 | +370.5 | +271.7 | +398.6 | +295.2 | not needed | CLEAR |
| dice | 8 | ad2d9f1e | (220, 80) 30 | die -12 | right | +46.3 | +149.7 | +0.1 | +13.3 | +6.4 | +5.3 | not needed; none clears | CLEAR |
| dice | 8 | ad2d9f1e | (220, 80) 30 | die -12 | left | +99.4 | +171.0 | +61.7 | +77.8 | +95.9 | +240.1 | not needed | CLEAR |
| dice | 8 | ad2d9f1e | (220, 80) 30 | die +12 | right | +43.6 | +161.9 | -11.5 | +12.4 | -8.6 | +1.3 | none clears | ball in bottle, pushes bottle |
| dice | 8 | ad2d9f1e | (220, 80) 30 | die +12 | left | +92.3 | +179.3 | +50.1 | +74.1 | +84.4 | +236.7 | not needed | CLEAR |
| dice | 9 | ad2d9f1e | (190, 40) 90 | die -12 | right | +85.5 | +185.0 | +14.6 | +16.2 | +20.3 | +15.5 | not needed; lifted 10 | CLEAR |
| dice | 9 | ad2d9f1e | (190, 40) 90 | die -12 | left | +135.8 | +207.8 | +89.6 | +97.2 | +124.5 | +240.7 | not needed | CLEAR |
| dice | 9 | ad2d9f1e | (190, 40) 90 | die +12 | right | +105.0 | +208.9 | +14.7 | +15.3 | +20.7 | +13.7 | not needed; lifted 10 | CLEAR |
| dice | 9 | ad2d9f1e | (190, 40) 90 | die +12 | left | +152.4 | +230.7 | +96.8 | +103.8 | +132.0 | +239.4 | not needed | CLEAR |
| dice | 10 | ad2d9f1e | (190, -10) 90 | die -12 | right | +127.1 | +234.9 | +13.9 | +11.2 | +22.3 | -3.2 | not needed; none clears | pushes glass |
| dice | 10 | ad2d9f1e | (190, -10) 90 | die -12 | left | +171.6 | +255.6 | +103.7 | +111.2 | +137.8 | +237.9 | not needed | CLEAR |
| dice | 10 | ad2d9f1e | (190, -10) 90 | die +12 | right | +148.3 | +258.8 | +14.8 | +14.5 | +20.4 | +10.3 | not needed; lifted 10 | CLEAR |
| dice | 10 | ad2d9f1e | (190, -10) 90 | die +12 | left | +190.2 | +278.8 | +109.6 | +116.6 | +143.7 | +236.6 | not needed | CLEAR |
| dice | 11 | ad2d9f1e | (290, 90) 105 | die -12 | right | -4.7 | +146.7 | -26.0 | +7.4 | -58.7 | -1.0 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 11 | ad2d9f1e | (290, 90) 105 | die -12 | left | +33.1 | +152.6 | -9.5 | +51.0 | +23.0 | +230.2 | none clears | ball in bottle |
| dice | 11 | ad2d9f1e | (290, 90) 105 | die +12 | right | +19.2 | +166.8 | -26.0 | +8.0 | -49.2 | -4.0 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 11 | ad2d9f1e | (290, 90) 105 | die +12 | left | +55.9 | +174.6 | +5.1 | +58.5 | +38.9 | +229.6 | not needed; none clears | CLEAR |
| dice | 12 | ad2d9f1e | (140, 80) 90 | die -12 | right | +96.5 | +156.0 | +50.7 | +16.2 | +56.4 | +14.6 | not needed | CLEAR |
| dice | 12 | ad2d9f1e | (140, 80) 90 | die -12 | left | +154.0 | +188.3 | +118.5 | +107.5 | +152.6 | +233.4 | not needed | CLEAR |
| dice | 12 | ad2d9f1e | (140, 80) 90 | die +12 | right | +110.5 | +179.1 | +48.5 | +16.0 | +55.1 | +11.5 | not needed | CLEAR |
| dice | 12 | ad2d9f1e | (140, 80) 90 | die +12 | left | +165.7 | +209.4 | +125.7 | +114.6 | +159.8 | +231.7 | not needed | CLEAR |
| dice | 13 | ad2d9f1e | (140, 30) 90 | die -12 | right | +127.5 | +204.2 | +46.8 | +16.1 | +52.1 | +8.3 | not needed | CLEAR |
| dice | 13 | ad2d9f1e | (140, 30) 90 | die -12 | left | +180.1 | +232.7 | +132.0 | +121.9 | +166.2 | +246.7 | not needed | CLEAR |
| dice | 13 | ad2d9f1e | (140, 30) 90 | die +12 | right | +144.7 | +227.5 | +44.7 | +15.0 | +51.3 | +5.5 | not needed | CLEAR |
| dice | 13 | ad2d9f1e | (140, 30) 90 | die +12 | left | +194.8 | +254.5 | +137.3 | +127.8 | +171.5 | +245.4 | not needed | CLEAR |
| dice | 14 | ad2d9f1e | (-400, 100) 120 | die -12 | right | +609.7 | +561.5 | +204.6 | +59.4 | +214.3 | +68.2 | not needed | CLEAR |
| dice | 14 | ad2d9f1e | (-400, 100) 120 | die -12 | left | +661.5 | +605.4 | +412.7 | +287.8 | none | none | not needed | CLEAR |
| dice | 14 | ad2d9f1e | (-400, 100) 120 | die +12 | right | +624.8 | +580.2 | +203.6 | +59.1 | +213.6 | +68.0 | not needed | CLEAR |
| dice | 14 | ad2d9f1e | (-400, 100) 120 | die +12 | left | +675.6 | +623.0 | +412.7 | +287.8 | none | none | not needed | CLEAR |
| dice | 15 | ad2d9f1e | (410, 90) 75 | die -12 | right | +42.8 | +203.9 | -23.1 | +4.6 | -74.6 | -10.4 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 15 | ad2d9f1e | (410, 90) 75 | die -12 | left | +29.1 | +192.4 | -26.0 | +38.3 | -45.3 | +215.4 | none clears | ball in bottle, pushes bottle |
| dice | 15 | ad2d9f1e | (410, 90) 75 | die +12 | right | +62.7 | +225.3 | -26.0 | +2.9 | -73.2 | -14.1 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 15 | ad2d9f1e | (410, 90) 75 | die +12 | left | +52.5 | +215.3 | -26.0 | +45.4 | -44.4 | +213.2 | none clears | ball in bottle, pushes bottle |
| dice | 16 | ad2d9f1e | (-430, 20) 15 | die -12 | right | +673.2 | +639.6 | +200.6 | +58.0 | +211.2 | +67.4 | not needed | CLEAR |
| dice | 16 | ad2d9f1e | (-430, 20) 15 | die -12 | left | +721.0 | +679.0 | +412.4 | +287.8 | +428.2 | none | not needed | CLEAR |
| dice | 16 | ad2d9f1e | (-430, 20) 15 | die +12 | right | +652.0 | +621.2 | +198.7 | +57.3 | +208.6 | +66.3 | not needed | CLEAR |
| dice | 16 | ad2d9f1e | (-430, 20) 15 | die +12 | left | +700.1 | +660.7 | +409.5 | +287.7 | +427.2 | none | not needed | CLEAR |
| dice | 17 | ad2d9f1e | (-310, 110) 120 | die -12 | right | +518.2 | +472.8 | +199.6 | +57.8 | +210.2 | +66.8 | not needed | CLEAR |
| dice | 17 | ad2d9f1e | (-310, 110) 120 | die -12 | left | +572.7 | +519.0 | +402.3 | +286.4 | +423.8 | none | not needed | CLEAR |
| dice | 17 | ad2d9f1e | (-310, 110) 120 | die +12 | right | +533.3 | +492.1 | +198.5 | +57.4 | +209.2 | +66.4 | not needed | CLEAR |
| dice | 17 | ad2d9f1e | (-310, 110) 120 | die +12 | left | +586.8 | +537.0 | +402.1 | +286.4 | +423.5 | none | not needed | CLEAR |
| dice | 18 | ad2d9f1e | (-230, 100) 150 | die -12 | right | +436.2 | +401.0 | +188.9 | +53.4 | +199.2 | +62.8 | not needed | CLEAR |
| dice | 18 | ad2d9f1e | (-230, 100) 150 | die -12 | left | +492.1 | +447.7 | +374.5 | +273.5 | +402.0 | +297.1 | not needed | CLEAR |
| dice | 18 | ad2d9f1e | (-230, 100) 150 | die +12 | right | +459.1 | +425.3 | +189.9 | +53.7 | +200.1 | +63.1 | not needed | CLEAR |
| dice | 18 | ad2d9f1e | (-230, 100) 150 | die +12 | left | +514.2 | +471.0 | +380.1 | +276.9 | +406.6 | +299.1 | not needed | CLEAR |
| dice | 19 | ad2d9f1e | (400, 10) 165 | die -12 | right | +112.8 | +277.1 | -26.0 | +1.9 | -64.6 | -2.7 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 19 | ad2d9f1e | (400, 10) 165 | die -12 | left | +112.6 | +271.9 | -11.5 | +62.9 | -14.1 | +235.8 | not needed; none clears | ball in bottle, pushes bottle |
| dice | 19 | ad2d9f1e | (400, 10) 165 | die +12 | right | +107.6 | +270.9 | -26.0 | +2.2 | -64.5 | -2.1 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 19 | ad2d9f1e | (400, 10) 165 | die +12 | left | +113.1 | +268.3 | -9.5 | +64.4 | +2.4 | +212.2 | not needed; none clears | ball in bottle |
| dice | 20 | ad2d9f1e | (330, 100) 15 | die -12 | right | -5.3 | +154.7 | -26.0 | +6.7 | -78.1 | -3.0 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 20 | ad2d9f1e | (330, 100) 15 | die -12 | left | +21.3 | +155.9 | -9.5 | +47.8 | +5.0 | +227.0 | none clears | ball in bottle |
| dice | 20 | ad2d9f1e | (330, 100) 15 | die +12 | right | +7.2 | +170.6 | -26.0 | +7.2 | -76.1 | -5.9 | none clears | ball in bottle, pushes bottle, pushes glass |
| dice | 20 | ad2d9f1e | (330, 100) 15 | die +12 | left | +22.1 | +168.3 | -10.6 | +44.2 | -9.1 | +223.6 | none clears | ball in bottle, pushes bottle |
| bottle_rocket | 1 | ad2d9f1e | (180, 150) 90 | bottle_rocket | right | +34.4 | +89.1 | +22.6 | +20.7 | +28.2 | +17.7 | not needed | CLEAR |
| bottle_rocket | 1 | ad2d9f1e | (180, 150) 90 | bottle_rocket | left | +95.4 | +120.2 | +62.9 | +79.4 | +95.4 | +247.8 | not needed | CLEAR |
| bottle_rocket | 2 | ad2d9f1e | (200, 140) 105 | bottle_rocket | right | +19.8 | +96.2 | +5.5 | +19.6 | +11.2 | +14.1 | not needed; none clears | CLEAR |
| bottle_rocket | 2 | ad2d9f1e | (200, 140) 105 | bottle_rocket | left | +80.1 | +122.2 | +46.4 | +76.4 | +80.1 | +244.6 | not needed | CLEAR |
| bottle_rocket | 3 | ad2d9f1e | (170, 150) 90 | bottle_rocket | right | +43.9 | +91.4 | +31.4 | +21.3 | +37.4 | +18.8 | not needed | CLEAR |
| bottle_rocket | 3 | ad2d9f1e | (170, 150) 90 | bottle_rocket | left | +105.0 | +124.5 | +72.5 | +83.6 | +105.0 | +249.1 | not needed | CLEAR |
| bottle_rocket | 4 | ad2d9f1e | (170, 130) 90 | bottle_rocket | right | +51.4 | +110.9 | +30.7 | +20.7 | +36.7 | +16.0 | not needed | CLEAR |
| bottle_rocket | 4 | ad2d9f1e | (170, 130) 90 | bottle_rocket | left | +111.4 | +142.1 | +77.5 | +91.6 | +111.4 | +247.9 | not needed | CLEAR |
| bottle_rocket | 5 | ad2d9f1e | (-360, 150) 120 | bottle_rocket | right | +571.2 | +516.1 | +205.8 | +59.8 | +215.3 | +68.4 | not needed | CLEAR |
| bottle_rocket | 5 | ad2d9f1e | (-360, 150) 120 | bottle_rocket | left | +625.2 | +562.5 | +412.7 | +287.8 | none | none | not needed | CLEAR |
| bottle_rocket | 6 | ad2d9f1e | (360, 150) 60 | bottle_rocket | right | -22.1 | +137.8 | -12.0 | +12.2 | -86.8 | +17.6 | none clears | ball in bottle, pushes bottle |
| bottle_rocket | 6 | ad2d9f1e | (360, 150) 60 | bottle_rocket | left | -30.6 | +127.2 | -26.0 | +48.1 | -50.9 | +224.5 | none clears | ball in bottle, pushes bottle |
| bottle_rocket | 7 | ad2d9f1e | (-200, 160) 150 | bottle_rocket | right | +409.3 | +360.1 | +193.7 | +55.2 | +204.2 | +64.6 | not needed | CLEAR |
| bottle_rocket | 7 | ad2d9f1e | (-200, 160) 150 | bottle_rocket | left | +467.5 | +410.2 | +376.1 | +273.7 | +403.6 | +296.9 | not needed | CLEAR |
| bottle_rocket | 8 | ad2d9f1e | (200, 160) 30 | bottle_rocket | right | +12.2 | +76.2 | +4.1 | +13.4 | +10.2 | +17.0 | none clears | CLEAR |
| bottle_rocket | 8 | ad2d9f1e | (200, 160) 30 | bottle_rocket | left | +73.4 | +103.8 | +42.0 | +67.9 | +73.4 | +245.8 | not needed | CLEAR |

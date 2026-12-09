# THE FLARE'S HAZE AND GLARE OVER THE FAR WALL: THE BARS, AS WORDS, BEFORE ANY BUILD

FIRST LINE (the lead's B5294 (3)): THE SHOP'S OWN MEANS REACH 4 ON ROUGH. By forecast (draws by a tool, numbers of
the two shapes changed in the page, no src line changed): the haze's colour at a quarter with the glare at half its
width reads 5.95 on rough and 5.95 on film; the haze and the glare both out 5.54 rough and 5.65 film; both shapes out 9.91 and
10.16. No ruling on the light's share (3.62 of baked level on the bare wall) is asked for.

Written again 1:41 PM MT, Dec 9, 2026, by the clock, after the lead's B5294 (3) (1:14 PM MT) and B5305 (5)
(1:22 PM MT). The first writing (1:08 PM MT, bars H1 to H7, a trial on the haze sheets alone) is struck by this one:
its own table said the haze alone, thinned or left out, does not reach 4. Nothing is built. No line of src is
changed by this file.

## What is measured, and where

The take gag.use.flare.strike, seed 1987, tick 950 (frame 475), 1360 by 765, the view "eyes", on both tiers: the
picture of tests/shop.flareglow.browser.test.ts. Lum is 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px.

- THE DRAW WITH NO FLARE (B5269 (2)): the same tick with shop.flare.glare, shop.flare.pieces, world.light.flare AND
  the light's baked flare level (uFlareLevel of the room's baked materials, 1.558 at this tick) all out. A film
  still renders the scene 16 times and the room sets the level again before each: the tool sets it to 0 before
  EVERY render and counts its sets (16). The light is put out by giving it no layer; MEASURED on rough at 1:37 PM
  MT (farwall2d.mjs, draw L): the same draw with the light's intensity ALSO set to 0 before every render reads the
  same on all four boxes, 0.00 apart (asked because the light's builder read 0.10 between the two on the wall).
- THE FAR WALL: the box (850,120)-(1050,260), 28,341 px. THE CEILING: the box (480,10)-(880,80), 28,471 px.
- THE CLOTH: the ring 25 to 55 px about the burning end (830,555), cloth px alone, as row (c) finds them (4,696 px
  rough, 4,689 film).
- THE STICK'S BOX: 40 px to either side of the burning end and from 20 to 220 px above it, (790,335)-(870,535),
  16,281 px.
- A RISE is the mean Lum of the picture less the mean Lum of the draw with no flare, over the same px.
- THE TWO SHAPES: THE HAZE is the 7 thin sheets of shop.flare.pieces (src/shop/flare3d.ts lines 321 to 335:
  HAZE.sheets 7, each 2.6 m across, facing the eye, from 1.25 to 2.3 m up, FLARE_LOOK.hazeAlpha 0.075, coloured by
  the flare's level). THE GLARE is shop.flare.glare (lines 133 to 141, 263: one soft round spot 3.2 m across at
  the burning end, added to the picture, FLARE_LOOK.glareM 3.2 and glareAlpha 0.2, drawn with no depth test). The
  29 puffs, the pool, the glow, the core and the sparks are the other 44 pieces of shop.flare.pieces.

## Today and the forecasts (MEASURED: `node kit/notes/shop/scratch/fg/farwall2b.mjs b45d9627`, 12:56 to 1:05 PM MT; `node kit/notes/shop/scratch/fg/farwall2c.mjs 1f94f31c`, 1:20 to 1:36 PM MT; `node kit/notes/shop/scratch/fg/farwall2d.mjs 1f94f31c rough`, 1:36 to 1:37 PM MT; Dec 9; the texts beside the tools. The src of b45d9627 and 1f94f31c is the same in every file the picture draws.)

Each cell is rough (film). The film cells of the four lines that said "film to come" at 1:41 PM MT were drawn 1:40 to 1:51 PM MT (`node kit/notes/shop/scratch/fg/farwall2d.mjs 1f94f31c`, exit 0) and are written in at 1:52 PM MT.

| the picture | the far wall | the ceiling | the cloth | the stick's box | cloth over wall | R over 240 in the cloth ring |
|---|---|---|---|---|---|---|
| AS DRAWN TODAY | +34.73 (+34.94) | +22.35 (+22.31) | +54.50 (+55.06) | +54.87 (+55.17) | 1.57 (1.58) | 2,673 of 4,696 (2,881 of 4,689) |
| THE HAZE ALONE CHANGED | | | | | | |
| the haze at half its alpha | +26.57 (+26.72) | +18.34 (+18.28) | +52.34 (+52.97) | +45.43 (+45.70) | 1.97 (1.98) | |
| the haze at a quarter of its alpha | +21.66 (+21.78) | +15.95 (+15.88) | +51.18 (+51.85) | +39.82 (+40.05) | 2.36 (2.38) | |
| the haze out | +16.00 (+16.07) | +13.16 (+13.08) | +49.98 (+50.70) | +33.37 (+33.55) | 3.12 (3.15) | |
| the haze's colour at a quarter, its alpha kept | +14.68 (+14.81) | +13.12 (+13.06) | +47.70 (+48.37) | +35.64 (+35.89) | 3.25 (3.27) | 2,633 (2,838) |
| the haze's colour at an eighth, its alpha kept | +10.62 (+10.73) | +11.32 (+11.25) | +46.48 (+47.17) | +31.74 (+31.97) | 4.38 (4.40) | 2,627 (2,833) |
| the haze's colour at nothing (black smoke), its alpha kept | +6.26 (+6.35) | +9.44 (+9.37) | +45.22 (+45.94) | +27.57 (+27.78) | 7.23 (7.23) | 2,615 (2,827) |
| THE GLARE ALONE CHANGED | | | | | | |
| the glare at half its width (1.6 m) | +29.59 (+29.80) | +19.47 (+19.43) | +54.42 (+54.99) | +53.64 (+53.94) | 1.84 (1.85) | 2,662 (2,874) |
| the glare at a quarter of its width (0.8 m) | +28.12 (+28.33) | +19.47 (+19.43) | +54.14 (+54.71) | +49.64 (+49.95) | 1.93 (1.93) | 2,646 (2,850) |
| the glare out | +28.12 (+28.33) | +19.47 (+19.43) | +47.76 (+48.67) | +42.66 (+43.03) | 1.70 (1.72) | 2,252 (2,518) |
| BOTH CHANGED | | | | | | |
| the haze's colour at a quarter and the glare at half its width | +8.01 (+8.11) | +9.50 (+9.45) | +47.61 (+48.29) | +34.17 (+34.42) | 5.95 (5.95) | 2,629 (2,834) |
| the haze's colour at an eighth and the glare at half its width | +3.66 (+3.75) | +7.56 (+7.50) | +46.38 (+47.09) | +30.23 (+30.47) | 12.66 (12.55) | 2,620 (2,829) |
| the haze out and the glare at half its width | +9.56 (+9.61) | +9.47 (+9.40) | +49.89 (+50.62) | +31.90 (+32.09) | 5.22 (5.27) | 2,681 (2,886) |
| the haze's colour at a quarter and the glare at a quarter of its width | +6.05 (+6.17) | +9.50 (+9.45) | +47.29 (+47.99) | +29.43 (+29.69) | 7.81 (7.78) | 2,606 (2,812) |
| the haze's colour at a quarter and the glare out | +6.05 (+6.17) | +9.50 (+9.45) | +39.92 (+40.97) | +21.12 (+21.45) | 6.59 (6.65) | 2,208 (2,463) |
| the haze out and the glare at a quarter of its width | +7.66 (+7.71) | +9.47 (+9.40) | +49.58 (+50.32) | +27.21 (+27.40) | 6.47 (6.53) | 2,656 (2,863) |
| the haze and the glare out | +7.66 (+7.71) | +9.47 (+9.40) | +42.46 (+43.59) | +18.95 (+19.23) | 5.54 (5.65) | 2,311 (2,561) |
| both shapes out (the light and the baked level kept) | +3.72 (+3.77) | +1.74 (+1.72) | +36.85 (+38.31) | +6.22 (+6.53) | 9.91 (10.16) | 1,709 (1,829) |
| the 29 puffs out (for the stick's box) | +32.52 (+32.75) | +18.18 (+18.16) | +54.38 (+54.91) | +47.87 (+48.23) | 1.67 (1.68) | |

SAID PLAINLY (STATED from the table, rough): of the far wall's +34.73 the haze's own light is about 29.4, the
haze's shade on the wall behind it about 9.0 the other way, the glare 6.6 to 8.6, and what is left with both out
is 7.66 (the light on the wall, the baked level 3.62, and the other 44 pieces). THE HAZE ALONE reaches 4 only as
dark smoke: at a quarter of its colour 3.25, at an eighth 4.38, and there the stick's box (+31.74) is under the
picture's with no haze at all (+33.37). THE GLARE ALONE does not reach 4 at any width (1.70 with it out). BOTH:
the haze's colour at a quarter with the glare at half its width reads 5.95 and keeps the stick's box at +34.17,
over the +33.37 of no haze. At half its width the glare still lays 1.47 on the far wall's box; at a quarter, none. With the haze out
and the glare at half the stick's box reads +31.90 (+32.09): the smoke's quarter of colour is what holds the box
over its floor.
The glare moves 0.84 of the frame's px by 2 levels or more when it is left out (875,816 of 1,040,400, rough).

## Which shapes the ONE trial changes

BOTH: the haze's colour and the glare's width, and nothing else. DEFAULT, the shop's, for the lead to strike:
the haze's colour at a quarter of today's with its alpha kept (the smoke is still there to dim what is behind it;
it stops lighting the room), and the glare 1.6 m across for 3.2 m (it keeps the stick's box and the cloth ring and
leaves the far wall but for 1.47). Two numbers of src/shop/flare3d.ts, FLARE_LOOK: the haze sheets' colour and
glareM. Forecast beside each bar below.

Not chosen, and why (STATED): the haze alone (to reach 4 it must be at an eighth of its colour or darker, and the
stick's box then falls under its floor); the glare alone (never 4); the haze left out (the kit's "Red light and
smoke fill the room", kit/13-SHOP.md line 76, and H5 below).

## The bars

- H1. CLOTH OVER WALL (the lead's number, B5253, B5269 (4)). The cloth's rise is at least 4 times the far wall's
  rise on the draw with no flare above, on both tiers. Today 1.57 and 1.58. FORECAST for the default: 5.95 rough and
  5.95 film.
- H2. THE CEILING IS SAID beside H1 on both tiers, before and after. No bar. Today +22.35 and +22.31. FORECAST
  +9.50 rough and +9.45 film.
- H3. ROWS (b) AND (d) of tests/shop.flareglow.browser.test.ts AS THEY STAND: no number and no word of either
  changes, and each is green on the trial's commit as it is today. Row (c) is the light's (B5269 (3)): its count
  is printed, not asked of the trial (today 2,673 and 2,881; FORECAST 2,629 rough and 2,834 film).
- H4. WHAT MUST NOT CHANGE, 1: THE GLOW ON THE FELT AND THE RIM. With the haze sheets and the glare left out of
  both, the trial's picture is today's picture px for px, on both tiers: 0 px of 1,040,400 differ. So the pool,
  the glow, the core, the sparks, the 29 puffs, world.light.flare and the baked level are not touched, and what
  the flare's sheets read of the glow on the felt and on the rim under those two shapes is the same. What the two
  shapes lay OVER the cloth ring does change, and is said: the ring's rise today +54.50 and +55.06; FORECAST
  +47.61 rough and +48.29 film (the haze's own light on the cloth, 6.8, goes; the glare at half keeps all but
  0.08). UNKNOWN: the
  numbers of the light's own sheets; they are his, and his read of the trial's stills is asked before any naming.
- H5. WHAT MUST NOT CHANGE, 2: THE STICK'S BOX (what the player sees of the smoke near the stick: the plume, the
  puffs that leave the burning end and rise). Two numbers, both in the box (790,335)-(870,535):
  (a) the px the 29 puffs move by 2 levels or more (the trial's picture against the same with the puffs out) are
      no fewer than today's: 5,539 rough, 5,603 film;
  (b) the box's rise is no less than today's picture's with no haze at all: +33.37 rough, +33.55 film. The haze
      may stop lighting the box; the trial may not darken it under that. Today +54.87 and +55.17. FORECAST +34.17
      rough and +34.42 film, 0.80 and 0.87 over the floor. SAID: with the haze out the glare at half would leave
      the box at +31.90 and +32.09, under the floor; the default holds it by the smoke's own quarter of light.
- H6. WHAT MUST NOT CHANGE, 3: 0 PX WITH NO FLARE. A frame of the same take before the strike (tick 60) and a
  frame of a night with the lamp put out by its chain and no flare struck are the same px for px as today's, on
  both tiers: 0 px differ. The trial draws nothing when no flare burns.
- H7. THE SMOKE IS STILL IN THE ROOM (kit/13-SHOP.md line 76). The px of the whole frame the haze moves by 2
  levels or more (the trial's picture against the same with the haze out) are no fewer than half the frame's
  1,040,400 px, on both tiers (DEFAULT, the shop's; the first writing's number). Today 881,562 rough and 889,621
  film (0.847 and 0.855), and under the glare at half 884,546 and 892,855. FORECAST for the default, MEASURED
  (farwall2d.mjs, draw f against draw n): 579,604 rough and 576,608 film, 0.557 and 0.554 of the frame; in the far
  wall's box 22,672 and 23,006 of 28,341 px, the wall's mean Lum 1.56 and 1.50 UNDER the picture with no haze; in
  the stick's box 9,844 and 10,051 of 16,281. THE SHOP'S ERROR, CORRECTED: this file at 1:41 PM MT forecast from
  the wall's mean alone that half the frame would NOT hold; the count says it holds. The haze at an eighth of its
  colour moves fewer px of the frame (536,066 and 536,948, 0.515 and 0.516) and breaks H5 (b); it is not the
  default. The two do not pull against each other on the default, and no ruling between them is asked.
- H8. NOTHING ELSE MOVES. The shop's own group is whole; the drawer's draws and the pieces' count (51 in one
  shape, 1 glare) do not rise; no row of another builder changes.

## The order

ONE trial, on the two numbers, not offered. Rows for H1 (SEEN FAILING on today's picture), and for H3 to H6 and H8
(SEEN HOLDING on today's picture, and H4 seen failing on a scratch change of the pool's alpha so that the row is
known to bite) before the build. Stills from the seat on both tiers, before and after, and one sheet laid by lot,
its key to the lead alone. The headset: UNKNOWN.

## THE TRIAL, BUILT ONCE AND READ (Dec 9, 2026, 2:17 to 2:36 PM MT). Not offered; named to no one.

Order as ruled (B5338 (a)), which strikes the paragraph above where they differ: H1's row SEEN FAILING and H5's two
rows SEEN HOLDING on agent/shop-flare-wall, 1d8e54bfe511dcb2d0f7139816c4b806953a929f
(tests/shop.flarewall.browser.test.ts; 8 rows, 6 passed, the 2 failed are H1 at 1.57 and 1.58; 314.11 s). Then ONE
build on an unpushed scratch branch off it: src/shop/flare3d.ts alone, FLARE_LOOK.glareM 3.2 to 1.6 and one number
FLARE_LOOK.hazeShade 0.25 that multiplies the haze sheets' three colour numbers, their alpha 0.075 kept.

H4, H6, H7 and H8's counts are a TOOL'S reads, not rows: scratch/fg/farwall2e.mjs, `before` on 1d8e54bf and `after`
on the trial, each tier (texts scratch/fg/farwall2e.before.txt and farwall2e.after.txt). H4 and H6 hold the trial
against px kept from before; a row cannot hold them without the px of before beside it. H1 and H5 are rows and
read the same numbers as the tool.

MEASURED, rough (film):
- H1 cloth over wall 5.95 (5.95) against 4: MET. Wall +8.01 (+8.12), cloth +47.61 (+48.29), 4,696 (4,689) cloth px.
- H2 ceiling +9.50 (+9.45); before +22.35 (+22.31).
- H3 rows (b) and (d) of tests/shop.flareglow.browser.test.ts passed on the trial with no word of the file changed
  ((b) greatest step 3.7 against 12; (d) 65.5 against at least 12). Row (c), the light's, fails as before: 2,836 of
  4,696, 0.604 against 0.35 (the tool's ring: 2,629 rough and 2,834 film; before 2,673 and 2,881).
- H4 0 px (0 px) of 1,040,400 differ with the haze and the glare left out of both.
- H5 (a) 5,819 (5,899) px against 5,539 (5,603). (b) +34.17 (+34.43) against +33.37 (+33.55): holds by 0.80 (0.88).
- H6 0 px (0 px) at tick 60; 0 px (0 px) with the lamp out and no flare, tick 600.
- H7 the haze moves 579,604 (576,707) px of 1,040,400, 0.557 (0.554), against 520,200. In the far wall's box 22,672
  (23,011) of 28,341, the wall's mean 1.56 (1.50) under the same with the haze out. Film is 99 px over the forecast.
- H8 85 draws and 179,488 triangles in the still's 1 render (4,769 and 27,445,826 over film's 16), as before to the
  unit; 51 pieces, 1 glare shape. The shop's group on the trial: see NOT-MET.md.
- SAID: the trial moves 959,335 (962,520) px of the frame by 2 levels or more from before.

THE SHEET: sheets/shop_wire_builder/flare_wall_04.png on branch sheets/shop_wire_builder at
2f04e16bc5db8c96e06b4aa87d183e41db007d40, sha256 3b0b3c8cf802f1c7522aafc57b10ac66a79a0ab3f37db2a92f42d3a732a9d4ee;
three groups of two whole frames, one tier shown twice, by lot. To the clerk at 2:36 PM MT. The key is in no repo.
The readers: NOT IN. The look: judged by no one. The headset: UNKNOWN.

## THE READERS, THE SMOKE'S COUNT, AND THE ROW H8 (Dec 9, 2026, 3:10 to 3:40 PM MT)

- TWO SHEETS, four readers. flare_wall_04 (m462, the sheet that asked which is worse; it reads weak): both
  readers named the picture as it stands under the wash in 3 of 3 groups. flare_wall_05 (m464, one null group, no
  printed question): both readers found the null group the same px for px; in the other two groups both named
  the picture as it stands as lying under a pale red veil over the whole picture; on the trial's pictures both
  found smoke in sight (puffs over the flare, a cloud right of the lamp, wisps) with no edge, band or cut-off.
  The keys are with the lead alone and are not here.
- H7 AS WRITTEN DOES NOT HOLD "SMOKE IN SIGHT" (the shop's fault, said in mail 206): it counts px moved by 2
  levels EITHER WAY; on the trial 338,475 px go up and 241,129 go down.
- THE COUNT, by 8 levels of Lum or more, lifted only (MEASURED: `node kit/notes/shop/scratch/fg/smoke.mjs
  rough,film`, 3:26 to 3:35:50 PM MT, exit 0, 9 m 47 s, on 61a002c3 whose flare is as it stands; then
  `python3 kit/notes/shop/scratch/fg/both.py rough` and `film`; the trial's rows from farwall2e's kept draws).
  Cloth = px greener than red in both draws without (92,981 rough, 86,833 film); the far wall's box 28,341 px.

  | what lifts, against the same picture without it | frame rough / film | cloth | far wall's box | the wall's mean Lum |
  |---|---|---|---|---|
  | the room's own smoke, tick 60, before the strike | 119,313 / 119,778 | 3,103 / 3,024 | 5,909 / 5,929 | +5.84 / +5.80 |
  | the room's own smoke, tick 950 | 91,517 / 91,846 | 3,030 / 3,072 | 2,594 / 2,613 | +2.04 / +2.03 |
  | the flare's haze alone, as it stands | 635,409 / 638,605 | 18,494 / 16,338 | 23,537 / 23,592 | +18.73 / +18.86 |
  | the haze and the glare, as it stands | 840,680 / 844,885 | 89,868 / 83,744 | 24,381 / 24,415 | +27.06 / +27.23 |
  | the whole flare, as it stands | 895,401 / 900,474 | 92,926 / 86,745 | 25,392 / 25,376 | +34.73 / +34.94 |
  | the flare's haze alone, the trial | 51,213 / 52,743 | 29 / 29 | 1,675 / 1,682 | -1.56 / -1.50 |
  | the 29 puffs alone, the trial | 33,040 / 32,988 | 0 / 0 | 3,734 / 3,722 | +3.46 / +3.45 |
  | the whole flare, the trial | 517,354 / 513,572 | 75,043 / 71,165 | 11,063 / 11,130 | +8.01 / +8.12 |

  (Mail 206's cloth counts, 104,674 and 29, were on the cloth px of the tick-950 draw alone, 108,601 rough.)
- THE ROW H8 (B5420 (2), B5428 (3)): the puffs lift no fewer px of the frame by 8 levels or more than in the
  pictures in which the two readers of flare_wall_05 found the smoke in sight: 33,040 rough, 32,988 film.
- ON THE TRIAL, the whole shop group: 1,008 of 1,009; the one red row (c) of flareglow (0.604 against 0.35),
  the light's by B5269. H5 (b) HOLDS on the trial by 0.80 rough and 0.88 film (+34.17 against +33.37; +34.43
  against +33.55); mails 204 to 207 set it under NOT MET in error.
  SEEN FAILING as it stands (TEST 2006d1e7 on agent/shop-flare-wall, the file alone, 3:38:04 to 3:43:13 PM MT,
  10 tests, 4 failed, 6 passed, 5 m 9 s): the puffs lift 29,421 px on rough and 29,393 on film; H1 1.57 and 1.58.
  The row's number is the trial's own count: the trial meets it with nothing to spare.
- THE TRIAL IS CARRIED (the lead's B5440 (2), 3:44 PM MT): named to the joiner as the wall file's tests and the
  trial as their mend. The light's builder read flareglow (c) to its cause at 3:40 PM (the lead's words): the
  room's flare light alone drives the lower half of the ring (0.725 of it over 240 with the shop's shapes out);
  the shop's shapes without that light read 0.000.

# THE FLARE'S HAZE: THE BARS, AS WORDS, BEFORE ANY BUILD

The lead's B5269 (4), 12:39 PM MT, Dec 9, 2026: "After the print's four reads, the bars as words for ONE trial on the
haze sheets alone, pushed before any build: cloth over wall at least 4 on (2)'s baseline on both tiers, the ceiling
said beside it, rows (b) and (d) as they stand, and what the player sees of the smoke near the stick kept (your words
for that, with a number)."

Written 1:08 PM MT, Dec 9, 2026, by the clock. Nothing is built. No line of src is changed by this file.

## What is measured, and where

The take gag.use.flare.strike, seed 1987, tick 950 (frame 475), 1360 by 765, the view "eyes", on both tiers: the
picture of tests/shop.flareglow.browser.test.ts. Lum is 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px.

- THE DRAW WITH NO FLARE (B5269 (2)): the same tick with shop.flare.glare, shop.flare.pieces, world.light.flare AND
  the light's baked flare level (the uniform uFlareLevel of the room's baked materials, 1.558 at this tick) all out.
  A film still renders the scene 16 times and the room sets the level again before each: it is out only when it is
  set to 0 before EVERY render (the tool counts its sets: 16).
- THE FAR WALL: the box (850,120)-(1050,260), 28,341 px. THE CEILING: the box (480,10)-(880,80), 28,471 px.
- THE CLOTH: the ring 25 to 55 px about the burning end (830,555), cloth px alone, as row (c) finds them (4,696 px
  rough, 4,689 film).
- OVER THE STICK: the box 40 px to either side of the burning end and from 20 to 220 px above it,
  (790,335)-(870,535), 16,281 px.
- A RISE is the mean Lum of the picture less the mean Lum of the draw with no flare, over the same px.

## Today (MEASURED, `node kit/notes/shop/scratch/fg/farwall2b.mjs b45d9627`, 12:56 PM to 1:05 PM MT, Dec 9; text in scratch/fg/farwall2b.b45d9627.txt; the glare's and the both-shapes' lines from farwall2.mjs, rough alone)

| the picture | wall, rough (film) | ceiling | cloth | over the stick | cloth over wall |
|---|---|---|---|---|---|
| as drawn | +34.73 (+34.94) | +22.35 (+22.31) | +54.50 (+55.06) | +54.87 (+55.17) | 1.57 (1.58) |
| the 7 haze sheets at half their alpha | +26.57 (+26.72) | +18.34 (+18.28) | +52.34 (+52.97) | +45.43 (+45.70) | 1.97 (1.98) |
| the 7 haze sheets at a quarter of their alpha | +21.66 (+21.78) | +15.95 (+15.88) | +51.18 (+51.85) | +39.82 (+40.05) | 2.36 (2.38) |
| the 7 haze sheets out | +16.00 (+16.07) | +13.16 (+13.08) | +49.98 (+50.70) | +33.37 (+33.55) | 3.12 (3.15) |
| the 29 puffs out | +32.52 (+32.75) | +18.18 (+18.16) | +54.38 (+54.91) | +47.87 (+48.23) | 1.67 (1.68) |
| the glare out (rough alone) | +28.12 | +19.47 | +47.76 | +42.66 | 1.70 |
| the haze and the glare out (rough alone) | +7.66 | +9.47 | +42.46 | +18.95 | 5.54 |
| both shapes out (rough alone) | +3.72 | +1.74 | +36.85 | +6.22 | 9.91 |

Px of the whole frame (1,040,400) whose Lum the haze moves by 2 levels or more (as drawn against the haze out):
881,562 rough, 889,621 film (0.847, 0.855). In the box over the stick: 15,373 and 15,374 of 16,281. Px the 29 puffs
move by 2 levels or more: 39,327 rough, 39,494 film in the whole frame; 5,539 and 5,603 in the box over the stick.

SAID PLAINLY: with the haze wholly out the cloth rises 3.12 times as much as the far wall on rough and 3.15 on
film. A trial that only thins the haze, or takes it away, does not reach 4. To reach 4 on the haze sheets alone
the haze must stop adding light to the far wall and more: with the cloth at 49.98 (50.70) the wall may rise 12.49
(12.67) at the most, 3.51 (3.40) under what the picture has with no haze at all. Only a haze that DIMS the far wall
by that much (smoke between the seat and the wall, darker than the wall behind it) does it; the glare carries 6.60
of the wall's rise on rough and is not the haze's.

## The bars

- H1. CLOTH OVER WALL (the lead's number). The cloth's rise is at least 4 times the far wall's rise, on the draw
  with no flare above, on both tiers. Today 1.57 and 1.58. A wall that does not rise (0.005 or less) meets it.
- H2. THE CEILING IS SAID. The ceiling's rise is printed beside H1 on both tiers, before and after. No bar.
- H3. ROWS (b) AND (d) of tests/shop.flareglow.browser.test.ts AS THEY STAND: no number and no word of either
  changes, and each is green on the trial's commit as it is today. Row (c) is the light's (B5269 (3)): printed,
  not asked of the trial.
- H4. THE HAZE ALONE. With the 7 haze sheets left out, the trial's picture is today's picture with the haze left
  out, px for px, on both tiers: 0 px of 1,040,400 differ. The puffs, the pool, the glow, the core, the sparks,
  the glare and the light are not touched.
- H5. THE SMOKE NEAR THE STICK IS KEPT (the shop's words and numbers, the lead's to strike). What the player sees
  of the smoke near the stick is the plume: the puffs that leave the burning end and rise. Two numbers, both in
  the box over the stick:
  (a) the px the 29 puffs move by 2 levels or more (the trial's picture against the same with the puffs out) are
      no fewer than today's: 5,539 rough, 5,603 film;
  (b) the box's rise is no less than the picture's with no haze at all: +33.37 rough, +33.55 film (today +54.87
      and +55.17, of which the haze is 21.50 and 21.62). The haze may stop lighting the box; it may not darken it.
- H6. THE SMOKE STILL FILLS THE ROOM (kit/13-SHOP.md, the flare: "Red light and smoke fill the room"). The px of
  the whole frame the haze moves by 2 levels or more are printed, before and after (today 0.847 and 0.855 of the
  frame). DEFAULT, the shop's: at least half of the frame's px, on both tiers; a haze that is no longer seen
  meets H1 by leaving and is not the kit's.
- H7. NOTHING ELSE MOVES. A frame of the same take before the strike (tick 60) is the same px for px, both tiers;
  the shop's own group is whole; the drawer's draws and the pieces' count (51 in one shape) do not rise.

## The order

ONE trial, on the haze sheets alone, not offered. Rows for H1, H3, H4, H5, H6 written and SEEN FAILING (H1) or SEEN
HOLDING on today's picture (H3 to H6) before the build. Stills from the seat on both tiers, before and after, and
one sheet laid by lot, its key to the lead alone. The headset: UNKNOWN.

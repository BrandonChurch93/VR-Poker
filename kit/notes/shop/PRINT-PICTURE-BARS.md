# The print's picture: bars as words (B5253 (4))

Written by the shop's builder, 12:28 PM MT, Dec 9, 2026, before any build. Nothing here is built. No row is
written yet. Each number below is said once, with where it comes from; a number marked DEFAULT is the builder's
and stands until the lead strikes it. Labels: MEASURED (with the command), STATED (the builder's reading or
arithmetic), UNKNOWN.

## What is there today

- kit/13-SHOP.md line 68: "Flash, a print slides out and comes up over a few seconds into what the camera saw.
  The flash has to recharge. At most `shop.printsKept` prints are kept".
- STATED from the source at 0e1db94a (src is b8802e5d's): the print is a plain box of 88 by 0.5 by 107 mm in
  colour 0xf1ede2 (src/scenes/table/kinds.ts line 78; src/shop/props3d.ts lines 1041 to 1047). The world carries
  each print's `tick`, `developedAt` and `subject` (src/core/world.ts lines 750 to 755; src/shop/items.ts lines
  385 to 393). No drawer reads them (MEASURED: `git grep -n "developedAt\b\|\.prints\b" 0e1db94a -- src` names
  world.ts, engine.ts and items.ts only).
- STATED: the shop's drawer is given the scene, the camera, the tier and its own root, and no renderer
  (src/core/world.ts lines 930 to 938). The renderer reaches a shape of the shop's in that shape's
  `onBeforeRender` alone (as src/shop/pieces3d.ts line 256 uses it). The film tier draws into the Sampler's
  half-float targets with no tone curve and grades after (src/core/sampler.ts lines 189 to 196, 251 to 264); the
  rough tier grades in the renderer's own tone step (src/core/headsetgrade.ts), which three.js does not run on a
  draw into a target. So on both tiers a target holds the room's light before the grade. To be MEASURED before
  the build.
- STATED: a drawn sample is given the world of its own tick and the world one tick later, and no earlier world
  (src/core/world.ts lines 869 to 890). A capture draws one frame to two ticks (config clock.tickHz 60,
  clock.captureFps 30). `still(view, frame)` and `frame(index)` go straight to a frame and draw nothing between
  (src/capture/api.ts lines 770 to 798).

## Words

- THE SNAP'S TICK, T: `world.shop.prints[i].tick`. D: `world.shop.prints[i].developedAt`, which is T + 240 ticks
  (config shop.printDevelopSeconds 4 at 60 ticks a second).
- THE LENS: the point and the way of the camera thing's lens in the world of a tick: the thing of kind `camera`,
  its +z (src/scenes/table/kinds.ts line 76), at the middle of the lens of the shop's model.
- THE FACE: the print's upper side, 88 by 107 mm. THE FIELD: the part of the face that carries the picture.
- THE TARGET: the small picture the lens's draw is kept in, one to a kept print.
- THE READING POSE: the print's face square to the eye, its middle 0.35 m from the eye (DEFAULT). The hands' own
  pose for a thing held up to look (src/hands/poses.ts, `lookPose`, lines 158 to 159) has the wrist at 0.10 0.91
  0.44, which is 0.553 m from the eye at 0 1.2 0.9 and 22.9 degrees off square (STATED, arithmetic). CORRECTED at
  12:37 PM MT: the first push of this file said the hands hold no pose of their own for reading; they do.
- THE SNAP'S SAMPLE: the first drawn sample whose world holds the print's row and whose print has no picture yet.
  MEASURED (`npx vitest run tests/zz.lampprint.scratch.test.ts`, 1 passed, 4.15 s; the tool is
  scratch/fg/lampprint.scratch.test.ts): a snap pressed on tick 600 gives a row with tick 600 that is first in the
  world of tick 601, and the print's thing is first in the room in the world of tick 602. So the snap's sample is
  T + 1 where every tick is drawn, and T + 1 or T + 2 in a capture of two ticks a frame. CORRECTED at 12:37 PM MT:
  the first push said T, or one tick later.

## Bars

P1. WHAT THE PICTURE IS. The target holds one draw of the room through the lens, as the lens and the room stand
in the world of the snap's sample: the same scene, lights and shadows the eye's draw of that sample has, with
nothing left out. The lens's near plane, 0.05 m from the front of the lens glass, is past the camera's own box,
whose front is 40.05 mm ahead of the glass (MEASURED below), so the camera's own model is never in the draw; a
finger before the lens is. It is drawn once, 1 or 2 ticks after T as said under Words. Measured by a browser row:
the row draws
the snap's frame, then makes its own draw of the same world through a lens it works out for itself from
`world.things`, into a target of its own, and the two are the same px, 0 differing.

P2. NEVER A PICTURE OF ANOTHER TICK. A print whose row is first met by a drawn sample more than 2 ticks after T
in a capture, or more than config clock.maxCatchUpTicks (4) ticks after T in live play (a still or
a frame asked straight at a later frame; a page loaded again with prints kept; a lost drawing context) keeps the
plain face, as today, and the drawer counts it by name where a row can read it. It does not draw the room of a
later tick into it. Measured: `still("eyes", f)` at a frame after D with no frame drawn between shows the face
plain, 0 px from today's; the count reads 1. DEFAULT: plain rather than late; the other way gives a print that
shows what the lens never saw.

P3. THE SIZE. The target is 512 by 512 px on both tiers (DEFAULT). From: the field is 79 mm across; at the
reading pose that is 12.88 degrees; on the headset at config captions.readingPixelsPerDegree 25 it is 322 px; on
the film seat still (2,720 by 1,530, 70 degrees upright) it is 246.6 px; at 1,360 by 765 it is 123.3 px (STATED,
arithmetic). 512 is the least power of two over 322. 256 covers the film still and is 0.80 of the headset's px at
the reading pose. At the hands' own look pose (0.553 m) the field is 8.17 degrees: 204 px on the headset, 156 px
on the film seat still; 256 covers that pose and 512 covers both. At rest on the felt from the seat the field is 56 px at 1,360 by 765 (from the pile's MEASURED
62.6 px for 88 mm, Mail 187).

P4. THE FIELD ON THE FACE. 79 by 79 mm, 4.5 mm in from the two long edges and from one short edge, 23.5 mm in
from the other short edge (DEFAULT: an instant print of 88 by 107 mm; the kit gives the print's size and not its
border). The border is the plain colour at every tick. The picture is upright and not mirrored when the wide
border is nearest the reader. Measured: of the 8 ways a square can be laid (4 turns, each mirrored or not), the
face read at the reading pose agrees best, by Lum over a 32 by 32 grid, with the target laid upright; no bar on
how well.

P5. THE LENS'S ANGLE. One square draw, 45 degrees both ways (DEFAULT; a starting number of the shop's own, held
as one named constant in the shop's files; the kit gives none). Near plane 0.05 m, far plane the eye's own.

P6. COMING UP, BY TICKS. With m = (tick - T) / (D - T), held to 0..1: each px of the field is the plain colour
times (1 - m) plus the picture times m. It reads the tick alone: no clock of the page, no frame count. The
print's thing is first in the room at T + 2, where m is 2 of 240. Measured: the field's mean difference from the
plain face (a draw of the same sample with the picture left out) does not fall from T + 2 to T + 60, T + 120,
T + 180, D; from D to D + 60 the field's
px are the same, 0 differing, in a take where nothing else in view moves or a row that holds the room still.

P7. THE PICTURE DOES NOT CHANGE AFTER THE SNAP. The target's px at D + 600 are the target's px of the snap's
sample, 0 differing, whatever the room does after (the lamp, the flare, the men).

P8. NO ALLOCATION AFTER THE SNAP'S SAMPLE. From the draw after the snap's sample to D + 60: the renderer's own
counts of textures, geometries and programs (`renderer.info.memory.textures`, `.geometries`,
`renderer.info.programs.length`) do not rise, and the drawer makes no target, texture, material or shape. The
first is MEASURED by a browser row on both tiers; the second is by a count kept in the drawer and read by the
row. What the page's own memory does between two draws is not measurable here to a byte and is not claimed.

P9. THE SNAP'S MS, PRINTED. On both tiers, the ms of the draw of the snap's sample and of the two draws before
and after it, with the picture and on the commit before it, same take, same tick, same machine, each drawn 5
times and all 5 printed; and the draws and triangles of the lens's own draw (`renderer.info.render`). A print.
No bar is set on it by the builder. The config's budgets.rough.drawCalls is 100 a frame; the lens's draw is a
second draw of the room in that one frame and is said beside it.

P10. THE CAP. At most 6 targets are alive (config shop.printsKept 6; no new number). The 7th snap takes the
target of the print that is let go, so from the 7th snap on no target is made. One depth buffer of the target's
size serves all of them. Bytes: 8-bit, 512 by 512 by 4 is 1.05 MB a target, 1.40 MB with its smaller copies for
a print seen small; six are 8.4 MB and the depth buffer 1.05 MB (STATED, arithmetic), against
budgets.rough.textureMb 256. All are let go when the night's
drawer is taken down. Measured: 8 snaps in one night; the count of targets alive after each; 6 after the 6th, the
7th and the 8th.

P11. ONE SEED, THE SAME PX. Two fresh pages, the same seed, the same take, the frames drawn in the same order:
the target's px are the same, 0 differing, on each tier. Rough against film is printed and not barred.

P12. THE LAMP OUT. A print snapped with the lamp out holds the lens's draw with the lamp out (P1's row run on
such a take), and its field's mean Lum in the target is under that of the same snap with the lamp on. A print
snapped with the lamp on and read after the lamp goes out keeps its target (P7); on the face it is lit as the
paper round it is lit, by the room as it then stands.

P13. NOTHING ELSE MOVES. In any frame with no print past T in view, 0 px differ from the commit before, on both
tiers: the seat stills of the shop's own browser rows and of the three whole-night files' takes where they draw.
That holds for the snap's own frame too: the lens's draw leaves the eye's draw of that frame as it was (the
renderer's target, its shadow maps, its headset state and its counts put back), 0 px differing but for the
print's own px.

## The reads before the build, MEASURED 12:30 to 12:35 PM MT, Dec 9 (no build)

`node kit/notes/shop/scratch/fg/lensread.mjs 0e1db94a` (exit 0; night.later, seed 1987, the camera bought and
shot 7 times, frame 1185, tick 2370; text in scratch/fg/lensread.0e1db94a.txt) and
`npx vitest run tests/zz.lampprint.scratch.test.ts` (1 passed, 4.15 s; text in scratch/fg/lampprint.0e1db94a.txt).

- WHO DRAWS A PRINT TODAY. Not the shop. A print's thing carries `data` {made, from} and no `bought` (MEASURED:
  "id made.1 ... data {"rest":0,"on":"felt","made":"made.1","from":"bought.1"}"), so the table's draw draws it
  as the stand-in of `shop.item.camera` (src/scenes/table/draw.ts lines 332 and 1958; src/shop/things.ts lines
  65 to 74). On the rough tier the one holder of the shop's with a still-shape flag is the camera's
  (`shop.prop.camera`, in the one still shape); 6 prints lay in the room. The one still shape is not in the film
  tier's scene. So the question "is a resting print in the shop's one still shape" has the answer no: it is not
  the shop's shape at all.
- WHAT THAT MEANS FOR THE BUILD (DEFAULT): the shop lays the FIELD alone, as one thin shape of its own, on the
  upper side of the table's plain print, at the print thing's own place and turn; the paper stays the table's.
  No line of the table's is written. The other way (the shop draws the whole print) needs the table's draw to
  pass over a print: src/scenes/table/draw.ts, the table's builder's; not asked for.
- WHICH THING IS WHICH ROW. The world's row of a print (`print_K`, tick, developedAt) names no thing, and the
  thing (`made.N`) names no row. MEASURED over 8 shots: the rows in their order and the print things in the room
  in the order of their numbers are the same prints, with the newest row's thing not yet there for one tick and
  the dropped print's thing gone the tick after its row. DEFAULT: the drawer pairs them from the newest back,
  from the world alone. A row over 8 shots with a roll of quarters cracked between (the made numbers are shared)
  is to prove it. Exact, if wanted: the thing's id in the world's row (`ShopPrint` in src/core/world.ts, not the
  shop's file; not written).
- THE LENS'S MIDDLE (film tier, the drawn model's lens glass, colour 0x16242c, in the camera thing's own space):
  x -16.69 to 16.69 mm, y -2.83 to 31.05 mm, z -0.77 to 26.95 mm. The front of the glass, middle: 0.00 14.11
  26.95 mm. The camera's box is 134 mm deep (src/scenes/table/kinds.ts line 76), its front 67 mm ahead of the
  thing's middle: 40.05 mm ahead of the glass. On the rough tier the camera's shapes are joined and the glass is
  not found by its colour; the model is one for both tiers (src/shop/ROUGH-THINGS.md line 52).
- LIGHT OVER 1.0 BEFORE THE GRADE. A 512 by 512 float draw from the eye's own place and way at 45 degrees:
  rough 14,976 of 262,144 px with a channel over 1.0 (0.0571), the greatest 35.3, mean Lum 0.1893; film 14,825
  (0.0566), the greatest 29.3, mean Lum 0.1909. Draws 305 and 594,540 triangles on rough; 530 and 3,800,940 on
  film. Float and half-float targets can be drawn into on this page. The frame itself is drawn into a target on
  both tiers on this page.
- THE FORMAT (DEFAULT): 8-bit. The field is paper: the picture is the paper's own colour and the room lights it
  as it lights the border; light over 1.0 in the lens's draw is paper white. A half-float target would keep
  what paper cannot show.
- NOT MEASURED BY THIS TOOL: the draw through the camera thing's own lens. The tool left out every shape of the
  game for that draw (204 shapes; it took the game's root for the camera's holder) and drew nothing; the tool's
  error. The ms it printed (1.6 to 6.7 ms a draw) are not taken as a draw's cost: 3.8 million triangles in 1.6
  ms on a software drawing card is not believed, and P9's print waits on a read of 1 px after each draw.
- THE LAMP. The press `lamp.chain` in a night's script (src/scenes/room/room.ts line 44) puts it out: pressed on
  tick 300, `room.lamp.on` false from tick 301, `level` 0.972 at 301, 0.444 at 320, 0.000 at 336 (36 ticks).

## Named, not in these bars

- THE FLASH'S LIGHT. kit/13-SHOP.md line 68 begins with "Flash". No flash is drawn or lit today (`world.shop
  .flashTick` is counted; src/shop/PARTS-LIST.md line 72). Not in B5253 (4)'s lines. If a flash is built later,
  whether the picture is lit by it is the lead's to say.
- THE SUBJECT. `prints[i].subject` is the man nearest the camera's place within the head's reach
  (src/shop/hears.ts lines 290 to 300, 492 to 497), not the man in the lens. The picture may show another man or
  none. Not changed here.
- IN THE HEADSET. The lens's draw runs inside the headset's frame and must turn the headset's two-eye draw off
  for itself and back on. No headset is here: UNKNOWN until the owner's headset.
- A PAGE LOADED AGAIN, A LOST CONTEXT. The pictures are on the drawing card alone. They are gone and the faces
  are plain (P2). Keeping them across a load is not built and not proposed.
- THE PRINT IN THE CAMERA'S MOUTH. The model's own small print (src/shop/props3d.ts lines 606 to 607) is a part
  of the camera's model and keeps its colours.
- THE PILE UNDER THE HAND (B5253 (1)): the film's matter at Phase 8.

## After the lead's B5269 (5), B5282, B5294 and B5305 (written 1:43 PM MT, Dec 9, by the clock)

- TAKEN AS WRITTEN (B5269 (5)): P1 to P13; 512 px on both tiers; the reading pose 0.35 m; the field 79 by 79 mm;
  the lens 45 degrees, near 0.05 m; plain rather than late.
- P9, THE LEAD'S BAR (B5269 (5), B5282 (5)): "the snap's own frame may cost more, the frames after it not: the
  middle of 5 draws at T + 1, T + 120 and D + 60 no more than 0.2 ms over the greatest of the 5 at the same ticks
  on the commit before, both tiers, on your machine; the headset stays UNKNOWN by name." For the snap's own frame
  the lens's draw's ms are said as the middle of 5, each read after 1 px is taken back.
  THE PRINT (MEASURED, `node kit/notes/shop/scratch/fg/snapcost.mjs 1f94f31c rough`, 1:37 to 1:39 PM MT): the
  same commit against itself, the scene's own draw, 5 after one thrown away, twice over in one page: T + 2 middles
  2886.90 and 2836.30 ms (spreads 182.50, 265.20); T + 120 2900.90 and 2907.90 (203.80, 196.60); D + 60 2842.50
  and 2812.10 (121.40, 318.60). The bar of 0.2 ms is 600 to 1,600 times under the spread of 5 draws of one commit
  on this machine: it cannot be told here. Told exactly: 84 draws and 179,480 triangles at all three ticks. The
  bar's form is the lead's (B5305 (4)); the shop's offer: after the snap's frame, 0 lens draws, and no more than
  1 draw and 2 triangles a pictured print over the commit before, at the same ticks, both tiers. Film: to come.
- THE PAIRING (B5282 (2)): the drawer pairs rows with things from the newest back out of the world alone; the
  thing's id in the world's row is not asked for. On agent/shop-print-picture: TEST b45d9627, TEST2 3aae8f0d
  (5 failed of 5), MEND 1f94f31c (5 passed of 5; `thingOfPrint` in src/shop/printpicture.ts), with the row of a
  roll of quarters cracked between two shots.
  WHETHER A PRINT'S THING CAN LEAVE WHILE ITS ROW IS KEPT (B5305 (2); STATED, by search, no row): `rg -n '"away"'
  src` and `rg -n "where = " src` name four roads that take a thing out of the room: the table's stepBought on
  world.shop.gone (src/scenes/table/bought.ts lines 438 to 449), the table's take-off (src/scenes/table/takeoff.ts
  line 248), a peanut eaten (src/scenes/table/peanut.ts line 78) and a path that ends away (src/scenes/table/
  cards.ts line 367, the money). A print's thing carries data {made, from} and no `bought` (bought.ts line 209);
  the cap (src/shop/cap.ts line 104) and the take-off (src/shop/takeoff.ts line 146) name only things with
  data.bought; the shop writes a print's made id into `gone` only for a print whose row has left the kept list
  (src/shop/engine.ts lines 676 to 680). No road found takes a print's thing away while its row is kept.
- THE SHOP'S ERROR, CORRECTED: "Draws 305 and 594,540 triangles on rough; 530 and 3,800,940 on film" above were
  sums of 5 draws (the page keeps `renderer.info.autoReset` false, src/capture/api.ts line 181): from the eye's
  own place a draw is 61 and 118,908 on rough, 106 and 760,188 on film.
- THE DRAW THROUGH THE CAMERA THING'S OWN LENS, read (framecount.mjs, 1:07 to 1:19 PM MT): rough 43 draws and
  105,498 triangles, the middle of 5 762.00 ms, mean Lum 95.96 of 255, 63,598 px of 262,144 with a channel at
  255; film 78 and 717,599, the middle 1020.00 ms, mean Lum 96.27, 63,583 px at 255, 103 px at 0.
- THE SLOT AND THE LENS, traded with the first table (12:42 PM MT): the lens's front middle 0.00 14.11 26.95 mm in
  the camera thing's space; his slot 0.0 -38.3 +22.3 mm agrees with src/shop/props3d.ts lines 594, 606 to 607.

P14. WHAT THE SNAP'S FRAME MAY COST (B5305 (3): asked before any picture is built). The numbers under it are in
kit/notes/shop/NOT-MET.md. Three forms; the lead rules which stands. No headset number is said.

- FORM A (DEFAULT, the shop's): ONE LENS'S DRAW, WHOLE, ON THE SNAP'S FRAME AND ON NO OTHER. The lens's draw is
  the main pass alone: the shadows are not drawn again, the headset's two-eye draw is off for it, nothing is left
  out (P1). DRAWS AND TRIANGLES: the snap's frame's count is the frame after's count less the print's own, plus
  exactly the count of the row's own draw of the same world through the lens it works out for itself; 0 over.
  On this take: rough 83 + 43 = 126 draws and 284,956 triangles, OVER budgets.rough's 100 and 200,000 on that one
  frame; film 306.1 + 78 = 384.1 draws and 1,715,338 + 717,599 = 2,432,937 triangles in the first of the still's
  16 renders and the frame's own count in the other 15 (the lens's draw is made once a snap, not once a render).
  HOW OFTEN: at most once in config shop.cameraRechargeSeconds (3 s, 180 ticks); no lens's draw on any frame
  without a new row (a count the drawer keeps and a row reads: 1 a snap in time, 0 otherwise).
  MS, on this machine: the lens's draw's middle of 5 is said beside the scene's own draw's middle at T + 2 (rough
  today 762.00 beside 2886.90, 0.26 of it; film 1020.00 beside a render of the still). No bar on ms is offered:
  P9's print shows 121 to 319 ms of spread in 5 draws here. THE FORECAST BY LEAVING OUT: the shadows left out is
  already in it (51 and 132,208 with them); no further leaving-out that shows the room comes inside the budget
  (the room's five largest shapes alone are 23,766 triangles of the 20,542 left). So Form A is met by the build
  as designed and does NOT meet budgets.rough on the snap's frame, by 26 draws and 84,956 triangles.
- FORM B: EVERY FRAME INSIDE budgets.rough. The lens's draw is made in parts over 6 frames or more, each part no
  more than what the frame has left (17 draws and 20,542 triangles on this take), into one target with one depth
  buffer, while the face is still nearly plain (6 frames of a coming-up of 240 ticks). The parts are of 6 different
  frames: a man drawn 5 frames after the wall behind him. P1's "one draw of one world, 0 px from the row's own draw" and
  P11 cannot be asked of it as written; the row would ask each part against the row's own draw of that part.
  The largest single shapes fit (the head 11,709; a hand 10,120). FORECAST: meets 100 and 200,000 by arithmetic
  on the groups; not drawn.
- FORM C: THINGS LEFT OUT OF THE PICTURE. Not offered: the picture is "what the camera saw" (kit/13-SHOP.md line
  68), and by the groups nothing short of the men, the hands and half the room brings one draw inside.

## RULED: the lead's B5338 (b) and (c), 1:56 PM MT, Dec 9 (written here 2:02 PM MT by the clock)

- P14: FORM A. "one whole lens draw on the snap's frame and at most one snap's draw in 180 ticks. It stands over
  the rough budget on that one frame by 26 draws and 84,956 triangles (126 and 284,956 against 100 and 200,000);
  that is carried by name on your NOT MET list with the headset's ms UNKNOWN, and a row holds that no second frame
  in the 180 ticks goes over." Forms B and C are struck.
- P9: "as you offer it": after the snap's frame, 0 lens's draws, and no more than 1 draw and 2 triangles a
  pictured print over the commit before, at the same ticks, both tiers. The ms are printed, not barred.
- "No picture before the bars' rows are seen failing."
- THE SUBJECT (B5321, B5338 (c)): a snap with no man named names the man nearest the lens's line, 22.5 degrees
  either way and 0.05 to 2.0 m ahead; a commit of its own, its rows seen failing first; the hands and the faces'
  owner are told by mail when it is pushed.
- ON FILM (snapcost.mjs 1f94f31c film, 1:52 to 2:01 PM MT, exit 0): one draw of the scene is 310 draws and
  1,715,396 triangles at T + 2, T + 120 and D + 60; the lens's draw whole 78 and 717,599, 1129.20 ms beside a
  middle of 4075.90 ms for one draw of the scene at T + 2 (0.28 of it); with the shadows drawn again 252 and
  1,550,778.

## Order after this push

1. The reads before the build: done, above.
2. Rows for P1, P2, P6, P7, P8, P10, P11, P13 written and SEEN FAILING on a branch of the builder's own.
3. The build, in the shop's files alone. If a line of another builder's is needed, it is named with its owner
   and not written.
4. P9's print on both tiers; stills from the seat and at the reading pose on both tiers.
5. ONE trial, not offered. One sheet after it, laid by lot, its key to the lead alone.

## The rows in the page, seen failing (Dec 9, 2026, 3:08:51 to 3:19:05 PM MT)

- TEST 61a002c3 on agent/shop-print-picture (tests/shop.printpicture.browser.test.ts and its line in
  vite.config.ts), named to no one: 22 tests, 21 failed, 1 skipped (P10 is rough's alone), 612.41 s. 19 fail on
  "window.vrPokerShop.printPictures() is not on the page"; the two not-on-nothing rows hold every line but the
  last ("the fields given no layer at tick 604: expected 0 to be greater than 0").
- Printed by the run: the snap's frame (tick 602) drawn twice, 0 px of 57,600 differ; the renderer's counts with
  the snap against none: rough textures 128 / 125, geometries 79 / 77, programs 69 / 67; film 148 / 144,
  130 / 129, 104 / 103.
- THE COST (the lead's B5417 (2)): 10 minutes for one file is too dear for the whole run. With the build each
  still's time is printed; rows that read one tick on one tier share one drawn still; if the file alone still
  stands over 5 minutes, the times go to the lead, who rules what goes to the nights. No time limit is touched.
- FORM A (B5338 (b), B5394 (3)): one whole lens's draw on the snap's frame, made when the eye's own draw of that
  frame has ended; at most one snap's draw in 180 ticks. The snap's frame on rough is carried NOT MET: 126 draws
  and 284,956 triangles against 100 and 200,000; headset ms UNKNOWN.
- The drawer (src/shop/printpicture3d.ts) is NOT BUILT on any branch at 3:45 PM MT.

## The lens's view: what stands outside it is left out of the lens's draw (the lead's B5574 (5), 8:06 PM MT, Dec 9, 2026)

Written before any line of it. The lead's words: "One built step is allowed on it, on scratch, bars first: the
lens's draw leaves out what stands outside its view by sphere or box (your 29 shapes, 31 draws, 67,062
triangles); the proof is the lens's picture the same px for px before and after. ... the row stays NOT MET by
name; what a headset pays for that one frame is UNKNOWN and is said so. Shapes hidden behind others are not left
out by a list." It follows the leaving out of the holding hand (B5561 (6)) and is built on a scratch branch.

No bar here is a new number: each is 0, the lens's own six planes, or a count read from the draw.

- LV1. THE PICTURE IS THE SAME. The print's target with the step is the row's own draw of the whole room through
  the row's own lens (every shown shape drawn, none left out), 0 px of 262,144 differing, on both tiers: P1's own
  row as it stands, and P12's with the lamp out. The row's own draw leaves nothing out, so the row is the proof
  "before and after" in one page. (In a night with the camera in a hand the row's own draw leaves out that hand's
  root alone, as the drawer does by B5561 (6).)
- LV2. ONLY WHAT IS OUTSIDE. A shape is left out only when it lies wholly beyond one of the six planes of the
  lens's view, read two ways: its sphere beyond a plane by more than its radius, or all eight corners of its box
  beyond one plane. The sphere and the box are the shape's own as three.js makes them: a plain shape's from its
  geometry; a skinned shape's in the pose it is drawn in (three's own walk, its former sphere and box put back);
  an instanced shape's once per instance drawn (left out when every instance is outside). A shape with shapes
  under it in the tree is not left out (hiding it would hide them). No list of names, and no shape left out
  because another stands before it: a shape inside the view behind another is drawn.
- LV3. PUT BACK. Every shape left out is shown again when the lens's draw has ended, as it was before it; a shape
  that was not shown before is not shown after; the draw's ending by a throw puts them back too.
- LV4. ON THE SNAP'S FRAME ALONE. The reading is made once, in the lens's draw; on every other frame nothing of
  it runs (P14's rule of the one draw). From the draw after the snap's frame the renderer's textures, geometries
  and programs rise by no more than before the step (P8's own row).
- LV5. WHAT IT COSTS AND SAVES, READ AND SAID, NO BAR. The lens's draws and triangles before and after by the
  picture's own row (the snap's frame's count); the time the reading takes in the page on this machine, printed
  as that and as nothing else. What a headset pays for that one frame is UNKNOWN. The snap's frame against
  budgets.rough (100 draws, 200,000 triangles) stays NOT MET by name unless the row reads it met.

Rows first, seen failing: LV2 and LV3 in a unit file with a renderer that stands in (shapes laid inside, outside
by the sphere, inside by the sphere and outside by the box, behind another, under another); LV1, LV4 and LV5 are
the picture's own page rows, run whole on both tiers on a scratch merge of both halves.

### LV6. THE WALK IS NOT CARRIED; A SKINNED SHAPE IS NOT READ (B5589 (4), written 8:26 PM MT, Dec 9, before any line)

The lead's B5589 (4): "print the snap's frame's own ms before and after on this machine; if the walk costs more
than the leaving out saves, say so plainly and it is not carried."

MEASURED on this machine (software drawing; a headset's time is UNKNOWN), `node /tmp/fg/lv/lensms.mjs <label> rough`
(kept as kit/notes/shop/scratch/held/lensms.mjs), the night of the picture's own rows, eight snaps, the seven
after the first, from the scene's onBeforeRender of the eye's draw to gl.finish() after the lens's draw:
- before (scratch 0317e6fc): the frame median 11.6 ms (8.9 to 120.7); the lens's draw 44 draws and 117,102
  triangles, median 3.3 ms (2.8 to 5.8);
- after (scratch f2cc67e4 = 0317e6fc with 5e8293de): the frame median 33.5 ms (25.5 to 147.2); the lens's draw
  15 draws and 61,985 triangles with its reading, median 28.2 ms (20.2 to 29.8), of which the reading 20.9 ms
  (18.6 to 27.4).
SAID PLAINLY: on this machine the walk of the skinned shapes' corners costs more than the leaving out saves. The
build 5e8293de is NOT CARRIED. It stays on its scratch branch, named to no one.

The second build, on the same scratch branch, rows first and seen failing:
- LV6a. A SKINNED SHAPE IS NOT READ AND IS NEVER LEFT OUT, whatever its sphere at rest says and wherever it is
  drawn: no walk of its corners is made and nothing of it is touched (its own sphere is the same object with the
  same numbers after the draw).
- LV6b. The rest stands as LV1 to LV4: a plain shape by its geometry's sphere and its box's eight corners, an
  instanced shape by each drawn instance; px for px by P1 and P12 on both tiers; put back; the snap's frame alone.
- LV6c. READ AND SAID, NO BAR: the lens's draws and triangles and the frame's ms on this machine, before and
  after, by the same tool. If the reading still costs more than the leaving out saves here, that is said and the
  second build is not carried either. The snap's frame stays NOT MET by name unless the row reads it met.

### LV2b. A PLAIN SHAPE THAT HOLDS NO SPHERE IS READ BY THE SPHERE OF ITS OWN CORNERS (written 8:47 PM MT, Dec 9)

SAID PLAINLY: this bar is written here after the row was seen red (TEST e9ff9d34) and after the mend's commit
(45e562cc); the row came before the mend, the bar's words on this branch did not.

The fault, found by the print the lead asked in B5606 (4): on the snap's frame the second build ab063004 drew Sal's
head (plain, 11,709 triangles), which lies wholly outside the lens's view by its sphere. Its geometry holds no
sphere, the build read such a geometry by its box alone, and the eight corners of that box cut a plane.

The bar: a plain or instanced shape whose geometry holds no sphere (or no box) is read by the sphere (and the box)
of its own corners, made as three.js makes them (the middle of the corners' box, the farthest corner's distance),
and nothing is left on the geometry: after the draw it holds no sphere and no box, as before. A geometry with
morphs on its places is not read this way. No new number. A skinned shape stays unread (LV6a).

The row (tests/shop.lensview.test.ts LV2b): a ball that holds no sphere, 10.0 mm behind the lens by its sphere,
its box's farthest corner 129.3 mm before it (the near plane at 50.0 mm), is left out of the lens's draw; its
geometry holds no sphere and no box after. Red on ab063004: "the ball ... DRAWN" (/tmp/fg/lv/lv2b.red.log).

CORRECTION to LV2b (8:56 PM MT, Dec 9): the cause named above was WRONG. MEASURED after by nosphere.mjs: sal's head
holds a sphere (297.5 mm) and a box; it is drawn because three drawn shapes stand under it and the reading never
leaves out such a shape. No plain or instanced shape of the 83 shown on the snap's frame holds no sphere, so the
row LV2b and its mend stand for a case that is in no shape of the room tonight; the page file on the merge
04993a41 reads the lens at 22 draws and 94,292 triangles as before. See LENS-PRINT-B5606.md.

## P15. THE SNAP'S OWN PRINT IS NOT IN ITS PICTURE (written 9:56 PM MT, Dec 9, 2026, before its row is committed; no mend yet)

The fault, MEASURED on the unpushed scratch merge 6172cdd8 (the shop's halves 04993a41 with the first table's
1a697d61, which makes the print on the snap's tick off the side the slot is in, at the camera's height):
`node /tmp/fg/lv/lensparts5.mjs rough` says that with the one shape "every print" hidden, 54,220 px of the
picture's 262,144 differ; on 04993a41 the same read gave 0 px (the print stood outside the lens's view). The
page file was 16 of 16 on 6172cdd8: no row caught it. Mean Lum of the picture 130.32 against 109.04 on rough.

The bar: the row's own draw of the snap's frame through its own lens (P1's), made once more with the table's
prints hidden, is the row's own draw, 0 px differing. At the first snap the one print in the room is that snap's
own. With P1 (the target is the row's own draw, 0 px) this says it of the print's target. 0 is no new number.
On both tiers, in the parts "whole" and "page".

Not the mend: leaving the print out of the lens's draw by its name (B5574 (5): nothing is left out by a list).
The mend the shop's paper names: the print is in the room on T + printOutTicks, after the lens has drawn. That
line is in src/scenes/table/bought.ts, the first table's, and waits on the lead's ruling of his words file.

Seen red (the row uncommitted on 6172cdd8, /tmp/fg/lv/pp.p15red.txt, 239.6 s): 2 failed, 16 passed of 18;
"px of the print's picture that are the snap's own print: expected 54220 to be +0" on rough and on film.

## P16. THE LENS'S DRAW IS SPREAD OVER FRAMES (the lead's B5656 and B5672, Dec 9, 2026; written 10:35 PM MT by the clock, before any row and before any line of the build)

The road is ruled: kit/notes/shop/LENS-SPREAD-WORDS.md as written, with its four MEASURED AFTER sections. The
numbers under these bars are reads by a scratch tool (spread.mjs) on the unpushed merge 194942c1; nothing of the
build has been read against any of them.

Words. T: the snap's tick. The snap's frame: the first frame drawn that meets the row in time (P2). A part: the
shapes of the lens's draw that are drawn in one frame. Whole: every shape of the lens's draw has been drawn once.
The one-frame draw: the row's own draw of the room through the lens on the snap's frame (P1's), with what the
drawer leaves out left out. The page file's count: the renderer's count that stands when a still is back (the
scene and everything else the frame draws) and that frame's part added.

P16.1 EVERY FRAME WITHIN THE BARS, on the rough tier. From the snap's frame to the frame the target is whole,
each frame's count by the page file is no more than budgets.rough's 100 draws and 200,000 triangles. The room a
part may take is what is left after everything the frame draws: the bars less the larger of this frame's scene
and the frame before's whole count less the drawer's own part (B5672 (3)). The standing line of P9, P14 stays:
no other still of the 180 ticks after the snap is over budgets.rough. With this the snap's frame itself comes
under the bars (today 111 draws and 273,788 triangles: NOT MET by name until this row is green).

P16.2 FORM A AS THE COUNT (B5672 (1)). Each shape is drawn once; the parts' draws and triangles, summed, are one
whole draw; it begins on the snap's frame; it is of the world as it stood on the snap's tick. A snap pressed 90
ticks after one that worked makes no row and no part.
  THE LINE OF P9, P14 ON TICKS, WORDED ANEW (B5672 (1), Dec 9, 2026): "the lens's draws begin on each snap's
  frame, met in time; the parts fall on that frame and on the frames after it within the bar of no more than 5
  frames; no draw of the lens falls on any other tick."
  THE OLD LINE, REPLACED BY THE LEAD'S WORD B5672 (1) ON DEC 9, 2026, and kept here: "one lens's draw on the
  snap's frame and none on any other"; in the row, "the ticks of the lens's draws: each snap's frame met in
  time, and no other". It is not a bar moved after a read: nothing of the build has been read against it.
  The drawer's own tool tells every tick a part was drawn on, and each part's draws and triangles; it is not
  bent to fit a row.

P16.3 THE PICTURE IS OF ONE TICK. The target when whole against the one-frame draw of the snap's tick: 0 px of
262,144 differ, on four nights: the test's night; the held night (the right hand holds the camera, snap on 622);
the lamp-out night (the lamp's chain pulled on T + 3); and a night on which a road flare burns at the snap
(B5672 (2): struck on tick 540, the snap on 600). What is kept of the snap's tick for it (B5656 (1), B5672):
the world's places, the lamp's map, every number of every material the lens draws, the instances' own numbers,
and every list of a drawn shape whose count of writes has moved since the drawer first saw it. No list of
names anywhere. If the flare's night is not held at 0 px it is NOT MET by name and mailed at once.
  P1 then reads the target at the frame it is whole (the words file, ruled). P2, P7, P10, P11, P12 keep their
  words. P15 stays as it is, a red row on scratch, the first table's to turn (B5656 (4)).

P16.4 NO MORE THAN 5 FRAMES, on the rough tier, with the drawer's own shapes (reads: 5 on the test's night, 3 on
the held night).
  ON FILM, my default, named: budgets.rough is the rough tier's bar and a film still draws the room 16 times;
  there is no frame's bar to spread under. On film the whole draw is one part on the snap's frame, by the same
  code with no room's limit, so the film's rows keep their frames. P16.3's 0 px is asked on film too.

P16.5 THE EYE'S PICTURE IS UNTOUCHED. Each still that holds a part, drawn a second time straight after, is the
same px as its first drawing, 0 differing; a frame drawn a second time draws no part. And P13 stands.

P16.6 THE PAPER (words file (c), ruled). The picture's share is held at 0 until the target is whole: at every
still from the snap's frame to the one before the whole one, the still is the same still with the fields left
out, 0 px differing; from the whole frame on the share is what the row's two ticks give (P6's sum, unchanged).
The drawer's tool tells both: the row's share by its ticks, and the share the field is drawn with.
  P16.6 WORDED CLOSER when the row was written (noted here at 11:14 PM MT, Dec 9, 2026, before a run of it has
  ended and before a line of the build; my default, named to the lead in the mail of the first red row): the
  last part is drawn AFTER the eye's draw of its frame, so on that frame the eye has drawn the field over a
  target that was not yet whole. The share is therefore held at 0 THROUGH the frame of the last part, and from
  the next frame on it is what the row's two ticks give. It is one frame longer at 0 than the words above
  ("from the whole frame on"), not shorter; without it P16.5 could not hold on the last part's frame (its first
  draw and its second would differ). The old words stay above as they were written.
  THE ROWS AS WRITTEN (tests/shop.printspread.rows.ts, called from tests/shop.printpicture.browser.test.ts):
  each frame T + 2 to T + 12 drawn three times (first, again, the fields left out); what the lens draws is
  counted by the page (the renderer's count between the scene's two hooks of every draw into a target named
  shop.print.picture.*, and each shape's own after-draw hook), not by the drawer; the tool is laid against it.
  P16.2's "each shape once" is read so: every shape is drawn in the parts as often as in the row's own one-frame
  draw or not at all, and none that the one-frame draw does not draw; the ones not drawn at all are named in the
  print (the drawer leaves out what stands outside the lens's view) and P16.3's 0 px speaks for them.
  P16.3, P16.5 and P16.7 are bars a one-frame draw meets by its nature: they cannot be seen red on a tree with
  no spread; they are the rows a wrong spread turns red. P16.7 is read on the test's night alone (the lamp's
  chain and the flare make things of their own on their nights).
  FILM: the test's night alone, two stills (the snap's frame and the same again with the row's own draw).

P16.7 NOTHING MADE AFTER THE SNAP'S FRAME. P8 and P10 as they stand. What the keeping needs that one snap did not
make before: a second map for each light that casts, made once (the first snap that light casts on) and on the
snap's frame itself, never on a later frame; rooms for the kept numbers, which are not the renderer's.

P16.8 THE MS, PRINTED, NOT YET BARRED (B5656 (2)). On rough and on film: the ms of each frame's part with its
keeping and handing back, beside the ms of a draw of the scene. A bar is proposed after the print and ruled by
the lead. Headset: UNKNOWN from this machine (B5305).

Order: this file pushed; then the rows, each seen red on 194942c1 before a line of src/shop changes; then the
build in src/shop alone.

## P17, the rows on the first table's print (made away on T, in the room on H). Written Dec 9, 2026, 10:58 PM MT,
before a row of them is run. Base: the unpushed merge f94cef8e (194942c1 + c6fa7092 + my 9254e2d9).

Where the names stand. T is the snap's tick, the row's `tick`. The print's thing is in world.things, away, from
T + 2 (PRINT_PICTURE.thingLateTicks, MEASURED on 8 shots) and in the room from T + 2 + shop.printOutTicks
(MEASURED: 62 ticks after the snap on 8 shots, the camera at rest). The first table names that tick H.

P17.1 THE ROW'S THING (pushed: TEST 90b32158, mend 9254e2d9). On every tick a kept row is given its own thing when
that thing is in the room and no thing while its own is away, never another row's. Seen red: 1,920 faults.

P17.2 THE SHARE RUNS FROM THE PAPER'S OUT (the words file (c), ruled in B5656 (1)). D, the row's `developedAt`,
is T + shop.printOutTicks + the ticks of shop.printDevelopSeconds: config's two numbers, no new one. The share is
(tick - (T + printOutTicks)) / (D - (T + printOutTicks)), held to 0..1; with no printOutTicks in the config it is
(tick - T) / (D - T) as before. P6's sum and P7's "D + 60" follow D. The old line of P6, "(tick - T) / (D - T)",
is replaced by this word, Dec 9, 2026; it stays above, unstruck.
  SAID SO IT IS RULED WITH OPEN EYES: the ruled sum counts from T + printOutTicks, and the thing is first in the
  room 2 ticks after that. So on its first tick in the room the print's share is 2 parts of 240 by the sum, not
  0. I keep the ruled sum and add no number; if the share is to be 0 on the first tick in the room, that is the
  lead's word and the sum then takes the 2 ticks of thingLateTicks, a number that is already in my file.

P17.3 NOT ON NOTHING and P10, reworded for the ruled build. At each snap's frame (T + 2) the snap's row is in the
world and its print's thing is in world.things, away; no print of that snap is in the room. At the still of
T + 120 the first print's thing is in the room and the row is given it. P10: after each of 8 snaps every kept
print but the newest has its picture and its thing; the newest has its picture's target and no thing in the
room. The old lines ("the first print's thing is in the room" at the snap's frame; "every kept print has its
picture and its thing") were true of a print made in the room on T and are replaced, Dec 9, 2026.

P17.4 P8, WHOSE EACH COUNT IS. MEASURED on f94cef8e, rough: at the first tick the print is in the room the
renderer's geometries rise by 2 and its programs by 3 against a night with no snap. One geometry and one program
are the field's (mine); one geometry and one program are the table's shape "every print"; one program is named
by no material of the scene (UNKNOWN whose).
  MINE: the field's shape and program are paid on the snap's frame, never on a later frame. Row: of the
  programs and geometries first held after the snap's frame, none is on a shape of the print's drawer.
  THE TABLE'S: P8's line "rise by no more than in the same frames of a night with no snap" cannot be met by a
  build that first draws the print's own shape at H. It is not reworded by me: it stays red, named as the
  table's part, until the lead rules whose it is to pay and when.

P17.5 P6's LINE ON WHAT THE FIELD MOVES IN THE EYE'S STILL stands on where the print lies in that still. On
f94cef8e it reads 0 px at D and D + 60 (the print at rest where, STATED from one look, a caption lies over the
felt in the still) and is cut on the way (32 and 27 px where a field lifted 0.3 mm more shows 77 and 69; cause
UNKNOWN). The first table has named his way a fault of his build and not offered. The line is not reworded and
not built on while that way is open: red by name.

## HELD by the lead's B5687 (11:01 PM MT, Dec 9, 2026). Written 11:04 PM MT (first pushed saying 11:05, a minute not read: corrected).

The first table no longer offers c6fa7092 and where a print goes is not ruled. Until it is:
- P17.3 above (new words for "not on nothing" and P10) is NOT STANDING: no row is worded anew for those three
  reds. It was written at 10:58 PM, before B5687; it stays here unstruck, marked by this line.
- P17.2's rows are pushed (TEST 8f4a19ab, 10:59 PM, before B5687 was read) and are RED at my tip: 3 of 10 in
  tests/shop.printpicture.test.ts and tests/shop.marks.test.ts. Their mend is written and read (10 of 10 on the
  unpushed merge) and is NOT committed: it is held as a patch outside the repo. It belongs with a print that is
  away until H; it goes in, or the TEST is taken back by a commit, on the lead's word.
- P17.4 and P17.5 are reads; nothing is built on them.

P15, THE TICK IT SHOULD READ (words only, no test edited; the lead's B5687 (3)).
As it stands P15 reads the snap's frame, T + 2. On a build that keeps the print away until H that frame holds no
print of the table's in the room: its own print says "0 shape hidden, 0 print in the room", and its 0 px is
green on nothing.
The tick it should read is THE FIRST TICK ON WHICH THE SNAP'S OWN PRINT IS IN THE ROOM: the first tick the
print's thing in world.things has a `where` other than "away". The row finds that tick from the world, tick by
tick, and does not take it from a sum. MEASURED on f94cef8e, the camera at rest: T + 2 + shop.printOutTicks,
tick 662 for the snap of tick 600; with the camera away at H it is later (the first table's words: the first
tick the camera is back), which is why it is found and not summed.
What it asks there, in two lines:
  (1) NOT ON NOTHING: with the table's prints hidden, at least 1 shape is hidden and 1 print is in the room.
  (2) THE PICTURE HOLDS NO PRINT OF ITS OWN SNAP: the print's target at that tick is the target of the snap's
      frame, 0 px differing (the picture was drawn on T + 2, when its print was away, and is not drawn again).
A third line could be asked and is NOT mine to set: the row's own draw through the lens at that tick with the
table's prints hidden against the same draw with them shown, the px printed. 0 px there would say the print
does not stand in the lens's view where it first lies. That is a bar on the print's place, which is not ruled;
I print the number and bar nothing until the lead says.

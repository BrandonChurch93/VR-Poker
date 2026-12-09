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
- THE READING POSE: the print's face square to the eye, its middle 0.35 m from the eye (DEFAULT; the hands hold
  no pose of their own for reading).
- THE SNAP'S SAMPLE: the first drawn sample whose tick is T or later, for a print that has no picture yet.

## Bars

P1. WHAT THE PICTURE IS. The target holds one draw of the room through the lens, as the lens and the room stand
in the world of the snap's sample: the same scene, lights and shadows the eye's draw of that sample has, with the
camera's own model and nothing else left out. It is drawn once. In live play with every tick drawn, and in a
capture when T falls on a drawn tick, the snap's sample is the snap's tick; in a capture when T falls between two
drawn ticks it is one tick later (at most 1 tick: ticks a frame less 1). Measured by a browser row: the row draws
the snap's frame, then makes its own draw of the same world through a lens it works out for itself from
`world.things`, into a target of its own, and the two are the same px, 0 differing.

P2. NEVER A PICTURE OF ANOTHER TICK. A print whose snap's sample was not drawn within one frame of T (a still or
a frame asked straight at a later frame; a page loaded again with prints kept; a lost drawing context) keeps the
plain face, as today, and the drawer counts it by name where a row can read it. It does not draw the room of a
later tick into it. Measured: `still("eyes", f)` at a frame after D with no frame drawn between shows the face
plain, 0 px from today's; the count reads 1. DEFAULT: plain rather than late; the other way gives a print that
shows what the lens never saw.

P3. THE SIZE. The target is 512 by 512 px on both tiers (DEFAULT). From: the field is 79 mm across; at the
reading pose that is 12.88 degrees; on the headset at config captions.readingPixelsPerDegree 25 it is 322 px; on
the film seat still (2,720 by 1,530, 70 degrees upright) it is 246.6 px; at 1,360 by 765 it is 123.3 px (STATED,
arithmetic). 512 is the least power of two over 322. 256 covers the film still and is 0.80 of the headset's px at
the reading pose. At rest on the felt from the seat the field is 56 px at 1,360 by 765 (from the pile's MEASURED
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
times (1 - m) plus the picture times m. It reads the tick alone: no clock of the page, no frame count. Measured:
at T the face is today's plain face, 0 px differing from a draw with the picture left out; the field's mean
difference from the plain face does not fall from T to T + 60, T + 120, T + 180, D; from D to D + 60 the field's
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
size serves all of them. Bytes said before the build from the format read in P13. All are let go when the night's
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

## Read before the build, each a print with no build

- The lens's draw on both tiers into a half-float target: the share of px with any channel over 1.0. If 0, the
  target is 8-bit; if not, half-float. Bytes then said for P10: 512 by 512 by 4 is 1.05 MB a target in 8-bit,
  2.10 MB in half-float, a third more with the smaller copies for a print seen small.
- Whether a resting print stands in the rough tier's one still shape today (src/shop/roughthing.ts), and the
  frame's draws with 6 prints at rest today, both tiers.
- Which preset or script puts the lamp out (the talk's fact `lamp.out` is there; no preset is known to the
  builder yet).
- The camera thing's model as scaled into its kind's box: the lens's middle in the thing's own space, in mm.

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

## Order after this push

1. The prints of "Read before the build".
2. Rows for P1, P2, P6, P7, P8, P10, P11, P13 written and SEEN FAILING on a branch of the builder's own.
3. The build, in the shop's files alone. If a line of another builder's is needed, it is named with its owner
   and not written.
4. P9's print on both tiers; stills from the seat and at the reading pose on both tiers.
5. ONE trial, not offered. One sheet after it, laid by lot, its key to the lead alone.

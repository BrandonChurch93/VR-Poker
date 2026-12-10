# THE LENS'S DRAW SPREAD OVER FRAMES, THE WORLD KEPT AT THE SNAP'S TICK (the lead's B5643 (3))

Words only. No build, no src line. Written by the shop's builder, begun 9:53 PM MT, Dec 9, 2026 (clock read).
Labels: MEASURED (with its command), STATED (my own reading of code or a sum), UNKNOWN.
The headset is UNKNOWN in every line of this file (B5305): no ms, no count and no frame of it is said here.
"T" is the snap's tick. "The target" is the print's picture, 512 px square. "A part" is the lens's draw of some of
the shapes in one frame. "Whole" is when every shape has been drawn once into the target.

## What stands today (MEASURED)

- `npx vitest run --project browser tests/shop.printpicture.browser.test.ts` on scratch 04993a41: the snap's frame is
  the eye's 88 draws and 179,484 triangles and the lens's one draw of 22 draws and 94,292 triangles; together 110
  and 273,776 against budgets.rough 100 and 200,000. The eye leaves the lens 12 draws and 20,516 triangles.
- `node /tmp/fg/lv/lensparts5.mjs rough`: of the lens's 22 shapes, 14 stand in its view (50,276 triangles) and 8 are
  drawn though they stand outside it (44,016): seven skinned shapes, never read by the leaving-out (B5589 (4)), and
  Sal's head, which holds three drawn shapes under it.
- `node /tmp/fg/lv/kept.mjs rough` (tick 602, 21.6 s): 83 shapes shown; plain 57; skinned 9 on 5 skeletons of 29, 29,
  51, 50 and 51 bones (210 in all); instanced 17 with 164 drawn instances; 214 shape weights; 8 shapes see-through;
  48 with a shader of their own; 10 lights, one of which (the lamp) casts, its map 1,024 px square, made anew at
  each draw; the background a colour, no fog, no environment.

## (a) What is kept at the snap's tick, and the bytes

All of it is copied once, on the snap's frame, after the world's step of tick T and before any later step. Nothing
is made per snap: the rooms for it are made once when the drawer is put up, at the largest counts (P8 stays).
Only one set is alive at a time: STATED, a second snap cannot work for cameraRechargeSeconds (180 ticks).

| Kind | What is kept | Bytes (STATED, a sum on MEASURED counts) |
| --- | --- | --- |
| a still or plain shape (57) | its place in the room (16 numbers of 4 B) and whether it is shown | 57 x 64 = 3,648 B, and 57 B |
| a skinned shape (9) | its place, and its bind place turned back (three.js makes that anew from the place each frame) | 9 x 128 = 1,152 B |
| a skeleton (5) | every bone's finished place as the shader is given it (bones x 16 numbers) | 210 x 64 = 13,440 B |
| a head and the other shapes with weights | each shape weight (one number of 4 B) | 214 x 4 = 856 B |
| an instanced shape (17) | each drawn instance's place, and how many are drawn | 164 x 64 = 10,496 B, and 17 x 4 = 68 B |
| the lights (10) | level 4 B, colour 12 B, place 64 B, a spot's aim 64 B, a sky light's second colour 12 B | at most 156 x 10 = 1,560 B |
| the lamp's shadow | its own lens's place and view (2 x 64 B) and its MAP of tick T | 128 B, and the map 1,024 x 1,024 x 4 B = 4,194,304 B |
| the room | the background's colour 12 B; the lens's own place 64 B | 76 B |

In all, without the map: 31,481 B as a sum (kept.mjs's own sum of the first five rows' places is 29,016 B). With
the map: 4,225,785 B. The map's bytes are a sum from its size and one whole number a px; what the card really
holds for it is UNKNOWN.

How the map is kept without a draw (STATED, from three.js r185's WebGLShadowMap.js, not built): on the snap's
frame the lamp's map is not copied; it is handed to the lens, and the lamp is given a second map of the same size
for the frames after, until the target is whole. No draw is added. A copy would cost 1 draw and 2 triangles.

Three things here are UNKNOWN and are not hidden by the table:
1. An instance's own numbers besides its place (a card's face, a stack's colour): which instanced shapes hold them
   and how many bytes. Not read by kept.mjs.
2. Of the 48 shapes with a shader of their own, which are given a number that moves from tick to tick (the room's
   lamp and neon levels and the flagged mark in src/scenes/room/shapes.ts, the smoke, the liquid, the print's own
   fields). Each such number is 4 B kept; the count is not read. The room's, the smoke's and the liquid's are not
   the shop's files.
3. What it costs to hand the kept numbers to the card and the live ones back, each frame a part is drawn: a
   skeleton's bones and an instanced shape's places are sent twice in such a frame. No ms is said.

## (b) The count of frames

A shape is one draw and is never cut. A part is filled with whole shapes while the frame's own sum stays under
both bars. The allowance is not a number of this file: it is budgets.rough less what the eye drew in THAT frame,
by the renderer's own count, read when the eye's draw has ended. 12 draws and 20,516 triangles are the allowance
of the test's frame alone (the eye at 88 and 179,484); at ticks 720, 840 and 900 the eye is at 86 and 179,460.
Solid shapes may go in any part, the target's depth being kept between parts. See-through shapes go last, in the
last part, in the order one draw gives them. The target is cleared once, before the first part.

The test's frame, the 14 shapes in view, 50,276 triangles: 3 frames (STATED, a packing by hand on MEASURED counts).

| Frame | Shapes | Draws | Triangles |
| --- | --- | --- | --- |
| 1 | Donnie's head 11,840; Donnie's body 6,964; the rail 1,536 | 3 | 20,340 |
| 2 | the walls 6,714; the crates 4,368; the kegs 3,864; the stacks 3,360 | 4 | 18,306 |
| 3 | the floor 2,570; the table 2,440; the sleeves 1,444; the felt 1,216; the chairs 624; then see-through: the liquid 1,800; the bottle 1,536 | 7 | 11,630 |

This count needs the 8 shapes outside the view left out, and no build leaves them out today.

The worst frame, all 22 shapes, 94,292 triangles: 5 frames. By sum 94,292 / 20,516 is 4.6, so 5 is the least.

| Frame | Shapes | Draws | Triangles |
| --- | --- | --- | --- |
| 1 | Donnie's head 11,840; Donnie's body 6,964; the rail 1,536; the watch's dial 18 | 4 | 20,358 |
| 2 | Sal's head 11,709; the walls 6,714; the sleeves 1,444; the chairs 624 | 4 | 20,491 |
| 3 | the left hand 10,120; Vince's body 4,956; the kegs 3,864; Sal's jacket 1,415 | 4 | 20,355 |
| 4 | the right hand 9,644; the crates 4,368; Vince's jacket 3,508; Sal's body 2,646 | 4 | 20,166 |
| 5 | the stacks 3,360; the floor 2,570; the table 2,440; the felt 1,216; then the liquid 1,800; the bottle 1,536 | 6 | 12,922 |

Three cautions, all STATED:
- Frame 2 of the worst case stands 25 triangles under the bar. The eye's count moves by tick, so a packing made
  by hand for one tick is not the build's: the build fills each part from that frame's own count, and may take a
  frame more than these tables.
- A frame whose eye leaves less than the next shape needs draws no part. If the eye stood over 188,160 triangles
  for good, Donnie's head (11,840) would never be drawn and the target would never be whole. Whether any held
  night has such a stretch is UNKNOWN.
- On the scratch merge with the first table's 1a697d61 the lens draws one shape more, the snap's own print (1 draw,
  12 triangles; mail 237). It is a fault with its own row (P15) and is in neither table.

Film: the film tier has no such bar and draws the scene 16 times a still. My default: on film, and for any still
asked out of order, the lens draws whole in one frame as today. The spread is the rough tier's live frames only.

## (c) What the player sees on the paper meanwhile

Today (STATED from src/shop): the print's share of its picture is (tick - T) / (D - T), D being T +
printDevelopSeconds (240 ticks). With the slot's build the paper comes out plain from T + 1 to H - 1, H being T +
printOutTicks (60), and on H the print is in the room with its picture already a quarter come (60 / 240).

My default, the one rule for every case: THE PICTURE'S SHARE IS HELD AT 0 UNTIL THE TARGET IS WHOLE. A picture
with shapes missing is never put before the player. The paper is the plain paper until then.

My default for the case of the plain paper that becomes a print with its picture a quarter come (the first
table's case K): THE SHARE RUNS FROM H, NOT FROM T. D becomes H + printDevelopSeconds, that is T + printOutTicks +
printDevelopSeconds, both numbers config's own. No new number, no new draw. So a plain paper becomes a plain
print, and the picture comes up from there over the same 4 seconds. The target is whole long before H on this
machine (5 frames against 60 ticks), so the first rule then never shows: it stays as the guard.
What this default changes, said so it is ruled with open eyes: the row P6's sum ((tick - T) / (D - T)) and each
print's `developedAt` move by printOutTicks; P7's "D + 60" follows D.

Until the slot's build is in (today the print is made on T): the share is held at 0 until the target is whole and
then takes the value its tick gives it. STATED: at most 5 frames' worth of share appears at once; on this page
that is 10 ticks of 240.

## (d) The bars, as words

1. EVERY FRAME UNDER BOTH BARS. From the snap's frame to the frame the target is whole, in each frame the
   renderer's own count of the eye's draw and the lens's part together is no more than budgets.rough's draws and
   no more than its triangles. Read on every such frame; the largest is named in the row's print.
2. EACH SHAPE ONCE. The parts' draws and triangles summed are the count of one whole lens draw of tick T; no
   shape is drawn in two parts; after the target is whole no frame holds a part.
3. THE PICTURE IS OF ONE TICK. The target when whole against today's one-frame draw of tick T (the row's own
   draw, made on the snap's frame as in P1): the px that differ.
   MY PROPOSAL, named as a proposal: 0 px, with the lamp's map of tick T kept as in (a).
   Its reason: 0 is the one number that is not new. P1 and P12 hold 0 px today on both tiers, and by B5606 (4) a
   new number that decides what a player sees needs more than 0 px on the nights we hold. And one more, STATED:
   the headset's frames do not fall on the same ticks from night to night; with the map of a later tick the same
   snap would give different px by the frame rate, and P11 (a fresh page, the same px) could not be asked of it.
   With the map kept the picture does not depend on how many frames the spread took.
   WHAT I DO NOT KNOW: whether 0 px is reached at all. Parts drawn in another order than one draw's may differ
   where two shapes lie at the same depth (the felt, the line, the tape, the cards and the ranking card are
   drawn flat on the table's top), and in whatever of UNKNOWN 1 and 2 of (a) is not kept. No number is forecast
   (B5294). If you rule that the maps may be of later ticks, I propose no number tonight: it is UNKNOWN until read.
   How it is read, my default: a scratch tool in /tmp, no src line, that draws the lens in parts over the frames
   after tick 602 with the places kept, once with the map kept and once without, on the test's night and the held
   night, and prints the px differing from the one-frame draw. The proposal follows that print.
4. NOTHING MADE. From the snap's frame to the frame the target is whole the drawer makes no target, texture,
   material or shape beyond what one snap makes today (P8 and P10 as they stand).
5. THE EYE'S PICTURE IS UNTOUCHED. Each frame that holds a part, drawn twice, is the same px, 0 differing (P13 said
   of every such frame): the kept numbers are handed back before the next eye's draw.
6. THE PAPER. At every still from T to the frame the target is whole the print's field moves 0 px of the still
   against the same still with the fields left out; with the share from H, the same to H.

What the row named the snap's frame (P9, P14) then counts. Today it reads "one lens's draw on the snap's frame and
none on any other", FORM A, ruled in B5338 (b). On this road it would read: the lens's parts are on the frames
from the snap's on, one part a frame at most; bars 1 and 2 above hold; a snap pressed 90 ticks after one that
worked makes no row and no part. That is a ruled form changed, so it waits for your word and is not taken by me.
P1 then reads the target at the frame it is whole, not at the snap's frame. P2, P7, P10, P11 and P12 keep their words.

One open point of the rows, STATED: the page's rows draw stills by frame number, not a live loop. For bars 1, 2
and 5 the row must draw the frames from the snap's on in their order, one after another. My default: the spread
acts on frames drawn in rising order and a frame drawn a second time draws no part; whether the page's still
does that today is UNKNOWN, not read.

## What this file does not say

No ms. No headset count: in the headset one frame is two eyes, and what the renderer counts for it is UNKNOWN from
this machine. No look: no picture was made for this file.

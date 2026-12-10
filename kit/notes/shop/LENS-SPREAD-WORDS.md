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
1. (Read since: see MEASURED AFTER, FOURTH at the foot.) An instance's own numbers besides its place (a card's face, a stack's colour): which instanced shapes hold them
   and how many bytes. Not read by kept.mjs.
2. (Read since on three nights: see MEASURED AFTER, THIRD at the foot.) Of the 48 shapes with a shader of their own, which are given a number that moves from tick to tick (the room's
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
   WHAT I DID NOT KNOW WHEN THIS WAS WRITTEN (read since: see MEASURED AFTER at the foot): whether 0 px is reached at all. Parts drawn in another order than one draw's may differ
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

## MEASURED AFTER (10:05 PM MT, Dec 9, 2026, clock read): the scratch read of bar 3

`node kit/notes/shop/scratch/held/spread.mjs rough` (run as /tmp/fg/lv/spread.mjs on the unpushed scratch merge
194942c1; no src line; about 35 s a night). It draws the lens in parts from the page, a part a frame, each part
filled by that frame's own room under budgets.rough, and lays the whole target against the one-frame draw of the
snap's tick. It draws every shape the lens's draw would hold with nothing left out (42 or 43 shapes, 117,102 or
117,332 triangles), so it is the worst case and takes more frames than the tables of (b).

| Night | Frames | Largest frame | A: world kept, map of T kept | B: world kept, later maps | D: nothing kept | Cut alone, all on the snap's frame |
| --- | --- | --- | --- | --- | --- | --- |
| the test's night, snap on 600 | 7 (ticks 602 to 614) | 96 draws, 199,998 triangles | 0 px | 27,266 px (25,033 over 16 levels apart; the most 120) | 31,458 px | 0 px |
| the held night, snap on 622, the right hand holds the camera | 4 (ticks 624 to 630) | 97 draws, 200,000 triangles | 0 px | 9,792 px (5,075 over 16; the most 54) | 34,852 px | 0 px |
| the test's night with the lamp's chain pulled on tick 603 | 7 (ticks 602 to 614) | 96 draws, 199,998 triangles | 4,216 px, none over 4 levels apart, the most 2 | 31,486 px | 104,102 px | 0 px |

All px counts are of 262,144. Prints: spread.194942c1.test.txt, spread.194942c1.held.txt, spread.194942c1.lampout.txt.

What the three rows say:
- With the world and the lamp's map of tick T kept, the picture is today's picture, 0 px, on the two nights we
  hold. So 0 px is reached, and the proposal of bar 3 stands on a measure and not on a forecast.
- With the maps of later ticks it is not: one whole draw of the kept world a single frame later with that frame's
  map already differs by 7,613 px (test's night) and 5,096 px (held night).
- The third row is UNKNOWN 2 of (a) seen: when the lamp's chain is pulled while the parts are being drawn, the
  tool's kept set is not enough. 4,216 px differ by 1 or 2 levels. STATED cause, not measured: the room's shapes
  are given the lamp's level as a number of their own shader (src/scenes/room/shapes.ts), and the tool does not
  keep such numbers. For 0 px in that case those numbers must be kept too, and their files are not the shop's.

What the tool keeps (MEASURED by its print): 446 things' places (bones among them), 9 skinned shapes' bind places,
6 shapes' weights, 27 instanced shapes with every number an instance holds, 10 lights' levels and colours, 1 shadow
map with its place, the background. It keeps more instanced shapes than are shown (27 against 17).

Two things the build would have to do that the tool had to do, STATED:
- three.js clears the target at every draw when the room's background is a colour, even when told not to clear.
  The later parts are drawn with the background taken off and put back.
- three.js works the places out anew from the tree at every draw; that is switched off for the lens's part.

Not read by the tool: bar 5 (the eye's picture untouched in the frames that hold a part); any ms; the film tier;
the packing with the outside shapes left out. The tool's eye count on the test's night is 87 draws and 179,482
triangles a frame where the page file reads 88 and 179,484 on the snap's frame; the cause of that 1 draw and 2
triangles is not read, and with them the frame at 199,998 would stand at 200,000.

## MEASURED AFTER, SECOND (10:11 PM MT, Dec 9, 2026, clock read): the drawer's own shapes, and bar 5

The same tool with SPREAD_DRAWER=1 draws only the shapes the drawer's own lens's draw holds on the snap's frame
(what its leaving-out leaves in), read from the scene at the end of the drawer's own draw; and every still drawn
with its part after it is laid against the same still of a second page on which nothing is drawn in parts.
On the unpushed scratch merge 194942c1, about 60 s a night.

| Night | The one-frame draw | Frames | Largest frame | World and map of T kept | Later maps | Bar 5, each still against the second page's |
| --- | --- | --- | --- | --- | --- | --- |
| the test's night, snap on 600 | 23 draws, 94,304 triangles | 5 (ticks 602 to 610) | 94 draws, 199,973 triangles | 0 px | 27,266 px | 0 px of 57,600 at each of the 5 stills |
| the held night, snap on 622 | 18 draws, 74,318 triangles | 3 (ticks 624 to 628) | 84 draws, 199,785 triangles | 0 px | 9,792 px | 0 px of 57,600 at each of the 3 stills |

With every shape drawn (the first read run again with bar 5): 0 px of 57,600 at each of the 7 stills of the test's
night. Prints: spread.194942c1.drawer.test.txt, spread.194942c1.drawer.held.txt.

So the count of frames of (b)'s worst table, 5, is met by the tool filling each part from the frame's own room
(the 23rd shape is the snap's own print of P15). The 3 frames of (b)'s first table stay a sum: no build leaves
the 8 outside shapes out.

The room the tool takes is budgets.rough less the eye's draw of the scene. The page file counts 1 draw and 2
triangles more in a still than the eye's draw of the scene (88 and 179,484 against 87 and 179,482). STATED, not
read: something the still draws besides the scene. The build's room must be what is left after everything the
frame draws, not the scene alone; the largest frames above would then stand at 95 and 199,975, and 85 and 199,787.

## MEASURED AFTER, THIRD (10:20 PM MT, Dec 9, 2026, clock read): the materials' numbers, UNKNOWN 2 of (a)

The same tool has a fifth target, A2: as A (world and map of tick T kept), and besides every number of every
material is kept on the snap's frame and handed over for the lens's part and back after it: the material's own
numbers, yes-or-noes, colours and vectors, and every number, colour, vector, matrix and array of numbers the
renderer holds for its shader. The tool also prints which of those were not as they stood on tick T in any frame
that held a part. On the unpushed scratch merge 194942c1, every shape drawn, about 60 s a night.

| Night | A, world and map kept | A2, and the materials' numbers kept | Numbers that moved | Kept for A2 (the tool's own sum) |
| --- | --- | --- | --- | --- |
| the test's night, snap on 600 | 0 px | 0 px | 3 on 3 materials, 36 B | 100 materials, 11,562 values, 111,100 B |
| the held night, snap on 622 | 0 px | 0 px | 3 on 3 materials, 36 B | 98 materials, 10,709 values, 98,888 B |
| the lamp's chain pulled on 603 | 4,216 px, the most 2 levels | 0 px | 65 on 33 materials, 580 B | 100 materials, 11,562 values, 111,100 B |

The 3 that move on every night: the smoke's uTime and uWave (16 B each) and the print's own uPrintShare (4 B).
A is 0 px without them on the first two nights; why they change no px there is not read.

The 30 names that moved on the lamp-out night, by whose file gives them (STATED from the names, the files not
opened): the room's lampLevel (12 materials), uBulb (13), uLampLevel (2), uFanLampLevel (2), uRailLampLevel,
uCordTarget, and the bulb's color and diffuse; the men's uHeadFeltLamp, uEyeBulbPos, uEyeBulbColor, uEyeLamp,
uSalJacketLamp, uBodySkinLamp, uMenHandsTint, uDonnieLowerLidGain, uHeadWrapScale, uDonnieHairGain; the hands'
uHandFillColor and uHandBulbPos; the cards' uHeldCardFill and uHeldCardFillYou; the smoke's uDown, uLamp, uTime
and uWave; the lit words' emissive (twice) and emissiveIntensity; the print's uPrintShare. One of these is the
shop's. The whole list is in the print spread.194942c1.mats.lampout.txt.

What that says of (a) and of bar 3:
- UNKNOWN 2 of (a) is read on three nights, not in all: a night with a thing these three do not hold (the neon's
  flicker, the liquid, the flagged mark) may move numbers not named here.
- MY DEFAULT for the build, named as a default: every number of the material of every shape the lens draws is
  kept, read from the material and from what the renderer holds for its shader, and NOT a list of names. Its
  reason: a list is right only for the nights it was read on, and a number added later by another builder would
  be left out without a row turning red. The bytes are then at most the tool's sum, 111,100 B (it counts the
  scene's every mesh, shown or not, and counts a number given to 13 materials 13 times); the sum for the lens's
  drawn shapes alone is not read.
- The cost of that default is UNKNOWN: up to 11,562 values written over and written back in each frame that
  holds a part. No ms is said. A list of the 30 names would be 580 B and far fewer writes; I do not take it,
  for the reason above, and name it so you can rule the other way.
- Bar 3's proposal stays 0 px, now said with the materials' numbers of tick T kept besides the world and the map.
  By the tool it is 0 px on all three nights. No build is begun.
- (WRONG AS WRITTEN, see the CORRECTION in MEASURED AFTER, FOURTH: the tool does keep them.) UNKNOWN 1 of (a) (an instance's own numbers besides its place) is still not read: the tool keeps none and A
  is 0 px on the nights read, which says only that none of them moved in a way the picture shows there.
- STATED, not read: three of the head's numbers (uDonnieLowerLidGain, uHeadWrapScale, uDonnieHairGain) stand on
  one material that three men share and are likely set before each man's draw; the tool sees them "moved" by
  which man was drawn last. If so they need no keeping; the default above keeps them all the same.

## MEASURED AFTER, FOURTH (10:29 PM MT, Dec 9, 2026, clock read): the instances' own numbers, the shapes' own points, and the still's own draw

CORRECTION of a line of mine in THIRD: "the tool keeps none" of the instances' own numbers was wrong. I had not
read my own tool before writing it. Since its first run the tool has kept, for every instanced mesh, how many are
drawn, the places, the colours and every other number given once an instance, and handed them over in A. So A's
0 px was always read WITH them kept. What was not read was which they are, their bytes, and which move. That is
read now, with the tool printing them; and besides, every list of points and the like of every shape (540 lists)
is copied on the snap's tick and laid against what stands in each frame that holds a part.

On the unpushed scratch merge 194942c1, every shape drawn, three nights (the test's, the held, the lamp-out).

The instanced shapes shown on the snap's tick, the same on all three nights: 17 with 164 instances drawn; places
10,496 B; colours of their own on none. Other numbers given once an instance, by the tool's own sums:
cardUvOffset 416 B, cardHeldSeat 208 B and cardFront 832 B on the cards; placeForEyeA 8,896 B and placeForEyeB
8,896 B on 16 shapes; whiskeyFit 80 B. As a sum of mine 19,328 B. (a)'s table lacked that row; with it (a)'s
sum without the map and without the materials is 31,481 + 19,328 = 50,809 B.

What moved between the snap's tick and the whole target:

| What | Bytes | The test's night | The held night | The lamp-out night |
| --- | --- | --- | --- | --- |
| the snap's own print ("every print"): its instance's place and placeForEyeA | 64 B and 64 B | numbers differ | numbers differ | numbers differ |
| the smoke's threads: aStart (given once an instance, on a plain mesh) | 32 B | numbers differ | numbers differ | numbers differ |
| the unlit words of the page (ui.words.rough.unlit): color | 1,152 B | written anew, same numbers | written anew, same numbers | numbers differ |
| the unlit words: position, uv | 1,920 B | written anew, same numbers | the same | the same |
| the lit words (ui.words.rough.lit): position, normal, uv, color | 20,812 B | written anew, same numbers | the same | the same |
| the flare's pieces (shop.flare.pieces, the shop's): position, aSize, aColor, aKind, aThin | 9,984 B | written anew, same numbers | the same | the same |

No card's number and no stack's moved on these nights. The tool's own sum of all that moved: 34,028 B, of which
with numbers that differ 160 B (1,312 B on the lamp-out night).

What that says:
- The print's own instance goes when P15 is mended (the print is then not in its own picture).
- The smoke's two shapes hold numbers given once an instance on a plain mesh. The tool does NOT keep those
  (it looks at instanced meshes alone), and aStart differs on every night read, with A at 0 px all the same. Why
  it changes no px is not read. A new kind for (a): STATED, the build must keep them or name the smoke out.
- A NEW KIND for (a), not in its table: a shape whose own points are written anew by its owner (the page's words,
  the flare's pieces). On the lamp-out night the unlit words' colours differ and the tool keeps no points; A2 is
  0 px all the same, why not read. MY DEFAULT for the build: on the snap's frame, of the shapes the lens draws,
  every list whose count of writes (three.js keeps one a list) has moved since the drawer first saw it is copied;
  no list of names. On these nights that set is 33,900 B as a sum of the table above without the print's.
  Its cost when such a shape lies in a part: the list is sent to the card twice in that frame. No ms.
- STATED from the print spread.194942c1.drawer.test.txt, not read by a run of its own: of the 23 shapes the
  drawer's own lens's draw holds on the test's night, none is the flare's, the words' or the smoke's. So with the
  drawer's leaving-out as it stands today, the only moving list in the picture on that night is the print's own.
- One thing of the shop's seen here and not gone after: the flare's pieces are written anew (9,984 B) with the
  same numbers in each frame read after the snap. Whether that is every frame of the night is not read.

THE STILL'S OWN DRAW, MEASURED on all three nights: one still more after the target is whole, nothing drawn in
parts: the eye's draw of the scene 87 draws and 179,482 triangles (77 and 167,724 on the held night); the count
that stands when the still is back 88 and 179,484 (78 and 167,726). So the still draws 1 draw and 2 triangles
besides the scene. STATED from src/capture/api.ts (the comment at B767 (2), read, not changed): on the flat
screen the scene is drawn into a target and the canvas gets one graded quad after it. STATED from the same file:
the headset's draw calls the renderer on the scene alone; no headset count is said (B5305).
What it does to bar 1: the tool took its room from the eye's draw of the scene alone. As sums, with the quad:
the test's night's largest frame 97 draws and 200,000 triangles; the held night's 98 and 200,002, over the
triangles' bar by 2. The quad is drawn after the scene, so the drawer cannot count it in the frame it is drawn
in. MY DEFAULT for the build, named as a default and a point for your ruling: the room is the bars less the
larger of two counts: this frame's draw of the scene, and the WHOLE count of the frame before less the part the
drawer itself drew in it. STATED from src/capture/api.ts, read and not changed: each system's draw is called
before the renderer's count is set back to nothing, on the flat screen and in the headset's draw alike, so the
shop's own draw can read the frame before's whole count with no line in a file that is not the shop's. Not built.

## MEASURED AFTER, FIFTH (10:39 PM MT, Dec 9, 2026, clock read): the flare's night, and why the smoke's aStart changes no px (B5672 (2))

WHY A IS 0 PX WHILE THE SMOKE'S aStart DIFFERS. MEASURED earlier on 6172cdd8 by lensparts5.mjs (lp5.h6.out, the
test's night, rough): hidden alone, the smoke's sheets, the smoke's threads, the lit words and the unlit words
each change 0 px of the lens's picture; each is "sphere outside, box outside" of the lens's view (they are not
left out by three.js itself, so they cost draws, and they land no px). The drawer's own leaving-out leaves all
four out. STATED: the lamp-out night has the same lens and room on the snap's tick. The held night: not read.

THE FLARE'S NIGHT (take.flare.json: a road flare bought on tick 40, struck on 540, the snap on 600, the right
hand holds nothing), the tool with two more targets: A3, as A2 and every list whose numbers are not the snap's
tick's kept; A4, as A3 and every plain number of each light and its shadow kept. Unpushed merge 194942c1, rough.

| Shapes | The one-frame draw | Frames | Largest frame (tool's count) | A | A2 | A3 | A4 | Bar 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| every shape | 47 draws, 117,612 triangles | 7 (602 to 614) | 100 and 199,998 | 40,246 px, most 2 levels | 17,997 px, most 2 | 0 px | 0 px | 0 px of 57,600 at each of 7 stills |
| the drawer's own | 26 draws, 94,814 triangles | 5 (602 to 610) | 99 and 199,992 | 190,813 px, most 5 | 13,826 px, most 2 | 0 px | 0 px | 0 px at each of 5 stills |

So on the flare's night the materials' numbers are not enough (13,826 px by 1 or 2 levels) and the lists are
needed: with the flare's five lists of tick T kept the picture is 0 px. No light's plain number moved. The
moved materials' numbers there: uFlareLevel on 11 of the room's materials, the glare's opacity, the smoke's two,
the print's share. As sums with the still's quad the largest frames stand at 101 and 200,000 (every shape) and
100 and 199,994 (the drawer's own): the drawer's own is at the draws' bar, not over it.

## AS BUILT (1:02 AM MT, Dec 10, 2026, clock read): scratch/shop_wire_builder-spread 891a6656, src/shop alone

Ruled by the lead's B5656, B5672, B5713 and B5723. The spread does NOT stand until the whole browser file and the
whole shop group are both read on the merge with nothing red off the named list (B5713 (3)); at this writing the
browser file is read (2 failed, both P15, EXPECTED; 30 passed; 4 skipped; 491 s; merge 8bd6cf76, unpushed) and the
shop group is running.

Commits: 962e3dfd (lenskeep3d.ts, the keeper), 6a213171 (pieces3d.ts), 303c0939 (printpicture3d.ts, the spread),
525f7e7f (a lens that sees no shape still makes its one draw), 891a6656 (the shapes laid over the fewest frames).

Where the build differs from the words above, each difference seen as a red row first:

- THE FRAME NUMBER. three.js r185 refreshes a skeleton, a list and an instanced shape's rows once per
  `renderer.info.render.frame`. The eye's shadow pass refreshes them under the number the lens's later draw would
  list with, so the kept bones stood at the new tick (P16.3 red). The number is stepped once before a later part's draw.
- WHAT IS KEPT BESIDES (a): each drawn shape's run of its geometry (start and count) and its instance count;
  src/shop/pieces3d.ts reads its count of pieces from that run.
- A LIST AT FIRST SIGHT. A list already written, or one its maker says is written again (not static), is copied at
  the keeper's first sight of it, as at a first sight on a snap's frame. Wider than B5672 (2)'s words; allowed by
  B5713 (2). Without it the flare's night read 13,826 px (the first drawn frame of the test IS the snap's frame); with
  it 30 lists are kept on that night, none unkept, 0 px.
- THE FIELD UNTIL WHOLE. The print's field is not laid until the frame after the last part (share 0 was not 0 px).
  On the snap's frame it is drawn once writing no colour and no depth, so its program and geometry are made on that
  frame and not on a later one (P16.7): 1 draw and 2 triangles in that frame's scene.
- A LENS THAT SEES NO SHAPE still makes its one draw on the snap's frame (tests/shop.lenshand.test.ts L4).
- THE LAY. The shapes left are laid over frames before a share is drawn: the simple way (a frame at a time, the
  largest solid shapes first), then, where the sums say fewer frames could hold them, each solid shape into the
  emptiest share it fits, the fullest, or the first; the fewest frames stand. A frame draws the first share that fits
  its own room and lays anew where none does. Seen red first: P9/P14 and P10 on the 8-snap night, whose 8th snap took
  6 frames (25 draws against a room of 7 a frame). After: 4, 6, 4, 4, 7 draws on ticks 2202 to 2210.
  It tries three plain ways, not every laying. A part's size is cut from the count left in its frame, so a heavier
  scene adds frames and never count; the rows that catch added frames are P9/P14 and P16.4.

MEASURED on this machine (software drawing; the headset UNKNOWN):

- P16.1, scene + part by the page's count, the test's night ticks 602 to 610: 88+5, 87+4, 87+2, 87+5, 87+7 draws;
  179,484+20,370, 179,482+20,491, +19,764, +20,056, +13,623 triangles. Held night 624 to 628: 78+6, 77+7, 77+5;
  167,726+31,987, 167,724+32,061, +10,270. The flare's night is within the triangles by 6.
- P16.3: 0 px of 262,144 on the test's night, the held night, the lamp-out night and the flare's night; film 0 px.
- The room left for the lens on each snap's first frame of the 8-snap night: draws 13, 12, 11, 10, 10, 9, 8, 7;
  triangles 20,518, 20,492, 20,466, 20,450, 20,424, 20,398, 19,878, 19,876.
- The keeper's cost on the snap's frame, first snap of a fresh page (/tmp/fg/lv/cost.mjs, a print not committed):
  the test's night 18 lists, 832,996 bytes, 446 things' places 57,088 bytes, 7,200 numbers 57,600 bytes, the taking
  4.3 ms; the flare's night 30 lists, 845,748 bytes, 449 things, 8,428 numbers, 3.9 ms; the spare map 0.5 ms.
  The spare shadow map: the lamp's, 1024 x 1024, RGBA bytes and an unsigned-int depth texture: 8,388,608 bytes as a
  SUM from the formats; what the card holds is UNKNOWN.
- ms by the drawer's tool, rough: the first part 8.5 to 10.5 (33.2 once, cause UNKNOWN), later parts 1.8 to 4.9; a
  scene's draw with no part 26.5 to 30.7. No bar in ms from this machine (B5713 (1)).

UNKNOWN or STATED: 5 programs are made on the second draw of the snap's frame (cause not measured); whether a
laying in 5 frames is found on a night heavier than the 8-snap night; what a sixth frame looks like (by the build:
the picture whole one frame later, nothing else); a second snap while a spread is open is named late; not kept:
which picture a material holds, and the pictures' contents; the headset's ms and memory.

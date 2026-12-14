# B7776 5: one paint for rest and one for the laugh: what it would
# cost, by file (9:34 AM MT, Dec 14). On paper. No start. No line typed.
# Nothing chosen, named or placed. No bar MET.

Reads named first at 4c41f8b67 (with the tool b7776_5.bytes.py; output
b7776_5_bytes.reads.json, exit 0). The tree /tmp/w/j3 stays at
0743e0b4e, status 0. Numbers are from that json or from the lines
named, unless marked "by hand".

## Misses, first

1. THE CASE FOR A SECOND PAINT IS WEAKER THAN MY MAIL ON B7772 SAID.
   B7772 (iii) held that the laugh wants 0.90 K, 6 steps more, because
   one paint serves rest and laugh. That was reckoned on a box of
   which only 0.576 (film) and 0.419 (rough) was repainted skin at the
   laugh. On boxes that hold (B7776 4) the first repaint acts at the
   laugh nearly as at rest: q's median 0.785 beside 0.765 (film),
   0.819 beside 0.805 (rough); and with it the laugh reads NEARER the
   copies (1.0805, 1.0882 beside 1.0641, 1.0577, drawn) than rest does
   (1.1379, 1.1615 beside 1.0915). By my own numbers a second paint
   for the laugh is NOT shown to be needed. I do not choose.
2. One read printed src/scenes/donnie/built/head.json whole (a cat
   where a sed -n was meant): a read, nothing written.
3. My search for tests that pin a head's picture count or bytes was
   by rg on a few words: none FOUND, which does not prove none.
4. What three's own loader does with a slot or a morph's colours I
   say from the three I know, NOT READ in the tree's node_modules,
   but for one line named below.

## 1. Where the head's colour picture is bound

IN THE FILE (both tiers): material donnie_clay_face, its
pbrMetallicRoughness.baseColorTexture, image
donnie_clay_face-colour.film (jpeg, 2048 by 2048, 469,482 bytes) or
donnie_clay_face-colour.rough (png, 1024 by 1024, 445,752 bytes). The
material's keys are name, normalTexture, pbrMetallicRoughness: no
emissive and no occlusion slot. Film carries 4 pictures, rough 3.
IN THE PAGE, no line of src binds it by name:
- src/core/prefetch.ts l.38 lists the head's file; l.67 loadGlb hands
  it to three's GLTFLoader, which sets the material's map.
- src/scenes/donnie/built/wear.ts l.26 to l.28: donnie_clay_face is
  KEPT "as the file has them, with their colour pictures and normal
  maps".
IN THE SHADER, in this order:
- three's own #include <map_fragment> samples map;
- three's own #include <color_fragment> multiplies by the point's
  colour: the head draw ALREADY carries COLOR_0 (VEC4, 16 bit,
  normalised); it is 1.0 on every point of the blotch box;
- src/world/lights.ts, the head-skin patch (l.1361 on): the grade is
  laid after color_fragment (anchor l.1448, the line l.1465).
WHAT TELLS THE SHADER OF THE LAUGH: nothing in the fragment stage. The
patch's uniforms are uHeadFeltLamp, uSalRimColor,
uSalBrowBandStrength, uDonnieLowerLidGain, uHeadWrapScale,
uDonnieHairGain (l.1367 to l.1372). The laugh is known in
src/faces/head.ts l.204 to l.205 (applyFace writes each shape's
weight into morphTargetInfluences), which three hands to the vertex
stage. lights.ts reads no morphTargetInfluences (rg: 0 lines). The
head draw has 67 shapes (film), 57 (rough); each carries POSITION
only.

## 2. What would carry a second paint: three ways, none chosen

WAY A, a second whole picture.
- Bytes: film +496,494 (my scratch paint as encoded; my scratch head,
  which carries both, is 8,227,792 beside 7,731,296); rough +469,175
  (3,958,392 beside 3,489,212).
- In the file: one more image and texture, and a slot to hang it on,
  or a second file with a line in prefetch.ts l.38's list.
- Lines NOT TYPED, all in lights.ts's head-skin patch, the light's
  file: a sampler uniform, a float uniform, one mix line after
  map_fragment, a suffix on the cache key (l.1363), one line a frame
  setting the float (beside l.1528); and a way for lights.ts to learn
  the laugh's weight, which it has not today.
- On the card, by hand: a second 2048 by 2048 picture is 16 MB at 4
  bytes a texel, about 21 MB with its smaller copies; rough's 4 MB,
  about 5 MB.
WAY B, the least rectangle round the repainted texels only.
- Film: cols 439 to 1416, rows 497 to 972 (465,528 texels; 194,545
  moved): jpeg 85: 21,573 bytes; jpeg 92: 32,506; png: 156,295.
- Rough: cols 234 to 719, rows 165 to 324 (77,760 texels; 26,957
  moved): jpeg 85: 6,015; jpeg 92: 8,538; png: 56,931.
- Lines NOT TYPED: Way A's, and two more to place the rectangle.
WAY C, a colour per point that rides the laugh's own shapes.
- Bytes for one shape: 3 a point: 37,497 (film, 12,499 points),
  20,355 (rough, 6,785); 4 a point: 49,996, 27,140.
- three 0.185 (package.json l.73) has a morphcolor_vertex chunk
  (FOUND in node_modules); no line of src uses morph colours (rg: 0).
  If the loader takes a shape's COLOR_0, no line of lights.ts is
  needed: NOT READ, not tried.
- What it cannot do: only 31 points (film) and 13 (rough) lie in the
  blotch box, 886 and 449 in the cheek: it can lay a smooth tint, not
  redraw a blotch's edge. A point's colour multiplies and is at most
  1: it can take red down, it cannot lift green and blue as the first
  repaint did to hold the level (+5 steps each).
- The laugh is many shapes: a tint on one rides that one alone.

## 3. What any placed paint costs beside the bytes

- src/scenes/donnie/built/head.json l.6 and l.7 pin the two head
  files' blobs; the file says it is made by
  src/scenes/men/headtable.tool.ts and not edited by hand. True of a
  first repaint as of a second.
- tests/scene.donnie.mouth-tone.test.ts l.31 runs
  pipeline/mouth/paint_tone.py on the head file's ONE colour picture
  with the grade: a second picture would not be seen by it; the test
  of record would judge the rest paint alone. I change no test.
- config/showcase.json l.1417: budgets.site.firstLoadMb is 25;
  tests/livesound.radio.test.ts l.273 holds the shipped list's first
  load to it. The present reading is NOT HELD (no test run). Way A
  would add about 0.47 MB (film) or 0.45 MB (rough), by hand.
- 20 and more test files open donnie-head.*.glb (rg); which of them
  would change with a second picture is NOT RECKONED.

## Not held

The present first-load reading; what three's loader does with an
unused slot or a shape's COLOR_0; the laugh's weight as one number
(which shapes, what sum); a still with any second paint (no start).

Nothing chosen. Nothing named, offered or laid. No bar MET.

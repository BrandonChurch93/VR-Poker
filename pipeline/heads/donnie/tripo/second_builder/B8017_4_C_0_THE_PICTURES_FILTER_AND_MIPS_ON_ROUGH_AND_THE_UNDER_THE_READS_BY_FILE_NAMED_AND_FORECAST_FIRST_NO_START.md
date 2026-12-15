# B8017 4 (c): the picture's filter and mips on rough, and the under: the reads by file named, the forecast FIRST. No start

Written 5:51 PM MT Dec 14, before any read for it. By git show and
git grep at 07307998, fetching nothing; and by file on the two
rough head files my sum already opened (the page's, read alone;
scratch Z) and on the kept rough stills. No start, no make.

Held already and not written twice: the face's picture is 1,024
by 1,024 on both heads; the under's marked texels are 3,526;
Z's red less blue there is 0.067, 0.073, 0.082 (10th, median,
90th) and the mask's second term rises from 0.03 to 0.09
(b7984_mask.reads.json; lights.ts l.1452 to l.1465); the stills
over the sum are ONE lift, 1.13 (B8017_4_B_0).
SEEN by hand in those figures, before any read: Z's under sits
ON the mask's ramp; red less blue need rise only 0.017 to bring
the mask to 1; the twin's red less blue beside it is 0.42. So a
filter that mixes about 5 in 100 of the twin's texels into a px
would close the mask's fall. But it would then lift the three
channels unlike (by hand 1.155, 1.125, 1.117 over the sum), not
as one 1.13.

## The reads, named before they are made

W1 git grep -n -E of "anisotropy|minFilter|magFilter|
   generateMipmaps|Mipmap|NearestFilter" in src at 07307998:
   the files and lines that set how a head's picture is read.
W2 the page's rough head at 07307998 by git show (public/assets
   /men/donnie-head.rough.glb): its json's samplers, textures
   and images (the filter the file itself names, the picture's
   kind and bytes).
W3 by file, a tool pushed before it is run: for the under, the
   marked texels' box (wide, high) beside the px patch's box on
   the kept still (so the texels a px spans, each way); the
   mask and the graded sum on the picture's own mips 1 to 4
   (2 by 2 means in linear light) where a mip's texel lies
   whole in the marked patch, and where it straddles its edge.

## Forecast

F437. (i) No line of src sets a filter or anisotropy on a
      head's picture: three's default stands (mips made, three
      way linear, anisotropy 1) (2 in 3). (ii) A px of the
      under spans 2 to 4 texels each way: mip 1 to 2 (1 in 2).
      (iii) Where a mip's texel lies whole in the patch the
      mask stays within 0.03 of 0.81: the filter CANNOT make
      the under on px that see marked texels alone (3 in 4).
      (iv) So the filter is OUT for the px 3 px in, unless one
      way a px spans over 8 texels (the skin seen edge on):
      then NOT OUT. I say OUT (1 in 2).

## [5:53 PM MT: W1, W2 home; a miss; F437 (i); the tool named]

MISS: W1's grep was printed cut at 50 of its 81 lines; the rest
   was printed after (the same grep, the same tree).
W1 81 lines in 20 files of src: core/sampler.ts,
   faces/strand-tile.ts, hands/built.ts,
   scenes/donnie/built/props.ts, scenes/room (dartboard, shapes,
   surfaces), scenes/table (card-atlas, draw),
   scenes/vince/puppet/props.ts, shop (draw3d, flare3d, props3d,
   roughthing), ui (roughbatch, watch3d, words3d), world
   (README.md, look.ts, materials.ts). None is a men's head
   loader. src/world/materials.ts l.18 to l.37 (read for it)
   sets mips, three way linear and look.materials.anisotropy
   (config/look.json l.233: 1) on the surface DETAIL layer it
   makes, not on a head's picture. So no line of src sets a
   filter on the head's picture.
W2 the page's rough head at 07307998 (3,489,212 bytes by git
   show): one sampler for its three pictures: magFilter 9729
   (linear), minFilter 9987 (linear between texels and between
   smaller copies), both wraps 33071 (clamped). The face's
   colour picture 'donnie_clay_face-colour.rough' is a png of
   445,752 bytes; the materials donnie_clay_face AND
   donnie_clay_teeth both draw it. No anisotropy is named in the
   file: three's own 1 stands.
SO: the head's picture is read WITH smaller copies, blended
   three ways, anisotropy 1: where the skin is seen edge on, the
   card picks the copy by the LONGER way a px spans, and blurs
   both ways by it.
F437. (i) STOOD. (ii) to (iv): by the tool.
W3 THE TOOL, pushed with this bracket BEFORE it is run:
   b8017.mips.py (the command /dev/shm/s1/b8017_mips_rest.sh:
   b7984_knee_rest.sh with the tool's and json's names changed
   and REPO, REV=07307998, ZGLB added; the page's head read by
   git show, no file made).

## [5:54 PM MT: the mips' tool home; F437; W4 and F438 named]

b8017.mips.py ran once, exit 0, by file
   (b8017_mips.rest.reads.json).
ON THE PX: the under's patch at rest is 389 px, x 948 to 992, y
   597 to 608 (45 wide, 12 high), spreads 10.41 and 3.25; 138 px
   lie 3 px in. ON THE TEXELS: 3,526 marked, x 519 to 672, y 74
   to 121 (154 by 48), spreads 38.12 and 8.04. Texels a px
   spans: 3.01 by area; 3.66 long with long; 2.47 short with
   short: copies 1 to 2. (Which way lies which is NOT READ.)
ON THE COPIES, where a copy's texel lies WHOLE in the patch: the
   mask on Z, median: 0.8135 (the picture), 0.8361 (copy 1),
   0.8583 (copy 2), 0.8642 (copy 3), 0.8882 (copy 4, 4 texels);
   graded green Z over the twin 0.8887, 0.9022, 0.9154, 0.9189,
   0.9333; red 0.4535, 0.4616, 0.4659, 0.4686, 0.4738. So on px
   that see marked texels alone the copies lift the three
   channels by 1.02 to 1.03 (copies 1 to 2) of the 1.13.
WHERE A COPY'S TEXEL STRADDLES THE EDGE: the mask on Z is 1.0 at
   its 10th, median and 90th on copies 1 to 3 (half or more
   marked: 85, 37, 19 texels), green and blue 1.0, red 0.749,
   0.626, 0.627. As seen by hand: a little of the twin's red
   closes the mask whole. But red then reads 0.63 to 0.75; the
   stills' red is 0.514 beside the paint's 0.500.
F437. (ii) STOOD (2.5 to 3.7). (iii) STOOD at copy 1 (0.836),
   FELL at copy 2 (0.858, 0.045 off). (iv) NOT YET: the px 3 px
   in lie 7 to 11 texels in; copy 2's blend reaches 4 to 8.
W4, named now, the tool pushed with this bracket BEFORE it is
   run: b8017.depth.py (the command
   /dev/shm/s1/b8017_depth_rest.sh): the under's px by depth in
   the patch (1 to 2 px in ... 5 and over): Z over the twin
   before tone as drawn, median r, g, b.
F438. Green stays within 0.02 of 1.008 and red within 0.02 of
   0.514 at every depth from 3 px in (2 in 3): then an edge
   bleed does NOT make the under on those px, and the filter is
   OUT as the whole of it (it keeps its 1.02 to 1.03). If green
   falls by over 0.04 from 3 px in to the deepest, the bleed is
   in it.

## [5:55 PM MT: the depth tool home; F438 STOOD; the filter OUT as whole]

b8017.depth.py ran once, exit 0, by file
   (b8017_depth.rest.reads.json). Z over the twin before tone as
   drawn, median red, green, blue, by depth in the patch: 1 to 2
   px in (82 px) 0.5293, 1.0377, 1.0377; 2 to 3 (73) 0.5102,
   1.0072, 1.0026; 3 to 4 (58) 0.5087, 1.0009, 1.0016; 4 to 5
   (50) 0.5149, 1.0078, 1.0149; 5 and over (30) 0.5164, 1.0227,
   1.0139.
F438. STOOD: from 3 px in green is 1.001, 1.008, 1.023 and red
   0.509, 0.515, 0.516; green does NOT fall toward 0.89 as the
   px lie deeper (it is highest at the edge, 1.038, and second
   highest at the deepest).
SO: the picture's filter and mips CANNOT make the whole of the
   under: OUT as its cause, and how: (1) no line of src sets a
   filter on the head's picture; the file's own sampler stands
   (mips, three way linear, anisotropy 1); (2) a px spans 2.5 to
   3.7 texels: copies 1 to 2; (3) on copy texels whole in the
   patch the mask rises only from 0.81 to 0.84 to 0.86: a lift
   of 1.02 to 1.03 of the 1.13; (4) an edge bleed WOULD close
   the mask (1.0 on every straddling copy texel) but the px 5 px
   in and over, 12 to 18 texels in, read green 1.02 like the
   rest, and red stays 0.51. What it keeps: 1.02 to 1.03 of the
   lift, with the lip knee's 1.04 at scale one. LEFT of the 1.13
   after both: about 1.06 by hand: the felt lamp's gate
   (B8017_4_B_0: CAN) or the scale on rough (NOT CHECKED), not
   told apart by file.
F437 (iv). STOOD: OUT for the px 3 px in.

No bar MET. Nothing named, offered or laid.

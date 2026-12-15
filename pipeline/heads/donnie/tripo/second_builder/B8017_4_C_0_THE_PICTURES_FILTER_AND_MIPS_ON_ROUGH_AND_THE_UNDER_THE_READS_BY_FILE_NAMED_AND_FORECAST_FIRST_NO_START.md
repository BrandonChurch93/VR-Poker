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

No bar MET. Nothing named, offered or laid.

# B7984, my own default after 3 (b): by sum on the texels, does the skin grade's mask fall on Z's marked texels and give N5's reading? Rule and forecast FIRST

Written 5:05 PM MT Dec 14, before b7984.mask.py is run (pushed with
this, parsed). By file; no start; no head made; nothing typed
in a file of record. B7876 6: a read by file, forecast first.

## Why

N5 read, before tone, Z over the twin: cheek (green alone
painted x0.5) red 0.938, green 0.458, blue 0.926 at the laugh
(0.932, 0.460, 0.927 at rest); jaw (blue) 0.997, 1.003, 0.504;
under (red) 0.516, 1.008, 1.016, its red leaning 0.458 to 0.534
by thirds. The way back is whole (B7974_3_0, F412). By git
(B7984_3_B_1) the skin grade's mask is made from the paint's
own lightness and its red less blue. This sum asks whether THAT
mask falls on Z's marked texels, and by how much.

## Rule

Two head files, read alone: the page's rough head
(/tmp/w/j3/public/assets/men/donnie-head.rough.glb) and Z
(/dev/shm/s1/b7937/donnie-head.rough.scratch.glb). The marked
texels are those where the two colour pictures differ, named by
the one channel that differs. Per texel, linear: lightness L =
0.2126 r + 0.7152 g + 0.0722 b; mask = smoothstep(0.14, 0.26, L)
times smoothstep(0.03, 0.09, r less b); graded = paint times
(1 + (G - 1) mask), G = 1.92, 2.48, 2.28 (lights.ts 158, 1463,
1465). Then Z's graded over the twin's, by texel.
LEFT OUT, said: the vertex colour (reported; taken as 1); the
mouth's keep (taken 0; my 1:10 PM sum read the mask 1.0000 on
cheek and jaw; not read for the under); the filter; every light
(a sum of texels, not of px: the px weigh the texels otherwise);
the knee; the felt's gate; specular.
SEEN BEFORE THE FORECAST, by hand from numbers already pushed
(b7937_make.reads.json, the old paint's medians 219, 122, 121;
219, 149, 141; 217, 152, 143): the cheek's median texel gives a
mask of about 0.88 with green halved, and 0.942, 0.464, 0.932.
So F416 is NOT blind for the cheek.

## Forecast

F416. Cheek: Z's mask median 0.84 to 0.91, the twin's 1.00;
      graded, median: red 0.93 to 0.95, green 0.455 to 0.47,
      blue 0.92 to 0.94. Jaw: Z's mask under 0.99 on under 2 in
      100 texels; red and green 1.000, blue 0.500. Under: Z's
      mask under 0.99 on 20 to 80 in 100 texels; its median
      green and blue 0.87 to 1.00; red's 10th 0.43 to 0.46 and
      90th 0.50.
F417. The vertex colour is not 1 everywhere (median 0.9 to 1.0).

## [The sum is home, 5:07 PM MT: b7984_mask.reads.json]

One run, 5:05 PM, by file. The tree's status 0 after it. All
ratios here are BEFORE TONE; the sum's are of texels, not of px.
Low, median, high are the 10th, the median, the 90th of texels.

CHEEK (green marked, 4,223 texels). The paint's lightness: the
twin 0.297, 0.304, 0.317; Z 0.229, 0.234, 0.242 (inside the
mask's 0.14 to 0.26). Red less blue 0.503 to 0.525 on both. THE
MASK: the twin 1.000 on all; Z 0.834, 0.880, 0.939, under 0.99
on 100 in 100 texels. Graded, Z over the twin: red 0.920,
0.943, 0.971; green 0.446, 0.462, 0.481; blue 0.907, 0.933,
0.966. N5 READ 0.938, 0.458, 0.926 at the laugh and 0.932,
0.460, 0.927 at rest: the sum's medians lie within 0.011 of
both.
JAW (blue marked, 3,270 texels). The mask 1.000 on both, under
0.99 on 0.2 in 100. Graded: red 1.000, green 1.000, blue 0.496,
0.501, 0.504. N5 READ 0.997, 1.003, 0.504.
UNDER (red marked, 3,526 texels). Lightness: the twin 0.385,
0.390, 0.400; Z 0.314, 0.317, 0.324 (over 0.26). Red less blue:
the twin 0.409, 0.422, 0.437; Z 0.067, 0.073, 0.082 (INSIDE the
mask's 0.03 to 0.09). THE MASK on Z 0.677, 0.814, 0.948, under
0.99 on 99.9 in 100. Graded: red 0.421, 0.454, 0.491; green
0.808, 0.889, 0.969; blue 0.819, 0.895, 0.971. N5 READ 0.516,
1.008, 1.016. THE SUM AND THE STILL DISAGREE HERE: the sum's
green and blue lie 0.12 under the reading.
THE VERTEX COLOUR on the face's material: 6,785 points; least
0.017, 0.004, 0.006; median 1.000; greatest 1.000. Taken as 1
in the sum; where on his face it is under 1: NOT READ.

F416. Cheek: all five STOOD. Jaw: STOOD (blue 0.501, I wrote
      0.500: stood to two places). Under: "20 to 80 in 100"
      FELL (99.9); green and blue's medians STOOD (0.889,
      0.895); red's 10th FELL (0.421, I wrote 0.43 to 0.46);
      its 90th FELL (0.491, I wrote 0.50).
F417. STOOD (median 1.000; not 1 everywhere).

WHAT IT FINDS, as a sum: on the cheek the skin grade's mask
falls from 1.00 to 0.88 where green alone is halved, because
the paint's lightness drops into the mask's own ramp; and that
alone gives N5's three ratios. The crossing on the cheek lies
in the skin grade's mask (lights.ts 1452 to 1465): by sum and by
the still together. NOT a bar; the eye has judged nothing.
WHAT IT DOES NOT FIND: the under. By the lines as I read them
the mask must fall there too (red less blue), and the still
shows no such fall.

SEEN, from numbers home, before F418: the under's reading over
the sum is 1.138 (red), 1.134 (green), 1.135 (blue): ONE factor
on all three. And N5's thirds of the under's red ran 0.458 to
0.534: 0.458 is the sum's own 0.454.

## Next, by file, forecast first: the lip knee on the under

lights.ts is named already (89701141e). I recall of the knee
only what the 12 lines say: line 1424, the peak channel over
0.550, a place abs(x) under 0.048 to 0.064, y -0.155 to -0.064
(it holds jaw and under, not cheek). Its lines are read AGAIN
by git before a word of what it does; then summed by texel in
b7984.knee.py (pushed before its run), the knee once at none
and once at full, the place NOT summed (said).

F418. The knee scales all three channels by one factor made
      from the peak channel. At full on the under's texels, Z
      over the twin, medians: red 0.50 to 0.55, green and blue
      0.98 to 1.05. At none: the sum's own. The jaw's three
      move under 0.01 with it. By N5's json the under's third
      that read 0.458 is the outer one (x toward 0.070).

[5:08 PM MT: B7988 came at 5:07 PM, after the lines above were
written and before they were pushed (the push failed my own
gate on one heading of 79 columns: mended). B7988 3 sets my
next as (b) a paper on what placing M would change. So the
knee's read and sum are NOT RUN and stand behind it; F418
stands as written, unread. My own B7820_6_1 and B7827_1_0 are
on that knee already: to be read before the knee is summed.]

## [5:15 PM MT: B7988 3 (b) is pushed (d7ac33bd2). The knee, before its run]

Read first, my own B7820_6_1 (noon) and lights.ts 1422 to 1424
by git: the knee takes tot = direct diffuse + indirect diffuse
+ direct specular; where its peak channel is over 0.550, new =
0.550 + over / (1 + 2.2 over) and all three channels are scaled
by new / peak, by a mask of place (x 1 to 0.048, 0 from 0.064;
y 0 at -0.155, 1 from -0.136 to -0.074, 0 from -0.064; z). So
F418's first sentence is my own paper's, not a forecast.
MISS in F418: "N5's thirds" are thirds of the twin's own LEVEL
(b7962.green.py), not of place: its last sentence cannot be
told from that json, and falls as written. What the thirds do
say: the under's red ratio rises with the twin's level (0.467,
0.518, 0.535 at rest), as a knee on the twin's peak would do.
CHANGED WAY, said before the run: not a forward sum on texels
(it needs the light on them: a fitted number) but the knee
UNDONE on the kept stills, px by px, in Z's own boxes, at a
mask of 0, 0.5, 0.76 and 1, scale one: b7984.knee.py (pushed
with this, parsed; b7962.green.py's lines kept to its pick).
Run by /dev/shm/s1/b7984_knee_rest.sh and _laugh.sh (b7962's
own lines, the tool and the json's name alone changed).
NOT BLIND: by hand, a light of 0.6 on the under's median texel
gives a lift of 1.125 where the stills show 1.135.

F423. Under, the knee undone at mask 1, rest and laugh: Z over
      the twin, median, before tone: red 0.44 to 0.48, green
      and blue 0.86 to 0.93 (the sum's 0.454, 0.889, 0.895
      within 0.03). At mask 0: as N5 read. The twin's peak
      there is red, over 0.550 on over 90 in 100 px; Z's peak
      is over 0.550 on under 30 in 100. Jaw: its three ratios
      move under 0.01 from mask 0 to 1. Cheek (outside the
      knee's place; undone only to show it): under 0.02.

## [5:17 PM MT: the knee undone is home: it does NOT close the under]

Two runs, 5:16 PM, by file on kept stills: b7984_knee.rest.
reads.json and b7984_knee.laugh.reads.json, as the tool was
pushed. All ratios BEFORE TONE, Z over the twin, medians of px.

UNDER (138 px at rest, 241 at the laugh):
    mask    rest                     laugh
    0       0.514, 1.008, 1.014      0.516, 1.008, 1.016
    0.5     0.511, 0.996, 1.001      0.513, 1.007, 1.013
    0.76    0.505, 0.992, 0.999      0.512, 1.003, 1.007
    1       0.494, 0.968, 0.971      0.507, 0.992, 1.000
    the sum of texels: 0.454, 0.889, 0.895.
The twin's peak channel there is red on 100 in 100 px, median
0.580 at rest and 0.561 at the laugh, over 0.550 on 62 and 54
in 100 px. Z's peak is red too on 100 in 100 px, median 0.298
and 0.287, over 0.550 on 0.7 and 0.0 in 100.
JAW: from mask 0 to 1 its ratios move 0.002 at the most.
CHEEK: 0.002 at the most.

F423. Under at mask 1: FELL (red 0.494 and 0.507, I wrote 0.44
      to 0.48; green and blue 0.968 to 1.000, I wrote 0.86 to
      0.93). At mask 0 as N5 read: STOOD. The twin's peak red:
      STOOD; over 0.550 on over 90 in 100: FELL (62, 54). Z's
      under 30 in 100: STOOD. Jaw and cheek: STOOD.
F418. Its sum at full was NOT RUN (the way was changed, said
      above); by the undo it would have FALLEN: the knee at
      scale one lifts the under's green by 0.04 at rest and
      0.016 at the laugh, of the 0.12 wanted.

WHAT STANDS: the cheek's crossing is the skin grade's mask, by
the sum of texels and the stills together (within 0.011).
WHAT IS NOT TOLD: the under. By the lines as I read them the
mask falls there to 0.81 and green and blue should read 0.89;
the stills read 1.01; the lip knee at scale one does not carry
it. Not read: the scale on rough; the felt lamp's gate (it
adds where the direct light is low; the under faces sideways);
the vertex colour under the jaw; whether I misread the mask's
second term. The face's material holds no baseColorFactor in
either head file (read 5:16 PM): that is not it.

## Next, by file, forecast first

(1) lights.ts 1452 to 1465 by git, read AGAIN word by word for
the mask's second term. (2) The vertex colour (COLOR_0) of the
points in each box on his skull, the page's rough head, by
b7984.vcol.py (pushed with this, parsed).

F424. The mask's second term is smoothstep(0.03, 0.09, red less
      blue) of the paint as the 12 lines say; the vertex colour
      is 1.000 on every point of the three boxes. So neither
      tells the under, and it stays NOT TOLD.

## [5:18 PM MT: both reads home. F424 STOOD: the under stays NOT TOLD]

(1) lights.ts 1452 to 1465 by git, word by word. There are TWO
forms of the mask. Where vinceMouthOn (line 1350: manKey ===
"vince" alone, and more), sgMask = max(the plain mask, a crease
mask) times (1 - sgMouthKeep). Else, and so for Donnie: sgMask =
smoothstep(0.14, 0.26, sgL) * smoothstep(0.03, 0.09,
diffuseColor.r - diffuseColor.b) * (1.0 - sgMouthKeep), as the
12 lines say. The block is set at "#include <color_fragment>"
(line 1448), so diffuseColor there is the paint times the
vertex colour. MISS: at 5:02 PM I read the else form and did
not see that the lines above it are Vince's alone; right by
the outcome, not by the reading.
(2) b7984_vcol.reads.json: the vertex colour is 1.000, 1.000,
1.000 on every point of the face's material in the three boxes
(cheek 17 points, jaw 18, under 28; part 0; every z).

F424. STOOD, both halves.

So, of what was named for the under: the second term is as
read; the vertex colour is 1; the material has no colour
factor; the knee at scale one carries a third at rest. LEFT,
NOT READ: the scale on rough; the felt lamp's gate; the
picture's filter where the skin faces sideways. A rough still
of Z with the felt at 0 would part the gate from the rest: a
START, NOT ASKED here.

## [5:33 PM MT: B7999 3 (c)'s default: the under. The read named first]

(a) and (b) of B7999 3 are pushed (b35a2dbf6, 77263a4f9). By
git show and git grep alone, no start.
SEEN in my own lines above, before the read: the mask's form
for Donnie ends "* (1.0 - sgMouthKeep)". My sum took the two
smoothsteps; my list "LEFT, NOT READ" does not name
sgMouthKeep, and no line above says what it is or what my sum
gave it. By the sum's own figures the under's green 0.889 is
the mask's fall alone ((1 + 1.48 x 0.814) / 2.48 = 0.889); the
stills read 1.008: as if the mask did NOT differ between Z and
the twin on the under in the page.
THE READ, named: git grep -n of sgMouthKeep in the file my
papers name lights.ts (its path by git grep -l), and git show
of the lines that set it; and in my tool b7984.mask.py (this
folder) the lines that hold "MouthKeep" or "keep".

F431. sgMouthKeep is a gate by place round the mouth, near 1
      on the under's box, so the page's mask is near 0 there
      on BOTH heads and green reads 1.0 (1 in 2). My sum gave
      it 0 (never wrote it): a fault in my tool (3 in 4).

## [5:34 PM MT: sgMouthKeep read: 0 on the boxes. F431 FELL. Next named]

src/world/lights.ts, by git: l.1453 sgMouthD = (vHeadRestPos -
the mouth box's middle) / its three half widths; l.1454
sgMouthKeep = 1.0 - smoothstep(0.75, 1.15, length(sgMouthD));
l.1344 takes the six numbers from skinSpec.mouthBox; Donnie's
(l.168, in the block "donnie:" of l.164, grade 1.92, 2.48,
2.28): middle (0.0, -0.084, 0.010), half widths (0.036, 0.012,
0.018). vHeadRestPos is the point's own rest place (l.1388,
"vHeadRestPos = position"), the frame of my boxes. By hand, on
y alone: the under (y -0.142 to -0.124) stands 3.3 to 4.8 half
widths off; the jaw (y -0.118 to -0.100) 1.3 to 2.8; the cheek
(y -0.056 to -0.038) 2.3 to 3.8: all over 1.15, so the keep is
0 on all three. My tool b7984.mask.py took it 0 and said so
(its l.6, "NOT read for these places"): right by place.
F431. FELL, both halves: the keep is 0 there on both heads;
      my sum's 0 was no fault.
FOUND by the grep: a SECOND block at the same hook uses the
keep: l.1474 "lcMask = lcX * lcY * lcZ * lcDark * lcRed * (1.0
- sgMouthKeep)". None of my papers holds the word lcMask (git
grep, 0 files): it was in no sum of mine.
NEXT, named: git show of src/world/lights.ts l.1464 to l.1484
(the lc block: its place, lcRed, what it does to the colour).

F432. The lc block's place (lcX, lcY, lcZ) holds the under's
      box and not the cheek's; lcRed rises where red less blue
      is high; it changes green and blue by the mask. If so
      the read that tells the under is this block summed on
      the 3,526 texels (1 in 2).

## [5:35 PM MT: the lc block read: Vince's lids. F432 FELL. The 8 lines]

src/world/lights.ts l.1466 to l.1476, by git: the lc block
stands under "vinceRoughLidCreaseOn" (l.1466); its place is y
-0.026 to 0.034 (l.1470), the lids; it lowers red toward green
there (l.1475). Not Donnie's, not the under. F432 FELL.
l.1465 is the grade itself: diffuseColor.rgb = mix(colour,
colour * G, sgMask): as my sum has it.
So by file today the under is NOT TOLD still: the keep is 0;
the lc block is Vince's; the vertex colour is 1; there is no
colour factor; the knee at scale one carries a third at rest.
What read would tell it: B7999_3_C_1 (8 lines), pushed with
this bracket.

No bar MET. Nothing named, offered or laid.

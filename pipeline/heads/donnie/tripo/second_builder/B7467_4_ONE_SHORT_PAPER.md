# B7467 4: one short paper, by file; no start, no read of a picture

Written 11:02 PM MT Dec 12. Read: the join's tree /tmp/w/j3 (0743e0b4e,
read only) by rg and sed; config/look.json's grade block; my own
prints (b7431_one_read.reads.json, b7440_one_read.reads.json,
b7440_c_finer.reads.json). No picture opened. No start, no make.
Nothing MET.

## My misses, first

1. B7440's paper named "the rest" of the patch's light (0.063) as
   the lamp's spot, the neon and the flare. It also holds two steps
   the light's file adds on Donnie's skin: the head's felt term and
   the wrap. Said here; that paper is not rewritten.
2. B7440 (b) was read by the look's file, as asked. The LIGHT'S file
   holds five steps of Donnie's own tied to a place on his face. They
   are read here (step 3d): none covers the patch's skin. I did not
   say then that they exist.
3. Three of the steps' shares below are my MODEL of item 296 only;
   no run tells them apart.
4. I printed one line I did not need from fit.npz (the z of the
   fit's skin px: -0.113, -0.016, 0.025 m at the 10th, middle and
   90th). It is an array of places, no picture; item 297's prints
   already hold the patch's z.

GUARD: B7467 3 says "If the 3.2487 of your earlier paper is the
drawn px at the patch". It is not; see (a). My paper stands.

## (a) What 3.2487 is a reading of, and where

The head's OWN colour picture (b0983c35, inside the join's
donnie-head.film.glb db9ba1f1): the texel's red over green in linear
light, the mean over the texels under the FRONT CHEEK's 897 px of
still A. That place is the lit front of his left cheek (head x 0.040
to 0.085 m, y -0.065 to -0.020, normal's z 0.2 or more). It is no
drawn px and it is not at the patch. The same picture gives 2.6289
under the CHEEK set's 1,527 px and 2.5629 under the PATCH's 2,011.

The DRAWN px, still A (items 294, 296): PATCH 3.6954 (A's 2,144
deep red px: 3.6808); CHEEK 1.9404; front cheek 2.8282.

## The steps from the head's picture to the drawn px, in the page's order

Each: what it does; file and line; whose file; red over green at
PATCH | at CHEEK; where the share stands.

1. THE PICTURE'S TEXEL, made linear. donnie-head.film.glb, its
   material's picture; loaded by src/scenes/donnie/built/load.ts.
   The head's own. 2.5629 | 2.6289. READ: item 296.
   1b. Times the file's colour on each point (COLOR_0; three's own
   color_fragment). The head's own. NOT READ at the patch (item 280
   read it in the front cheek's box only).
2. THE GRADE: skin times (1.92, 2.48, 2.28) under its mask.
   src/world/lights.ts: the row 158, the mask 1463, the sum 1465
   (laid after color_fragment, 1448). The light's.
   times 0.7744 to 1.9846 | times 0.7743 to 2.0355. MODEL, item 296
   (the mask's mean 0.943 | 0.991). No run with the grade off; runs
   X of items 294 and 295 scaled the row's red only.
3. THE LIGHTS, summed on the graded skin. src/world/lights.ts: the
   lamp's spot 906, the men's spots 925 to 960, neon 962, flare 965,
   fill 967, bounce 969: the light's. Strengths: src/world/look.ts
   55, from config/look.json: the look's.
   Shares of the light's LEVEL, MEASURED by item 291's runs (item
   297): PATCH bounce 0.762, fill 0.139, man-top 0.021, man-fill
   0.016, the rest 0.063 | CHEEK man-top 0.567, bounce 0.268, the
   rest 0.102. The light's own red over green, all of step 3
   together: 1.296 | 1.2585, MODEL.
   3a. The wrap on direct light (0.05). lights.ts 890, 1511. The
   light's. NOT READ (the page holds a switch, donniewrap=0, line
   857; no run made).
   3b. The shadows the head takes. load.ts 74 (the scene's); the
   maps: lights.ts 908, 1052, 1063. NOT READ by a run (the start I
   named in B7440 (d)).
   3c. The head's felt term: adds lamp-coloured light where the
   direct light is low (strength 0.14; gates: felt 0.20 to 0.64,
   shadow 0.24 to 0.015, down 0.55, pitch 0.85, the mouth's box).
   lights.ts: the row 160 to 166, the code 1504, the lamp's colour
   1527. The light's. NOT READ; it lies inside the rest (0.063 of
   the patch's light at most, by sums).
   3d. Donnie's own steps tied to a place; they scale the light
   after it is summed. lights.ts, the light's. Against the patch's
   BODY (item 297: x 0.089 to 0.104 m, y -0.111 to -0.035, centre z
   -0.068):
   - brow band, y 0.008 to 0.048 (line 1410): OUTSIDE.
   - forehead knee, y 0.022 to 0.038 (114 to 119; code 1420): OUTSIDE.
   - lower lid's shade, x 0.014 to 0.092, y -0.020 to 0.012, z
     -0.012 or more (94 to 108; code 1415): OUTSIDE by y and by z.
   - lip knee, x under 0.064, y -0.155 to -0.074 (1424): OUTSIDE
     by x.
   - hair's step, where z is behind -0.035 to -0.055 or y over
     0.050 (1427; its gain 1730): the body lies INSIDE its region,
     but its gate opens only on skin darker than 0.08 to 0.14 after
     the grade; the patch's texels stand at 0.342 before it: SHUT
     on skin texels, open on hair-painted ones (0.031 of the patch
     in his file). Its share NOT READ by a run.
4. THE SAMPLER'S MEAN: a px is the mean of the tier's samples,
   jittered across the px, the lens and the shutter, in linear
   light. src/core/sampler.ts 1 to 2, 101. The page's core: none of
   the four names. NOT READ (my model takes a px as one place).
5. THE TONE STEP: the ACES curve at exposure 1.0 (sampler.ts 88 to
   96, 102), times the gain (1.13, 0.93, 0.93) plus lift 0 (103),
   saturation 1 (104, 105), then sRGB (106). The code is the
   core's; the numbers the look's (config/look.json's grade, by
   src/world/look.ts 174 to 188).
   2.5721 before to 3.6954 after, times 1.437 | 2.5616 before to
   1.9404 after, times 0.757. MODEL, item 296: still A's px carried
   back through these very lines (exact but for the px's rounding
   to 8 bits); not measured by a run.
6. THE STILL: the page's px as an 8 bit PNG. My tool's. No share.

The faces' files: by one rg in src/faces and src/scenes/donnie no
line sets his skin's colour (headcast.ts sets what casts on rough).
NOT READ further.

## The sum of the steps, PATCH over CHEEK (MODEL)

1.9045 as drawn = the picture 0.975 x the grade 1.000 x the light's
colour 1.030 x the tone step 1.897.

A READING, by a model, no finding. Before the tone step the patch
and the cheek stand level in red over green (2.572, 2.562). The
patch's light stands at 0.242 of the cheek's level, and the curve
with the gain raises red over green on dark px (times 1.437) and
lowers it on bright px (times 0.757). So by my prints the rise
between the head's picture and the drawn px at the patch is laid by
the TONE STEP ACTING ON A LOW LEVEL, not by a colour of the skin or
of a light. On B7467 3: my shares at the patch are of the light's
level on px carried back through the tone step; the grade multiplies
every light alike and is not in them; the tone step is not in them.
What the model cannot tell apart: steps 1b, 3a to 3d and 4 all lie
inside its "light".

## (b) The ONE read I would ask next: ON PAPER ONLY, not run

A read by file cannot give the steps' shares: the model above is
all that the files and the kept stills hold. It takes ONE START of
three runs at still A's count and view (film, night.later, seed 3,
tick 190, the seat's view), each with ONE step off, each read on
the PATCH and on the CHEEK set against kept still A (level, and red
over green before and after the tone step):
- R1, the grade off: by the page's own switch mengrade=0 (lights.ts
  854). No text changed.
- R2, the head's felt term at 0: one text of lights.ts 1527, by the
  run switch.
- R3, no light casts a shadow: the text of B7440 (d).
Seconds: one run measured 110 to 116 s; three: LOW 330, HIGH 400,
BOUND 500. Process count 0 before and after; while it runs, one
page server and one browser, one foreground command. Floors on
root and on memory as my papers have them.
Forecasts: owed before any such start, from the model; the model
needs still A read again, which is not granted now.
What it CANNOT give: the tone step measured (it stays arithmetic on
the px); the sampler's mixing; the wrap; the point colours; the
lamp's spot, the neon and the flare apart; whether the approved
picture holds the patch; a mend.

## (c) F3, in one line

F3 would have to show that side to the eye (the patch's normal 60
degrees or less from the view; in a front view it stands about 80),
or else hold two marks nearer the patch than the eyes (the ear's
front edge, the jaw's corner) that ONE written rule finds on F3 and
on the head's file within 12 px, half the strip's least width.

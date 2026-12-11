# The hem's dark edge: the cause by reads (ruling B5943 (3), (4), (5)); written 11:59 MT, film and the reads before the trial added 12:33 MT, Dec 10

Hands' builder (hands_unit_twentyfive). On ad2d9f1e, 0 changed. Every still is a page fed from /tmp or changed on
the page alone: a read (B5780 (2)); no bar is called MET on it and no row is moved by it. No build. No picture is
pushed. Read (a), the profile, stands in HEM_RIM_PAGE_READ.md beside this file.

## (3) Read (b): the dark last 3 px by parts, frame 833, the right cuff, seed 1987

Tools: parts.mjs (the page), hem_fixed.py (the read), hb.sh, hbf.sh; tables tb_rough.txt, tb_film.txt.
The read: the four lines of the right cuff are walked on the still as it stands by the bars' own tool's lines of
code, and every other still is read at those same places (with a part off the steepest fall can lie elsewhere). On
the still as it stands that gives the bars' own numbers back (rough 0.790, 0.753, 0.780, 0.776; film 0.773, 0.767,
0.769, 0.781). "The dark" is 1 less the last 3 px over the cuff's; a part's share is how much of it comes back with
that part off. Luma is of the 8 bit picture, so shares need not add.

The parts, each off on the page alone and put back before the next:
- shadow: the cuff's meshes take no shadow (receiveShadow off; on rough the hand is one mesh, so the whole hand).
- shade: the colour picture drawn with the shade under the hem left out (HANDS_HEM_SHADE_MIX=0).
- turn: the corners of the hem's seam ring, of the ring 2 mm on and of the step's foot (3 rings: 174 corners a hand
  on rough, 171 on film) take normals with nothing along the arm. As built, the two lower rings' normals lean 0.65
  and 0.55 along the arm toward the elbow (MEASURED on the page's own corners, both tiers): the step's face looks back
  at the player and away from the lamp.
- sheen: the cloth's own edge term. Film alone has one (the cuff's own material: sheen weight 0.06, tint #7d95b8,
  roughness 0.90, by build_hands.py; the page holds it as sheen 1 with that colour). Rough has none (the one
  material's sheen is 0), so that still is not drawn on rough.
- beyond the four: occl (the occlusion picture's weight 0: its red is 1 over the whole sheet by build_hands.py);
  four (the four at once); five (those and occl); plain (the five, and the colour picture with neither rim nor
  shade: the cuff's plain cloth down to the step's foot); tail (rough alone: the shade kept but its fade up the
  step's face cut from 0.0012 to 0.0002 of v).

### Rough (MEASURED; control: the same draw twice 0 px; all put back 0 px)

| still | last 3 px over the cuff, four lines | mean | of the dark given back |
|---|---|---|---|
| as it stands | 0.790, 0.753, 0.780, 0.776 | 0.775 | |
| shadow off | 0.790, 0.753, 0.780, 0.776 | 0.775 | 0 in 100 |
| shade off | 0.889, 0.892, 0.880, 0.888 | 0.887 | 50 in 100 |
| the shade's fade up the face cut (tail) | 0.822, 0.790, 0.819, 0.805 | 0.809 | 15 in 100 |
| turn off | 0.969, 0.917, 0.959, 0.947 | 0.948 | 77 in 100 |
| sheen | none on rough | | |
| occlusion picture off | 0.790, 0.753, 0.777, 0.776 | 0.774 | 0 in 100 |
| the four off | 1.064, 1.067, 1.056, 1.062 | 1.062 | 128 in 100 |
| the four and the occlusion off | 1.064, 1.067, 1.051, 1.062 | 1.061 | 127 in 100 |
| those, and the plain cloth (no rim, no shade) | 0.997, 1.017, 0.988, 1.003 | 1.001 | 101 in 100 |

Red first, rough:
- The lamp's shadow holds none of it: 0 in 100 (the shadow's 7,286 px of change lie elsewhere on the hands).
- Two parts hold it, and they overlap: the step's face turned from the lamp (77 in 100 back with it off) and the
  shade under the hem in the colour picture (50 in 100 back with it off; 15 in 100 of that is its fade up the
  step's face, the rest is the shade's own line read inside the 3 px).
- With the four off the last 3 px read 1.062: over the cuff by the pale rim's own tail. With the plain cloth too
  they read 1.001: nothing is left over. So no fifth part hides on rough.
- The rim's peak moves with the turn: with the turn off the profile reads 1.19, 1.10, 0.99, 0.91 at 0.030, 0.020,
  0.010, 0.005 W in (as it stands 1.14, 0.97, 0.82, 0.73).

### Film (MEASURED; control: the same draw twice 0 px; all put back 0 px; 171 corners a hand turned)

| still | last 3 px over the cuff, four lines | mean | of the dark given back |
|---|---|---|---|
| as it stands | 0.773, 0.767, 0.769, 0.781 | 0.773 | |
| shadow off | 0.773, 0.767, 0.769, 0.781 | 0.773 | 0 in 100 |
| shade off | 0.835, 0.858, 0.841, 0.845 | 0.845 | 32 in 100 |
| turn off | 0.954, 0.955, 0.953, 0.962 | 0.956 | 81 in 100 |
| sheen off | 0.791, 0.787, 0.797, 0.803 | 0.794 | 10 in 100 |
| occlusion picture off | 0.773, 0.767, 0.769, 0.781 | 0.773 | 0 in 100 |
| the four off | 1.035, 1.073, 1.051, 1.056 | 1.054 | 124 in 100 |
| the four and the occlusion off | 1.031, 1.073, 1.051, 1.055 | 1.052 | 123 in 100 |
| those, and the plain cloth (no rim, no shade) | 0.955, 0.976, 0.974, 0.958 | 0.966 | 85 in 100 |

Red first, film:
- The shadow holds none of it on film either: 0 in 100, and 0 px of the still change with the cuffs taking no
  shadow. The occlusion picture: 0 in 100.
- The same two parts hold it: the step's face turned from the lamp (81 in 100 back with it off) and the shade under
  the hem (32 in 100). The cloth's own edge term, the sheen, holds 10 in 100.
- With the sheen off the cuff's own luma rises from 50.6 to 51.0 and the sleeve's from 49.0 to 50.5, and the
  profile reads 1.13, 1.01, 0.83, 0.75 at 0.030, 0.020, 0.010, 0.005 W in (as it stands 1.11, 0.98, 0.81, 0.73):
  the sheen holds 0.02 to 0.03 of the bright band on film.
- With the four off the last 3 px read 1.054. With the plain cloth too they read 0.966: 0.034 of the cuff (15 in
  100 of the dark) is left with all off on film, where rough leaves none (1.001). What holds that 0.034 is
  UNKNOWN: not parted by a read here.

### Both tiers, in one line each

| part | rough | film |
|---|---|---|
| the lamp's shadow | 0 in 100 | 0 in 100 |
| the shade under the hem (the colour picture) | 50 in 100 | 32 in 100 |
| the edge's turn away from the lamp (the hem's normals) | 77 in 100 | 81 in 100 |
| the cloth's own edge term (sheen) | none on rough | 10 in 100 |
| the occlusion picture | 0 in 100 | 0 in 100 |
| the four off at once | 128 in 100 (reads 1.062) | 124 in 100 (reads 1.054) |
| left with all off and the plain cloth | none (reads 1.001) | 15 in 100 (reads 0.966) |

The shares overlap (the 8 bit picture's luma, and the shade lies on the turned face), so they do not add to 100.

## (4) What differs between the two tiers on the cuff

By file read (pipeline/blender/hands/build_hands.py, config/showcase.json, src/hands/clay-pose.ts and built.ts at
ad2d9f1e; read only) and by the page's own objects (probe.mjs, dump.mjs, an2.py: MEASURED on the page):

| | rough | film |
|---|---|---|
| the cuff's mesh | part 1 of the hand's one mesh (9,429 corners the right hand) | a mesh of its own, 3,932 corners |
| the hem's three rings (seam, 2 mm on, the step's foot) | 58 corners around; 49.3 to 52.1, 51.4 to 54.1, 52.1 to 54.8 mm along the arm; normals along the arm 0.02, 0.65, 0.56 | 57 around; 49.3 to 52.3, 51.4 to 54.3, 52.1 to 55.0 mm; 0.01, 0.65, 0.55 |
| the cloth's colour picture | 512 x 512, laid on the one sheet of 1280 x 768 (the cuff's corners use 512 x 512 px of it) | 1024 x 1024 of its own |
| so the hem's step (0.008 of v) is | 4.1 texels | 8.2 texels |
| and the rim's half width (0.0036 of v) is | 1.8 texels | 3.7 texels |
| the material | the hand's one (hand_rough): no sheen; the shine from a small picture, 1 px to 16 | its own (hand_denim): sheen weight 0.06, tint #7d95b8, roughness 0.90; shine level 0.22 at IOR 1.35 |
| the bend picture | 512 x 512 in the sheet, the strength 0.95 written into it | 1024 x 1024, drawn at 0.95 |
| lights that cast a shadow on the page | the lamp alone, its map 1024 | the lamp (2048) and the three men's top lights |
| the hand in the lamp's shadow pass | a coarser hand of its own | the hand itself |
| samples a frame (config/showcase.json) | 4 | 16 |

- Read (a) says film reads 0.03 to 0.09 lower than rough across the bright band. Of the rows above, read (b) puts
  a number on one, the sheen: 0.02 to 0.03 of the bright band and 10 in 100 of the dark last 3 px on film (the film
  table above). The texels (half as many on rough across the same rim) and the
  samples are not parted by a read here: UNKNOWN which of them holds the rest.
- The geometry of the hem is the same on both tiers to 0.3 mm, and its normals to 0.01.

## (5) The copies' eleven cuffs beside each bar (bars_print.py, t_bars_print.txt; MEASURED on /tmp copies)

Minus: under the bar's least. Plus: over its most. No bar is moved by this print.

| cuff | W | (H1n) rim 1.279 to 1.403 | (H2n) width 0.026 to 0.034 | (H3n) last 3 px 0.936 to 1.168 | (H4n) shade 0.360 to 0.574 | its width 0.019 to 0.029 | (H5n) teeth 0.273 at most |
|---|---|---|---|---|---|---|---|
| H3 third (cards) * | 319 | 1.354 | 0.027 | 1.083 | 0.403 | 0.022 | 0.197 |
| H3 second (ring) * | 316 | 1.403 | 0.027 | 1.164 | 0.414 | 0.021 | 0.190 |
| H4 third (lighter) * | 313 | 1.307 | 0.026 | 1.168 | 0.574 | 0.019 | 0.179 |
| H5 right * | 290 | 1.279 | 0.034 | 0.936 | 0.360 | 0.029 | 0.273 |
| H3 first | 316 | 1.340 | 0.025 (-0.001) | 1.141 | 0.379 | 0.021 | 0.186 |
| H3 fourth | 316 | 1.365 | 0.024 (-0.002) | 1.107 | 0.399 | 0.022 | 0.213 |
| H3 fifth | 316 | 1.328 | 0.025 (-0.001) | 1.129 | 0.405 | 0.021 | 0.189 |
| H4 second | 316 | 1.393 | 0.030 | 1.214 (+0.046) | 0.526 | 0.021 | 0.165 |
| H4 fourth | 316 | 1.390 | 0.027 | 1.179 (+0.011) | 0.508 | 0.021 | 0.147 |
| H4 fifth | 316 | 1.365 | 0.027 | 1.244 (+0.076) | 0.592 (+0.018) | 0.022 | 0.166 |
| H5 left (line and W by hand) | 290 | 1.267 (-0.012) | 0.028 | 1.001 | 0.257 (-0.103) | 0.028 | 0.196 |

\* the four the bars were written from: each bar's two ends are the least and the most of these four.

| bar | the eleven read | inside | under | over |
|---|---|---|---|---|
| (H1n) rim 1.279 to 1.403 | 1.267 to 1.403 | 10 | 1 (H5 left, by 0.012) | 0 |
| (H2n) width 0.026 to 0.034 | 0.024 to 0.034 | 8 | 3 (H3 first, fourth, fifth, by 0.001 to 0.002: half a px to a px of 316) | 0 |
| (H3n) last 3 px 0.936 to 1.168 | 0.936 to 1.244 | 8 | 0 | 3 (H4 second, fourth, fifth, by 0.011 to 0.076) |
| (H4n) shade 0.360 to 0.574 | 0.257 to 0.592 | 9 | 1 (H5 left, by 0.103) | 1 (H4 fifth, by 0.018) |
| (H4n) the shade's width 0.019 to 0.029 | 0.019 to 0.029 | 11 | 0 | 0 |
| (H5n) teeth 0.273 at most | 0.147 to 0.273 | 11 | 0 | 0 |

- Seven of the eleven lie outside one bar or another; all seven are cuffs the bars were not written from.
- H5's left cuff is read on a line and a W by hand (at W 260 its rim reads 1.315 and at W 320 1.243; its shade
  0.256 to 0.258 at each): its rim's miss hangs on W, its shade's does not.
- Ours beside the same bars, as it stands, stands in HEM_RIM_PAGE_READ.md: rim 1.135 to 1.250 and last 3 px 0.699
  to 0.807 at every frame and tier read, under every one of the eleven.

## Reads on rough before the trial's bars are written (the page alone; added 12:32 MT)

Tools: parts2.mjs, ht.sh, hemtab.py, fN.py, three_frames.py; tables tt_833.txt, tt2_833.txt, tt2_400.txt, tt2_1500.txt,
t_three_frames.txt. Rough alone; film is not read here. Each is a read: no bar is called MET on it, no row moves by it, and no
form is offered by it. The bars are frame 833's, the right cuff's, four lines; frames 400 and 1500 (three lines)
stand beside.

A slip of mine, said plainly. parts2.mjs kept each cuff's picture "as it was" one cuff at a time, and the two cuffs
share one picture: when the first still fed a picture, the second cuff's "as it was" was that fed picture. So the
last still of the three frames' run was not the page with all put back; it was the first fed picture (lip 06, 28,
18, 18) without the turn. The null showed it: 4,500 px at frame 833, 7,754 at 400, 5,172 at 1500. Mended (all kept
before any is changed); the null then reads 0 px, the stills drawn before read 0 px against the mended script's,
and that last still reads 0 px against a draw of lip 06, 28, 18, 18 without the turn at frame 833 (MEASURED).
At 400 and 1500 that it is the same picture is STATED by the script's path, not drawn again. The rows below name
it for what it is. The run of 12:03 (tt_833.txt) fed no picture on its first still: its null is 0 px.

"turn": the hem's three rings' normals with nothing along the arm, on the page alone. "lip z, a, b, c": the pale's
mix over the cloth, in hundredths, in four bands of the picture's v, 0.002 each, from 0.188 to 0.196, in place of
the rim as built.

Frame 833, the right cuff, four lines (tt_833.txt):

| form | rim (1.279 to 1.403) | width (0.026 to 0.034) | last 3 px (0.936 to 1.168) | shade (0.360 to 0.574) |
|---|---|---|---|---|
| as it stands | 1.215 to 1.233 | 0.029 to 0.031 | 0.753 to 0.790 | 0.385 to 0.410 |
| turn alone | 1.221 to 1.244 | 0.036 to 0.038 | 0.942 to 0.983 | 0.450 to 0.484 |
| turn, the shade's fade up the face cut | 1.222 to 1.235 | | 0.938 to 1.000 | |
| the rim moved to v 0.192, no turn | 1.113 to 1.132 | | 0.843 to 0.895 | |
| turn, the rim at v 0.191 | 1.192 to 1.211 | 0.040 to 0.042 | 1.039 to 1.061 | |
| turn, the rim at v 0.192 | 1.175 to 1.191 | | 1.043 to 1.082 | |
| turn, the rim at v 0.193 | 1.159 to 1.176 | 0.027 to 0.033 | 1.045 to 1.071 | |
| turn, the rim at v 0.192, strength 0.25 | 1.222 to 1.246 | | 1.087 to 1.139 | |
| turn, the rim at v 0.192, strength 0.30, the fade cut | 1.278 to 1.318 | 0.038 to 0.044 | 1.154 to 1.212 | 0.500 to 0.526 |

- With the turn alone the last 3 px come inside their bar and the rim does not move (1.221 to 1.244, under).
- The rim as built, moved or made stronger, with the turn: where the rim comes to its bar's foot (1.278 to 1.318)
  the width reads over (0.038 to 0.044) and the last 3 px over on three lines of four.

The three frames, the right cuff (t_three_frames.txt; "under", "over": by how much the worst line lies outside the bar):

Rim, bar 1.279 to 1.403

| form | frame 833 (four lines) | frame 400 (three lines) | frame 1500 (three lines) | least to most over the three |
|---|---|---|---|---|
| as it stands | 1.215 to 1.233 (under by 0.064) | 1.232 to 1.244 (under by 0.047) | 1.224 to 1.250 (under by 0.055) | 1.215 to 1.250 |
| lip 06, 28, 18, 18; no turn | 1.302 to 1.333 | 1.385 to 1.400 | 1.393 to 1.399 | 1.302 to 1.400 |
| lip 06, 28, 18, 18; turn | 1.535 to 1.542 (over by 0.139) | 1.599 to 1.612 (over by 0.209) | 1.603 to 1.617 (over by 0.214) | 1.535 to 1.617 |
| lip 04, 14, 10, 10; turn | 1.265 to 1.277 (under by 0.014) | 1.302 to 1.309 | 1.294 to 1.301 | 1.265 to 1.309 |
| lip 06, 18, 12, 12; turn | 1.346 to 1.370 | 1.383 to 1.401 | 1.388 to 1.392 | 1.346 to 1.401 |
| lip 04, 20, 14, 08; turn | 1.374 to 1.403 | 1.424 to 1.439 (over by 0.036) | 1.440 to 1.441 (over by 0.038) | 1.374 to 1.441 |
| lip 08, 24, 16, 12; turn | 1.465 to 1.487 (over by 0.084) | 1.520 to 1.525 (over by 0.122) | 1.525 to 1.543 (over by 0.140) | 1.465 to 1.543 |

Width, bar 0.026 to 0.034

| form | frame 833 (four lines) | frame 400 (three lines) | frame 1500 (three lines) | least to most over the three |
|---|---|---|---|---|
| as it stands | 0.029 to 0.031 | 0.027 to 0.029 | 0.029 to 0.031 | 0.027 to 0.031 |
| lip 06, 28, 18, 18; no turn | 0.029 to 0.031 | 0.024 to 0.027 (under by 0.002) | 0.022 to 0.027 (under by 0.004) | 0.022 to 0.031 |
| lip 06, 28, 18, 18; turn | 0.029 to 0.031 | 0.027 to 0.027 | 0.027 to 0.027 | 0.027 to 0.031 |
| lip 04, 14, 10, 10; turn | 0.029 to 0.033 | 0.027 to 0.027 | 0.027 to 0.029 | 0.027 to 0.033 |
| lip 06, 18, 12, 12; turn | 0.031 to 0.033 | 0.027 to 0.029 | 0.027 to 0.029 | 0.027 to 0.033 |
| lip 04, 20, 14, 08; turn | 0.029 to 0.031 | 0.024 to 0.027 (under by 0.002) | 0.024 to 0.024 (under by 0.002) | 0.024 to 0.031 |
| lip 08, 24, 16, 12; turn | 0.031 to 0.033 | 0.027 to 0.027 | 0.027 to 0.027 | 0.027 to 0.033 |

Last 3 px, bar 0.936 to 1.168

| form | frame 833 (four lines) | frame 400 (three lines) | frame 1500 (three lines) | least to most over the three |
|---|---|---|---|---|
| as it stands | 0.753 to 0.790 (under by 0.183) | 0.777 to 0.790 (under by 0.159) | 0.781 to 0.807 (under by 0.155) | 0.753 to 0.807 |
| lip 06, 28, 18, 18; no turn | 1.092 to 1.155 | 1.164 to 1.165 | 1.154 to 1.167 | 1.092 to 1.167 |
| lip 06, 28, 18, 18; turn | 1.356 to 1.432 (over by 0.264) | 1.354 to 1.394 (over by 0.226) | 1.372 to 1.381 (over by 0.213) | 1.354 to 1.432 |
| lip 04, 14, 10, 10; turn | 1.137 to 1.187 (over by 0.019) | 1.157 to 1.188 (over by 0.020) | 1.171 to 1.181 (over by 0.013) | 1.137 to 1.188 |
| lip 06, 18, 12, 12; turn | 1.191 to 1.254 (over by 0.086) | 1.220 to 1.243 (over by 0.075) | 1.221 to 1.241 (over by 0.073) | 1.191 to 1.254 |
| lip 04, 20, 14, 08; turn | 1.257 to 1.275 (over by 0.107) | 1.236 to 1.259 (over by 0.091) | 1.251 to 1.278 (over by 0.110) | 1.236 to 1.278 |
| lip 08, 24, 16, 12; turn | 1.275 to 1.338 (over by 0.170) | 1.294 to 1.333 (over by 0.165) | 1.321 to 1.333 (over by 0.165) | 1.275 to 1.338 |

Shade, bar 0.360 to 0.574

| form | frame 833 (four lines) | frame 400 (three lines) | frame 1500 (three lines) | least to most over the three |
|---|---|---|---|---|
| as it stands | 0.385 to 0.410 | 0.292 to 0.296 (under by 0.068) | 0.304 to 0.314 (under by 0.056) | 0.292 to 0.410 |
| lip 06, 28, 18, 18; no turn | 0.458 to 0.477 | 0.314 to 0.317 (under by 0.046) | 0.322 to 0.332 (under by 0.038) | 0.314 to 0.477 |
| lip 06, 28, 18, 18; turn | 0.504 to 0.530 | 0.371 to 0.384 | 0.374 to 0.394 | 0.371 to 0.530 |
| lip 04, 14, 10, 10; turn | 0.504 to 0.519 | 0.361 to 0.371 | 0.373 to 0.376 | 0.361 to 0.519 |
| lip 06, 18, 12, 12; turn | 0.498 to 0.523 | 0.367 to 0.373 | 0.364 to 0.380 | 0.364 to 0.523 |
| lip 04, 20, 14, 08; turn | 0.484 to 0.520 | 0.355 to 0.371 (under by 0.005) | 0.368 to 0.370 | 0.355 to 0.520 |
| lip 08, 24, 16, 12; turn | 0.501 to 0.523 | 0.361 to 0.376 | 0.367 to 0.381 | 0.361 to 0.523 |

Red first, of these reads:
- No form read here is inside all four at all three frames on rough. Lip 06, 28, 18, 18 without the turn is
  inside the rim's and the last 3 px' bars at all three (the last 3 px by 0.001 at the most), under the width's
  at 400 and 1500 by 0.002 and 0.004, and under the shade's at 400 and 1500 by 0.046 and 0.038. On film that same
  picture read the rim 1.252 to 1.296 at frame 833 (HEM_RIM_PAGE_READ.md): under.
- As it stands the shade reads under its bar at frames 400 and 1500 (0.292 to 0.314); with the turn it reads
  inside at all three on every form but one line (0.355).
- With the turn, the rim and the last 3 px rise together: lip 04, 14, 10, 10 reads the rim under by 0.014 at
  frame 833 and the last 3 px over by 0.013 to 0.020; lip 06, 18, 12, 12 the rim inside at all three and the last
  3 px over by 0.073 to 0.086.
- The rim less the last 3 px, line by line over the three frames: as it stands 0.425 to 0.480; lip 06, 28, 18, 18
  without the turn 0.178 to 0.239, with it 0.110 to 0.258; lip 04, 14, 10, 10 with the turn 0.090 to 0.151; lip
  06, 18, 12, 12 with the turn 0.116 to 0.172. The bars ask 0.111 at the least; the copies' eleven read 0.121 to
  0.343. As it stands lies over the copies' most by 0.082 at the least.
- Frame 833's rim reads under frames 400's and 1500's on every form, by 0.014 to 0.079 on the lines' mean.
- These reads do not part the two roads (the lip in the picture alone with the hem's normals as built; or the
  hem's normals changed and a lighter lip): each reads near the bars on rough and neither is inside all four at
  the three frames. What a build of either reads is UNKNOWN: none is built.

## Film's 0.034 left with all off: the other two sheets, by file, added 21:16 MT (hem_sheets.py in hem_rim/; no draw)

What stood: with the four parts and the occlusion off and the plain cloth, film's last 3 px read 0.966 where rough
reads 1.001; what holds film's 0.034 is UNKNOWN. That draw changed the colour picture alone; the bend picture and
the roughness stayed as built. Read here on the sheets made in /tmp from the standing script, over the step's face
and foot (v 0.1930 to 0.2020, u 0.60 to 0.95). Print: `t_hem_sheets.txt`.

| by the hem | film | rough |
|---|---|---|
| roughness (the body's 0.928 on both) | 0.925 to 0.932 | 0.927 to 0.932 |
| the bend picture's lean along v, mean of the lines (least, most) | -4.0 degrees (-7.5, +2.7), 10 lines | -6.3 degrees (-10.6, +4.3), 5 lines |
| the bend's spread, by the hem and on the body | 15.3 and 22.2 degrees | 16.9 and 26.7 degrees |

- The roughness holds no mark by the hem on either tier.
- The bend picture leans the step's face away by more on rough than on film. So neither sheet holds a dark that
  film has and rough has not. They are ruled out as the holder of the 0.034, by file and not by a draw.
- Still not parted (UNKNOWN which holds it): the film's own material's shine (level 0.22 at IOR 1.35, where rough
  takes its shine from a small picture); the three men's top lights, which cast a shadow on film alone; the 16
  samples a frame against 4; the hand's own form in the lamp's shadow pass.
- Its size beside the bar: (H3n) wants 0.936 to 1.168 and film reads 0.773 as it stands in the table above; the two parts that
  hold the dark (the step's face turned from the lamp, the shade under the hem) give 1.054 back with the four off.
  The 0.034 is 15 in 100 of the dark. No draw is named for it.

No trial is offered. No bar is moved.

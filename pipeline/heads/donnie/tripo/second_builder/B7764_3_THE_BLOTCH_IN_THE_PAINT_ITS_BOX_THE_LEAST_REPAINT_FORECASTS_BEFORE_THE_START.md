# B7764 3: the blotch in the paint, a box ON it, the least repaint;
# forecasts written BEFORE the one start (12:01 PM MT, Dec 13)

Nothing chosen, named, offered, laid or placed. No bar MET. Every number
below is read from b7764_blotch.reads.json (tool b7764.blotch.py, pushed
8655223c0 before it ran; exit 0). No line under src, config or tests.

## (i) The blotch in the paint, both paints read in place

"Blotch" here: texels of the cheek region whose red over green stands
well over the face's median K (the tool's rule, in its head).

| paint | side | cols | rows | texels | r/g over K | rest of region |
|---|---|---|---|---|---|---|
| film 2048 (K 2.7026) | his left | 964-1407 | 643-963 | 94,901 | 1.214 | 0.994 |
| film | his right | 448-825 | 500-955 | 71,207 | 1.174 | 0.969 |
| rough 1024 (K 2.8423) | his left | 504-714 | 219-318 | 12,637 | 1.191 | 0.971 |
| rough | his right | 241-418 | 167-314 | 7,222 | 1.147 | 0.960 |

On his skull at rest (film, his left; tenth, median, nine tenths):
x 0.025, 0.043, 0.092; y -0.057, -0.047, -0.035; z -0.024, 0.012, 0.026.
The points' own colour is 1.0 on the blotch and on the face: no tint by
point.

FROM BRANDON'S FILE, as it came. His file's points inside the blotch's
box on the skull read red over green over HIS K (2.6071): his left 1.289
(4,349 points), his right 1.178 (5,538); the film head's points in the
same box read 1.162 and 1.155 over the film head's K. The three pictures
in the in-frame copy have the same bytes and sha as in the file as it
came (2,070,587 2501bd29; 1,683,416 ad7df5d4; 3,522,977 f2f6457b). The
paint's bytes in the bake's output equal those in public/assets (film
b0983c35, rough 383c5e5e: read before, B7764_0). So the blotch is in the
file as it came, at least as strong there, and NO step of the head's
adds it; the bake carries it over.

## (ii) A box ON the blotch, by px, as it stands; the copy's same place

The box is the blotch's texels as film rest draws them (still A), ridden
to the other stills by the hop of b7709.boxes.py.

| still | px | cols | rows | level | r/g | level/copy | red/copy |
|---|---|---|---|---|---|---|---|
| film rest | 1,472 | 920-1019 | 498-651 | 0.2461 | 3.3209 | 0.673 | 1.757 |
| film laugh | 1,412 | 943-1033 | 489-646 | 0.2843 | 2.7803 | 0.777 | 1.471 |
| rough laugh | 1,383 | 945-1033 | 490-645 | 0.2688 | 2.8371 | 0.735 | 1.501 |
| rough rest | 1,472 | 920-1019 | 498-651 | 0.2465 | 3.3103 | 0.674 | 1.752 |

Film rest: 2 to 98 in 100 of the px lie in cols 932-1009, rows 534-571;
356 px are shared with PATCH and 112 with CHEEK (the cheekbone box of my
miss). The copy's same place: cols 1088-1175, rows 282-327, 4,048 px,
level 0.3658, red over green 1.890 (drawn mean 213.8, 160.1, 137.7).

## (iii) The least repaint, on a scratch copy only

On the blotch's texels only, with a soft edge, red is lowered and green
and blue raised so that red over green comes to K and luminance stays.

| paint | texels moved | of | R | G | B | most R | r/g/K | lum |
|---|---|---|---|---|---|---|---|---|
| film | 243,483 | 4,194,304 | -9.99 | +5.04 | +4.98 | -35 | 1.189 to 1.000 | 0.9991 |
| rough | 33,571 | 1,048,576 | -8.65 | +4.54 | +4.50 | -22 | 1.171 to 1.003 | 0.9999 |

R, G, B are mean 8 bit steps on the blotch's texels. Soft edge 8 texels
(film), 4 (rough). Film's paint is a jpeg and is written again: 2,487
texels outside the repaint move (most 16 steps, mean 0.0008); rough's
png moves none.

Scratch heads, NOT placed (in /dev/shm/s1/b7764): film 8,227,792 bytes
98373319 (paint 496,494 b504a93a), 117 of 117 accessors the same, other
pictures the same; rough 3,958,392 bytes 9364b63e (paint 469,175
83a6df34), 105 of 105, other pictures the same.

## Forecasts (the box of (ii), each over the copy's same place)

Bounds: level within 0.04, red within 0.06 of the forecast.

- F50 film laugh: level 0.783, red 1.262.
- F51 rough laugh: level 0.740, red 1.283.
- F52 film rest: level 0.672, red 1.487.
- F53 rough rest: level 0.674, red 1.480.
- F54 by my look: the blotch no longer shows as a patch on any still;
  the cheek stays redder than the copy's (see below).
- F55 mouth-tone: unchanged, GREEN as it reads now. It reads the head in
  public/assets, which is not touched; and of its points none has a
  repainted texel (chin 0 of 77, teeth 0 of 1,608 on film; 0 of 16, 0 of
  308 on rough), so it would read the same with the scratch placed.
  NOT JUDGED by this start: no test is run.
- F56 skin.grade: unchanged (typed against typed; no paint is read).
  NOT JUDGED by this start.
- F57 the start: four launches, KL film laugh, KRL rough laugh, KF film
  rest, KR rough rest; about 303 s (117 + 26 + 117 + 43, by hand) under
  the 420; each run's record shows the scratch head asked for and
  answered.

What the forecast already says: at rest the box reads 1.757 times the
copy's red as it stands and 1.487 with the repaint. The repaint takes
the blotch's OWN excess off; the larger part of the red there is the
whole face's, not the blotch's, and is the light's and the grade's.

## What the forecast rests on (each can fail it)

- All light on the box is taken as diffuse; the repaint's mean ratios on
  film rest's px (0.893, 1.096, 1.097) are used for every still.
- The copy's box is set by four marks of my look (eye row, mouth corner
  row, moustache end col, ear front col): coarse, no fit.
- The served light's text is the file's own in meaning: reach 0.05 is
  served as 0.050 and the grade as itself (the tool asks one replace).
- I HOLD rough rest as it stands (b7709's SR); what I lacked was rough
  rest under the one setting.

## The start's tools (pushed with this paper, before it)

b7764_one_start_a_scratch_head.tool.mjs (B7704's tool with eight lines
added: the page's ask for the head is answered with the scratch head),
b7764_env.sh, b7764_start.sh. Parsed once: node --check and bash -n.

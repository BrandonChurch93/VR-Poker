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

No bar MET. Nothing named, offered or laid.

# PAPER.B7738.5 — item (i): the six unpainted parts, the two masks, the 179 cream corners
The men's builder, 10:54 AM MT, Dec 13. Reading only; no start; nothing typed. The rough body public/assets/men/donnie-body.rough.glb was read IN PLACE by python3 (three runs: A1 0.11 s, W1 0.10 s, X2 under 1 s; 25 MB each; nothing written, no copy). Reads named first in FORECAST.B7738.2, .3, .4 (holds e004f892, ff0e4165, 252534a6).

## How an unpainted part gets its colour (BY FILE)
- pipeline/blender/rough_pack.mjs l.306: colour = the plan's paint, else the base colour of the material the part had in the build's file; l.314 writes it on every corner (COLOR_0, linear, float); l.313 a rib's tone only when the plan names "ribs": Donnie's plan (pipeline/blender/donnie/rough_pack.json, 88 lines) names none, so his rib is one flat colour.
- The kept record pipeline/look/bench/rough_bodies/donnie/rough_pack.record.json gives each part's colour and corners; the file agrees corner for corner (MEASURED).

## The parts donnie_painted draws in the MAIN pass (MEASURED in the file; masks by SUM on the stored colour)
Mask A = lights.ts l.879: smoothstep(0.18, 0.28, r − b) × smoothstep(0.16, 0.22, b). Mask B = lights.ts l.1634: smoothstep(0.54, 0.60, r) × smoothstep(0.20, 0.25, r − g) × smoothstep(0.30, 0.36, r − b).

| part | painted by the plan | stored colour | corners | triangles | mask A (l.879) | mask B (l.1634) |
|---|---|---|---|---|---|---|
| jacket body | no | 0.006, 0.006, 0.008 | 784 | 1,560 | 0.0000 | 0.0000 |
| sleeve stripes | no | 0.006, 0.006, 0.008 | 764 | 792 | 0.0000 | 0.0000 |
| jacket rib | no | 0.008, 0.008, 0.010 | 368 | 720 | 0.0000 | 0.0000 |
| tee | no | 0.835, 0.810, 0.765 | 132 | 260 | 0.0000 (r − b 0.070, under 0.18) | 0.0000 (r − g 0.025) |
| jeans' stitching | no | 0.560, 0.385, 0.145 | 88 | 132 | 0.0000 (blue 0.145, 0.015 under the step's foot 0.16) | 0.0000 (r − g 0.175, 0.025 under 0.20; the red step alone gives 0.259) |
| shoes | no | 0.805, 0.785, 0.745 | 312 | 500 | 0.0000 | 0.0000 |
| skin (hands, fingers, wrists) | yes | 0.640, 0.307, 0.211 | 962 | 960 | 0.9392 | 1.0000 |
| jeans | yes | 0.074, 0.118, 0.226 | 662 | 1,300 | 0.0000 | 0.0000 |
| chain | yes | 0.138, 0.082, 0.008 | 122 | 240 | 0.0000 | 0.0000 |
| zipper | yes | 0.060, 0.035, 0.012 | 260 | 500 | 0.0000 | 0.0000 |
Sum: 4,454 corners, 6,964 triangles, indices 0 to 20,892. Jacket body and stripes share one colour (1,548 corners in the file = 784 + 764 by the record).
- My RECKONED 0 STANDS, now MEASURED by sum, on every cloth colour the main pass draws: all six unpainted parts and the three painted cloth parts read 0.0000 on both masks. Nearest to a wrong yes: the stitching (0.015 of blue under mask A's foot; 0.025 under mask B's second step).
- On the six unpainted parts the two readings of l.879 cannot differ: mask B is 0 there, so the grade of l.1669 leaves their colour as stored.

## The shadow set (indices 20,892 to 25,086; 1,398 triangles; 733 corners) — NOT drawn in the main pass
| what | stored colour | corners | mask A | mask B |
|---|---|---|---|---|
| shadow of the skin (whole skin thinned: hands 20 + 20, forearms 18 + 18, chest 23, neck 12, fingers) | 0.680, 0.395, 0.275 | 376 | 1.0000 | 1.0000 |
| shadow of the SLEEVES (the cream part of the other mesh, thinned to 350 triangles) | 0.835, 0.705, 0.495 | 179 | 1.0000 | 0.0000 |
| shadow of the jacket body | 0.006, 0.006, 0.008 | 178 | 0.0000 | 0.0000 |
- THE 179 CREAM CORNERS are none of the six parts: they are the shadow set's copy of the cream sleeves (record: shadowParts donnie_sleeves, from 1,260, 350 triangles, 179 corners; at forearms 39 + 40, upper arms 28 + 27, chest 27, shoulders 9 + 9). MEASURED: 0 main-pass triangles touch a shadow-set corner and 0 shadow triangles touch a main corner. BY FILE src/scenes/donnie/built/load.ts l.70 draws 0 to start in the main pass; l.71 to 72 the set in the lamp's shadow pass only. So mask A's weight 1 on them is true by sum and reaches no pixel of the colour page (RECKONED: three's shadow pass and its depth material NOT READ).
- The same holds for the 376 corners at [0.680, 0.395, 0.275]: they are the shadow of the whole skin, not a drawn neck and wrist. In the main pass his skin is 962 corners, all at [0.640, 0.307, 0.211]; the wrists are in them (43 corners a side on the forearm bone). His neck piece is left out of the main draw (record: 72 triangles, shadowOnly bones chest, neck; the pack's l.29 to 31: his head brings its own neck).

## Guard, against the light's sum carried in B7738 (3)
- "1,338 skin (962 hands; 376 neck and wrist)": mine: 962 drawn (hands, fingers, wrists) + 376 shadow only (the whole skin thinned). "3,849 cloth, 179 cream satin": mine: 3,492 cloth corners drawn + 357 shadow only (178 black, 179 cream). 5,187 in all: agreed.
- On the hands: mine 0.9392 is mask A on the STORED colour. BY FILE the grade is written into diffuseColor straight after color_fragment (lights.ts l.1660 to 1671; the mix at l.1669; Donnie's factor at l.1639 with blue 1.02 under y 0.94 and the rough factor over y 1.02). His hands' box at rest is y 0.711 to 0.805, so on the hands it is the 1.02 case: if l.879 reads after l.1669 the hands read the light's 0.0102, if before, my 0.94. Where the hand's pass is put into the shader and how injectBlockOnce orders two blocks at one include: NOT READ (l.881 to 905 held only names); the light's to say.

Nothing named, offered, laid; nothing MET; a read on scratch calls nothing MET.

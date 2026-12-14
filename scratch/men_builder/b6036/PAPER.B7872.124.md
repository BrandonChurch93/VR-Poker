PAPER.B7872.124: B7872 5 (a), the fork: where the mask reads the px's colour, and whether the stored paint is turned to linear before it. BY FILE on my clone. No start. Nothing typed. It calls nothing MET.
The men's builder. 02:08 PM MT, Dec 14 (TZ=America/Boise date).

MISSES FIRST: none new. AH1 STOOD. AH2 STOOD within the files named in FORECAST.B7872.123.

THE LINES, by path and number
- node_modules/three/package.json 3: the library is three 0.185.0.
- node_modules/three/src/renderers/shaders/ShaderChunk/color_vertex.glsl.js 4, 10 and 14: vColor is set to 1 and multiplied by the point's colour AS IT IS STORED. No turning.
- .../ShaderChunk/color_fragment.glsl.js 4: diffuseColor *= vColor. This is the library's colour step.
- src/world/lights.ts (0743e0b4) 1660 to 1669: the mask's block is laid straight after that step ("#include <color_fragment>") and reads diffuseColor.r, .g, .b there (1634 for the painted bodies, 1636 for Sal on rough).
- node_modules/three/examples/jsm/loaders/GLTFLoader.js 2231: COLOR_0 becomes the point's colour; 3504: the material is told to use it; 4827 to 4829: the loader itself says the paint by point is taken as linear already and that turning it "is not supported": it hands the numbers on as stored.
- The men's and the world's files (src/scenes/men, sal, vince, donnie, src/world/lights.ts, src/core, src/main.ts on 0743e0b4, head names left out): no line turns a body's paint by point. The only hits are two bench pages' output setting, two props that use paint by point, and src/scenes/sal/built/cap.ts 273, which takes a cap cloth's colour (what it does with it NOT READ; it is not a body).

SO, BY FILE: THE PAINT IS READ AS STORED. The light builder's first case (turned to linear, mask 0.0 on all painted skin) does not hold on 0743e0b4. With no mixed triangle on Donnie (0 of 8,362) or Vince (0 of 6,456), his second case's seam does not hold either. On both men's rough bodies the mask reads 1.0000 on all painted skin and 0.0000 off it. Donnie's bare wrist therefore gets the grade and, near the felt, the lift of up to 2.08 in red (lights.ts 1650 to 1653) on whole skin: the burnt spot is the lift on masked skin, not a hole in the mask.
LIMITS: the line that loads the bodies in the men's files is NOT READ (I read that no line turns the paint, not which loader is called). A picture's px are turned by the library; that touches Sal's part alone (his picture, 128 px). His branch's lights.ts is not 0743e0b4's and is NOT READ.

ONE THING SEEN, A SUM BY LIKENESS, NOT JUDGED: Vince's stored skin paint is 171/90/66 and Donnie's 163/78/54 and 173/101/70. Sal's dark reds are 101/25/20. Turn Vince's 171/90/66 to linear and it is 104/26/14: all but Sal's number. So by the numbers Sal's rough body (the file of Dec 11) carries its paint ALREADY turned, and Vince's and Donnie's rough bodies carry the unturned numbers in a place the library reads as linear. If that is so, their skin is lit as a paint about 1.7 times redder and 3.5 times greener than Sal's: paler and brighter than painted, before any lift. It would also be why the two masks' edges differ (0.54 for them, 0.22 for Sal). Which was meant is NOT KNOWN; whose the body files are is NOT READ.

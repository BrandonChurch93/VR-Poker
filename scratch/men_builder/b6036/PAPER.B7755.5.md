# PAPER.B7755.5 — (3)(i): where donnie_painted gets its sheen, and whether P3W's block is live, BY FILE
The men's builder, 11:32 AM MT, Dec 13. Reading only. Forecasts first: FORECAST.B7755.1 (827960db), .2 (5680b9d8), .3 (7a5d8cae). The body files and three are the same on de06a74e and 0743e0b4; src/world and config were read on my checkout de06a74e.

## Rough (public/assets/men/donnie-body.rough.glb, read in place)
- donnie_painted carries KHR_materials_sheen in the file: sheen colour 1, 1, 1; sheen roughness 0.28; roughness 0.4; metal 0. The plan writes it: pipeline/blender/donnie/rough_pack.json l.29 to 35.
- The loader: node_modules/three/examples/jsm/loaders/GLTFLoader.js l.1107 to 1120: sheen = 1, the colour and the roughness from the file. No picture (l.1124, 1130 not taken: the file carries none).
- wear.ts keeps the material as the file has it (KEPT, l.37). No line of src/scenes/donnie, src/world/lights.ts, look.ts or materials.ts names the painted material's sheen (rg, any case: only look.ts l.17 to 18 and materials.ts l.266 to 269, for the world's own materials). P4 STOOD for the files searched.
- So ON ROUGH HIS HANDS, his jacket, rib, tee, jeans, shoes, chain and zipper all draw with ONE sheen: colour 1, 1, 1 and roughness 0.28, which is the bomber satin's number (film: donnie_cloth_satin_black 0.28).

## Film (public/assets/men/donnie-body.film.glb, 2,760,148 bytes, 11 materials)
- There is NO donnie_painted on film. His hands and neck are donnie_clay_skin (in the file: sheen colour 1, 1, 1, roughness 0.5), and wear.ts l.13 changes it for the world's clay.
- The world's clay: config/look.json l.247 to 248: sheen 0.25, sheen colour #ffd8c0; src/world/materials.ts l.266 to 269 sets sheen, the colour, and sheen roughness 0.5 for every world material with a sheen.
- The uniform is the colour times the sheen (node_modules/three/src/renderers/webgl/WebGLMaterials.js l.419). BY SUM: film hands 0.250, 0.172, 0.132 at roughness 0.5; rough hands 1, 1, 1 at roughness 0.28. The rough hand's sheen is 4 times the film's on red, 5.8 on green, 7.6 on blue, and tighter.
- P2 of my forecast ("clay has no sheen") FELL: it has 0.25. Q1 half STOOD (l.691 is satin's 1.0), half FELL (clay has a sheen line). Q2 STOOD.

## Is USE_SHEEN set for it in a page, so that P3W's block is live? BY FILE: YES, on rough
- USE_SHEEN: WebGLPrograms.js l.146 (material.sheen > 0), l.251; WebGLProgram.js l.730. The loader set sheen 1.
- USE_COLOR: GLTFLoader.js l.3445 (the geometry carries a colour attribute), l.3504 (vertexColors = true on the mesh's own copy of the material); WebGLPrograms.js l.311; WebGLProgram.js l.739. COLOR_0 is three floats, so USE_COLOR_ALPHA is not set (l.312) and the block's first arm is the one taken.
- The block stands after lights_physical_fragment, where l.113 has just written material.sheenColor; every later reader takes it from there: the sheen light (lights_physical_pars_fragment.glsl.js l.545, 589) and the dimming of the rest under the sheen (l.550, 569, 633).
- NOT MEASURED: no page was drawn. NOT READ: whether the material the page draws is the loader's copy or a later clone (a clone keeps both, RECKONED).
- On film the block is never reached: no material there is named donnie_painted (wear.ts l.58 of the scratch returns first).

Nothing named, offered, laid; nothing MET.

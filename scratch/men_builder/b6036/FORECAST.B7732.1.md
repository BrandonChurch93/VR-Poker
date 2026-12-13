# FORECAST.B7732.1 (men_builder, 10:38 AM MT, Dec 13) — the reads of B7732 (5), named before any is made; no start, nothing typed

Reads by file, rg and python3 that print only (each print cut at 260 letters unless said), nothing written but my papers under out/work and /dev/shm:
1. pipeline/blender/donnie/rough_pack.json l.18 to 40 by sed; one python3 that prints, for each mesh, its name, material and each part's name with its paint (colour numbers), ribs and any other key, writing nothing.
2. src/scenes/donnie/built/wear.ts whole (wc first).
3. src/scenes/donnie/built/load.ts l.53 to 95.
4. node_modules/three/examples/jsm/loaders/GLTFLoader.js l.1085 to 1130; rg -n of COLOR_0, vertexColors with the line.
5. pipeline/blender/rough_pack.mjs: rg -n of image, texture, picture, TEXCOORD, COLOR_0, extensions, sampler, paint with the line; l.425 to 450.
6. src/world/lights.ts l.185 to 240, l.860 to 885, l.1590 to 1650 (the light's file, read and not touched).
7. pipeline/look/bench/rough_bodies/donnie/rough_pack.record.json by one python3: meshes (each cut at 320), kept, picturesLeftOut.
8. public/assets/men/donnie-body.rough.glb read IN PLACE by one python3 (the JSON chunk only; no copy; nothing written): its bytes; extensionsUsed; counts of images, textures, samplers; each material's name, numbers and extensions; each mesh's name with its primitives' attribute names and material.
9. my own paper out/work/men/b6036/PAPER.B7721.4.md: rg -n of (a), (b), tint, KEPT with the line, cut at 520.
10. config/showcase.json l.1338 to 1358; rg -n of textureMb, textures, largestFileMb, glbMb with the line.
11. rg -n of sheen, images, textures, picturesLeftOut in tests/scene.donnie.body.test.ts, tests/scene.vince.body.test.ts, tests/scene.men.heads.test.ts, tests/men.collarband.test.ts; rg -l of picturesLeftOut under tests, src, pipeline, tools.
12. node_modules/three/src/renderers/shaders/ShaderChunk: rg -n of sheenColor, sheenRoughness over lights_physical_fragment.glsl.js, lights_fragment_begin.glsl.js, color_fragment.glsl.js, with the line; ShaderLib/meshphysical.glsl.js the same.
13. src/world/materials.ts and src/scenes/donnie/built/*.ts: rg -n of onBeforeCompile, sheen, vColor, vertexColors with the line.

Forecast:
- S1 the file's painted material reaches the page as three's own physical material made by GLTFLoader and KEPT by wear.ts (no world material put on it), so its sheen is three's, from rough_pack.json l.31 to 35; the loader reads sheenColorTexture and sheenRoughnessTexture, so the LOADER can carry a sheen colour picture.
- S2 the PACK cannot today: it writes no image (pictures are left out, rough_pack.mjs l.434); the rough file holds 0 images and 0 textures; donnie_body carries COLOR_0 and TEXCOORD_0.
- S3 no single threshold on blue tells his skin (blue 0.211) from all his cloth: the black satin lies under it and the jeans or tee over it.
- S4 the hand's pass in lights.ts patches the painted material's shader (onBeforeCompile); a mask line there is the light's file, not mine.
- S5 no test of record reads a sheen number of donnie_painted; a way that changes only the sheen at load turns no row red by itself.
Cost: under 240 s, 0 MB. Reds: none, nothing runs.

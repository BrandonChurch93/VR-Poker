# PAPER.B7732.2 (men_builder, 10:41 AM MT, Dec 13) — the answer to B7732 (5): a sheen that differs between his skin and his cloth inside the TWO draws; reading only, nothing typed, no start

State when written: git status 0 lines, references/approved 0 lines, root 1714M free, memory 6821 MB available, pgrep 0. Parent on the holds branch: c7b40a25 (FORECAST.B7732.1, pushed and read back before the first read).

## Misses first

- No widening: every read is one of the 13 named in FORECAST.B7732.1. Read 8 opened public/assets/men/donnie-body.rough.glb IN PLACE by python3 (its JSON chunk; no copy, nothing written).
- Under read 5 my rg printed 40 lines at most (head); lines of pipeline/blender/rough_pack.mjs past those are NOT READ.
- Read 11 printed 0 lines from the four test files; I did not search the other test files for a row that holds the rough body to no picture: UNKNOWN there.
- A precision to your (5): the hand's pass at src/world/lights.ts l.879 is not the blue alone. It is smoothstep(0.18, 0.28, red − blue) times smoothstep(0.16, 0.22, blue).
- NOT DONE: the colours of the six parts the plan does not paint (jacket body, stripes, rib, tee, stitching, shoes; they are the build's base colours); injectBlockOnce in lights.ts; lights.ts between l.240 and 860 and past l.1650; Blender's writer; any run.

## Forecasts

- S1 STOOD. S2 STOOD (0 images, 0 textures, 0 samplers in the file; donnie_body has COLOR_0 and TEXCOORD_0). S3 STOOD on the four paints the plan gives (jeans' blue 0.226 over his skin's 0.211; chain 0.008 and zipper 0.012 under); the other six parts NOT READ. S4 STOOD, and more: a skin mask for the painted material already stands in the light's patch (l.1634). S5 STOOD as far as read (0 lines in the four files; the earlier rg of sheen under tests found only Sal's, the hands', the room's and the table's budget rows).

## (i) Where his painted material's sheen reaches the page, BY FILE

1. The plan: pipeline/blender/donnie/rough_pack.json l.24 to 38: name donnie_painted, roughness 0.4 (l.26), metalness 0, KHR_materials_sheen with sheenColorFactor [1, 1, 1] (l.30 to 34) and sheenRoughnessFactor 0.28 (l.35). Paints (the plan's key "paint", read by python3, its lines not printed): jeans [0.074, 0.118, 0.226], skin [0.64, 0.307, 0.211], chain [0.138, 0.082, 0.008], zipper [0.06, 0.035, 0.012].
2. The pack: pipeline/blender/rough_pack.mjs l.385 writes the painted material from the plan (base colour 1, 1, 1, 1; the plan's roughness and metalness); l.386 lets the plan give only an extension the file already uses; l.381 writes each corner's colour as COLOR_0; l.377 writes TEXCOORD_0.
3. The file as it lies (MEASURED in place, 1,644,264 bytes, JSON 451,584): extensionsUsed KHR_materials_specular and KHR_materials_sheen; images 0, textures 0, samplers 0; material donnie_painted doubleSided, base colour [1, 1, 1, 1], roughness 0.4, sheen [1, 1, 1] at 0.28; mesh donnie_body with COLOR_0, JOINTS_0, NORMAL, POSITION, TEXCOORD_0, WEIGHTS_0. (donnie_clay_standin_head: sheen [1, 1, 1] at 0.5; donnie_cloth_satin_cream: [1, 1, 1] at 0.32 with a specular colour 1.12.)
4. The loader: node_modules/three/examples/jsm/loaders/GLTFLoader.js l.1107 to 1109 (sheen colour black, roughness 0, sheen = 1), l.1111 to 1114 (the colour from the factor, linear), l.1118 to 1120 (the roughness), l.1124 to 1126 (sheenColorTexture becomes sheenColorMap, sRGB), l.1130 (sheenRoughnessTexture), l.3504 (vertexColors on when the mesh has COLOR_0).
5. The men's loader: src/scenes/donnie/built/load.ts l.57 wearWorld unless fileMaterials; src/scenes/donnie/built/wear.ts l.72 to 75: a KEPT material is returned untouched (donnie_painted is KEPT, l.37). So the page has three's own physical material with the file's numbers.
6. Three's shader: node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_fragment.glsl.js l.113 material.sheenColor = sheenColor; l.117 times the sheen colour picture when there is one; l.121 the roughness; l.125 times the roughness picture's alpha.
7. The light's patches on the same material, by NAME: src/world/lights.ts l.1603 to 1650 (onBeforeCompile at l.1618, the earlier one called first at l.1619, the cache key chained at l.1616 to 1617); for a painted material l.1634 makes bsMask = smoothstep(0.54, 0.60, red) × smoothstep(0.20, 0.25, red − green) × smoothstep(0.30, 0.36, red − blue); l.1639 is Donnie's grade. The hand's pass: l.868 to 880, donnie_painted at l.877 to 880 with the mask of l.879. None of these lines names the sheen.

Can the loader carry a sheen colour picture: YES, BY FILE (GLTFLoader l.1124 to 1126; three l.117 multiplies it in).
Can the pack: NOT TODAY, BY FILE. l.437 takes images, textures and samplers out of what it writes; l.434 to 436 its rule "Pictures are not carried"; l.284 to 287 a part going into a painted mesh "has no use for its UVs" and its corners are welded by normal; l.19 and l.311 to 312 a ribbed part's U is the tone, used up into COLOR_0. The file has TEXCOORD_0 on donnie_body, so a place for the picture's co-ordinates is there; what stands in it today is not a layout.

SUM on the plan's four paints, for the question you put to the light:
- l.879 (the hand's pass): skin red − blue 0.429 gives 1, blue 0.211 gives 0.94: mask 0.94. Jeans red − blue −0.152: 0. Chain 0.130: 0. Zipper 0.048: 0.
- l.1634 (the skin grade): skin red 0.64, red − green 0.333, red − blue 0.429: mask 1. Jeans, chain, zipper: red under 0.54: 0.
- So both masks tell his skin from those three. For the six parts not painted by the plan it is RECKONED (black, white and grey have red − blue near 0), their colours NOT READ. The light's answer stands over this sum.

## (ii) Three ways costed (none chosen, none typed)

P1. A sheen colour picture written by the pack.
- Lines, RECKONED: 25 to 40 in pipeline/blender/rough_pack.mjs (a weight for each part from the plan; each corner's UV set to its part's cell of a small palette; the picture encoded as PNG with node's own zlib, no new package; an image, a texture and a sampler written, against l.437; sheenColorTexture in the material); about 12 in pipeline/blender/donnie/rough_pack.json. No line under src: the loader reads it already.
- Bytes, RECKONED: a palette of 16 by 1 cells, under 1,000 bytes with its JSON, on 1,644,264. One texture and one more sampler in that material's shader on the page.
- Files made again: the rough body file. The pack's input out/work/donnie/donnie-body.rough.parts.glb is not on the machine, so it is make_body.sh quick: three Blender builds, the pack, the record; then a copy into public by hand (the script has no copy line). The film file comes out the same only if the build is the same twice: RECKONED.
- Rows red: every holder of the rough body file as in c88601c6 and C76 (sipyaw.rows.json l.7, sipcuts.rows.json l.7, holds.measured.json l.8, head.json l.4 to 5 with tests/men.headdrawn.test.ts l.445, tests/scene.men.holds.test.ts l.22, sip_aim.record.json). A row that holds the rough body to no picture: none in the four files read; elsewhere UNKNOWN.
- Rulings touched: two draws kept. The pack's own rule "Pictures are not carried" (l.434; the plan's note names B373, B412, B419): whether a ruling of yours says so is yours to say.
- Seconds and memory: Vince's quick "writes both bodies in 6 s" (STATED, kit/PROGRESS.md l.4048); Donnie's UNKNOWN.
- Hands one sheen, cloth another: YES, part by part (ten parts), each at the weight meant.

P2. One made at load in wear.ts.
- BY FILE there is no colour picture on rough to make it from: the colours are on the corners (COLOR_0), images 0. So at load it is: each corner told skin or cloth by its colour (the light's thresholds again, in a second place), its UV set to one of two cells, a 2 by 1 picture made in memory and put on the kept material as its sheen colour picture.
- Lines, RECKONED: 25 to 35 in src/scenes/donnie/built/wear.ts (the KEPT branch l.72 to 75 and the walk l.88 to 92, which has the mesh). Mine by folder; a named builder's change under B6419.
- Bytes: 0 in any file. One loop over 5,187 corners at load; one 2 by 1 texture; one more sampler.
- Files made again: none. Rows red: none found. tests/scene.donnie.body.test.ts l.230 runs wearWorld on the rough file in Node: the new lines would run there and must need no page (a data picture does not, RECKONED). The kept proofs under pipeline/look/bench/men_ring/proofs go stale.
- Rulings touched: none found. The mask would stand in two files (the light's and mine) and must be kept equal by hand.
- Hands one sheen, cloth another: YES, two values (more only where the colours differ: the tee and the shoes, both white by wear.ts l.3 to 4, cannot be told apart by colour).

P3. A mask line in the shader.
- The line: after three's l.113, the sheen colour times a mix of two weights by the skin mask.
- Whose file, two places:
  - P3L, src/world/lights.ts, in the patch at l.1618 on, where bsMask of l.1634 already stands: RECKONED 2 to 4 lines. The LIGHT'S file: paper, to you (B6323); I type nothing there.
  - P3W, src/scenes/donnie/built/wear.ts, an onBeforeCompile of its own on the kept material: RECKONED 10 to 14 lines with its own copy of the mask. It composes BY FILE with the light's patch (lights.ts l.1614, 1619 call the earlier one; l.1616 to 1617 chain the cache key). Mine by folder, B6419.
- Bytes: 0. No picture, no sampler. Files made again: none.
- Rows red: none found for P3W. For P3L, tests/world.body.skin.test.ts l.69 runs the light's patch on a made shader text (l.61 to 62) that has no lights_physical_fragment in it: whether the new line then throws or does nothing depends on injectBlockOnce, NOT READ: UNKNOWN, the light's to say.
- Rulings touched: none found.
- Hands one sheen, cloth another: YES, two values, soft at the mask's edge.

## (iii) ONE table

Triangles are both passes; bytes are of the rough body file (1,644,264 today); "holders" is the list under P1.

| way | draws main + shadow | triangles | bytes | files made again | rows red | rulings touched | hands one, cloth another |
|---|---|---|---|---|---|---|---|
| third draw (hands and neck their own material) | 3 + 1 (the skin mesh marked to cast none; its shadow stays in donnie_body's set, load.ts l.64 to 73, plan's shadow parts) | 9,806, unchanged | a few hundred more, UNKNOWN | rough body (three builds, pack), then the holders' tools | scene.donnie.body l.231 until wear.ts names it; holders; world.body.skin l.69 stale until lights.ts names it | B373, B412 (two draws); the share at showcase.json l.1369 | YES, skin against all cloth; the cloth still one number |
| (a) tint line in build_body.py and the plan's three numbers | 2 + 1 | 9,806 | same size | BOTH body files, then the holders' tools on both tiers | holders, both tiers | none found | NO on rough: one material, one number |
| (b) a weight in wear.ts, KEPT branch | 2 + 1 | 9,806 | 0 | none | none found | none found | NO: one number for the whole painted material |
| P1 picture by the pack | 2 + 1 | 9,806 | under 1,000 more, RECKONED | rough body (three builds, pack), then the holders' tools | holders; a no-picture row UNKNOWN | the pack's "Pictures are not carried"; yours to say | YES, part by part, ten weights |
| P2 picture at load, wear.ts | 2 + 1 | 9,806 | 0 | none | none found | none found; the mask in two files | YES, two values |
| P3L mask line, lights.ts (the light's) | 2 + 1 | 9,806 | 0 | none | world.body.skin l.69 UNKNOWN | none found; B6323 | YES, two values |
| P3W mask line, wear.ts (mine) | 2 + 1 | 9,806 | 0 | none | none found | none found; the mask in two files | YES, two values |

- Seconds and memory: only Vince's 6 s is STATED; every other is UNKNOWN. Cost on the glasses: UNKNOWN for all seven.
- By the light's carried numbers (right cuff nearest with NO sheen, left cuff and lapel with FILM'S, hands at the weight meant) the cloth itself wants more than one value. Only P1 gives a value to each part; P2 and P3 give two; a third value there is one more threshold on colour, and black satin against black rib cannot be told by colour: RECKONED, their colours NOT READ.
- His cream sleeves and pockets are the other draw, in the world's satin (wear.ts l.11): none of the seven touches them. Which draw his cuff is in: NOT READ.

## (iv) Of my NOT DONE reads, those this needed

- donnie load.ts on the shadow set: READ now, l.64 to 73: a mesh casts unless its node says castShadow false; a mesh with extras.shadowDraw draws its own triangles in the main pass and the set in the shadow pass. This is what keeps the third draw at 3 + 1.
- No other was needed. tests/men.collarband.test.ts l.325 to 345 and the rest stay NOT DONE by name.

## Processes and standing lines

- Processes: python3 (three, printing only), rg, sed, nl, cut, head, wc, git (ls-remote, read-tree, hash-object, update-index, write-tree, commit-tree, push, status), df, free, pgrep, date. No start, no copy of a body file, no pack, no Blender, no build, no picture, no fetch. Nothing written but this paper and its forecast.
- Nothing named, offered, laid or joined. Nothing called MET. No way chosen: the sheen's mend waits on your word and on the light's four rough stills. Headset: UNKNOWN by name; the emulator is not a headset.

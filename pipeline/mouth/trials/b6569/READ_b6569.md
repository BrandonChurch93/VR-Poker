# B6569 (4): the passes between the head's draw and the still's px on rough. Read by file, no draw.

Written Dec 11, 4:26 PM MT (clock read). The first mouth's builder. Every line is MEASURED by reading the named file at the game's
tip 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (three 0.185.0 from node_modules of the scratch clone) unless it says STATED or NOT READ.
No draw was made for this paper. No bar is opened, moved or reworded. No line of src is changed.

## Files read (sha256, first 16)

- src/core/sampler.ts 4485e5306ddf857d (396 lines)
- src/capture/api.ts a0ca9b7ea86a6fee (997 lines)
- src/world/lights.ts c88f4c34d0bfc055 (1,816 lines; the head hook is lines 1365 to 1552)
- src/core/instances.ts 58b020328bce664d (201 lines)
- node_modules/three/src/renderers/WebGLRenderer.js and webgl/WebGLTextures.js, version 0.185.0
- the rough head /dev/shm/mi/b6374/draw/vince_tip.rough.glb (its JSON part)

## The passes on rough, in order

| # | pass | where | reads neighbouring px of the still? |
|---|------|-------|-------------------------------------|
| 0 | shadow maps, one draw of the room from each light that casts | api.ts 179 to 180 (shadowMap on, PCFShadowMap); WebGLRenderer.js 1712 | No. It writes the lights' own depth maps, not the still. |
| 1 | the scene, the head's one draw in it, into the sample target: 1080 x 1080, half float, linear, 4 samples a px, depth store on | api.ts 366 to 367 (rough: samples 1, msaaSamples from config.tiers.rough.samples) and 376; sampler.ts 185 to 222 and 314 to 324 | No. In the one-sample path (sampler.ts 314 to 324) no px offset and no lens is put on the camera; those are in the many-sample path alone (331 to 352). The head's fragment reads the lights' depth maps with the PCF filter (texels of a light's map, not px of the still). |
| 1b | three's transmission pass | WebGLRenderer.js 1733 to 1767: made only when the list of transmissive things is not empty | Not made, as far as read: the rough head's file holds clay_head, clay_eye (clearcoat alone) and clay_toothpick, all OPAQUE, none with transmission; src sets transmission 0 on rough where it names it (vince/puppet/props.ts 215 and 253, donnie/built/props.ts 199 and 353, table/draw.ts 989). Other things' files: NOT READ. Were it made, it would read neighbouring px only into the px of a transmissive thing. |
| 2 | the 4 samples of each px made one | WebGLRenderer.js 1783; WebGLTextures.js 2510: blitFramebuffer(0, 0, w, h, 0, 0, w, h, mask, NEAREST) | No. Same rectangle to same rectangle; each px is made from its own 4 samples. It is done in linear light, before the tone curve. |
| 3 | the grade, one quad to the canvas | sampler.ts 375 to 385, the fragment at 77 to 108 | No. One read of the sample texture at the px's own place; the texture's filters are NearestFilter with no mipmaps (sampler.ts 189 to 196); the canvas is made with antialias false at pixel ratio 1 (api.ts 169, 176 to 177) and the sampler is set to the same width and height names (api.ts 374, 716). |
| 4 | the still | api.ts 806: canvas.toDataURL("image/png") | No. No scaling. |

**Finding: by file, no pass between the head's draw and the still's px on rough reads neighbouring px of the still.**
By B6569 (5) the trace draw before and after such a pass is therefore NOT MADE.

## The head hook, the rest of it (lights.ts 1365 to 1552, 18,845 bytes of source, kept unfolded as 335 lines)

- Vertex side: one block after worldpos_vertex. It writes varyings alone (vHeadRestPos, vHeadFeltWorldPos, vHeadFeltWorldNormal,
  vHeadFeltObjNormalY, vHeadOriginWorldX, vHeadFeltBackPitch, and for Vince vMouthTeeth and vMouthInside from the row _part).
- Fragment side: four blocks, after color_fragment, roughnessmap_fragment, lights_fragment_end and at lights_physical_pars_fragment.
- Counts of words in the hook: discard 0, gl_FragDepth 0, gl_Position 0, gl_FragColor 0, diffuseColor.a 0, dFdx 0, dFdy 0, fwidth 0,
  gl_FragCoord 0, texture2D 0, a write to transformed 0, mvPosition 0, gl_FrontFacing 0.
- So by these counts the hook moves no point, drops no fragment, writes no depth, and reads no neighbour. It changes colour.
- It begins with prevCompile?.(shader, renderer): whatever hook the material held before. What that is for clay_head: NOT READ.
- In all of src at the tip (tests, .md and .json left out): the shader word discard stands in src/hands/sleeve.ts 544 and
  src/scenes/table/draw.ts 551 and 964, and nowhere in src/world/lights.ts; gl_FragDepth, gl_SampleMask, alphaToCoverage, alphaHash: 0 lines.
  A point is written in shader text in core/instances.ts, core/sampler.ts, scenes/phase0, room/fan.ts, room/surfaces.ts, table/draw.ts,
  shop/pieces3d.ts and world/smoke.ts (grep_points.out), none of them in the head hook. Whether one of them is the head's prevCompile: NOT READ.

## The depth store's format

- sampler.ts 189 to 196 and 216: the sample target has depthBuffer true, no depth texture, no stencil asked.
- WebGLTextures.js 258 to 290 and 1808 to 1822: with no depth texture the depth type is null, and with no stencil the format is
  **DEPTH_COMPONENT24**, 4 samples a px as the colour.
- src/capture/gamescene.ts 48 to 49: NEAR 0.05, FAR 60 (the second mouth's builder STATES the page's camera holds the same).
- STATED, by sum: at 1.125 m a 24 bit step is about 0.0015 mm. The least gap behind the skin in face.out is 11.87 mm.
- A difference to hold: my made eye (tracedraw_b6554.mjs line 128) is made with far 100, the page's far is 60. A px's x and y do not
  depend on far; the mm along the eye's line in face.out are made from places, not from the depth number.

## What this read cannot say

- Why, in the six cells, a part 11 to 76 mm behind an unbroken front skin triangle of the lay is drawn in a share of the px: NOT READ.
- Closed as a cause by file: a pass that mixes neighbouring px; a px offset or lens on rough; the depth store's grain; a dropped
  fragment, a moved point or a written depth in the head hook as read.
- Left: the hook the head held before (prevCompile); the page's own camera (made, not read; the lay misses the draw by 1.21 px at the
  95th in c3, B6510 (1)); how the drawer places a triangle's corners and its 4 samples against the lay's 64 x 64 cells.
- The second mouth's builder's print of the page's camera: NOT READ by me. Two gh api calls were made; the first gave his newest commit
  (f964b39a9, not the camera print), the second failed. No third call was made.

## Misses in this read

- One read (the rough head's JSON part) was made by a python typed in the call, on no file, and its print was kept in no file. Its
  result is the row 1b above.

## Dated line, Dec 11, 4:41 PM MT (clock read), by B6587 (a)

- Set right: the grade's fragment stands at src/core/sampler.ts lines 75 to 107 (the line `gl_FragColor = vec4(toSrgb(...))` is line 106), not 77 to 108 as row 3 of the table has it. A miss: the numbers were written from an unnumbered print.
- A miss named again (Report 405 (2)): the read of the rough head file's JSON part, on which row 1b rests, was a python typed in the call, on no file, and its print was kept in no file. What it printed: extensionsUsed KHR_materials_clearcoat alone; materials clay_head, clay_eye (clearcoat), clay_toothpick, each OPAQUE and one-sided; meshes eyeball_L, eyeball_R, toothpick, head, one primitive each.
- The eye in every line of this paper that rests on it is made from setCamera's arguments, not read from the page.

# PAPER.B7745.3 — item 6 (ii): three's shadow pass, by file
The men's builder, 11:17 AM MT, Dec 13. Reading only; no start; nothing typed. Reads named first in FORECAST.B7745.1 and .2 (holds 4cd0d479, 7e18ad03). three 0.185.0.

CAN A CORNER DRAWN ONLY IN THE SHADOW SET REACH A PX OF THE COLOUR PAGE? BY FILE: NO, not by its own colour. It reaches the page only as the shadow it casts. F2 STOOD.
- The range is read at every draw: node_modules/three/src/renderers/WebGLRenderer.js l.1215 to 1219 takes geometry.drawRange when the draw is made.
- The main range: src/scenes/donnie/built/load.ts l.67 to 70: with extras.shadowDraw and start + count within the index list, setDrawRange(0, start). MEASURED on the file: 20,892 + 4,194 = 25,086 = 8,362 triangles × 3, so the condition holds.
- The shadow pass: WebGLRenderer.js l.1712 calls shadowMap.render before the scene is drawn. node_modules/three/src/renderers/webgl/WebGLShadowMap.js l.289 and l.297 set the render target to the light's shadow map; l.547 takes a depth material for the mesh; l.549 onBeforeShadow (load.ts l.71: the set's range), l.551 the draw with the depth material, l.553 onAfterShadow (load.ts l.72: the main range again); l.371 puts the page's own target back.
- The depth material: l.418 to 500: three's own depth material unless the mesh carries customDepthMaterial; it is given the material's side, alphaTest, map and clipping planes; no line of it names the corner colours. So COLOR_0 of a shadow-set corner is read by no program.
- The light's hook over a caster's two shadow calls, src/world/lights.ts l.1003 to 1032 (film, the lamp on): it calls the mesh's own "before" first (l.1019), may set an empty range for another seat's top light (l.1022 to 1023), then on "after" puts back what it kept (l.1028) and calls the mesh's own "after" (l.1031), which sets the main range. It does not leave his mesh on its shadow set. G1 STOOD.
- Who draws his rough body: src/scenes/donnie/built/index.ts l.68 (the game), bench.page.ts l.77, tools/render-portraits.mjs l.197 (film): all through loadBuiltDonnie. No other loader found by the words loadBuiltDonnie, donnie-body, shadowDraw under src, tools and pipeline/look/bench/whole_game_join1. G3 FELL (I forecast one).
- What would break it, none seen: a page that draws the file without load.ts l.64 to 73 would draw all 25,086 indices in the main pass, the 733 shadow corners and their three colours with them; a throw between the two shadow calls would leave the range on the set.
- NOT READ: whether any mesh of the men carries customDepthMaterial; the light's own runner; three's depth shader text.

So the weight 1 of l.879 on the 179 cream corners and of both masks on the 376 at [0.680, 0.395, 0.275] reaches no px of the colour page: now BY FILE, where PAPER.B7738.5 had it RECKONED.

Nothing named, offered, laid; nothing MET.

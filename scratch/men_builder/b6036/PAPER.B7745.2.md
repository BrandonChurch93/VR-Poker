# PAPER.B7745.2 — item 6 (i): the hand's pass's place and injectBlockOnce, by file
The men's builder, 11:15 AM MT, Dec 13. Reading only; no start; nothing typed. Reads named first in FORECAST.B7745.1 (holds 4cd0d479). Another's file (src/world/lights.ts): read, not touched.

- injectBlockOnce, lights.ts l.356 to 360: if the shader text already holds the block's tag it is returned as it is; else `src.replace(anchor, anchor + "\n" + tag + "\n" + body)`: the block goes straight AFTER the first place the anchor stands. Two blocks at one anchor: the one put in later stands first. injectDeclsOnce, l.347 to 353: the same, for lines whose name the text does not hold yet.
- The body's grade: anchor `#include <color_fragment>`, lights.ts l.1660 to 1672, the write to diffuseColor at l.1669 (only where the mask of l.1634 is over 0: his skin).
- The hand's pass: lights.ts l.1739 to 1759; anchor `#include <lights_fragment_end>` at l.1752 to 1757, block "world.lights:menHandLight": `mhScale = mix(vec3(1.0), scale, uMenHandsTint * (mask))`, then reflectedLight.directDiffuse and indirectDiffuse times mhScale. The mask is the text of l.879 and names diffuseColor.
- three's own order, node_modules/three/src/renderers/shaders/ShaderLib/meshphysical.glsl.js: color_fragment at l.172, lights_physical_fragment at l.185, lights_fragment_end at l.188.
- SO, FOR MYSELF, BY FILE: YES. l.879 reads diffuseColor AFTER l.1669, whichever patch was put on the material first, because the two anchors are different chunks and three orders them. F1 STOOD.
- What that makes of my number: 0.9392 is the mask of l.879 on the STORED colour, a true sum of a colour the page never hands to l.879 on his skin. On his hands the page hands it the graded colour, and the light's 0.0102 is the number that bears on what is drawn (his grade's numbers, MEN_BODY_SKIN_GRADE, NOT READ by me). On every cloth colour the grade writes nothing, so my 0.0000 there bears as it stands.
- For P3W as PAPER.B7738.7 writes it: its line stands at lights_physical_fragment (l.185), after the grade, and reads vColor, not diffuseColor; it is not moved by this.

Nothing named, offered, laid; nothing MET.

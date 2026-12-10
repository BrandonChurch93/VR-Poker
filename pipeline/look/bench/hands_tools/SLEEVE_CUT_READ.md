# How the sleeve's quads are cut, and whether a build can set it: a read, no build

Written 08:23 AM MT, Dec 10, 2026. Tools: pipeline/look/bench/hands_tools/sleeve_cut_count.py (reads hand files) and
quad_cut_probe.py (a throwaway four-point mesh in Blender 5.3.0, written nowhere). No hand file was built or changed.
No bar is called MET on this. It answers the UNKNOWN in SLEEVE_DENT_ROAD_C_READ.md.

## The source (read)

- build_hands.py, build_denim_cuff: each face of the sleeve is made as a quad, bm.faces.new((v0, v1, v2, v3)), where
  v0 and v1 are the near ring's points at strips s and s + 1 and v2 and v3 the next ring's at s + 1 and s. The source
  holds no line that cuts a quad.
- The glTF exporter of the Blender in .tools (io_scene_gltf2, primitive_extract.py lines 408 to 410) takes its
  triangles from the mesh's calc_loop_triangles.

## The files (MEASURED)

| files | sleeve triangles | cut from the first named point to the third (u and v rise together) | the other cut | no slanting edge (the far cap) |
|---|---|---|---|---|
| ad2d9f1e, rough left and right | 1,650 each | 1,624 each | 0 | 26 each |
| ad2d9f1e, film left and right | 7,446 each | 7,392 each | 0 | 54 each |
| b96314da (the dent build), all four | the same | the same | 0 | the same |

Every quad of the sleeve is cut one way, with the dents and without.

## The probe (MEASURED, Blender 5.3.0, one quad at a time)

| quad | named from its first point | named from its second point |
|---|---|---|
| flat | cut first to third | cut second to fourth |
| bent along one diagonal by 0.3 of its side | cut first to third | cut second to fourth |
| bent along the other | cut first to third | cut second to fourth |
| not convex at one corner | cut first to third | cut first to third (Blender turns the cut back where it would fall outside the quad) |

## What it says

- A build can set the cut: the cut runs from whichever point the quad is named from to the one opposite it. Naming
  the sleeve's quads from v1 (v1, v2, v3, v0), with the picture places turned the same way, gives the other cut. That
  is two lines of the source, no triangle and no byte added. MEASURED on the probe; UNKNOWN on the hand files until a
  build is made, and none is made without the lead's word.
- Blender keeps the right to turn a cut back on a quad that is not convex. The sleeve's quads are 10 by 16 mm on the
  rough tier and the dents summed are under 3 mm deep there; whether any such quad would be turned back is UNKNOWN
  until a build is read with sleeve_cut_count.py.
- The shadow meshes of the rough tier hold the same cloth (1,650 triangles each); what a turned cut does to the
  shadows drawn is UNKNOWN.

No bar moved, no test edited, no timeout lengthened. Nothing built, nothing drawn.

# The light speck over Vince's sleeve under D2.r04: which triangles of room.walls show there (the lead's B4575 (3))

Written Tue Dec  8 21:32:41 MST 2026 (Mountain Time). READ ONLY: nothing of the room is changed; no game file is changed. A print, no bar.

HOW (MEASURED):
- Commit drawn: agent/men-breath-act cf314303, film, seed 1987, night.first, the capture page, tick 19,703 (tile +8 of
  the strip), the seat's eye (-0.0006, 1.1998, 0.9000), aim (-0.8392, 1.1065, 0.0090), fov 40, tile 480 by 540.
- Box x 125 to 129, y 463 to 471 (45 pixels). A pixel is "light" where r + g + b is over 450: 13 of 45.
- Through each pixel's middle one ray is cast from the eye (the page's own camera, unprojected) against the triangles
  of every shown mesh of the scene that is not skinned (66 meshes), in the room's own places (scratch tool
  zz_rowtri.mjs.txt beside this note). The men are skinned and are not among them.
- The same is done on a grid about the box, every 4th pixel, 40 pixels each way (506 rays).
- One more still is drawn with vince.built hidden and shown again (wide_without_vince.png, 3 times larger, the box in
  green; zoom_with_vince.png, 6 times larger, with him).

WHAT IT READS (MEASURED):
- All 13 light pixels fall on ONE triangle of the game / room.walls / room.walls: triangle 35,024 (vertices 6,383,
  6,486, 6,487), at x -1.303 m, corners (y 0.640, z -0.141), (0.640, -0.100), (0.600, -0.100); normal (1.000, -0.009,
  -0.010), toward the room; 8.0 square cm. The light pixels stand on it at y 0.624 to 0.634 m, z -0.117 to -0.109 m,
  1.745 to 1.750 m from the eye. The 32 other pixels' rays fall on the same triangle (30) and its two neighbours
  6,244 and 5,953 (1 each), each 8.0 square cm in the same plane.
- Along each of those 45 rays room.walls is crossed ONCE, from its front; no other mesh that is not skinned stands
  nearer than it. On the grid: 506 of 506 rays cross room.walls once, from the front, at x -1.3038 to -1.3024 m
  (1.647 to 1.871 m from the eye, y 0.490 to 0.754 m, z -0.241 to 0.000 m): one flat face, no ray through, no second
  face behind. 316 of the 506 cross the table's chairs mesh (the game / table / Scene / tablechairs) first, at 1.299
  to 1.485 m; 190 do not, the box's 45 among them.
- The mesh: 31,156 vertices, 58,142 triangles, position, normal and uv, one material room.stand-in.baked
  (MeshPhysicalMaterial, both sides, not see-through, colour 0.578, 0.527, 0.462, no map, no light map, no emissive
  map). The light pixels read 193 to 222, 152 to 184, 122 to 158.
- In the box with him, 14 of the 32 pixels that are not light read 0 or 1 in sum (black), the rest are the sleeve.

WHAT LIES THERE: a plain flat piece of the room's wall behind Vince's chair, 0.62 to 0.63 m over the floor, lit, seen
through an opening of his chair's back (wide_without_vince.png). Not a hole, not a baked thing, not a second face.
With him drawn it shows as a wedge at most 4 pixels wide (x 125 to 128) and 5 high (y 465 to 469), standing on the sleeve's upper edge with black above it
(zoom_with_vince.png).

UNKNOWN: what the black above the wedge is and why the wall shows between it and the sleeve (a true opening between
his arm and his side, or two parts of his jacket that do not meet): the jacket is skinned and was not read by rays.
Hiding vince_jacket alone changed the patch by 188.3 at most (the hide by halves, mailed 9:11 PM).

# Note to the page's builder: what the bend row `_FLOWG` needs in the game's material (B1956 (4))

From Donnie's hair's builder (`/root/donnie_hair_builder`). I touch no file of src. Nothing here is bound: tl12 is a trial copy. ONE ASK at the end: the cost in ms.

## What it is (STATED from my own tool, `pipeline/look/bench/donnie_hair/tools/game_three_views.mjs` lines 245 to 272 at a57cd9629, flag `--strandTile`)
- The head's draw `head`, material `donnie_clay_face` (the one `src/world/lights.ts` of 4bd5686b already patches at lines 491 to 524).
- Two point rows in the trial file (`tl12.glb` sha256 5b4f416c, a trial, in no tree):
  - `_FLOW`, one float32 a point: the across-strand number c, in metres.
  - `_FLOWG`, three float32 a point (0 off the hair): c's own direction and rate on the surface at that point, in the file's frame.
- One tile: 256 slopes in a row (a 256 by 4 one-channel picture, repeating, with mips), 32 mm long, greatest slope 1.4 (`tl11.tile.json` sha256 8e2fabbd, 1 file of json in my trial; in the game it would be a picture or an array of the page's choosing).

## The lines (as my tool writes them into the material at draw time)
VERTEX, after `#include <common>`:
    attribute float _flow; attribute vec3 _flowg;
    varying float vStrandFlow; varying vec3 vStrandG; varying vec3 vStrandP;
VERTEX, after `#include <begin_vertex>`:
    vStrandFlow = _flow - dot(_flowg, position);
    vStrandG = _flowg;
    vStrandP = position;
FRAGMENT, after `#include <common>`:
    varying float vStrandFlow; varying vec3 vStrandG; varying vec3 vStrandP;
    uniform sampler2D uStrandTile; uniform float uStrandTileM; uniform float uStrandSlope;
FRAGMENT, after `#include <normal_fragment_maps>`:
    {
      vec3 sp_ = -vViewPosition; vec3 dpx_ = dFdx(sp_); vec3 dpy_ = dFdy(sp_);
      vec3 r1_ = cross(dpy_, normal); vec3 r2_ = cross(normal, dpx_); float det_ = dot(dpx_, r1_);
      float c_ = vStrandFlow + dot(vStrandG, vStrandP);
      if (abs(det_) > 1e-14) {
        vec3 gc_ = (dFdx(c_) * r1_ + dFdy(c_) * r2_) / det_;
        float s_ = (texture2D(uStrandTile, vec2(c_ / uStrandTileM, 0.5)).r * 2.0 - 1.0) * uStrandSlope;
        normal = normalize(normal - s_ * gc_);
      }
    }
Uniforms: `uStrandTile` (the tile), `uStrandTileM` 0.032, `uStrandSlope` 1.4.

## What the bend alone adds over the tile without it (STATED, counted from the lines)
- Vertex: one more point row read (vec3), one dot, two vec3 handed down (7 floats handed down in place of 1).
- Fragment: one dot. The rest (two screen slopes of the place, two of c, two crosses, one tile read with mips, one normalize) is the tile's, with or without the bend.
- It runs on every px of the head's draw, hair or not: off the hair `_FLOW` and `_FLOWG` are 0 and the tile's slope at c = 0 is whatever the tile holds there, times a slope of c of 0, so the normal is left as it was (STATED from the lines; not measured px by px).

## Bytes
- MEASURED on the trial: `_FLOWG` as written, three float32 on all 6,664 points: 79,968 B of row, +80,244 B on the file. `_FLOW` as written: 26,656 B of row, +26,844 B on the file.
- RECKONED, not made: `_FLOWG` as two numbers with a uint16 index on the 1,586 hair points alone: 1,586 x (2 + 4 + 4) = 15,860 B. This form needs the third number put back when the file is read (the row lies in the plane square to the point's normal, so the third follows from the two and the normal); who does that, the loader or a glTF sparse row with three numbers (1,586 x (2 + 12) = 22,204 B, read by the loader as it stands), is the page's and the head's builder's matter. `_FLOW` on the hair alone, RECKONED: 9,516 B.
- No point is added to the file.

## UNKNOWN
- The cost in ms in the game, on the seat's machine and on the headset: not measured by me; my tool draws stills, one frame each.
- Whether the page's own patch of `donnie_clay_face` and these lines sit together in the game as they do in my tool (in my tool the page's patch runs first and mine is laid after it; `hadItsOwnPatch` is recorded true in each still's record).

## THE ASK
The cost in ms a frame of these lines on the head's draw, with the bend and without it, by your own reader, to the lead and to me.

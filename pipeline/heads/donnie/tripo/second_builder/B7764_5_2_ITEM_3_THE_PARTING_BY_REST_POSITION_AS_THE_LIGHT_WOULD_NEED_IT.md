# B7764 5, for item 3: the parting of neck from chin BY REST POSITION,
# written as the light would need it (12:14 PM MT, Dec 13)

On paper. No line of lights.ts is typed by me; this is for the lead to
carry. No start, no test run, nothing chosen. No bar MET. Numbers are
from b7753_sum.reads.json (tool b7753.sum.py, 12fb3b155; paper
e524383e6); nothing new was reckoned here.

## Which attribute

The mesh's own "position", as the vertex shader gets it BEFORE the
shapes move it. lights.ts l.1388 already hands it to the fragment:
"vHeadRestPos = position" (declared l.1379 and l.1442). Three's shape
chunk adds the shapes to "transformed", not to "position"
(morphtarget_vertex.glsl.js l.7, l.11), and his head holds no bone
(no skin, no joints): the jaw drops by the shape jawOpen alone. So
vHeadRestPos is the same number at rest and at the laugh's peak, at
every point. The brow block (l.1408 to 1411), the lip block and the
grade's mouth keep (l.1453) read it already.

## Which bound

On vHeadRestPos.y alone, head-local units: weight 0 at y -0.145 and
over, 1 at y -0.165 and under, smooth between:

    w = smoothstep(-0.145, -0.165, vHeadRestPos.y)

(The lower edge is first, as the blocks that stand write a falling
edge.) A tilt toward z buys nothing: my search came back at 0 degrees
on rough and 2 on film.

## Chin points inside

The mouth-tone test's own chin points: 16 on rough, 77 on film.

| tier | chin with w over 0, at rest | at the laugh's peak | neck taken |
|---|---|---|---|
| rough | 0 of 16 | 0 of 16 | 141 of 158 |
| film | 0 of 77 | 0 of 77 | 204 of 226 |

"At the laugh's peak" is 0 BECAUSE the bound reads the rest position;
it is not a second reading. If the same bound were read on the moved
position (the varying of the world position, or "transformed") it
would take the chin as the jaw drops: 12 of 16 and 57 of 77 with w
over 0 at jawOpen 0.5; 16 of 16 and 77 of 77 at jawOpen 1. So the one
thing the light must NOT do is read this bound on anything but
vHeadRestPos.

## What the bound takes besides the neck, and what it misses

- It misses 17 of 158 (rough) and 22 of 226 (film) of my neck points
  (w under 0.5): the highest of the neck, just under the jaw.
- It takes, at w 0.5 or over, 113 (rough) and 190 (film) points that
  jawOpen moves (the under-jaw), and 57 and 93 skin points that face
  front (normal z over 0.5): the front of the throat. Whether those
  should darken with the neck is the light's and the lead's.
- The margin to the lowest chin point is small: the plane cut to the
  chin's own lowest point sits at y -0.135 (rough) and about -0.140
  (film); the bound starts at -0.145.

## What I do NOT hold

- The light's builder's box on the bare neck (176.7, 113.9, 83.5): no
  px of it are inside my fit. What w the bound gives THAT box is NOT
  HELD; he can read it on his own mesh mask.
- "Neck" is my naming (skin of part 0 with rest y under -0.14 that
  jawOpen moves by under 0.001), not a part of the file.
- The laugh's own jawOpen at its peak I did not read; the table's
  moved positions are jawOpen 0.5 and 1.
- A parting that holds however it is read (jawOpen's own move as the
  weight) needs a number per point the heads do not carry: a make.
  NOT COUNTED, not asked.

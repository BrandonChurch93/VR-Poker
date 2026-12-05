# The body's neck inside Donnie's head: numbers for the body's holder

For whoever next holds Donnie's body (or checks a generated body on arrival). Written by the head's builder on
Dec 4, 2026. Nothing here was changed in the body: the head's builder does not own it.

## What is seen

MEASURED: with the head mounted on the body, the top of the body's neck stands up inside the head, behind the
mouth. With the mouth open (jawOpen, the open laugh, tongueOut, the wide visemes) the neck's skin showed through
the lips as a beige wall. The head now hides it by drawing its own mouth in (see below); the body can remove the
cause.

## The numbers

All in millimetres in the head's own frame, with the head's step applied (the head's root sits at the body's
`donnie_head_mount`, world z 1.291 m, and carries the step `mountOffsetMm [0, -72, 0]`): x to his left, y minus
toward the front of the face, z up from the eye line. The mouth line is at z -91.

MEASURED on `public/assets/men/donnie-body.film.glb`, mesh `donnie_skin` (1,595 points), read again for this note
on Dec 4, 2026 (the mesh has rings of points only at the heights below, nothing between):

| Ring of the neck, under the eye line | Side to side | Front face | Back face |
| --- | --- | --- | --- |
| Top cap, z -75 (62 points; 16 above the mouth line) | x -68 to +68 | y +23 | y +161 |
| z -130 to -150 | x -71 to +71 | y +22 | not read |
| z -180 to -225 | x -78 to +78 | y +11 | not read |

The mount: `donnie_head_mount` at world z 1.291 m.

MEASURED on the head as first built, in Pass 3 before the mouth was drawn in (not measured again for this note):

| What | Number |
| --- | --- |
| The mouth's own back wall | y +101 |
| Floor of the mouth, lowest | about z -131 |
| The mouth's cavity, side to side | x -51 to +51 |
| The mouth's cavity, front | y -35 |

## What the body would need

Either of these clears the mouth as first built:

1. The neck's top comes down to z -135 or lower (60 mm or more below where it is now) wherever x is within
   -51 to +51 and y is within -35 to +101. Outside that box it can stay as high as it is.
2. Or the neck's front face, above z -135, stands behind y +101 (79 mm or more further back than now).

UNKNOWN: whether a neck cut this way still closes against the head's own neck skirt from every camera of the
film; the head's skin runs down to z -222 at the front, so the join is below the cut, but it was not rendered.

## What the head does until then

MEASURED: `mouthDepth` in `pipeline/heads/donnie/donnie.json` (`fromYMm 0, reachMm 19, neckFrontAtYMm 22`) draws
the teeth, gums, tongue and lining in, in depth only, so the mouth's back wall ends at y +18.9, in front of the
neck's front face at y +22. The cost, seen in the open-mouth proofs: the back teeth stand as a stacked column and
the dark back wall has a jagged edge. When the body's neck clears the box above, set `reachMm` large (or take
`mouthDepth` out) and the mouth has its full depth again.

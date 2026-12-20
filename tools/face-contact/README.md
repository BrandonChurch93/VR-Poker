# VR Poker · no-camera Tripo face contact

Run `npx tsx tools/face-contact/check.ts` at repo root, optionally followed by
`Sal`, `Vince` or `Donnie`, then `film` or `rough`. One JSON object on stdout.
Exit 1 means at least one witnessed exterior crossing. Exit 2 means NOT
MEASURED, including absent inputs and a run with no confirmed breach: this
partial reader cannot pass kit/14-FACES.md §9, let alone its hands clause.
Run `npx vitest run tests/face-contact/` to exercise controls and all six heads.

## Inputs and coverage

- Geometry from the game's headFile/shippedHeadUrl paths, SHA-256 per GLB.
  Three's GLTFLoader reads the hierarchy, after removing texture dependencies
  in memory but retaining material names. headOf and applyFace set the weights
  and eye quaternions. Mesh.getVertexPosition and matrixWorld put the meshes
  into the same file-scene space, before any whole-head mount or body turn.
- Measure all isolated named sliders at faces.checks.maxShapeValue (including
  extra file targets), plus a second pose for each eyeLook with the matching
  turn per live.ts:eyeShapes. The isolated slider alone leaves the eye in
  its file orientation. Include zero weights (`base`), between-lines rest,
  every full mood and each additional mood/strength used by that actor's rows.
  Use the bake's loadAll and moodFace, preset exclusions, neutral interpolation
  and own-shape holds. These are §5 mood layers, not reconstructed line frames.
  Configured rough omissions and missing required sliders are listed separately.
- Labels from src/faces/CONTRACT.md: pure head _PART 1/2/3 are upper/lower
  teeth and tongue. Donnie instead has independent named, separately morphing
  teeth_upper and teeth_lower siblings with donnie_clay_teeth material. Never
  take gums (4) as teeth. Left and right are the named eye meshes. Check each
  against all pure skin (0) triangles and, separately, lining (5 and 0/5).
  Other faces, including ambiguous 3/4 tongue-gum seams, are counted by label
  in omittedByPart. No position-based guess substitutes for a missing mesh.

## Reading the evidence

The bounds trees are refitted on every pose. Each candidate triangle must
strictly straddle the other's plane, and their cuts must overlap along a
nonzero segment. Touching, coplanarity, overlapping boxes or a signed depth
alone are not crossing evidence. The 1e-10 m numerical guard is for plane
and interval predicates, not a penetration allowance. The older Vince
vertex-in-flesh test and its 0.2 mm depth bar are separate and unchanged.

- `skinPairs` and `liningPairs` count transverse triangle pairs summed over
  poses, including base. Counts are not defects or independent punctures.
  `base` and `fullBlink` preserve raw controls; `oralSkinUpperLowerTongue`
  lists nonzero raw oral skin counts by pose in that order.
- Core markers localize a subset of skin, not a full anatomical partition.
  All three corners must move over half the skin peak of the same Roll,
  CheekSquint or Blink shape. This extends the lip locator in Sal's
  built/places.tool.ts. Region counts can overlap. A raw intersection at
  the back of a lip or inside a socket does not prove exterior emergence.
- A confirmed failure requires a strict crossing on marked skin, both
  triangles facing head +Z, and no other triangle of that source, skin or
  lining blocking +Z from its midpoint. Oral probes require lip or cheek
  markers. Eyes require the matching lid marker and full closure per
  blinkShutAt; an open eye normally meets the socket. Report the longest
  such segment per source with zero-based original triangle indices and
  midpoint in metres. Segment length is NOT penetration depth.
- Not measured exhaustively: unmarked or occluded tissue, open-lid breaches,
  contact along shared edges only, full containment, intersections occurring
  only between samples, and live/speech overlays. No camera, rendering,
  gameplay, gate, threshold or shipped mesh changes.

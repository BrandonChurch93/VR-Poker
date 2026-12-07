# B1310 (3): Donnie's side hold, the 3x pairs from the seat, both tiers

Written Dec 5, 2026, 10:46 PM MT. Derived pictures; none is approved.

## What they were made from
- Code commit: 8f32be8b2d961860be212ffe8c0f3ed477d89e0d (agent/rough-bodies).
- Tree the pictures and numbers were read on: local scratch merge 5410ae500da62b14740d56df6092ea79e80e9076
  (never pushed, not for joining, B989 (3)) = 8f32be8b + the heads' c05cb12f (merge 7) + the holds' reader
  8a27c3bc, measured files remade by `npm run men:holds`. No uncommitted changes when each strip was drawn
  (each `*.png.record.json`: commit = commitWhenWritten = 5410ae50).
- Heads on that tree: donnie-head rough a6e1c4275670, film c0e0dcb1f4c8. Lips' file on that tree sha256
  a2f39ca2499d… The body was built with the holds' builder's attachment given as a path (LIPS=…, sha256
  bc6955b6db86…, named in pipeline/blender/donnie/sip_aim.record.json); no copy of it is in any tree (B1310 (2)).

## Rebuild
- Body: `LIPS=<file> LIPS_FROM="<words>" bash pipeline/blender/donnie/make_body.sh quick`
- Strips (seed 9, night.first, sip v1, ticks 5588 to 5723, 13 tiles, eye [0, 1.2, 0.9], fov 26.28 = 3x):
  `node pipeline/look/bench/men_pace/strip.mjs --man Donnie --action sip --tier <rough|film> --fov 26.28 --steps 13 --down 0.10 --aside -0.08 --tag b1310_face`
  and `… --down 0.794 --aside -0.911 --tag b1310_glass`.
- Pairs: tile n of the rough strip beside tile n of the film strip, JPEG q90 (no number is read from pixels).

## Pictures (rough left, film right)
- pair_top_rough_film.jpg (tile 7, tick 5656), pair_top6_… (5644), pair_top8_… (5667): the sip's top, aimed at the face.
- pair_rest_rough_film.jpg (tile 1, tick 5588), pair_atglass_… (tile 3, tick 5611), pair_closing_rough_film.jpg
  (tile 13, tick 5723): aimed at his standing glass. pair_closing_face_…: tile 13 aimed at the face.
- The four whole strips as JPEG q90, with their .json (ticks, eye, aim) and .png.record.json.

## MEASURED on 5410ae50, rough | film
- Holds' reader (holds_reader_5410ae50.txt): nearest pad 1.7 | 1.7 mm; the hand's surface at its deepest
  1.1 | 1.0 mm OUTSIDE the glass; in the bar at 22/22, 22/22, 24/24 held steps of sip.1/.2/.3 on both tiers;
  rim's lowest to the lips' point 0.1 | 0.1 mm (bar 6); tilt 50 degrees (bar 60); back at rest 0 mm, 0 degrees.
- tests/men.sipaim.test.ts: 4 passed of 4 (sipaim_5410ae50.txt). On the tree before the hold: 4 failed of 4,
  88.7 | 88.8 mm, tilt 65.6 (failfirst_sipaim_old_tree.txt).
- Arm to head at the least 19.4 | 17.5 mm; wrist step at the most 49.7 mm (bar 60); against the standing glass
  at the least +1.2 | +1.0 mm (probes, not in the tree).
- From the seat's eye [0, 1.2, 0.9] (hidesface_*.txt; rays to 9 points of each eye and to every lips' point,
  against the right hand's and right arm's triangles, every carried step of the three sips, 68 steps a tier):
  steps with a point of an eye behind the hand or the arm 0 of 68 | 0 of 68; steps with a lips' point over the
  rim's plane behind the hand or the arm 0 of 68 | 0 of 68. Part of the lips is behind the glass itself at the top.
- tests/men.lookstand.test.ts on 5410ae50: seed 2 15 (pin 15), seed 3 29 (pin 31), seed 1987 35 (pin 38);
  wrong 0 and equal to the old rule's on all three (lookstand_5410ae50.txt).
- The men's files on 8f32be8b alone: 4 failed | 171 passed | 1 skipped (men_files_rb_8f32be8b.txt).

## By looking (STATED, not a judgement)
- At the top on both tiers the hand is at the picture's left of the face and the rim is at the lips; both eyes show.
- At rest and at the closing a bottle stands in front of part of the right hand from this seat; tiles 1 and 13 show the same picture.
- Rough differs from film most on the hand: white edges on the fingers on rough, none on film.

## NOT read here
- The two whole nights on merge 7 (the holds' builder reads them, B1316 (3)).

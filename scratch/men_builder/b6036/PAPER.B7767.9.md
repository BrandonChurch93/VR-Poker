# PAPER.B7767.9 — B7767 (4): MEN_BODY_SKIN_GRADE's numbers by file, and what draws Donnie's neck on rough. ON PAPER; no start; nothing typed.
The men's builder, 12:08 PM MT, Dec 13. Forecasts first: FORECAST.B7767.3, .5, .6, .7. Read on 617c1049 by git show (it differs from 0743e0b4 in wear.ts alone, by my own diff). Nothing named, offered, laid; nothing MET.

## Misses, mine, first
- S3 FELL: I forecast Donnie's grade between 0.8 and 1.6; it reads 0.65, 0.72, 0.76.
- Y2 half FELL: no material named donnie_clay_face is in the rough BODY's file; it is in the rough HEAD's file.
- Y3 FELL as worded, and then W2 STOOD: 35 corners of the painted mesh stand over y 1.00 with P3W's mask at 1, but they are corners 4,795 to 4,829 of the shadow set (colour 0.680, 0.395, 0.275), not drawn in the main pass. PAPER.B7755.4's "the painted mesh's main pass has no skin corner on a neck" stands; no correction is owed.
- Three widenings for the neck, each pushed first.
- A head's file was READ in place (its JSON part), not touched.

## MEN_BODY_SKIN_GRADE, src/world/lights.ts l.193 to 223 (BY FILE)
| man | grade | roughMin | shadowBounce | shadowLo, shadowHi | capStart, capKnee | roughComp |
|---|---|---|---|---|---|---|
| sal | 1.58, 2.26, 2.50 | 0.94 | 0.52, 0.72, 1.15 | 0.01, 0.16 | 0, 0 | 1.0, 0.96, 0.95 |
| vince | 0.71, 0.79, 1.05 | 0.94 | 0.92, 0.78, 0.88 | 0.02, 0.36 | 0.120, 0.055 | 1.04, 0.96, 0.90 |
| donnie | 0.65, 0.72, 0.76 | 0.94 | 0.45, 0.30, 0.36 | 0.01, 0.28 | 0.04, 0.068 | 0.88, 0.86, 0.82 |
- By its own words (l.181 to 191): capStart and capKnee are a soft-knee highlight compression (0 disables); roughComp is "film-vs-rough albedo compensation on rough vertex-colored *_painted draws"; the grade is carried "to their hands and necks on both tiers", and on the painted rough draws "a strict vertex-color skin mask isolates hands/neck from clothes". The words of grade, roughMin and shadowBounce stand above l.180: NOT READ.
- The light's rough hand grade as you carried it (STATED): 1.526, 1.511, 2.149. It is none of these numbers. What his three multiply, and on which hash, is NOT READ; no ratio is drawn from them.
- RECKONED, for the pair: Donnie's capStart 0.04 with a knee may be why the lit back of his near hand (red 237) hardly moved between 1 and 0.28. Not read in the shader.

## What draws his neck on rough (BY FILE; the pair agrees)
- The rough body, public/assets/men/donnie-body.rough.glb: three materials and three meshes: donnie_standin_head (146 corners, donnie_clay_standin_head), donnie_body (5,187 corners, donnie_painted, y 0.002 to 1.216), donnie_sleeves (1,016 corners, donnie_cloth_satin_cream).
- In donnie_painted's main pass the skin is his two hands alone: y 0.711 to 0.805, |x| 0.091 to 0.270. Over y 0.90 the only mask-1 corners are the 35 of the shadow set (three rings at y 1.06, 1.14 and 1.215): they cast his neck's shadow and draw no colour px.
- The rough head, public/assets/men/donnie-head.rough.glb (made by pipeline/heads/donnie/tripo/fit.py): materials donnie_clay_eye, donnie_clay_face, donnie_clay_teeth. Its mesh "head", material donnie_clay_face, 6,785 corners, spans y −0.220 to +0.177 under the node donnie_head; the lower teeth stand at y −0.106 to −0.090. So that mesh reaches 114 mm under his lower teeth: it holds a neck.
- wear.ts l.26 to 28 keeps donnie_clay_face "as the file has" it; sheenBySkin acts on donnie_painted alone.
- MEASURED in the pair: between hands' sheen 1 and 0.28 not one px of his neck moved.
- So: on rough his bare neck above the collar is the HEAD's mesh, material donnie_clay_face. The light's line stands BY FILE. NOT SEEN by a draw with the head hidden; whether the stand-in head is drawn when the built head is on is NOT READ; where the neck's lower edge meets the collar is NOT READ.

## FOUND, NOT MENDED, for your ruling
- P3W cannot reach his neck: the hands are donnie_painted, the neck is the head's own material with its own sheen (its numbers NOT READ). A change to the hands' sheen alone moves the hands against the neck. How far they stand apart today is NOT READ: no box of the neck was named for the pair. The two kept stills hold the px if you want it read; that is a sum on my own files, and I have not made it.
- lights.ts l.189 to 191 says the grade's mask isolates "hands/neck" on the painted rough draws. For Donnie there is no neck in the painted main pass, so on rough the mask grades his hands alone.

## NOT DONE, by name
The neck's box on the pair; the head's material numbers (sheen, roughness); lights.ts above l.180 and l.1600 on; the light's three numbers placed; film; a headset.

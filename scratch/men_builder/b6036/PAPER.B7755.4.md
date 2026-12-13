# PAPER.B7755.4 — (3)(ii): P3W's mask over the rough body's stored corner colours, BY SUM
The men's builder, 11:31 AM MT, Dec 13. python3 in place on public/assets/men/donnie-body.rough.glb (1,644,264 bytes; the same file on de06a74e and 0743e0b4), nothing written, no copy. Forecast first: FORECAST.B7755.1 (827960db), P3.

Mesh donnie_body, material donnie_painted, shadowDraw start 20,892 count 4,194; COLOR_0 is three floats a corner. Main pass: 4,454 corners. The mask is smoothstep(0.54, 0.60, r) × smoothstep(0.20, 0.25, r − g) × smoothstep(0.30, 0.36, r − b) on the stored colour, as the shader reads vColor.

| where (by the corner's heaviest joint) | mask 1 | between | mask 0 |
|---|---|---|---|
| left hand (hand_L, forearm_L, 15 finger joints; x 0.091 to 0.270, y 0.711 to 0.805) | 481 | 0 | 0 |
| right hand (the mirror; x −0.270 to −0.091) | 481 | 0 | 0 |
| neck | 0 | 0 | 0: the painted mesh's main pass has NO skin corner on a neck or head joint |
| cloth and the rest (jacket, rib, tee, stitching, shoes, jeans, chain, zipper) | 0 | 0 | 3,492 |
| all | 962 | 0 | 3,492 |

- Each hand: 43 on hand, 43 on forearm (the wrist's skin), 35 on each first and third finger bone, 9 on each second: 43 + 43 + 5 × (35 + 35 + 9) = 481.
- With 0 corners between and 0 triangles that mix skin and cloth (PAPER.B7738.7), no px of the main pass reads the mask between 0 and 1: a hand px reads the skin number whole, a cloth px the cloth number whole.
- P3 of the forecast: 962, 3,492 and 0 between STOOD. "Each hand 380 to 460" FELL (481). "The neck 60 to 200" FELL (0): on rough his neck is not in the painted main draw; what draws it there is NOT READ here.

Nothing named, offered, laid; nothing MET.

PAPER.B7872.122: B7872 1, the mask on vince_painted and on sal_clay_skin. BY FILE: the rough body files read in place by python3, nothing written, no copy; the mask's lines read on 0743e0b4 (src/world/lights.ts 1632 to 1637, 1660 to 1669). No start. It calls nothing MET.
The men's builder. 02:07 PM MT, Dec 14 (TZ=America/Boise date).

MISSES FIRST
- C123 (of PAPER.B7833.117 and .116): (1) "no more than 210.2 mm from home" holds for Donnie; Vince's 197.8 at most is from the clip's first place, 37.9 mm off home; from home NOT SUMMED. (2) "the tick a cut top up ends on" was from memory: WITHDRAWN until read.
- AF2 FELL (I forecast Sal's skin part carried no paint by point). AG2 FELL in half. Two forecast lines (.120, .121) where the grant named one read.
- The script, mine: its first pass counted for Sal every point of the body's table (7,601), not the 3,407 the skin part's triangles use; the second pass fell once on a part with no paint by point and was run again. Triangle counts were right throughout. The figures below are the second pass.

THE MASK'S LINES (lights.ts on 0743e0b4)
- 1634, painted bodies (Vince, Donnie): red from 0.54 to 0.60, red over green from 0.20 to 0.25, red over blue from 0.30 to 0.36.
- 1636, Sal on rough: red from 0.22 to 0.28, red over green 0.16 to 0.21, red over blue 0.18 to 0.23, and green UNDER 0.16 to 0.22.
- 1637, all else (film): 1.0.
- 1660 to 1669: the mask is laid after the library's own colour step, on the px's colour as it stands there: the material's colour times the picture's px (if a picture) times the paint by point.

1. VINCE, vince_painted (vince-body.rough.glb, part of mesh vince_body; no picture, colour factor 1). MEASURED BY FILE.
- 4,668 points, 10 paints. Paint as stored: 1,784 points at 1.0, 2,884 at 0.0, none between. The two skin paints, 171/90/66 (1,308 points) and 163/87/59 (476), read 1.0000; the other eight read 0.0000.
- 6,456 triangles: 2,492 all at 1, 3,964 all at 0, 0 MIXED. As on Donnie, no triangle joins skin to another paint. The seam of the light builder's paper 3130294 (his second case) does not exist on Vince's rough body either.
- Turned to linear first: all 4,668 points read 0.0.

2. SAL, sal_clay_skin (sal-body.rough.glb, mesh sal_body). MEASURED BY FILE, and a HALF READ.
- The part is not skin alone: 3,407 points, 113 paints, 2,646 triangles; it is his painted body (among its paints 178/115/79 on 1,049 points, 181/154/94 on 529, near-black on 390, 33/22/42 on 188). His jacket (sal_cloth_pinstripe, mesh sal_jacket, 3,071 triangles) carries no paint by point.
- Its material names a PICTURE: sal_tie_stripes_rough, 128 by 128 px, 5,788 bytes. The mask reads paint by point TIMES that picture's px. The px are NOT READ, so what follows is by the points alone.
- By the points alone, as stored: 818 points at 1.0, 2,557 at 0.0, 32 between; triangles 804 all 1, 1,794 all 0, 48 MIXED. The paints at 1.0 are dark reds (101/25/20, 100/25/20, 86/25/19, 101/27/21, about 60 to 84 points each). The commonest paint, 178/115/79, reads 0.0 (its green, 0.45, is over the line's 0.22).
- By the points alone, turned to linear first: 63 points at 1.0, 2,295 at 0.0, 1,049 between (all of 178/115/79, at 0.905); triangles 64 all 1, 1,886 all 0, 696 mixed.
- WHAT THIS SAYS: on Sal the two cases point at DIFFERENT paints. As stored the mask picks the dark reds; turned to linear it picks 178/115/79. Which paint is on his hands and neck is NOT READ (it needs the points' places or bones). If his skin is 178/115/79, then Sal's line 1636 was tuned on colours turned to linear, which bears on the fork of B7872 5 (a). I do not judge it.
- On Sal, unlike Vince and Donnie, triangles DO mix: 48 as stored, by the points alone.

NOT DONE BY NAME: the picture's px; which of Sal's paints is skin; the film bodies; anything drawn.

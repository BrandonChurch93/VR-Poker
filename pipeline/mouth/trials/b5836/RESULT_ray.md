# RESULT_ray.md: B5836 (3)(a) the measure against the eye; (3)(b) the page's one side; the word on the head's placing mail

Prints: `ray42.out` (ray42.py at 81c41a5a, one run, 5:57 AM MT, Dec 10) and `four.out` (four.py at 3bf9dfd8, one run, 5:59 AM). Words before the tool:
WORDS_ray.md (03097d2a). Nothing built, no file changed, no file of any form. Every number is MEASURED by those prints unless it says STATED or UNKNOWN.
File read: VT102f (20dd89b6), the carried film file, not placed, not named; the laugh's peak; E0 alone; the one-sided rule off.

## (a) Do the measure and the eye read the same piece of skin? Yes.
Checks: (R0) 13,241 px, 205,417 cells: MET. (R1) 43156: 157 of 861, 1.31 mm: MET. (R2) the 21 rows left, the same list: MET. The lip loop: 74 rows.

At the THROUGH cells of the five triangles (43138, 43140, 43135, 43143, 43133):
- The eye. The ray meets showing skin turned to the eye (19 to 25 triangles of it for each of the five), 10.2 to 27.5 mm from the nearest row of
  the lip loop, at heights y 1,166.8 to 1,181.1 mm: the skin under the lower lip, below the loop (the loop's lowest row stands at y 1,190.8). The
  band lies before that skin along the ray by 0.00 to 3.45 mm (middles 0.94 to 2.48 mm). No skin turned from the eye lies before the band: 0 cells.
- The measure, at 801 cells (one in 64). The band's point reads OUTSIDE in all 801 (+0.00 to +3.08 mm, middle +1.17); 0 read inside. The
  triangle the measure took is the ray's own in 526, a neighbour of it (a row in common) in 261, neither in 14; it is turned from the eye in 0.
  The measure's point lies 0.00 to 3.10 mm from the ray's own (middle 0.45 mm).
- All THROUGH cells of the picture: the band before the skin by 0.00 to 6.49 mm along the ray, middle 1.82 mm.

The rows of the five triangles: 11 rows; 7 among the 21 the measure left (24243, 24244, 24245, 24246, 24490, 24495, 24496), 4 moved by band42's
rule (24242, 24247, 24492, 24493).
- Each of the 7 left rows reads inside by the measure (-2.30 to -5.50 mm), and on the ray from the eye through it the showing skin stands BEFORE
  the row by 2.33 to 5.80 mm: for the eye too the row is behind the skin. The measure's triangle is the ray's own in 5 of the 7, a neighbour in 2
  (the measure's point 0.40 to 2.45 mm from the ray's own); turned from the eye in 0.

So the measure and the eye do not pull apart. The corners of each triangle stand behind the skin and its middle stands before it. Each of the five
runs from one row on the lip loop (y 1,190.8 to 1,194.7 mm) to two rows at y 1,161.5 to 1,163.3 mm, whose nearest skin stands 28.5 to 32.2 mm from
the loop; its two long
sides are 29.7 to 37.5 mm (reckoned by hand from the places the print gives). The flat between three rows that are behind the skin cuts the skin
between them. Band42's form moved rows; a row's place does not say where the middle of a 30 mm triangle lies.
STATED, not measured: the skin between the lip's edge and those lower rows is hollow (the fold under the lower lip), which is why a flat laid
across it stands before it.

My expectation in WORDS_ray.md was WRONG: I wrote that the measure takes a point of the lip's own surface turned up or back, a different piece
of skin from the ray's. The print says the same triangle or its neighbour in 787 of 801 cells and turned from the eye in 0.
My sentence in RESULT_band.md and Report 345, "the measure and the eye pull apart there", was WRONG as a reading: the measure was put to the
rows alone, and the rows are inside by both.

Why the page's one-sided picture reads 0 there: the five triangles' uprights stand 151.4 to 159.2 degrees from the eye, turned from it.

## (b) By files: the game's page draws the lining one-sided in its colour picture, on both tiers
- The lining is not a piece of its own in the file: it is in mesh `head`, one primitive, material 0 `clay_head`. `clay_head` names no
  `doubleSided` in the six files read: VT102f, the carried rough (ad91a0d7), my copies of the placed pair as it stood before 5:57 AM (film
  e46e8164 = blob ce2108cb, rough cf2fda54), and my tree's two public files (eef49c40, fa40af5e).
- Where that is set at the source: `pipeline/heads/vince/export_head.py:184` `m.use_backface_culling = True` inside `clay()` (:176), which makes
  `clay_head` for the rough (:360) and the film (:363). The head's builder's file. `pipeline/mouth/fit_mouth.py` names no material.
- The loader: `src/scenes/vince/built/load.ts:37` calls `loadHead` with the tier; `src/faces/head.ts:85` is one GLTFLoader for both tiers
  (`headFile(url, tier)`). three 0.185.0 `GLTFLoader.js:3610` gives DoubleSide only where `doubleSided === true`; `Material.js:87` side = FrontSide.
- Kept: `src/scenes/vince/built/wear.ts:35` lists `clay_head` in KEPT and :78-81 returns the file's material as it is. No line of src sets a side
  on a head: DoubleSide is written in src only at `src/world/smoke.ts:148` and `src/faces/viewer.page.ts:70`, `:74`.
- So the both-sides read is A READ WITH THE RULE OFF, not a row of the game's page's colour picture, on either tier.
- Two places where the backs are drawn all the same, neither the seat's colour picture:
  1. The faces viewer's bench `parts()` (`src/faces/viewer.page.ts:70`, `:74`, `:92-112`), a bench page.
  2. A light's shadow picture: three's `WebGLShadowMap.js:51` and `:477` draw the BACK of a FrontSide material when the map is not VSM
     (`src/capture/api.ts:85` PCFShadowMap). On rough the head casts nothing (`src/faces/headcast.ts:44-55`); on film it casts. So on film the
     band's backs are drawn into the lights' shadow pictures, from the light's place, not the seat's. What that does to a lit still: UNKNOWN; I
     have no read of it.
- UNKNOWN: whether main's src differs from my tree's (main is not fetched here).

## The head's placing mail (5:57 AM MT, /root/vince_head_second): what it does to the carried file
STATED by him: the film file alone is placed anew (blob 4bcaaff2 where ce2108cb stood); 24 bytes differ, the rest places of four points of the
skin behind the lower lip (5888, 5887, 5886, 27816), each 0.1499 mm up; no shape's moves change; the rough is not touched. I have not fetched or
read the make.
MEASURED on my files (four.out): my copy of file B is blob ce2108cb, the one he names as placed before. In VT102f those four points stand as rows
21761 (file B's 5888 and 27816, one place), 5886 and 5885, each 0.0000 mm from file B's place, part skin, in 4, 6 and 6 triangles, all "skin
behind the lips", none of them with a row of the mouth's piece. The nearest row of the piece at rest is 24495 (a lip-loop row of the band's 42)
at 1.80, 2.31 and 2.52 mm.
What it does: the carried file's head is now one placing behind on film by those four points (0.1499 mm each). No row of the piece is sewn to
them, and no triangle of the piece holds them. The carried file is not placed, so the game does not have it either way. Whether a row of mine
reads otherwise on the make ((P6)'s 38 px on VT101f stands beside his "38 cells" on the placed file, STATED as the same number, not shown to be
the same row): UNKNOWN until a refit, and I refit nothing before the lead's word.

## The painting
`stills/mouth1/b5836_ray.png` on stills/mouth1, by `pic_ray.py` (806895fe) from the lay, NOT a still: 1,370 x 614 px, two tiles of the box
x 300..980, y 130..719 at 1 px a px (kinds nearest, no filter). Left: all 13,241 THROUGH px by the greatest distance of the band before the skin
among the px's cells: under 1 mm 3,285 yellow, 1 to 2 mm 3,788 orange, 2 to 4 mm 4,246 red, 4 mm or more 1,922 purple. Right: the five
triangles' 3,440 px alone (1,176, 1,326, 938, 0).

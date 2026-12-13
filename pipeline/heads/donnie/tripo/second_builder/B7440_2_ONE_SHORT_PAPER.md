# B7440 2: one short paper, by file, zero page starts

Rules pushed in STATE before each read (c8ed38743, then with the
finer tool). Tools: `b7440_read.driver.py` (ONCE, 7.0 s, exit 0)
and `b7440_c_finer.driver.py` (ONCE, 2.7 s, exit 0). Records:
`b7440_one_read.reads.json`, `b7440_c_finer.reads.json`.
Nothing MET. No start was made. No file of the join's changed.

MY MISSES FIRST. (1) The first read's ball of 4 mm about the
patch's points reached shapes the px do not show (433 folds over
30 degrees); so (c) was read once more, finer, by a second tool
whose rule was pushed first. (2) Two of my listings ran long.
(3) Strengths are written here as READ from the look's file, as
2 (a) asks; I took 3 as barring a CHANGE of a light's number.

Sets as in B7431 3 (a), on still A. PATCH 2,011 px; of them the
BODY, 1,821 px at column 990 and over (the cheek's side), and
the STRIP, 190 px beside the nose and moustache.
"mm" are the head file's own units: its left eyeball's centre
stands 44.9 mm off the middle, so it is not a life-size mm.

## (a) Every light, by file; its share at the patch, by stills

Shares: 1 less (light's level with that light at 0) over (level
on still A), the film's curve taken back by MODEL, on the four
kept stills of item 291. The lamp's own spot was at 0 in no run:
it lies in "the rest" with the neon and the flare.

| light | kind | strength by file | shadow | share at PATCH | at CHEEK |
|---|---|---|---|---|---|
| lamp | spot | level x 2.4 x 3.98 x 0.43 | CASTS; map 2,048 film, 1,024 rough | in the rest | in the rest |
| wide | spot | 0: not in the scene | none | none | none |
| man-top-donnie | spot, cone 16 | 6.2 x level x seat 1.0 x swing 0.45..1.35 | casts on FILM only; map 512; shadow's strength 0.55 | 0.021 | 0.567 |
| man-fill-donnie | spot, cone 14 | 1.88 x the same | none | 0.016 | 0.018 |
| neon | point | level x 3.0 x 3.98; reach 1.65 m while the lamp is lit | none | in the rest | in the rest |
| flare | point | 1.6 x the flare's level, only while one burns | none | in the rest | in the rest |
| fill | hemisphere | 1.5 | a hemisphere casts none | 0.139 | 0.045 |
| lamp-bounce | hemisphere | level x 2.4 x 0.49 | a hemisphere casts none | 0.762 | 0.268 |
| the rest | | | | 0.063 | 0.102 |

- "Level" is the lamp's level of the preset at the still's tick:
  NOT READ. By the look's own note the neon is zero at Donnie
  while the lamp is lit. Whether a flare burns at tick 190: NOT
  READ.
- THE HEAD CASTS: on film yes (the film head's file carries no
  mark; the loader's line 64), into the lamp's map and into his
  own top's map. On rough NO: headcast.ts marks the head and the
  eyeballs to cast none on rough (that his rough head goes
  through it: by src/faces/head.ts naming it; NOT READ further;
  his rough file's own mark says it casts). THE HEAD TAKES shadow on both
  tiers (the loader's line 74). On rough his top casts none.
- The light's level at the PATCH is 0.242 of the CHEEK's. The
  CHEEK has 0.567 of its light from the man-top; the PATCH has
  0.021 of its light from it (the BODY 0.002).
- Across rows 545 to 575 the man-top's share runs 0.48, 0.51,
  0.23, 0.05 and then 0.00 from column 980 on (head x 78 mm). The
  level falls smoothly after that: 0.214, 0.188, 0.153, 0.139,
  0.140, 0.141. No step.
- The bounce alone: PATCH 0.103, CHEEK 0.150, ratio 0.687. A
  hemisphere's light by the mean normals' y (-0.154 and 0.245)
  gives 0.680. So the bounce on the patch is what its facing
  gives; nothing takes bounce off it.
- WHAT THIS SAYS, a reading: the patch is the part of the cheek
  that faces sideways and 9 degrees down, past where the man-top
  ends. It is lit by the warm bounce almost alone. A shadow is
  not needed for that and the top's shadow (strength 0.55) could
  not take all its light. Whether the lamp's own spot is shaded
  there is NOT READ by file: its light there is at most the rest,
  0.0085 in level, against 0.080 at the front cheek.

## (b) The look's rows tied to a place on his face

In `config/look.json`:
- lightGroups.lamp.men.top (his crown spot, cone and aim): the
  PATCH lies OUTSIDE its light by the stills (share 0.021); its
  end is at head x 52 to 78 mm. By cone or by facing: NOT READ.
- lightGroups.lamp.men.fill (chest and chin spot): OUTSIDE
  (0.016).
- lightGroups.lamp.men.seats.donnie: scales his two spots, the
  whole man; no place on the face.
- lightGroups.lamp.eyesPoint.biasByMan.donnie: the eyeballs'
  own meshes; the head's mesh is not touched: OUTSIDE.
- materials: rows by material, none by place. NOT READ further.
Beside the look's file, his grade row in lights.ts:
- the mouth's keep box (centre 0, -84, 10 mm; radii 36, 12, 18):
  all 2,011 PATCH px OUTSIDE; the nearest stands at 1.201 radii,
  the box's edge ends at 1.15. (Forecast HELD.)
- the row's felt, shadow, down and pitch parts: tied to facing
  and level, not to a place. NOT READ at the patch.

## (c) The head's file at the patch

Landmarks, by file: the left eyeball's centre (44.9, 1.5, 1.1)
and the mouth's pinned point (-1.4, -90.1, 39.8), in mm.
The fit's points lie 1.95 mm (median) from the nearest film
point: the same frame (forecast under 2: HELD, barely).
- The BODY's centre: 111.4 mm from the eyeball, 148.0 mm from
  the mouth's point; x 89 to 104, y -111 to -35, z -106 to -23.
  Mean normal (0.979, -0.158, 0.130).
- NO SEAM IN NORMAL on the BODY (forecast HELD). Folds over 30
  degrees: 23 of 818 edges, 0.028 (forecast under 0.05: HELD);
  the front cheek's baseline 0.017.
- By thirds of the BODY from front to back: folds over 30
  degrees 0, 0, 23; greatest fold 12.8, 22.7, 160.0 degrees. A
  SEAM OF THE PICTURE (21 points split in uv, none in normal)
  and the folds lie in the BACK third only, 113 to 145 mm from
  the eyeball, z -89 to -108: toward the ear.
- The front and middle thirds have no fold and no seam, and
  are as dark and as red as the back third: level 0.145, 0.137,
  0.132; means 172.9, 88.7, 63.6 / 159.1, 90.8, 62.4 / 155.3,
  88.3, 60.2. SO NO STEP MAKES THE BODY OF THE PATCH.
- The two tiers (first read, the 4 mm ball): film point to the
  nearest rough point 1.50 mm median, 5.97 at 95 in 100; the
  baseline 3.08 and 6.35. No further apart than the baseline
  (forecast HELD). The rough tier's still at the patch: none
  held, NOT READ.
- The STRIP is another thing: 46.3 mm from the mouth's point,
  folds over 30 degrees on 24 of 178 edges (0.135), the man-top
  0.252 of its light. The fold beside the nose. Not the body.
- The skin's edge: 326 of the PATCH's px lie within 5 px of a px
  with no skin sample; the median is 25 px (about 2.0 mm a px).

## (d) The ONE start I would name. This grants none.

(b) and (c) are told by file: no look's row and no step make the
body of the patch. What a file cannot tell is inside (a): are
those px only TURNED from the lights, or also SHADED. So I would
name ANOTHER start before the grey skin:
- CHANGED by the run switch, at run time, no commit, ONE text of
  lights.ts (found once in the file; as served NOT TRIED): no
  light casts a shadow. The lamp's spot and the men's tops cast
  none. No light's and no grade's number is changed.
- The still: tick 190, the seat's view, film, night.later, seed
  3, as still A.
- FORECAST: the BODY's level stays within 5 percent of 0.138;
  the count in the first box 2,144 less 150 to plus 150; H over
  A's px 3.68 less or plus 0.15. The STRIP's level rises over 10
  percent (my reading: the nose's shadow is part of it).
  Elsewhere the still changes where shadows lay.
- WHAT MAKES IT FALL: the BODY's level up over 10 percent: then
  the patch is partly SHADE. Between 5 and 10: not told. Or the
  text not found once as served: no still, the start spent.
- SECONDS: low 100, high 130; bound 162. Memory's least 2,100 to
  2,450 MB; the tool stops under 1,600 MB.
- PROCESS COUNT: 0 before; while it runs one page server and one
  browser, opened once, one page load; 0 after, by pgrep.
The grey skin start of my paper at e59bbf3c9 stands SECOND: it
answers another question (how much of the front cheek's H the
skin's colour carries), not what darkens the patch.

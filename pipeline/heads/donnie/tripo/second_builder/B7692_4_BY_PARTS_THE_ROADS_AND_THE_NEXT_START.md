# B7692 4: by parts, the roads left, and the one start I would ask

Reading only. No start, no file changed outside this folder, no read of
the copy. Tool `b7692_parts.reckon.py` (pushed cf76229ef before its
run); its reads `b7692_parts.reckon.json`. Levels are luminance before
tone, from kept stills (film, night.later, seed 3, tick 190, the seat).
No bar MET. Nothing chosen.

## MISSES FIRST

1. My tool prints "X1 less T". It is NOT the top's part alone under X1:
   the reach (lights.ts 889-891, 1508-1511) wraps EVERY direct light on
   the face material, and X1 carries R1's grade as well. I mend it below
   by hand sums, named as hand sums.
2. G1 (his fill's part) was read in A with his top ON, not with it off.
3. The hand sums below were made AFTER the tool's run: printed and read,
   but not in the pushed tool. They are arithmetic on its numbers only.
4. Not in: the bulb's swing at tick 190; the normal picture's tilt (the
   wrap reads the tilted normal); the cone is my reading of three.js.
5. CHEEK parts on the page as it stands are FLOORS (466 px clipped).

## (i) BY PARTS

What the patch is, by the fit and the film head's normals: the SIDE
plane of his face. Mean normal in the head's frame: 0.915 to his left,
-0.145 (down), 0.171 out. The cheek: 0.642, 0.226 (up), 0.625.

### As the page stands (A): PATCH 0.1353, CHEEK 0.5597, P/C 0.242

Each part = A less the still with that one light at 0.

    part            PATCH  share   CHEEK  share   patch/cheek
    his top         0.0028 0.021   0.3175 0.567   0.009
    his fill        0.0022 0.016   0.0100 0.018   0.220
    room's fill     0.0187 0.138   0.0253 0.045   0.739
    lamp's bounce   0.1031 0.762   0.1500 0.268   0.687
    felt term       0.0083 0.061   0.0044 0.008   1.886
    what is left    0.0002 0.001   0.0525 0.094   0.004

Of the gap 0.4244: top 0.742, what is left 0.123, bounce 0.111, fill
0.018, room's fill 0.016, felt -0.009 (hand sum).

BY ANGLE (RECKONED; ground: normals, lights' places by look.json):
- His top (overhead, 3.9 deg off its axis, inside its 16 deg cone).
  PATCH n.l -0.253, 4.6 px in 100 face it. CHEEK 0.150, 79 in 100.
- His fill (aimed at y 0.95, his chest; cone 14 deg). PATCH 14.5 deg
  off axis, 63.5 in 100 outside the cone, cone's share 0.04. CHEEK 15.6
  deg, 81.2 in 100 outside, 0.055. The fill hardly reaches the head.
- Lamp's bulb. PATCH n.l -0.004 (edge on). CHEEK 0.613.
- Bounce and room's fill are sky lights: they weigh by the normal's y
  alone. Weight PATCH 0.4275, CHEEK 0.613, ratio 0.697 against the
  bounce's measured 0.687. So the bounce parts them BY ANGLE and by
  nothing else (hand sum). Room's fill 0.739: same, ground not black.
- Felt point: PATCH 0.180, CHEEK 0.407; the term favours the patch.

BY REACH (RECKONED; ground: the wrap at 1508-1511, per px):
- Top's wrap term at reach 0.05: PATCH 0.0165, CHEEK 0.2047. At 5.0:
  0.1319 and 0.1430 (ratio 0.922). Lamp at 0.05: 0.1053, 0.6029. At
  5.0: 0.1388, 0.1559. Reach 5.0 flattens every direct light.

CAST SHADOW. UNKNOWN for both lights, with a lean:
- Top (casts in film while the lamp is lit: 1068, 1074; strength of
  its shadow 0.55). By angle alone the patch should hold 0.0256 of top
  at 0.05; it holds 0.0028 (0.109 of it). Under X1, mended for the
  lamp's and fill's loss by reach, cheek's top is about 0.2028 and the
  patch's 0.1492: 0.736, against 0.922 by angle (0.80 of it). A second
  way (X1 less the parts that are not direct) gives 0.694. Both say
  the patch gets less top than its angle gives. Lean: the wrap lights
  a plane that faces away, and the shadow map still calls it shaded.
  Caster would be his own head above it. NOT measured.
  Cheapest read: ONE launch, X1 with `top.castShadow` false (1074).
- Lamp (casts: 908). By angle the patch should hold 0.0092 of the
  lamp; "what is left" is 0.0002. Angle (edge on) or his own head's
  shadow: UNKNOWN. Cheapest read: ONE launch, X1 with line 908 false.

SHEEN. UNKNOWN. Ground for "small" only: roughMin 0.91 in his row; the
wrap is diffuse only. Cheapest read: one launch with the sheen off.

GRADE (RECKONED; ground: K, grade off). A over K: PATCH 2.124 (R G B
1.863, 2.375, 2.174); CHEEK 2.017, a floor. P/C with the grade off
0.230, with it 0.242. The grade does not part them.

### Under X1: PATCH 0.2817, CHEEK 0.3982, P/C 0.707

The parts under X1 were NOT measured one light at a time: UNKNOWN by
light. By hand sum from A's parts: not direct (bounce, room's fill,
felt) PATCH 0.1301, CHEEK 0.1797; direct PATCH 0.1516, CHEEK 0.2185.
X1 closes 0.714 of the way from 0.242 to P3's 0.893. What is left of
the gap, 0.1165: lamp and rest 0.0523, bounce 0.0469, fill 0.0078, top
0.0068, room's fill 0.0066, felt -0.0039 (hand sum on A's parts; it
does not hold the grade's change, about 1.05 in level).

### Forecast lines of the tool

G1 fill's part patch/cheek under 0.7: 0.220. STOOD (see miss 2).
G2 top n.l PATCH in -0.35..0.05: -0.253; CHEEK in 0.10..0.45: 0.150.
STOOD. G3 lamp n.l PATCH under CHEEK: -0.004, 0.613. STOOD. G4 what is
left not under 0: 0.0002, 0.0525. STOOD.

## (ii) ONE PAGE: the roads left on his cheek

1. X1's REACH ALONE. File: src/world/lights.ts 890 (quality team's);
   one number, 0.05 to 5.0. Measured WITH R1's grade (line 158): cheek
   1.005 of P3's, patch 0.796, P/C 0.707, 0 px outside the head
   changed, 0 clipped. UNKNOWN: the reach at the grade as it stands;
   the rough tier; the laugh; the other seats; the tests' margins.
   It does not reach 0.893 alone.
2. A LIGHT FOR THE JAW SIDE. Files: config/look.json and lights.ts
   (quality team's). By angle, under X1: from his left, level, the
   patch takes 0.915 and the cheek 0.642: to reach 0.89 it must add
   0.1936 to the patch and the cheek goes to 0.534, over P3's. From
   his left, low and behind: patch 0.572, cheek 0: add 0.0727, cheek
   stays. Cost: a new light or a new term in the face's shader for one
   man. UNKNOWN: ear, neck, hat, collar; the view from the other
   seats, where that side is seen full on; shadows.
3. THE NORMALS OF MY OWN PAIR. Files: mine, but a make (Blender, not
   granted; B6402 (2)). Turning the patch's normals up to the cheek's
   y would give it the cheek's bounce and room's fill: P/C 0.842 under
   X1 (hand sum). Cost: highest, and it bends a form that the fit
   holds within 1.95 mm to mend a light. UNKNOWN: all of it as built.
4. LEAVE AS IT STANDS. No file, no cost. P/C 0.242; cheek 1.412 of
   P3's with 466 px clipped; patch 0.382 of P3's.

WHICH I WOULD TAKE: road 1 as the base (one number, measured, nothing
outside the head moved), and NOT road 3. Between "road 1 and no more"
and road 2, I would first read the two shadows under X1: if the top's
shadow is what holds the patch down, the mend is a shadow setting in
the same file, not a new light. The choice is the lead's.

## (iii) FORECAST for the ONE start I would ask next. NOT GRANTED.

One start, TWO launches, film, night.later, seed 3, tick 190, the seat:
- S1 = X1's texts and `top.castShadow` false (line 1074).
- S2 = X1's texts and the lamp's castShadow false (line 908).

Cells: PATCH, CHEEK and P/C of S1 and of S2 against X1 and P3's
numbers (no read of the copy). Rough and laugh NOT in.

F lines (hand sums, written before any run):
- F1 S1 PATCH in 0.30..0.36 (point 0.3196, P/C 0.803). Under 0.29:
  the top's shadow does not lie on the patch.
- F2 S1 CHEEK in 0.398..0.43.
- F3 S2 PATCH in 0.28..0.30; CHEEK in 0.398..0.42. Over 0.30 on the
  patch: the lamp's shadow lies on it.
- F4 0 px outside the head's box changed in S1; in S2 UNKNOWN (the
  lamp's shadow falls on the room): counted, not forecast.

Memory by launch: least kept 2,120 and 2,247 MB (X1, X2); forecast not
under 2,000 MB each, floor 1,600 MB. Gates before the start: memory
4,900 MB, root 1,640 MB; one browser; pgrep printed.
Bound by launch from kept times (111.2 s, 112.2 s): 112.2 s and a
tenth of room, 123.4 s each; 246.84 s for the two.

Tools: the start tool, the measure and the sheet tool are WRITTEN and
have run (B7678). NOT written: the env with the two patterns (each
ONE text spanning lines 158, 890 and 908 or 1074), the start script's
copy. The pattern print tool is written; the patterns would be printed
against the tree before any start.

If a third launch were wanted for the sheen: 370.26 s for the three.

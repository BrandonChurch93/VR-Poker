# B7876 6 (my own list, "why 0.14"): in film, at rest, the gate's
# floor IS the bounce and the fill, read by their own kept stills.
# The sum with NO fitted number gives the measure's four as drawn
# to 0.0007. One setting; no blind trial

Written 2:21 PM MT, Dec 14, by Donnie's head's second builder. Rule,
tool b7876.floor.py and F298 to F301 pushed first at c5e306de8;
reads b7876_floor.reads.json, sha 61588379, 17.4 s (run script
/dev/shm/s1/b7876_floor.sh). No start, no test, no line typed,
nothing painted, no setting chosen.

## MISSES, first

1. As the rule paper says: I fitted a floor (0.13 to 0.15) and
   scaled the bounce by 1.2 in three papers today without listing
   my own folders. B7355's four stills (Dec 12), each with one
   light at 0, lay in /dev/shm/s1/b7355 all the while.
2. The rule paper says "found at 2:18 PM by ls": that time was
   NOT read from a clock at the ls. Item 396's time file reads
   2:18 PM and the ls came after it.
3. Not blind: I held 0.13 to 0.14 and the bounce's medians when I
   forecast. The sum's SHAPE (knee, gate) was chosen with the
   drawn still in hand. So this is no trial.
4. The drawn's own four read here 1.1145, 0.9993, 0.9688, 0.9919;
   in B7869_4_2_1 they read 1.1127, 1.0014, 0.9688, 0.9919. The
   px differ: here px burnt in ANY of eight stills are out (cheek
   352 of 356; there 355). That three px move parts one and two
   by 0.002 is my guess of the cause, NOT read.
5. [Mended in place after the push at 525c462e3: eight table
   rows stood over 76 columns (a ninth mended after, and this
   line itself a third time); I had left table rows out of my
   own width check. The lights' table is now two, cheek and jaw;
   one row's label is shortened. No number changed.]

## Read by file besides (no number)

/tmp/w/j3/node_modules/three/src/renderers/shaders/ShaderChunk/
lights_fragment_begin.glsl.js line 190: a hemisphere light adds
to irradiance, not to the direct light. The gate reads the
direct light (lights.ts 1504). So by file the gate does not see
the fill or the bounce.

## The lights, lightness on the px, the knee undone

Median of the box; then its thirds (darkest, middle, lightest by
the light with the felt at 0).

| cheek (352 px) | median | darkest | middle | lightest |
|---|---|---|---|---|
| the bounce (A less N) | 0.1005 | 0.0949 | 0.1008 | 0.1165 |
| the bounce again (B2 less A) | 0.1008 | 0.0950 | 0.1008 | 0.1163 |
| the fill (A less H) | 0.0183 | 0.0172 | 0.0182 | 0.0210 |
| THE FLOOR READ (both) | 0.1185 | 0.1121 | 0.1187 | 0.1376 |
| the light, felt at 0 | 0.1187 | 0.1127 | 0.1190 | 0.2453 |
| what is left | 0.0011 | 0.0000 | 0.0007 | 0.1065 |
| the top and the man's fill | 0.0000 | 0.0000 | 0.0000 | 0.0776 |

| jaw (344 px) | median | darkest | middle | lightest |
|---|---|---|---|---|
| the bounce (A less N) | 0.1160 | 0.1102 | 0.1136 | 0.1307 |
| the bounce again (B2 less A) | 0.1203 | 0.1115 | 0.1195 | 0.1341 |
| the fill (A less H) | 0.0212 | 0.0205 | 0.0208 | 0.0232 |
| THE FLOOR READ (both) | 0.1372 | 0.1306 | 0.1345 | 0.1537 |
| the light, felt at 0 | 0.2801 | 0.2387 | 0.2801 | 0.3363 |
| what is left | 0.1437 | 0.1082 | 0.1437 | 0.1876 |
| the top and the man's fill | 0.0846 | 0.0738 | 0.0855 | 0.0978 |

Box means: the bounce by N over the bounce by B2: cheek 1.0002,
jaw 0.9742, under 0.9860. The fill over the bounce: 0.1812,
0.1818, 0.1817. No px where the fill reads under 0. On 100 of
the cheek's 352 px the floor read is over the light with the
felt at 0 (taken as no direct light there).

## The boxes, drawn over the plain paint laid, in levels

| | cheek | jaw |
|---|---|---|
| as DRAWN | 0.9921 | 1.0123 |
| knee and gate, floor READ (bounce and fill) | 0.9923 | 1.0123 |
| floor = the bounce alone | 0.9880 | 1.0158 |
| floor 0.13 (a fit, check) | 0.9918 | 1.0133 |
| floor 0.14 (a fit, check) | 0.9931 | 1.0121 |

## The measure: one, two, three lightness, three red over green

In levels, dark px out; each row LESS as drawn.

| | one | two | three L | three r/g | largest |
|---|---|---|---|---|---|
| as DRAWN | 1.1145 | 0.9993 | 0.9688 | 0.9919 | |
| the plain paint laid | -0.0124 | 0.0204 | -0.0118 | 0.0046 | 0.0204 |
| floor READ, none fitted | -0.0001 | 0.0002 | 0.0000 | -0.0007 | 0.0007 |
| floor = the bounce alone | 0.0048 | -0.0076 | 0.0034 | -0.0021 | 0.0076 |
| floor 0.13 (a fit) | 0.0008 | -0.0012 | 0.0010 | -0.0012 | 0.0012 |
| floor 0.14 (a fit) | -0.0008 | 0.0013 | -0.0002 | -0.0007 | 0.0013 |

## The forecasts

- F298 STOOD (1.0002, 0.9742 in 0.95 to 1.05).
- F299 STOOD (0.0183, 0.0212 in 0.010 to 0.040).
- F300 STOOD (0.1185 in 0.115 to 0.150; 0.1372 in 0.130 to
  0.165).
- F301 STOOD (largest 0.0007 under 0.0030; cheek 0.0002 off,
  jaw 0.0000 off, each under 0.0020). None blind.

## FOUND, at rest, in film, one setting

1. WHY 0.13 to 0.15: the fitted floor is the two lights the gate
   does not see, the lamp's bounce and the fill. Read by their
   own stills they are 0.1185 (cheek) and 0.1372 (jaw) of
   lightness, and the fill is 0.18 of the bounce in every box.
   That is the "1.2 times the bounce" of B7852_7_4_1.
2. With that floor READ px by px, and no number fitted, the sum
   gives the measure's four as drawn to 0.0007, and both boxes to
   0.0002 in levels. The fitted rows miss by 0.0012 and 0.0013;
   the bounce alone by 0.0076; the plain paint by 0.0204.
3. On two thirds of the cheek box the light with the felt at 0
   IS the floor (what is left 0.0000 and 0.0007): the top and
   the man's fill do not reach it, so the gate stands wide open
   there. On the jaw half the light is direct (0.1437 of 0.2801).

## What it leaves open

- No trial: one setting, one pose, the shape chosen with the
  drawn in hand. A setting the sum has not seen is not drawn.
  [WRONG, typed without an ls: b7308's C and three grade
  settings (K, X, X) are kept, drawn at rest in film:
  B7876_6_2_1. A trial needs no start.]
- Laughing: NOT READ (no laugh still with a light at 0 is kept).
  [Typed WITHOUT an ls: a miss. HELD after, by the census of
  B7876_6_2_1: 14 laugh stills, none with a light at 0.]
- Rough: N and H are film stills; in rough the floor is still a
  fit (0.13, 0.15). B7876 5's start would read the bounce there,
  not the fill.
- On the jaw the top and the man's fill give 0.0846 of the
  0.1437 direct: which light gives the rest is NOT READ.
- Specular and wrap not sized; the eye has not judged.

It touches the lead's measure's sums: mailed in the roll-up, and
I go on. No line of the light's and no setting proposed.

No bar MET. Nothing named, offered or laid.

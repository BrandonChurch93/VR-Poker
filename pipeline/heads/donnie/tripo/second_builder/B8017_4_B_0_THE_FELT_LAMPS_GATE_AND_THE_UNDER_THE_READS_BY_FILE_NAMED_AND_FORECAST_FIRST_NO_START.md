# B8017 4 (b): the felt lamp's gate and the under: the reads by file named, the forecast FIRST. No start

Written 5:46 PM MT Dec 14, before any read for it. By git show and
git grep at 07307998 (src/world/lights.ts is the same file at
0743e0b4e, by git diff), fetching nothing. No start, no make.

Held already and not written twice: the under's sum (green 0.89
by the mask's fall alone; the stills 1.01, before tone; B7984_
OWN); "the felt lamp, 1504: gated by the lightness of direct
diffuse: CAN CROSS" (B7984_3_B_1 l.8). NOT held: the gate's own
lines read as lines, its amount, its colour, what it multiplies.

## The reads, named before they are made

V1 src/world/lights.ts l.1484 to l.1530 at 07307998 (the felt
   lamp's gate whole: what it reads, what it adds, to what).
V2 git grep -n in src/world/lights.ts of each name V1's lines
   use and do not set (its uniforms and numbers), and git show
   of the lines that set them.
V3 if the gate's form is plain: its form laid in my sum, by
   file, in a tool pushed before it is run (the texels of
   b7984.mask.py; it starts nothing).

## Forecast

F435. (i) The gate reads a lightness of the DIRECT diffuse light
      that holds the graded paint, so Z's darker under opens
      it wider than the twin's (1 in 2). (ii) What it adds is
      the felt's colour, green highest, times the paint: it
      lifts green and blue more than red (2 in 3). (iii) So it
      CAN make the under; whether its size reaches 0.12 on
      green NOT TOLD without the light's level on the under's
      px, which no file holds: it stays "can", not "does"
      (2 in 3).

## [5:49 PM MT: V1, V2 home; F435; a grey lift seen; the tool, F436 named]

V1 l.1504 (one long line, read whole): the felt lamp adds to the
   indirect diffuse: diffuseColor.rgb * (uHeadFeltLamp *
   strength) * (hfShadow * hfFelt * hfDownCap * hfPitchCap *
   hfMouthOut). hfDirectY = the lightness (0.2126, 0.7152,
   0.0722) of reflectedLight.directDiffuse; hfShadow =
   smoothstep(shadowHi, shadowLo, hfDirectY); hfFelt =
   smoothstep(feltLo, feltHi, the normal's dot toward (0, 0.72,
   0)); hfDownCap = 1 - downCap * smoothstep(-0.02, -0.85, the
   normal's y) for Donnie; hfPitchCap = 1 - pitchFade *
   vHeadFeltBackPitch * smoothstep(-0.02, -0.42, the object
   normal's y); hfMouthOut = smoothstep(0.75, 1.15, the distance
   in the mouth's box) (1 on the under, by the keep's read of
   5:34 PM).
V2 Donnie's numbers, l.157 to l.168: feltStrength 0.14, feltLo
   0.20, feltHi 0.64, shadowHi 0.24, shadowLo 0.015, downCap
   0.55, pitchFade 0.85; no feltFloor. l.1357 to l.1360: the
   strength is feltStrength unless the tier is film and
   feltStrengthFilm is set. l.816 lampColour =
   Color(look.lightGroups.lamp.colour); config/look.json l.9
   '#ffe6c2'; l.1525 to l.1527 uHeadFeltLamp = the lamp's colour
   times min(1, now.lamp). l.1511: the direct diffuse is the
   light times BRDF_Lambert(material.diffuseContribution): it
   HOLDS the paint, graded (the grade is laid on diffuseColor
   before the lights).
SO, by the lines: the gate's lightness holds the graded paint;
   Z's under is darker (red at 0.45 of the twin's), so its
   hfShadow is the same or higher: the gate opens wider on Z.
   What it adds is paint times the LAMP's colour (warm: red
   highest), not the felt's green.
F435. (i) STOOD. (ii) FELL: the colour is the lamp's, red
   highest. (iii) so far STOOD as 'can'.
SEEN in figures already held (b7984_knee.rest.reads.json, mask
   0; b7984_mask.reads.json), by hand, before tone: Z over the
   twin on the under by the stills 0.5136, 1.0084, 1.0138; by
   the sum 0.4535, 0.8887, 0.8953; the stills over the sum
   1.1325, 1.1347, 1.1324: ONE lift of 1.13 in all three
   channels. Had the mask simply not fallen in the page the
   three would be 1.098, 1.125, 1.117 (1 over the mask's fall by
   channel): not one number. So what makes the under is a GREY
   lift of Z against the twin. The lip knee is grey by its form
   (one factor on three channels); the felt gate is grey only
   where the light on the skin has the lamp's colour.
V3 THE TOOL, pushed with this bracket BEFORE it is run:
   b8017.felt.py (by file on the kept rough stills of the twin
   and Z at rest, the pick of the under's px as b7984.knee.py's;
   the command /dev/shm/s1/b8017_felt_rest.sh is
   b7984_knee_rest.sh with the tool's and the json's names
   changed). It gives the lift, the share of Z's px the gate
   must add, the most it can add at S = 1, so the S it needs;
   and 'the light' (px over graded paint) by channel beside the
   lamp's colour. S by place is NOT READ (it needs the normals
   in the world).
F436. (i) The S needed lies between 0.2 and 0.8 on all three
   channels: the gate is NOT OUT by its size (2 in 3). (ii) The
   light on the twin's under, green over red and blue over red,
   lies within 0.10 of the lamp's 0.79 and 0.54 (1 in 2); if
   not, the gate's lift cannot be one number in three channels
   and it is OUT as the whole of the under. (iii) By the px's
   whole lightness hfShadow is 0 on over half of the twin's px
   and over 0 on over half of Z's (1 in 2).

## [5:50 PM MT: the tool home; F436; the gate CAN make the under, NOT OUT]

b8017.felt.py ran once, exit 0, by file
   (b8017_felt.rest.reads.json): the under's box at rest, 138
   px, before tone, scale one (on rough NOT CHECKED).
THE LIGHT (px over graded paint) on the twin's under: 0.4353,
   0.3374, 0.2301; over its red 1, 0.775, 0.529; on Z 1, 0.776,
   0.528; the lamp's colour over its red 1, 0.791, 0.540. The
   light on the under HAS the lamp's colour (within 0.016), so a
   term of paint times lamp lifts the three channels alike: the
   gate fits the grey lift by its colour.
THE LIFT, the stills over the sum: 1.1326, 1.1347, 1.1324 as
   drawn; 1.0883, 1.0888, 1.0848 with the lip knee undone at
   mask 1 on both. The share of Z's px the gate must add: 0.117,
   0.119, 0.117 (0.081, 0.082, 0.078 with the knee undone). The
   most it can add at S = 1: 0.285, 0.290, 0.291 of Z's px. So S
   needed, if it adds nothing on the twin: 0.41, 0.41, 0.40 as
   drawn; 0.29, 0.28, 0.27 with the knee undone.
hfShadow: the px's WHOLE lightness is 0.282, 0.321, 0.381 on the
   twin (10th, median, 90th) and 0.203, 0.263, 0.326 on Z; the
   gate closes at 0.24. By the WHOLE lightness hfShadow is 0 on
   every px of the twin, and over 0 on 37 in 100 of Z's px, its
   median 0. The gate reads the DIRECT part alone, which is less
   than the whole: the true hfShadow is that or more. By hand: S
   of 0.27 to 0.41 wants hfShadow that high or higher, so a
   direct lightness on Z's under of 0.16 to 0.14 or less, where
   the whole is 0.26: the direct diffuse at most 0.62 to 0.54 of
   the whole there, and less where the other caps are under 1.
SO: the felt lamp's gate CAN make the under and is NOT OUT. By
   its form it opens wider on Z's darker paint; by its colour it
   gives one lift in three channels, as the stills show; by its
   size it reaches the lift only if well under two thirds of the
   under's light is direct, which no file of mine holds for
   rough. It is 'can', not 'does'. The lip knee is grey too and
   carries 0.04 of the 0.13 at scale one (the two lifts above).
WHAT WOULD TELL, none begun: by file, my kept felt-at-0 reads
   (b7863_felt0.*.reads.json: which head and tier they hold is
   NOT READ now); a START, NOT ASKED: Z and the twin on rough
   with the felt at 0.
F436. (i) STOOD (0.27 to 0.41). (ii) STOOD (0.775, 0.529 beside
   0.791, 0.540). (iii) STOOD for the twin (0 on all); FELL for
   Z (over 0 on 37 in 100, not over half).

No bar MET. Nothing named, offered or laid.

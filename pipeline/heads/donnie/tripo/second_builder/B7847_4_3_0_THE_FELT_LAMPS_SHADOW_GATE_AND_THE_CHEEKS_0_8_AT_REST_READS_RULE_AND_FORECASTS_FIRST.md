# B7847 4 (iii): the felt lamp's shadow gate and the cheek's 0.8 at
# rest: reads, rule and forecasts FIRST

Written 1:33 PM MT, Dec 14, by Donnie's head's second builder, BEFORE any
read or sum for it. AT REST only (B7847 1). No start, no test run,
no line typed, nothing painted, no setting chosen, no copy opened.

## MISSES, first

- Not blind. I hold, from B7827_5_5_3_1 and B7842_3_1: the line
  (lights.ts 1504) adds paint times the lamp times 0.14 times a
  gate; the gate's first factor falls from 1 to 0 as the lightness
  of the direct light on the px rises from 0.015 to 0.24; by hand
  the felt's facing factor is about 1 on the cheek. The lamp's
  strength at the frame I do NOT hold.
- The gap to close (B7827_5_5_3_1): the cheek box, drawn over
  paint laid, at rest: before tone 0.9756, 0.9716, 0.9729 (film),
  0.9754, 0.9730, 0.9724 (rough); in LEVELS 0.9921, 0.9923, that
  is the 0.8 in 100.
- A second term draws a painted box darker than its paint laid:
  the specular light, which the paint does not multiply. It is
  NOT in this sum. So a sum of the gate alone cannot say the gate
  is the WHOLE cause, only how much it can carry.

## Reads, named before they are made

1. src/world/lights.ts on 0743e0b4e (the tree, read only): the
   felt lamp's lines (about 150 to 170, 800 to 830, 1480 to 1530)
   and, by one rg in that file, the names in them (uHeadFeltLamp,
   hfShadow, hfFelt, hfDownCap, hfPitchCap, hfMouthOut, feltStrength).
2. Where the lamp's colour and strength come from: one rg for the
   name the file gives, over src/world and config, and the lines
   it finds; no more.
3. My own kept stills of B7803 (the felt at other strengths, film
   at rest), their run script and paper (B7803_1_0, B7803_1_3,
   b7803.light.py, b7803_light.reads.json), in /dev/shm/s1.
4. The film twin at rest and the drawn film still at rest; the
   rough pair if a rough still with the felt changed is kept
   (I believe none is: then film ONLY).

## Rule

- The felt's share on the cheek box, before tone: as it stands
  less the kept still with the felt at 0, over as it stands, px
  by px, r, g, b (dark px out, burnt px out).
- The gate by its own line: s(L) as the file writes it, L the
  lightness of the direct light. The paint multiplies the direct
  light; so drawn, the gate is s(m L), m the paint's factor in
  lightness. The gate's closing of the gap: share times
  (1 - s(mL)/s(L)).
- L is not printed by any still. It is BRACKETED: at most the
  lightness of the px with the felt at 0 (all its light direct);
  and, if the file's lines let me, by the lamp's own term (the
  share over the term at an open gate). If neither pins it the
  answer is a bracket and says so.
- Set against the gap in levels through my tone (the page's, term
  for term, B7842_3_1): drawn over paint laid with the gate's
  closing put in.

## Forecasts

F261. The felt's share of the cheek box's light at rest, film,
before tone, is 0.02 to 0.10 on each channel.
F262. The lightness of the cheek box's px with the felt at 0 is
under 0.24 at the box's median: the gate is not shut on the cheek
as it stands.
F263. Summed, the gate closes SOME of the 0.8 and not all: 0.2 to
0.6 of it at the middle of the bracket; the bracket's two ends
do not both lie on one side of "all".

[Added 1:42 PM MT, BEFORE the sum is run; the words above kept.
MISSES, first: (1) F261 is ALREADY SEEN TO FALL, before the tool
ran: my own kept json of B7803 (read 3) prints the cheek box's
light with the felt at 0 as 0.715 of as it stands, so the felt's
share is near 0.285 in lightness, not 0.02 to 0.10. I leave F261
as written and FALLEN. So F263 is no longer blind either: with a
share that large the gate CAN carry far more than the 0.8, and
the bracket will be wide. (2) A read I did not name: the gate's
bounds (0.015, 0.24) are in the shader's own units, and my px
before tone are those times the page's exposure. So:
read 5. The exposure, by key, from config/look.json on the tree.
Reads 1 and 2 are made: line 1504 as I had it; Donnie's
feltStrength 0.14, shadowHi 0.24, shadowLo 0.015 (lines 160 to
164); the lamp's colour #ffe6c2 (config/look.json line 9); the
uniform is that colour times the least of 1 and the lamp's
level (line 1527), the lamp's strength (9.0) is NOT in it.
THE TOOL: b7847.felt.py, pushed with this bracket, before it
runs. The stills: A (the film twin at rest, felt 0.14), F0 and
F10 of B7638 (felt 0 and 1.40), MF (drawn, film, rest). The px:
the cheek box at rest, unburnt in A, MF and F0; dark px out by
the twin's green, one set for every read. L = lam times the
lightness of the px with the felt at 0, over the exposure; lam
0 to 1 printed at nine steps; and the least lam at which the
gate alone closes the whole gap in levels. The paint's factor on
L: the paint truly laid under each px, weighted by the F0 px's
own channels. NOT in the sum, by name: the specular light; the
wrap and the other lines the block adds after the felt; whether
the direct light's channels are the F0 px's.]

No bar MET. Nothing named, offered or laid.

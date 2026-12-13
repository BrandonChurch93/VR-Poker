# B7626 5: one short paper, zero starts (4:41 AM MT Dec 13)

Zero starts; no browser, no server, no build; no line under src, config
or tests moved. Reads named in pushed lines first (e87913f77, d11f010e8).
Line numbers are the join's tree's (0743e0b4e). Guard: the lead's
hashes, counts and names in B7626 match my record; 466 is the standing
reach 0.05 and 828 is 0.20, as the lead reads them.

## Misses first

M1. "Its reach UNKNOWN" (my last mail) is now half read: bounded from
the kept stills, not measured; the patch's own normals are still NOT
READ (the fit's frame for normals is not proven).
M2. P3's own level is on none of my papers (b7501's reads hold H and
clipped px alone); P3's copy is not read: UNKNOWN.
M3. Blame names ONE author on every line; it does not say which builder
typed the felt light. Whose file: src/world is the quality team's by
B7565 4; no more is read.
M4. One listing ran long (P3's reads). now.lamp is still NOT READ.
M5. The start's tool lines (print back) are NOT written; a forecast was
asked and nothing is granted.
M6. All of (i)'s px numbers rest on my tone's model (not proven) and on
plain adding of lights.

## (i) Donnie's felt light, by file

WHAT IT IS (lights.ts 1504, in every material of a mesh named "head" of
Sal, Vince and Donnie, taken in at 1329 to 1337): indirect light added
= the skin's colour times the lamp's colour (#ffe6c2, look.json; lights
816) times min(1, now.lamp) (1527) times the man's strength times five
weights. Strength: Sal 0.19, Vince 0.533 on film (0.806 low on his
face), Donnie 0.14 (lights.ts 160).
WHAT GATES IT, Donnie's row (157 to 169):
- the shadow gate: 1 where the direct light's luminance is at or under
  0.015 (164), 0 at or over 0.24 (163);
- the felt's side: 0 unless the skin's normal turns toward the felt's
  point (0, 0.72, 0), from 0.20 up to full at 0.64 (161, 162);
- less on skin that looks down, to 0.45 (165); less on a head pitched
  back; 0 inside the mouth's box (168).
WHAT IT REACHES AS IT STANDS, on Donnie from the seat, RECKONED from kept
stills (b7626_one_read.reads.json; R = what is left of A with the room's
fill and the lamp's bounce taken off; the direct and the felt light both
lie inside R):
- PATCH (2,011 px): R's mean 0.0135 of the level 0.1353: the felt light
  is AT MOST 10 percent of the patch's level. 1,495 px read R at or under
  0.015, none at or over 0.24: the shadow gate stands open there (0.98
  at least). So it CAN reach the patch; how much of the 10 percent is
  its own: UNKNOWN.
- CHEEK (1,527 px): all 466 clipped px read his top's light at or over
  0.24: the gate is SHUT on every clipped px. Of 307 unclipped px within
  4 counts of the clip, 6 at most have the gate open at all; of 552
  within 10 counts, 64.
- A normal that faces the seat's eye has the felt's side at 0.94 (by the
  fit's place for his head and the seat's place; a reckoning).
Sal's and Vince's px: not in my seat's sets: UNKNOWN on px.
Forecast said before the read: all three lines HELD (R's mean 0.0135;
over half the patch at or under 0.015; over 400 of 466 at or over 0.24).
WHAT ELSE READS THE SAME GATE (hfShadow): Sal's brow (1400), Vince's
brow (1405), Donnie's brow band (1410, strength at 86), Sal's upper lip
(1498). The gate's edges (163, 164) move Donnie's brow band too; the
STRENGTH at 160 feeds the felt light alone (1357, 1491, 1492). The same
lamp uniform feeds Sal's jacket (1558) and body skin (1620). The body's
skin has its own like gate (1683).
ITS COLOUR: the lamp's colour and the bounce's sky are the same, so more
felt light should tint the patch as more bounce does (bounce times 2
read H 2.83 at level 0.2384); it is not a grey.
WHOSE FILE: src/world/lights.ts, the quality team's (B7565 4). Blame:
157 to 165 at ff7d6d88a (Dec 6, the tree's first), 1504 at 258d2a919
(Dec 9).

## (ii) One line for each reach (PATCH level; H; times P3's | CHEEK count)

P3's own (b7501_one_read.reads.json): PATCH H 1.7922, 0 clipped of
4,960 px; CHEEK H 1.8205, 0 clipped of 5,580 px; level UNKNOWN (M2).
- 0.05: 0.1353; 3.6954; 2.06 | 466. MEASURED, still A 76ae4be2
  (/dev/shm/s1/b7308; numbers at 59fdf3a4f and 2af5a2d88).
- 0.20: 0.1604; 3.3806; 1.89 | 828. MEASURED, still L20 c71e6b55
  (/dev/shm/s1/b7610; 2af5a2d88).
- 0.15: 0.149 to 0.153; 3.48 to 3.52; 1.94 to 1.96 | 683 to 719, NOT
  CALLED. RECKONED (2af5a2d88; 8f3f7965f). As a measure: UNKNOWN.

## (iii) Forecast of ONE start (nothing granted, nothing asked)

WHAT: one start of two launches, each a fresh browser and server, as
b7598_start.sh; the reach left at 0.05. In each, ONE text of lights.ts
as served is replaced on its way to the browser: Donnie's feltStrength
0.14 becomes 0.00 (run F0), then 1.40 (run F10, ten times). By file my
regular expression (his row's first three lines) is found once; in the
served text: not known until a start; if not found exactly once the
tool draws no still. Nothing typed on disk under src.
PRINT BACK (my own tool, to be pushed and parsed before any start): in
the route, the matched span before and after and both texts' sha256;
from the page, the felt light's own line out of each head's compiled
shader (kept by a wrap of shaderSource set before the page loads):
Donnie's must read 0.000, then 1.400; Sal's and Vince's unchanged.
SECONDS: 232 to 240 (kept 116 s for one, 234 s for two); bound timeout
312; each run stops itself at 150 s.
MEMORY: least 2,150 to 2,330 MB in each launch (kept 2,189; 2,217;
2,221). STOP RULE: before each launch pgrep 0, memory at or over 4,900
MB, root at or over 1,640 MB; the tool stops under 1,600 MB of memory or
root; a launch that exits non-zero ends the start; no retry.
FORECAST, a reckoning: F0: PATCH level 0.122 to 0.135, H 3.69 to 3.95;
CHEEK 460 to 466. F10: PATCH level 0.135 to 0.257, H 2.70 to 3.70 (1.51
to 2.06 times P3's), 0 clipped; CHEEK 466 to 530. Once F0 is read, F10's
level is one number: A plus 9 times (A less F0).
WHAT EACH OUTCOME SAYS:
- F0's patch at 0.134 or over: the felt light does not reach the patch;
  no strength of it moves the patch; F10 will read as A.
- F0's patch under 0.134: it reaches; its share is A less F0.
- F0's cheek under 466: the felt light is part of the clip as shipped
  (my gate reading FELL).
- F10's cheek at or under 466 plus a few: the gate holds at ten times;
  this term moves the patch without the cheek's count, the first found.
- F10's cheek well over 466: the gate leaks at strength; it is one more
  light that moves both.
- F10's patch off the line A plus 9 times (A less F0) by over a tenth:
  my adding FELL.
- Also to be read: clipped px over all his fitted skin (904 of 19,720
  as it stands): what ten times does to the rest of his head.
A reading, not a mend: 1.40 is a measuring strength, not a value offered.

No bar MET. Nothing named, offered or laid.

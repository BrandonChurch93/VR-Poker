# B7619 5: one short paper, zero starts (4:20 AM MT Dec 13)

Zero starts; no browser, no server, no build; no line under src, config
or tests moved. Reads named in pushed lines first (5dbac6090, da94ca238,
23ceef884, 8f3502d65). Line numbers are the join's tree's (0743e0b4e).

## Misses first

M1 (Guard). "A reach of 1.0": no reach of 1.0 stands on my paper. As it
stands the reach is 0.05 (lights.ts 890) times uHeadWrapScale; the 1.0
is the seat value (config/look.json 42). The table's first row is the
reach as it stands, 0.05. I add W (0.5 at 890) because 719 is its count.
M2. A band the PATCH "must fall in": I find NONE laid as a bar in any
ruling I hold. Written are only: P3's own patch H 1.7922 (my read, TAKEN
in B7536 3), "the approved side picture holds PATCH and CHEEK alike
(0.979 to 0.992 in six reads)" (a ruling, STATE l.5643), and my own
forecast bands (B7610 6, c707ae237), which are forecasts, not bars. The
719 is written as the light's builder's band, carried in B7610 4 (STATE
l.6333); the number is W's drawn count (item 315, e29e143d9).
M3. My forecast for the px read: one line of four FELL (the CHEEK's
drawn level over the reckoned: median 0.998 and 0.9825, not over 1.00).
M4. My moved-edge check failed its own rule at 0.20 (881, 862, 780
against 828): no moved edge is used for 0.15.
M5. The third read's pushed line named stills H and N; the command read
T and F on the same sets too. Said here; their numbers are below.
M6. now.lamp at tick 190 is still NOT READ.
M7. "The reads, 46": 45 by wc -l (no last newline); git counts 46.

## (i) What would prove the served text

Kept by the record (b7614_one_start.L20.record.json, 2af5a2d88): one
answer for /src/world/lights.ts, status 200, found 1, replaced true,
265,534 characters before, 265,519 after. By file the two changes take
7 and 8 characters ("HEAD_WRAP_W" to "0.20"; "( 1.0 + hw )" to "1.05"):
15, the same. That agrees with the two changes; it does not prove them.
Why nothing can without a start: the served text is the server's answer
(265,534 characters where the file has 99,584 bytes), made when asked
and written nowhere; the tool (l.154 to 160) kept its counts alone.
With a start (NOT asked here), my own tool could print back, no line
under src moved: (1) in its route, the matched span before and after and
the sha256 of both texts: proves the string handed to the browser; (2)
from the page, the compiled fragment shader's two lines after
"world.lights:headSkinWrap" (WebGL's getShaderSource): proves what was
drawn with. Whether the page hands out its renderer: NOT READ (my search
of src/main.ts found no such line).

## (ii) The table

Bar for the CHEEK: clipped px at or under 719 (B7610 4, carried). PATCH:
NO band written as a bar (M2); P3's own H is 1.7922 (times 1.00).

    reach            CHEEK clipped   PATCH level  H       times P3's
    0.05 as stands   466 MEASURED    0.1353       3.6954  2.06  MEASURED
    0.20 his line    828 MEASURED    0.1604       3.3806  1.89  MEASURED
                     OVER 719
    0.15 his line    683 to 719      0.149-0.153  3.48-   1.94- RECKONED
                     RECKONED,                    3.52    1.96
                     NOT CALLED
    0.5 at 890 (W)   719 MEASURED    0.2753       2.5932  1.45  MEASURED

Stills (scratch, tick 190): 0.05 is A 76ae4be2 (/dev/shm/s1/b7308; its
numbers stand in b7610_reckoning.reads.json at 59fdf3a4f and in my paper
B7614 6, l.46 and 47, at 2af5a2d88);
0.20 is L20 c71e6b55 (2af5a2d88); W is f450282f (2aedc31cb). UNKNOWN: any
cell at 0.15 as a measure; whether any reach brings the patch to P3's.

## (iii) What besides the reach moves the patch, by file and by still

MEASURED on kept stills of B7355's start, one light at 0 each (PATCH
level; CHEEK clipped; A is 0.1353; 466), b7619c_one_read.reads.json:
- the lamp's bounce at 0 (lights.ts 969, 1092; look.ts 62): 0.0322; 84.
  It carries 76 percent of the patch AND most of the cheek's clip. All
  three men and the room.
- the room's fill at 0 (lights.ts 967, 1091): 0.1166; 369. 14 percent of
  the patch; lifts the cheek too. All three men and the room.
- Donnie's top at 0 (look.json 52 times seat 42): 0.1325; 0. It carries
  the cheek's clip and 2 percent of the patch. Donnie's seat alone.
- Donnie's man-fill at 0 (look.json 72): 0.1332; 466. Reaches neither.
So no shipped light moves the patch without moving the cheek's count the
same way; times 2 and grey times 4 of the bounce MEASURED so (923;
1,072), and the cones (1,118) and the wrap (719; 828).
BY FILE, the one term gated against lit px: the head's felt light
(lights.ts 1504), added as indirect light times a gate that is 1 where
the direct light's luminance is at or under shadowLo and 0 at or over
shadowHi. Donnie's row (lights.ts 157 to 169): feltStrength 0.14 (160),
feltLo 0.20 and feltHi 0.64 (161, 162: only skin whose normal turns to
the felt's point 0, 0.72, 0), shadowHi 0.24 and shadowLo 0.015 (163,
164), downCap 0.55 (165). It reaches Donnie's head skin alone (Sal's and
Vince's rows are their own, 128 to 156); it touches every shadowed,
felt-facing px of his head, not the patch alone. Its lamp colour
(lights.ts 816, 1527) reaches all three heads. UNKNOWN, not read:
whether the patch faces the felt (its weight there), and whether every
clipped cheek px stands over 0.24. The grade (158) multiplies patch and
cheek alike (road closed, B7431 1). Nothing here is offered or chosen.

## (iv) Why both rules ran under, and 716 and 683

CHEEK, px by px at 0.20 (b7619_one_read.reads.json): floor rule 803
reckoned, 799 in both, 29 drawn only, 4 reckoned only; green rule 760,
756, 72, 4. All drawn-only px are px my model treats as lit by his own
top or man-fill; their median reckoned greatest channel is 253, one
count under the clip. Px unclipped in both read a drawn level 0.998
times the reckoned.
So the level did not run under; the COUNT did, at the edge: one count of
one channel moves it by 78 to 102 px at 0.20. The green rule also drew
20 px back under the clip that A itself clips (his term is never under
the shipped one): that rule's own fault, 20 of its 68.
Not the cause: uHeadWrapScale under 1 would draw FEWER, not more.
PATCH (why it FELL low): drawn 0.1604, reckoned 0.2195; drawn over
reckoned 0.97 on the 121 px his top reaches as shipped, 0.74 and 0.71 on
the 1,890 px it does not, where I took a strength it does not have. By
file the felt light's gate also takes light away as the wrap adds direct
light; how much of the shortfall is which: UNKNOWN.
716 and 683: by my rule set before the reads, the four carries are 716
and 683 (ratio) and 719 and 695 (count added): span 683 to 719, and 719
lies in it, at its end: NOT CALLED. At 0.15 one count of one channel
moves the count by 93 to 132 px (694 to 787; 627 to 759), so 3 px or 36
px under 719 is far inside what this reckoning can tell. No reckoning of
this kind can call 0.15; a still is not granted and not asked.

No bar MET. Nothing named, offered or laid.

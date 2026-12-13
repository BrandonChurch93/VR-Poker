# B7550 5: one short paper after the ONE start, 1:06 AM MT Dec 13

The ONE start is SPENT: two runs, exit 0, 219.7 s; no retry; no second
start. Before it: pgrep 0, root 2,141 MB, memory 5,092 MB. Forecast pushed
first (bf4816475). Each run's one text found once and replaced. Records:
b7550_one_start.record.json, b7550_one_read.reads.json. Stills on scratch,
/dev/shm/s1/b7550 (X 78e3f4c3, Y 1d4a0640), not committed. A reading; no
mend. Nothing MET.

## My misses first

1. Y's cheek FELL: forecast 400 to 800 px clipped, drawn 212. I leaned on
   the "refit"; the lean fell. The "old" way gave Y's cheek LEVEL right
   (0.5454 reckoned, 0.5462 drawn) and its COUNT wrong (3). My reckoned
   clip counts have now fallen twice; do not lean on any.
2. B7544's paper gave the lamp's cone as 72 deg. WRONG for the live light:
   the live cone is 38 deg (config/look.json 13; src/world/look.ts 161 to
   172; lights.ts 905, 906). The 72 is the room bake's.
3. B7544 (iii) left "which channel clips in X and Y" unread. Read now: in
   all six stills every clipped px clips in RED; none in green or blue.
4. GUARDS: the ruling is headed to "Donnie's head's builder"; I am the
   SECOND builder. "Any line committed outside scratch": I read it as no
   line under src; my papers and records are pushed in my folder, as the
   ruling's "first pushed" asks.

## The print against the forecast

                    forecast             drawn
  X patch reading   2.10 to 2.28         2.1366 (1.19 times P3's)  HELD
  X patch clipped   0                    0                         HELD
  X cheek clipped   0, falls over 100    0 of 1,527                HELD
  Y patch reading   2.10 to 2.28         2.1419 (1.20 times)       HELD
  Y patch clipped   0                    0                         HELD
  Y cheek clipped   400 to 800           212 of 1,527              FELL
  seconds           195 to 240           219.7                     HELD
  memory's least    2,100 to 2,450 MB    2,215 MB                  HELD
Also drawn. X: cheek reading 2.3040 (1.27 times P3's), level 0.3892;
patch over cheek 0.9273, no px clipped in either set (P3's own 0.9845).
Y: cheek 1.9680 (1.08 times), level 0.5462; patch over cheek 1.0884,
clipped left out 1.0639.

## The four runs together (the moved fill; top, fill)

  top  fill   cheek clipped  cheek level  patch reading  patch level
  0    0.8        0            0.3892        2.1366        0.4085
  0.5  0.8      212            0.5462        2.1419        0.4099
  1    0.8      996            0.7022        2.1460        0.4113
  1    1.2    1,187            0.7714        1.8961        0.5533
(Beside: top 0, fill as it stands: cheek 0 clipped, level 0.2422.)

They CAN tell:
- the moved light alone at 0.8 burns no px of the cheek; the burn needs
  the top. It starts under half the top (212 at 0.5).
- the cheek's level is a straight line in the top: 0.157 for the first
  half, 0.156 for the second. At top 1, fill 0.8 the top gives 0.313 of
  the 0.7022 (45 percent), the moved light 0.147, the rest 0.2422.
- the count is NOT a straight line: 212 for the first half, 784 for the
  second.
- the top does not reach the patch with the fill moved: its level moves
  0.0028 from top 0 to top 1, its reading 2.1366 to 2.1460.
- unclipped, the cheek reads REDDER than P3's (1.27 times with the top
  at 0); its 0.96 times at the full top is the clip's doing.
They CANNOT tell:
- at which strength of the top the first cheek px clips (0 to 0.5).
- any pair of top and fill that gives P3's two readings: none of the
  four does; the patch reads 1.19 to 1.20 times P3's at fill 0.8.
- what the top at 0 or 0.5 does beyond the two sets (Donnie's hair,
  shoulders, the top's own shadow): NOT READ.
- the cheek's level where it is clipped (996, 1,187): a floor.

## By file alone: the lamp's own spot, the wide, the neon

Read, not judged. The cheek's place by my seat's aim: 0.79, 1.25, 0.
- LAMP'S OWN SPOT. Made lights.ts 906; cone from liveLampCone (905;
  look.ts 161 to 172): 38 deg (look.json 13), softness 0.22 (14). Placed
  at the bulb, aimed along the chain (lights.ts 1042, 1049, 1050). At
  rest the bulb hangs at 0, 1.61, 0 (src/scenes/room/layout.ts 277 to
  287), aimed straight down. From there the aim point lies 65.5 deg off
  the axis; the cone ends at 38. At 0.79 m out the cone's edge is 0.599 m
  high. So BY FILE, AT REST, it does NOT reach the cheek. It would need
  a swing of 27.5 deg toward Donnie; the bulb's place at tick 190 is a
  run-time number, NOT READ.
- WIDE. Made 916; placed and aimed with the lamp (1061, 1062); cone 89
  deg (look.json 33), which holds the cheek's place. Its strength is the
  lamp's level times 0 (look.ts 59; look.json 32): BY FILE it gives NO
  light.
- NEON. A point light, made 962, placed 964 at the room's neon. Its reach
  runs from 6 m (lamp out) to 1.65 m (lamp at 1): lights.ts 1078 to 1081;
  look.json 106, 107. The file's own note (look.json 108) puts Donnie at
  2.15 m or more. BY FILE: none at lamp level 1; it reaches 2.15 m only
  with the lamp's level at 0.885 or under. The level at tick 190 is a
  run-time number, NOT READ; Donnie's distance is the note's, not
  measured by me.

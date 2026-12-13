# B7555 6 and 7: one short paper after the ONE start, 1:16 AM MT Dec 13

The ONE start is SPENT: two runs, exit 0, 219 s; no retry; no second
start. Before it: pgrep 0, root 2,139 MB, memory 5,078 MB (my floors
1,640 and 3,300). Before paper pushed first (15bb64ac6). Each run's one
text found once and replaced. Records: b7555_one_start.record.json,
b7555_one_read.reads.json. Stills on scratch, /dev/shm/s1/b7555 (X
e6f033ca, Y 22afb5ea), not committed. A reading; no mend. Nothing MET.

## My misses first

1. The second run did NOT hang on the first, though the ruling allowed
   it: my tool takes both texts at its start. Said on the before paper.
2. 6 (iii): where the game sets the lamp's level and the bulb's place at
   a tick I did NOT FIND in this turn. See below.
3. My rule still under-counts where many px clip (186 for 212 drawn at
   0.5; 826 for 996 at 1), though it held at 0.2 (13 reckoned, 16 drawn).
4. GUARD: no count or name of the ruling differs from my paper. Your
   0743e0b4 is my 0743e0b4e.

## 7. The print against the forecast: no forecast fell

                    forecast             drawn
  X cheek clipped   0, falls over 10     0 of 1,527                HELD
  X patch reading   2.12 to 2.16         2.1377, 0 clipped         HELD
  Y cheek clipped   5 to 40              16 of 1,527               HELD
  Y patch reading   2.12 to 2.16         2.1388, 0 clipped         HELD
  seconds           195 to 240           219                       HELD
  memory's least    2,100 to 2,450 MB    2,297 MB                  HELD
SO: THE BURN STARTS BETWEEN TOP 0.1 AND TOP 0.2, with the moved fill at
0.8. At 0.1 the cheek's most red px reads 251, three levels under the
clip. All 16 px of Y clip in red, none in green or blue.

The six runs with the moved fill at 0.8 (top; cheek clipped, level,
reading; patch reading; patch over cheek, all px):
  0     0      0.3892   2.3040    2.1366    0.9273
  0.1   0      0.4181   2.2246    2.1377    0.9609
  0.2   16     0.4481   2.1521    2.1388    0.9938
  0.5   212    0.5462   1.9680    2.1419    1.0884
  1     996    0.7022   1.7478    2.1460    1.2278
(P3's own: cheek 1.8205, patch 1.7922, patch over cheek 0.9845.)
Read with care: at top 0.2 the patch over the cheek reads 0.9938, 1.009
times P3's, but BOTH sets still read 1.18 to 1.19 times P3's own. It is
a reading on two sets from one seat; what a top at 0.2 does to the rest
of Donnie is NOT READ. No mend is shown or claimed.

## 6 (i) Donnie's top light's standing strength, tree 0743e0b4e

- config/look.json 52: men.top "strength": 6.2. Line 42: seats.donnie
  1.0. Cone 16 deg (49), decay 0 (51). Lines 74 to 77: swing perMetre
  1.0, min 0.45, max 1.35.
- src/world/lights.ts 993: intensity = strength times scale. 1072:
  scale = the lamp's level times the seat's 1.0 times the swing gain.
  1073: placed each frame. src/world/look.ts 141 to 150: the swing gain,
  1.00 with the bulb at rest.
So it ships 6.2, at lamp level 1 with the bulb at rest. My runs' 0.1,
0.2 and 0.5 are 0.62, 1.24 and 3.1 on that footing.

## 6 (ii) The eight roads against the prints

I read "the two prints" as the two starts of B7550 and B7555.
- R1 tone step: FOR as the burn's place (red alone clips: the gain after
  the clamp, sampler.ts 103, 106). As a road to P3's: neither.
- R2 gain: FOR as to the burn (red times 1.13 after the curve); neither
  as to the patch. Not varied.
- R3 exposure: neither. Not varied.
- R4 a standing light's level: FOR on the cheek (the top carries the
  burn: 0, 0, 16, 212, 996 px). AGAINST on the patch (the top does not
  reach it: 2.1366 to 2.1460).
- R5 the bounce's colour: neither. Not varied.
- R6 a light on the patch's place: FOR, with a cost. At 0.8 it holds the
  patch at 1.19 times P3's, 0 px clipped, whatever the top; it does not
  reach P3's at 0.8, and it lands on the cheek and beyond the head.
- R7 the grade: neither; not varied; closed by B7431 1. One thing the
  prints add: unclipped, BOTH sets read 1.18 to 1.27 times P3's.
- R8 a place step: neither. Not varied.

## 6 (iii) The run-time numbers, by file

- The lamp's level and the bulb's place reach the light's file as
  now.lamp, now.bulb, now.pivot (lights.ts 1037 to 1042, 1072). The
  files give what is made of them (look.ts 55 to 63) and the rest
  values: bulb at rest 0, 1.61, 0 (src/scenes/room/layout.ts 277 to 287).
- The preset names no light: src/capture/presets.ts 71 to 76 holds the
  night's memory alone.
- Where the game's state sets the level and swings the bulb at a tick: NOT
  FOUND by me in this turn; so their values at tick 190 stay NOT READ. My
  start's record does not print them either.

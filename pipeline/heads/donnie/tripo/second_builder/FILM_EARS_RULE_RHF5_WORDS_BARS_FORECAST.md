# The film ears: rule RHF5 in words, its bars, its forecast by counts. NOT BUILT

Written 8:16 PM MT, Dec 10 by the second builder. Nothing here is built, named to anyone or laid. A build of this rule would
change bytes of the film head file; the ONE scratch build as it stands may change no film byte (B5784), so this waits on
the lead's word and is not asked for.

## What stands NOT MET
On the film ecafd11e, MEASURED 4:25 AM: 12 and 8 of his seen points at the ears (his left, his right) lie over 3 mm from
our triangles; greatest 3.41 and 3.32 mm.

## The rule, in words
RHF5 = rule RHF (rule R of 4:25 AM on the ears' boxes, each move held to 1.00 mm, a triangle that would turn held), then
passes from the four seat reads (26.3 and 13.3, each again mirrored): a px that came into a cell that stands over its
standing count is given to the moved corners of the head triangle in front in it now and of the one that stood in front
at standing; the moves of the places with a gain over 0 are multiplied by 0.75, or the place is left out when its move
already stands under a tenth of what RHF gave it; holds run again. Then a move over 0.9999 mm is held to 0.9999 mm and
each place is rounded to float32 as the file holds it.
Its record: `rhf5/ear_rhf5_float32.json` (sha256 starts cbeacff8): 22 POSITION rows of the head draw (15 at his left ear,
7 at his right), greatest move 0.999903 mm, mean 0.757 mm. Places 12669 and 782 are left out by the passes.
Nothing else would move: no normal, no paint, no index, no target, no other draw, no rough byte.

## The bars (the five of 4:20 AM, not moved) and the forecast by counts (job 1184, from the float32 places)
| bar | forecast (his left, his right) | standing |
|---|---|---|
| 1 his seen points over 3 mm: 0 | 0, 0 | 12, 8 |
| 1 over 2 mm; greatest | 37, 9; 2.41, 2.32 mm | 120, 66; 3.41, 3.32 mm |
| 2 turned over; newly against normals; of area 0; places split: 0 | 0; 0; 0; 0 | |
| 3 moved outside the boxes 0; greatest move at most 1.00 mm | 0; 0.999903 mm | |
| 4 seat 26.3: ours nearer; his nearer over 3 mm, at most standing | 102, 0; 68, 2 | 110, 0; 68, 2 |
| 4 seat 13.3 | 427, 2; 276, 12 | 461, 2; 276, 12 |
| 5 mirrored 26.3 | 1, 80; 1, 104 | 1, 80; 1, 104 |
| 5 mirrored 13.3 | 4, 320; 10, 429 | 4, 320; 10, 429 |

The writer without --out: 22 rows, 176 bytes would differ; the accessor's min and max stay.

## What it risks, what is UNKNOWN
- 14 of the 16 seat cells stand AT their bars (room 0); two fall. A drawer's fill is not this reader's places every 0.25 mm.
- 14 of the 16 cells of px over 3 mm read as standing. Counted since (job 1185, 8:22 PM; seat 26.3; 13.3): px whose depth
  changes by over 0.25 mm 161; 657 (mirrored 0; 3); outline px came 0, went 0. Of them toward his / from his 75 / 86;
  310 / 347; their middle distance to his RISES, 0.41 to 0.79 mm and 0.42 to 0.80 mm. The px that change by over 2 mm
  (9; 41) all go toward his. The five bars do not count this. Whether any reader sees a difference at 1x is UNKNOWN
  (B3311: a difference no reader sees at 1x is not a step).
- By that read the second builder does NOT offer RHF5 for a build (B4920 in its sense: it reads the changed px farther
  from his than the standing film does).
- The film's bars on points, bytes and draws, the unit rows and the page's rows on both drawers are not read by a count.
- The mouth's builder and the faces' owner would have to be told of a film head file (B4077; ONE PATH) if one is laid.

## The steps if the lead rules a build (none taken)
1. Write the 22 places into a scratch copy of the standing film under /dev/shm/t (a writer for the film: the hairline's
   writer reads the film's rows without --out; with --out it has not been run on a film).
2. The five bars read on the written file; the film's bars (at most 30,000 points, 10,000,000 B, 7 draws).
3. The gates and the rows on both drawers beside the standing pair; stills at 26.3 and 13.3; a sheet by lot through the
   clerk; the key to the lead alone.

## Added 8:42 PM MT, Dec 10: rule RHF6 worded beside RHF5 (its forecast by counts meets all five bars). NOT BUILT

Why: by the carrying corner (job 1186) the places of rows 14730 and 14789 of the head draw (his left ear, each moved
1.0 mm by RHF5) carry 84 of the 86 px that go from his at 26.3 and 340 of the 347 at 13.3; left out, bar 1 reads the same.

Rule RHF6: RHF5 with the rows at the places of rows 14730 and 14789 not moved. Its record: `rhf6/ear_rhf6_float32.json`
(sha256 starts 17b4b5fe): 20 POSITION rows moved (the other 20 of RHF5 bit for bit), greatest move 0.999903 mm, mean
0.733 mm. The writer without --out: 20 rows, 160 bytes would differ; the accessor's min and max stay; no file written.

The forecast by counts (job 1189, from the float32 places; his left, his right; RHF5 in brackets):
- Bar 1: over 3 mm 0, 0; over 2 mm 37, 9; greatest 2.41, 2.32 mm (the same). Standing 12, 8; 120, 66; 3.41, 3.32 mm.
- Bar 2: 0; 0; 0; 0 (73 triangles, 32 states). Bar 3: outside the boxes 0; greatest move 0.999903 mm.
- Bars 4 and 5: his left, ours nearer over 3 mm, 106 at 26.3 and 448 at 13.3 (102; 427) against standing 110; 461; every
  other cell as standing; none over.
- Set beside (no bar), seat 26.3; 13.3: px changed by over 0.25 mm 41; 178 (161; 657); toward / from his 39 / 2; 172 / 6
  (75 / 86; 310 / 347); their middle distance to his 2.59 to 1.77 mm; 2.88 to 2.14 mm (0.41 to 0.79; 0.42 to 0.80).
  Over 1 mm: 11 / 0; 53 / 0. Mirrored: 0 px; 3 px.

What it risks, what is UNKNOWN: 14 of the 16 seat cells stand at their bars, room 0. It changes 41 px by over 0.25 mm at
26.3: whether any reader sees it at 1x is UNKNOWN, and a difference no reader sees at 1x is not a step (B3311). A written
file's own bars, the film's bars and the rows of both drawers are not read by a count. The steps are those written above
for RHF5, none taken. Of the two, the second builder offers RHF6 and not RHF5; whether either is built is the lead's.

# B6220 (3): the arm's skin against the table's DRAWN rail and slab, and the seat's eye. Words and forecast, pushed before the run

Written 6:39 AM MT Dec 11, 2026, by sal2. One read in memory: the test and its logs stand in /dev/shm, no file is written on disk,
nothing is drawn, no pose is changed (man.ts carries no hook in this read), no row is written or turned, nothing is named.

## The read
Tree: the join as it stands (6a6963ec + keysend.ts of 7ed25e2f laid over in the working tree alone, put back after).
`PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6220.s.test.ts --project unit`, 5 runs, one process at a time: rough nights 3,
7, 11, 12 and film night 7. Floor 1,400 MB (the runner stops under 1,450).

THE BODIES: the meshes table.rail, table.table (the slab) and table.felt of public/models/table/table.<tier>.glb, parsed in
memory by the built man's own reader (parseGlb), at the places the file gives them (draw.ts 1186 adds the file's scene to the
room with no turn and no shift: STATED by that line). MEASURED from the files before this page: none of the three is a closed
body by itself (rail 128 open edges on rough, 256 on film; slab 208, 384; felt 64, 128), so "inside" is read by two rays:
INSIDE = a point of the arm's skin with a face of those three meshes STRAIGHT ABOVE it and a face of them STRAIGHT OUTWARD from
the table's middle (both sides of every face counted). A point under the rail's lip but outside the slab is not inside.
THE ARM'S SKIN: as in sections 31 and 33: every drawn point weighted over half to upper_arm_R and forearm_R.
DEPTH of an inside point: its distance to the nearest face of the three meshes. Beside it: how far it lies under the face above.
AGES: every whole step from 0 to 68. THE WAY IN = ages 0 to 28. The second span = ages 36 to 60. Ages 32, 64, 68 printed beside.
THE SEAT'S EYE: seatEyes(config) of src/core/headset.ts, (0, 1200, 900) mm by the config as read. For each span's WORST AGE (the
most points inside; a tie goes to the deeper), for every inside point, the line from the eye to the point: what it meets FIRST
among every mesh of the table's file and every mesh of the man as posed (each with the sides its own material draws):
"table first" (which mesh), "man first" (which mesh; and whether that face is the right arm's or hand's), or "the point itself"
(nothing met more than 1 mm before it).
NOT IN THE READ, by name: the other men, the things on the table, light and shade, the tape's lift. It draws nothing: what a
seated eye SEES stays for the draw of B6220 (4).

## Forecast (what I say before the run)
Against my counts "under the felt's top inside 600 mm" (sections 31, 33): the rail's top is 12 mm higher than the felt, so
points in the ring between the two heights are added.
1. Ages 44 to 60, rough nights 3, 7, 11, 12: points inside on every one of those ages on all four nights; at each age no fewer
   than my count under the felt (12 to 78) and no more than 2.5 times it. The worst age 52 or 56, with 90 to 200 points.
2. Film night 7, ages 44 to 60: inside on every age; the worst age 44, with 220 to 500 points.
3. Ages 36 and 40: 0 to 15 points on rough, 0 to 40 on film.
4. THE WAY IN, rough: night 3 at age 12, night 7 at ages 4 and 8, night 12 at age 12: 4 to 40 points at those ages; night 11:
   0 to 15 at any age. Film night 7: ages 4 and 8, 60 to 250 points at the worse; age 16, 0 to 30. Ages 20 to 28: 0 on every run.
5. Ages 32, 64, 68: 0 on every run.
6. The deepest point (nearest face): rough 15 to 45 mm, film 20 to 55 mm, in the second span; on the way in 5 to 40 mm.
7. THE EYE, second span's worst age: "table first" for 60 to 100 per cent of the inside points; "man first" for 0 to 40 per cent;
   "the point itself" for none. The way in's worst age: "table first" for 50 to 100 per cent; "the point itself" for none.
8. Each run exit 0; the lowest disk in a run over 1,600 MB.
A red I did not forecast = any of 1 to 8 read outside its words; I mail at once on it.
UNKNOWN before the run, by name: which mesh of the table is first (rail, felt or slab); which meshes of the man the points are in.

## Added 6:40 AM MT, before the run
The eye's lines are read at EVERY age with a point inside (not the worst age alone); the worst ages are picked from the prints.
One line more is printed, beside: THE EDGE = the arm's skin points NOT inside that lie within 5 mm of a face of the three
meshes (where the arm goes into the table), their count by age and what the eye meets first on the line to each. No forecast
of it: UNKNOWN before the run. The old count (under the felt's top inside 600 mm) is printed beside as a check on the kept prints.

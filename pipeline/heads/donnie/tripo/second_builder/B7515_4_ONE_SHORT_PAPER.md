# B7515 4: the ten roads by file, the one road beyond the patch, one start named, the roads I would not take

Donnie's head's second builder, 12:05 AM MT, Dec 13. By paper alone: zero
starts, no draw, no tool run over a still, no still opened (one helper
wrapped these lines); files read, read only, in the join's tree /tmp/w/j3
(0743e0b4e): src/world/lights.ts 925 to 996 and 1056 to 1075,
src/world/look.ts 66 to 73, config/look.json (the men's lights). By pgrep 0
run; root free 2151 MB. No road is chosen. The patch stays FOUND, NOT
MENDED. Nothing MET.

## My misses first

1. In B7508's paper R6 said "which numbers aim it NOT READ". Read now, and
it changes R6: see (a) R6.
2. The R6 model moved the PATCH's px ALONE. It never laid a light. What a
light does beyond the patch is therefore NOT in my model; (b) is by file and
by hand sums on printed numbers, said as such.
3. The frame of the fit's nx was not said in B7508's paper: it is the head's
OWN file frame (b7328_reads.driver.py 88: the shape's normal, x part). How
the head's frame lies in the room at rest is NOT READ; I take the patch to
face the seat's side of him because the seat sees it.
4. Whose builder a file is I cannot tell by file. Below, "mine" means a head
file under my folder; "not mine" means the file is plainly another's; WHICH
builder is UNKNOWN by file in every line.
5. The start in (c) is NOT TRIED: its text, its place and its strengths are
by hand.

## (a) The ten roads, each with the file it lies in

R1. The tone step: src/core/sampler.ts 88 to 106. Not mine (the page's).

R2. The look's gain: config/look.json. Not mine (the look's).

R3. The look's exposure: config/look.json. Not mine (the look's).

R4. The level of a light that stands: config/look.json (strengths) and
src/world/lights.ts. Not mine (the light's, the look's). Read now: the men's
top and fill specs are ONE each for all three men; only
lightGroups.lamp.men.seats.donnie (1.0) is his own, and it scales his top
and his fill together. The fill's strength also feeds the held cards' fill
(lights.ts 1316).

R5. The lamp-bounce's colour: lights.ts 969 and look.json bounce.sky. Not
mine (the light's).

R6. A light on the patch's place: src/world/lights.ts. Not mine (the light's
lines). Read now (lights.ts 977 to 994, 1069 to 1075; look.ts 69 to 73):
each man's two spots are placed on his seat's own line from the lamp's rest
point, by dr and tr (along that line) and dy, ty (height). There is NO
sideways number. dr and tr are shared by the three men. So NO number in
look.json puts a light on Donnie's patch alone: this road needs a line of
the light's file, whether a light is added or his own fill is moved.

R7. The grade, Donnie's row red times k: lights.ts 157, 158. Not mine (the
light's). CLOSED by B7431 1.

R8. A place step over the patch's skin: lights.ts 1410 to 1427. Not mine
(the light's).

R9. The head's colour picture: a head file of MINE. Closed NOT MET (B7349 5,
B7328).

R10. The head's shape: a head file of MINE. NOT READ as a road.

Eight lie in files not mine; two in mine, one of them closed.

## (b) R6 beyond the patch

What the MODEL shows: PATCH 1.9142 at level times 4.137 with the CHEEK HELD
at 1.9404. Nothing else. It holds every other px as drawn.

By hand, on printed numbers (not a model's print): a light square on the
patch lays on the CHEEK about 0.641 over 0.914 = 0.70 of what it lays on the
patch (mean nx of each). To bring the patch from 0.1353 to 0.5597 it lays
0.4244 there, so about 0.30 on the cheek: the cheek's level 0.5597 becomes
about 0.86, times 1.5. The CHEEK already has 466 of 1,527 px clipped in red;
brighter, more clip, its red over green falls below 1.9404. So PATCH over
CHEEK as drawn would NOT be the model's 0.9865; which side of it, the model
cannot show.

The rest of his face, by file: the men's spots carry the lamp's own colour
(#ffe6c2, the bounce's too), so before tone the colour does not move; only
levels do. A light from the seat's side lights his ear, jaw, neck and the
hair's side with the patch. His far side and the front past the nose it does
not reach. The model has no px of these moved.

The other two men's heads, by file: a men's spot has cone 14 degrees, decay
0, distance 0, so it does not fade with range. The fill casts NO shadow
(castShadow false at lights.ts 934; only the top is switched on, 1074):
Donnie's head does not stop it. Placed 0.8 m to the seat's side of his head
and aimed across it, its line runs on over the room at x 0.79; at 1.6 m the
cone is 0.40 m wide each way. Sal sits on the line (0, -1) and Vince on (-1,
0) from the table's centre; by that sum both lie outside the cone. The
seats' distance from the centre is NOT READ, so this is a sum, not a
reading. Aimed from BEHIND him toward the table instead, the same sum puts
Vince's face in the cone: that place I would not name.

What the model cannot show: any px but the patch's; the other men; the wall
or felt the cone lands on beyond him (decay 0); shadows; the lamp's swing
(0.45 to 1.35 on the level); his head turned or in motion; another seat; the
rough tier; the wrap; the cheek without its clip.

## (c) The ONE start I would name. Named, not started.

One start of TWO runs (one browser, one after the other), because the
strength cannot be set by paper and one run alone would read one guess.

What it does: no light added. Donnie's OWN fill (man-fill-donnie, which
gives the patch 0.016 and the cheek 0.018 of their level; at 0 the stills
hardly move: F 3.7114 | 1.9525) is moved for the run to the seat's side of
his head and made stronger. One text of lights.ts is replaced AS SERVED, in
flight; no line under src is changed. Run X: his fill times 2. Run Y: times
3.5.

The command, from my folder (the kept tool, as B7477's start stood):

```
RUN_X_RULING="<the ruling>" RUN_X_WHAT="man-fill-donnie on the patch's side, times 2" \
RUN_X_RE='placeMenSpot\(\s*men\[seat\]\.fill,\s*menCfg\.fill,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*seatScale\s*\)' \
RUN_X_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 2))' \
RUN_Y_WHAT="the same, times 3.5" RUN_Y_RE=<as X> RUN_Y_TO=<as X, 3.5 for 2> \
timeout 340 node one_start_runs_X_then_Y_one_text_each.tool.mjs /tmp/w/j3 \
  /dev/shm/s1/b7515/rest film 330 night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" X,Y
```

The text RUN_X_RE was found once as served (run F of B7355). The words after
it are mine, NOT TRIED. The place (0.79, 1.25, 0.8) is the seat's own aim
moved 0.8 m to the seat's side: by the aim, not by a read of the patch's
place in the room.

What it writes: /dev/shm/s1/b7515/rest.X.film.night.later.s3.t190.png,
rest.Y.film.night.later.s3.t190.png and rest.record.json. Scratch; no still
into a commit; the record alone. The stills are then read by the kept tool
b7508_roads.driver.py (no start).

Seconds: low 195, high 235; bound 330 in the tool, 340 by timeout. (B7477's
two runs took 205.9; my low of 220 FELL then.) Memory's least: 2,100 to
2,450 MB; floor 1,600.

Forecast of the PATCH as drawn, by hand: from man-top's 0.317 on the cheek
at strength 6.2, a spot square on the patch lays 0.066 to 0.115 per unit of
strength. X (3.76) lays 0.25 to 0.43: the patch's level times 2.8 to 4.2; by
the model's points PATCH 2.31 to 1.90. Said wider for the place and the
swing: X PATCH 1.8 to 2.7 (1.00 to 1.51 times P3's own). Y (6.58): level
times 4.2 to 6.6, past the model's last point: PATCH 1.5 to 1.95 (0.84 to
1.09 times). CHEEK in both: below 1.9404, a guess of 1.6 to 1.9. A patch
above 3.0 in X would mean the spot missed it: the place wrong, not the road.

## (d) The roads I would NOT take, a line each. My reading; nothing is chosen.

R1 tone step: the whole page's; its model reaches only 1.32 to 1.34 and
moves the cheek away from P3's.

R2 gain: the ratio does not move (1.9044 at gain 1, 1, 1).

R3 exposure: the whole page; at 2.0 still 1.82, and the cheek clips.

R4 a standing light's level: none reaches the patch alone; man-top times 0.5
moves the cheek, the wrong side; Donnie's one own number scales top and fill
together.

R5 grey bounce: the whole room's warmth goes for 1.62.

R7 the grade: closed by B7431 1; at 0.67 still 1.45, the cheek down to 0.92
of P3's.

R8 a place step: the patch stays dark; right for this light and this seat
only.

R9 the colour picture: paints a fault into an even picture; closed NOT MET.

R10 the shape: no fault of shape is there (item 297).

That leaves R6, whose model alone reaches 0.98; by (b) its drawn ratio is
NOT known, and it needs a line of the light's file. Not chosen.

# B7565 6: one short paper, by file, zero starts

Second builder of Donnie's head, 1:24 AM MT Dec 13. No start, no still's px
read, no file written outside my folder and scratch. Line numbers are
the join's tree's (/tmp/w/j3 at 0743e0b4e, read only). A reading, not a
mend. No bar MET.

## Misses first

1. My 1:17 AM mail said "The top ships 6.2: config/look.json 52" and did
   not say whose top. Line 52 is men.top "strength": the ONE number for
   all three men's tops (lights.ts 1069 to 1073 place every seat's top
   from the same menCfg.top). Donnie's only own number is seats.donnie
   1.0 (line 42), and it scales his top AND his fill (lights.ts 1072,
   1073, 1075). No line today changes Donnie's top alone.
2. My mails wrote "top 0.1", "top 0.2" without the word "times". They
   are shares of the standing strength, not strengths (6 (i) below).
3. My start's record does not hold the tree's head hash. That the tree
   stood at 0743e0b4e at both starts rests on its reflog (head last
   moved 5:53 PM Dec 10) and its status now (0 lines), not on the record.

## 6 (i) What kind of number, and what was held alike

A SHARE. The switch's line, in the one replaced text:
- b7550_env.sh lines 6 and 9: `men[seat].top.intensity *= 0` (run X),
  `*= 0.5` (run Y).
- b7555_env.sh lines 6 and 9: `*= 0.1` (run X), `*= 0.2` (run Y).
It multiplies what lights.ts 993 set one call before (line 1073):
spot.intensity = spec.strength * scale, that is 6.2 times now.lamp times
seats.donnie (1.0) times the swing gain (line 1072). placeMenSpot sets
the strength afresh at each pass, so the share does not pile up.
As the same kind as line 52's 6.2, the four runs stand for 0, 0.62,
1.24 and 3.1 (6.2 times each share). The moved fill's 0.8 is likewise a
share of line 72's 1.88: 1.504. now.lamp and the swing gain at tick 190
are NOT READ, so the strength that reached the renderer is not known;
only the share is.

Held alike across the two starts (B7550's and B7555's), by the two
records (290 keys each; 246 the same, 44 differ):
- the same: the tree's path, tier film, 1920 by 1080, preset night.later,
  seed 3, from tick 100, last 600, hold 60, the seat's place, aim and
  fov, the night's walk to tick 190, the head served (db9ba1f1, status
  200), the one text replaced and its bytes before.
- differ: the ruling's name, the text asked (the share alone), one
  count of bytes after the replacing (265,719 and 265,721: "0.1" is two
  characters more than "0"), the seconds, the memory and root gauges,
  and the stills' names, bytes and hashes.
- the tool: one commit (5085455da), before both starts. The two env
  files differ in lines 1 to 4, 6, 7 and 9: the note, the ruling's name
  and the share.
- the fill: moved to (0.79, 1.25, 0.8), aimed at (0.79, 1.25, 0), times
  0.8, in all four runs.
NOT in the records: the tree's head (miss 3), the browser's and the
graphics' state. Whether one text draws the same px twice was not tried
in these two starts: no text was run in both.
The fifth row I set beside them (share 1: 996 clipped, patch 2.1460) is
of a THIRD start, B7536's run X, same seat, tick and moved fill.

## 6 (ii) R1, R2, R4, R6: file, line, whose folder

The kit's table: kit/05-ARCHITECTURE.md, Folders, lines 24 (config/
look.json, quality team), 26 (src/core, build team), 27 (src/world,
quality team).
- R1 the tone step: src/core/sampler.ts 88 to 96 (the curve; its clamp
  at 95) and 102 to 106 (curve, then gain at 103, clamp at 106). BUILD
  team. The curve's name alone is config/look.json 4 ("toneCurve":
  "aces"): QUALITY team.
- R2 the gain: config/look.json 182 to 186 (grade.gain 1.13, 0.93,
  0.93; red is line 183). QUALITY team. No line of sampler.ts need
  change for it.
- R4 a standing light's level: config/look.json 52 (men.top strength:
  all three men's tops) or 42 (seats.donnie: his top and his fill
  both). QUALITY team. For Donnie's top ALONE no line stands: it would
  take a new key in config/look.json, its use at src/world/lights.ts
  1073 and its type by src/world/look.ts 97. All QUALITY team.
- R6 a light on the patch's place: the fill's place is config/look.json
  65 to 68 (men.fill dy, dr, ty, tr: all three men's), used at
  src/world/lights.ts 987, 988 through the call at 1075. QUALITY team.
  For Donnie's fill ALONE no key stands: a new key and its use at 1075.
  My switch replaced the text of 1075 as served; no file was changed.

R6's cost, in my own words:
- It pays only part of the way: at times 0.8 the patch stops at 1.19
  times P3's.
- It puts light on the cheek too. With the top as it ships the cheek's
  clipped px go from 466 (as it stands) to 996 of 1,527: the burn more
  than doubles (2.14 times). So R6 cannot go alone; by these prints it
  needs the top under 0.2 of its standing strength, or a change at the
  burn's place (R1, R2), with it.
- The top is one number for three men (miss 1): bringing it down for
  Donnie's cheek by line 52 dims Sal and Vince as well.
- My place for the fill is set by hand in metres for this one seat's
  view at rest; whether the rig's four numbers can reach it is NOT
  RECKONED. What it does to the rest of Donnie, to any other tick or
  view, and beyond the head: NOT READ.
- Moving Donnie's own fill is not chosen (B7532 4).

## 6 (iii) The still I hold of the joined top as it ships

ONE: still A, /dev/shm/s1/b7308/rest.A.film.night.later.s3.t190.png,
hash 76ae4be2 (hashed again now; the same as its record's), 2,781,166
bytes. Written 6:31 PM MT Dec 12, by run A ("as it stands", no text
replaced) of the start of B7291 (1), record b7308_three_runs_at_rest.
record.json (commit c4ef0929f). Tree /tmp/w/j3 at 0743e0b4e. Film, 1920
by 1080, night.later, seed 3, tick 190, the seat's view; head served
db9ba1f1. My PATCH and CHEEK sets were cut from it: PATCH 3.6954 (2,011
px); CHEEK 1.9404 over its 1,061 unclipped px, 466 clipped.
Its limits: it is in memory scratch, not committed, and goes if the
machine restarts; one view, one tick; "as it ships" means the tree as I
hold it, and whether the join has moved since is NOT READ. The other
stills of this seat named in STATE (T, F, H, N; the X and Y of four
starts) each had a light at 0 or a text replaced. The folder
/dev/shm/s1/b7308/kept_from_rr3 was not opened for this paper.

## Guard

One name differs. The ruling's 3 reads "Donnie's top light at 6.2
(config/look.json line 52)". By the file, line 52 is the three men's
top; the miss is mine (miss 1). Hashes and counts: nothing differs.

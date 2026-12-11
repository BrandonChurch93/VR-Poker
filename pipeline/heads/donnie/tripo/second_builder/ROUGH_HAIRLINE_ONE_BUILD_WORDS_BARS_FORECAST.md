# The rough hairline: what ONE build would be, its bars, what it risks, its forecast by counts

Written 3:57 PM MT, Dec 10, by the second builder, in the form of the brows' and the ears' pages. NOTHING IS BUILT. The ONE build
is unspent and is spent only on the lead's word (B5863 (1), B5878 (3), B5893 (4)). No bar is moved. Every number below is
copied from a proof of record already on this branch (NOT_MET.md, the sections of 4:12 AM, 1:09 PM, 2:59 PM, 3:10 PM and
3:40 PM; reports `qh3/hairline_qh3.json` and `qh3/hairline_qh3_float32.json`); none is counted anew here. A count is not
a file.

## The row
The rough's hairline stands NOT MET by name. MEASURED on the standing rough 0ede6f9a
(`his_points_to_a_heads_triangles_laid_close_standing_film_and_rough.json`): of Brandon's file's 92,432 seen points in the
hairline box (|x| <= 100, 70 <= y <= 130, z >= -60 mm) 29 stand over 3 mm from the rough's triangles laid close, in 7
places; the greatest 3.44 mm; over 2 mm 1,231. The film reads 0 over 3 mm there: the film is not in this.

## What the one build would be: rule QH3
The rough alone, the head draw's points inside the hairline box alone: 36 points at 33 places of the file's 6,677.
- Rule Q (4:12 AM): rounds until no seen point of his stands over 3.00 mm; each of his seen points over 2.5 mm pulls the
  corners of the triangle that holds its nearest place, by the weights; a corner moves by half of the weighted mean of its
  pulls; points that share a place move alike.
- The holds of QH (1:09 PM): a move is shortened to 1.50 mm; a triangle that turns over or comes newly against its points'
  normals, at rest, at the laugh's peak or at any shape at 1, has its corners' moves multiplied by 0.75 until none stands.
- The holds from the seats of QH3 (2:59 PM): while a seat cell (ours nearer over 3 mm or his nearer over 3 mm, at 26.3 and
  13.3, the seat and the seat mirrored) stands over its standing count, the moves of the places that bring those px are
  multiplied by 0.75 and the holds of QH run again; at most 16 passes (6 were run in the count).
Toward Brandon's file (B970), not toward the film (B5258). No point added, no triangle added; normals, UV, paint, indices
and shapes byte for byte (B4600, B4605); no film byte changes (B5784). By the count: mean move 0.769 mm, greatest 1.489 mm.

## Its bars: the five of 4:12 AM, none moved, and the forecast by the count (MEASURED as counts in memory, jobs 1151, 1153)
| bar | the bar | QH3 in float64 | QH3 on places as a float32 file holds them | reads |
|---|---|---|---|---|
| 1 his seen points over 3 mm | 0 (standing 29) | 0 | 0 | met |
| 1 over 2 mm | not more than 1,231 | 786 | 786 | met |
| 1 the greatest | not over 3.00 mm | 2.70 mm | 2.70 mm | met |
| 2 turned over; newly against normals; of area 0 (13 states) | 0; 0; 0 | 0; 0; 0 | 0; 0; 0 | met |
| 2 places split | 0 | 0 | 0 | met |
| 3 points moved outside the box | 0 | 0 of 36 | 0 of 36 | met |
| 3 the greatest move | not over 1.50 mm | 1.489 mm | 1.489 mm | met |
| 4 seat 26.3: ours nearer; his nearer over 3 mm | not more than 554; 1,187 | 529; 1,095 | 529; 1,095 | met |
| 4 seat 13.3: ours nearer; his nearer over 3 mm | not more than 2,209; 3,366 | 2,129; 3,192 | 2,129; 3,192 | met |
| 5 mirrored 26.3: ours nearer; his nearer over 3 mm | not more than 482; 1,281 | 482; 1,199 | 482; 1,199 | met; the first AS standing |
| 5 mirrored 13.3: ours nearer; his nearer over 3 mm | not more than 1,921; 3,488 | 1,894; 3,365 | 1,894; 3,365 | met |

Not in the five bars and not counted (they need a written file): the rough's own bars (14,000 triangles, 4 draws, 8,000
points: the rule adds and takes away none, so by arithmetic the counts stay 11,891 triangles, 6,677 points, 4 draws); every
other part's values by part; px over 8 in a drawing; my unit rows; the page's rows on both drawers. All UNKNOWN.

## The other rules counted for the hairline, against the same bars (all MEASURED as counts; none built)
| rule | reads |
|---|---|
| Q (4:19 AM) | red on four bars: 5 newly against normals at rest; greatest move 1.556 mm; seat 13.3 his nearer 3,589 against 3,366; mirrored by 49, 30, 83 px |
| QH (1:12 PM, job 1138) | bars 1 to 4 met; bar 5 red: mirrored, ours nearer, 530 against 482 and 1,976 against 1,921 |
| QH2 (1:20 PM, job 1139) | red on bar 1 (5 points over 3 mm, greatest 3.08 mm) and bar 5 (mirrored 26.3, his nearer, 1,294 against 1,281) |
| QH3 (3:10 PM, job 1151; 3:40 PM, job 1153) | all five bars met by count; one cell as standing |

## Counted after (jobs 1155 and 1156; NOT_MET.md, the sections of 4:10 PM and after; MEASURED as counts; none built)
- Job 1155, a read of QH3: the cell without room (mirrored 26.3, ours nearer over 3 mm, 482 against 482) is the same count
  by 12 px that came and 12 that went; 7 px of the forecast stand within 0.01 mm outside its 3 mm line.
- Job 1156, rule QH4 (QH3, then further passes, at most 8, on the places in front of a cell whose room is less than its px
  within 0.01 mm outside the line; that stop is the rule's own, no bar): ALL FIVE BARS READ MET BY COUNT, every cell under
  standing: bar 1: 0 over 3 mm, 817 over 2 mm, greatest 2.81 mm; bar 2: 0; 0; 0; 0; bar 3: 0 outside, greatest move
  1.489 mm; bar 4: 529; 1,095; 2,132; 3,187; bar 5: 477; 1,214; 1,886; 3,362. Mean move 0.732 mm. The tightest cell has 5
  px of room and 5 px within 0.01 mm outside its line. Counted again on the places as a float32 file
  holds them (job 1157; record qh4/hairline_qh4_float32.json, which holds the 36 moved points): every number the same.
So two forecasts stand met by count: QH3 (bar 1's greatest 2.70 mm; one cell with no room) and QH4 (2.81 mm; 5 px of
room). Which, if either, is built is the lead's to rule.

## What it risks
- One cell is met with nothing to spare: the mirrored seat at 26.3, ours nearer over 3 mm, 482 against 482. The count
  reads the same on float32 places, but the page's own fit and a drawer can differ from the count by a px; a written file
  could read that cell red by 1.
- A count is not a file: the gates on a written rough are UNKNOWN (my unit rows; the page's rows on both drawers). A row
  that reads red on the written file and not on the standing rough stops the trial (B4920).
- B3311: a greatest move of 1.489 mm is about 2.5 px at 26.3 from the seat (STATED at 4:12 AM); 36 points move, mean
  0.769 mm. Whether a reader sees it at 1x is UNKNOWN; a difference no reader sees at 1x is not a step.
- Normals are not changed (B4600, B4605): the moved triangles keep their points' normals; how the light reads on them is
  UNKNOWN without a drawing.
- The rule is led by the two seats it is read at and their mirrors; another seat is UNKNOWN.
- 8 of QH4's 36 points lie at the temples, at the hair's front edge before the ears (moves to 1.419 mm at his right and
  1.369 mm at his left). Rows of my unit file read the rough there at rest at 26.3: the pale rim (B2571 (6); B2660 (1) rows
  (i), (ii), (iii)), the wedge and the dash (B2711 (2)), the hair's builder's rows C and SP at point 1457 (B2129 (4)).
  Whether a written file reads any of them red is UNKNOWN; they are read first on a written file, both drawers.
- The joined line's rough (6d6ee6fb) is this rough through the mouth's build: a new rough of mine must go through that
  build again before any page of the line reads it; not mine to run (B4077: the second mouth's builder is told at once
  when a head file of the repo changes; a scratch file changes none).
- It spends the ONE build on the smallest miss of my list (29 points) while the brows (3,913 points) and the rough ears
  (659 by my sum) stay NOT MET by name with every rule counted red.

## What a build would be, step by step, if the lead gives the word (nothing of this is done; the tools are on this branch)
1. THE WRITE: `hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py --in /dev/shm/t/w7.rough.glb --places
   qh4/hairline_qh4_float32.json --out /dev/shm/t/NAME.rough.glb` (pushed at 1b2e46f2e; run without --out at 4:59 PM: a
   write would change 36 rows and 302 bytes of the head draw's POSITION, the accessor's min and max stay; no file written).
   No file of the repo changes; no film byte changes.
2. THE FIVE BARS read on the written file by the same counters (a new job; the file in place of the count in memory).
3. THE FIT as the join fits: `fit_a_trial_rough.sh NAME`, the standing rough fitted beside it (its fitted file reads
   6d6ee6fb).
4. THE FILE'S OWN BARS (triangles, points, draws, bytes) and every other part's values by part against the standing rough.
5. THE GATES: `gate_on_trial_named_in_a_tree.sh TREE NAME` on a scratch tree of mine, the standing pair read the same way
   beside it; my unit rows; the page's rows on both drawers (gl, ss) by every red value. A row red on the written file and
   not on the standing rough stops the trial (B4920).
6. THE STILLS from the seat at 26.3 and 13.3, both drawers, the standing rough drawn the same way.
7. A SHEET by lot for the blind readers through the clerk (B4714), one row a pair drawn again px for px with its sides
   changed (B5193), the key to the lead alone. Nothing named or laid; the second mouth's builder and the faces' owner are
   told only if a head file of the repo changes (B4077), which this does not do.
Forecast of the time, from like jobs (STATED, not measured for this file): the write and the bars about 25 minutes; the
fit, the gates on both drawers and the stills about 60 to 90 minutes.

## What I ask
Nothing. By the count rule QH3 meets its five bars, one of them with nothing to spare. I build nothing without the lead's
word; the rough hairline stays NOT MET by name on 0ede6f9a.

## Added 5:19 PM MT, Dec 10: three reads of QH4 by depth from the seat (jobs 1159, 1160, 1161; counts in memory, no file)

Whole tables in NOT_MET.md (sections of 5:10 PM to 5:19 PM). In short, MEASURED by count:
- The head's outline changes by 0 px from the four seat reads.
- px whose depth changes by over 0.25 mm: 3,519 (26.3), 8,701 (13.3); mirrored 3,468, 8,905.
- px that change layer (over 5 mm): 74, 312; mirrored 51, 166; by the temples' 8 points 68, 289, 36, 153; the greatest
  group 51 px at 26.3. The reader is not the cause (lone px at standing 0 and 3). Toward his file: 67, 282, 37, 151.
- px over 0.25 mm whose place of his lies in the box: at 13.3 more go from his than toward (3,789 against 3,076; mirrored
  3,812 against 2,866); at 26.3 toward 1,596, from 1,358; mirrored 1,526, 1,378.
- The 8 unit rows at the hair's front edge before the ear stand FAILED on the standing rough on the tip's page (job 1143);
  a written file is read on them by value against the standing rough's (B4920).
These name no bar and move none. They are risks a build would have to read on a file, both drawers.

## Added 5:21 PM MT, Dec 10: four readers a written rough must be read by before its unit rows can be read (names only)

The 8 unit rows at the hair's front edge before the ear read records in T tied to the rough file's sha256. On a written
file each fails at its first line until these are run on stills of that file, both drawers, from a clean commit:
`pale_rim_at_the_hairs_foot.py` (--box 1190,730,1280,790 --near 1,3 --far 4,8 --footWithin 3), `pale_rim_line_by_line.py`,
`wedge_and_dash_px.py`, `texels_to_his_at_their_place.py`. The standing rough's values on them (all red on ss) are in
NOT_MET.md, section of 5:21 PM. In a build these runs come after the file's own bars and before the page rows; on a
scratch copy the records are written to /dev/shm, not into T, since a trial is laid nowhere.

## Added 5:25 PM MT, Dec 10: CORRECTION to the two sections above: the 8 hair-edge rows read the sideburn's foot, not the temples

By arithmetic on files (qh4/hairline_qh4_points_from_point_1457.json): the rows' box reaches 22.3 mm above the foot's line;
QH4's lowest moved point on that side lies 104.1 mm above point 1457; 0 moved places lie in the rows' boxes. So QH4 would
not change what those rows read. The four readers must still be run on a written file's stills (the records are tied to
the file's sha256), and their values should then read as the standing rough's.

## Added 5:28 PM MT, Dec 10: steps 1 and 2 as one job file, written and NOT RUN

`job_hairline_qh4_steps_1_and_2_the_write_and_the_five_bars_NOT_RUN_WITHOUT_THE_LEADS_WORD.sh`: the write of QH4's 36
places into /dev/shm/t/qh4.rough.glb and the five bars on that file by the file reader. It stops at once (exit 2) unless
its first argument is the-lead-gave-the-word, and under the disk floor (exit 3). Run with no argument at 5:28 PM: "not run",
exit 2; no file written. It spends the ONE build, so it is queued only on the lead's word.

## Added 5:32 PM MT, Dec 10: QH4's two parts by depth from the seat (job 1162; a count in memory, no file)

MEASURED by count (table in NOT_MET.md, section of 5:32 PM): the temples' 8 points take the px they change toward his file
(over 0.25 mm: 815 toward, 142 from at 26.3; 3,403 and 553 at 13.3). The other 28 points above the brows take more px from
his file than toward (1,228 toward, 1,334 from at 26.3; 1,424 and 3,321 at 13.3; mirrored 1,169 and 1,305; 1,423 and
3,428), though bar 1 is met there by the count. No bar reads this; none is named or moved. It is a risk to weigh before
the ONE build is spent on QH4.

## Added 5:36 PM MT, Dec 10: which way QH4's px go against his file (job 1163; a count in memory, no file)

MEASURED by count (tables in NOT_MET.md, section of 5:36 PM): above the brows the largest way from his file is in under
his: our place stood behind his and goes farther back (854 px at 26.3; 1,806 at 13.3; mirrored 871; 2,012); at the temples
the px stood behind his and come nearer. 7 moved points take more px from his than toward in all four seat reads: 2550,
2578, 3894, 3905, 4124, 4179, 4222. A list, not a rule.

## Added 6:20 PM MT, Dec 10: rule QH5 WORDED (B5863 (1): its forecast by counts meets all five bars). No build before a ruling

Rule QH5 is rule QH4 as worded above, and then ONE pass more:
- each moved point whose px from the seats (depth changed over 0.25 mm) go FROM Brandon's file more than TOWARD it in all
  four seat reads (26.3; 13.3; each mirrored) has its move multiplied by 0.5; the places are then held as a float32 file
  holds them. By job 1163's count on QH4 those are 7 points: 2550, 2578, 3894, 3905, 4124, 4179, 4222 (none shares a place
  with another moved point). The list is not counted again after the pass.
The rough alone; the same 36 points at 33 places; toward Brandon's file (B970), not toward the film (B5258). No point
added, no triangle added; normals, UV, paint, indices and shapes byte for byte (B4600, B4605); no film byte changes.
The five bars are those of 4:12 AM AS THEY STAND; none is moved.

FORECAST by counts in memory on the standing rough 0ede6f9a (jobs 1170 and 1171; not a measurement of a file):

| bar | the bar (standing) | QH4 | QH5 |
|---|---|---|---|
| 1 his seen points over 3 mm; over 2 mm; greatest | 0; at most 1,231; at most 3.00 mm (29; 1,231; 3.44) | 0; 817; 2.81 | 0; 714; 2.81 |
| 2 turned over; newly against normals; area 0; places split | 0; 0; 0; 0 | 0; 0; 0; 0 | 0; 0; 0; 0 |
| 3 outside the box; greatest move | 0; at most 1.50 mm | 0; 1.489 | 0; 1.419 |
| 4 seat 26.3; 13.3 (ours nearer; his nearer over 3 mm) | 554; 1,187; 2,209; 3,366 | 529; 1,095; 2,132; 3,187 | 538; 1,092; 2,149; 3,179 |
| 5 mirrored | 482; 1,281; 1,921; 3,488 | 477; 1,214; 1,886; 3,362 | 482; 1,197; 1,905; 3,287 |

Above the brows (the other 28 points), px toward his against from his: over 0.25 mm QH4 1,228 / 1,334 (26.3) and
1,424 / 3,321 (13.3); QH5 1,258 / 1,144 and 1,564 / 2,569. Over 1 mm QH4 173 / 303 and 638 / 995; QH5 84 / 57 and 171 / 29.
Mirrored likewise (table in NOT_MET.md, section of job 1171). At the temples QH5's counts are QH4's within 70 px.

The risks of QH5, by number:
- bar 5: the mirrored 26.3 cell stands AT its bar (482 against 482; room 0; QH4 has room 5). A written file is read by
  the file reader before anything else; if a cell reads over its bar there the build is red and stops.
- at 13.3 the px over 0.25 mm above the brows still go from his more than toward (2,569 against 1,564; mirrored 2,700
  against 1,545).
- the same factor at 0.25 reads fewer still from his (1,849 at 13.3) but leaves bar 1 at 2.99 mm against 3.00; at 0.75 the
  mirrored cell has room 1 (481) and 2,965 px go from his at 13.3. One factor is worded, 0.5; the others stand as counts.
- the cause why those 7 points' px go from his is UNKNOWN (job 1164: his far points above the brows pull out toward the
  seat, 179 of 204).
- what a reader sees is UNKNOWN without a file; a difference no reader sees at 1x is not a step (B3311).
STATED: if the ONE build is given to the hairline, QH5 is the rule I would write rather than QH4, for the counts above
the brows; the steps are those written for QH4 (the write, the file's own five bars, the fit, the gates and rows on both
drawers beside the standing, the stills, the sheet by lot). The ONE build stays unspent; nothing is built without the
lead's word.

## Added 6:29 PM MT, Dec 10: QH5's forecast stands on its own float32 record (job 1172)

MEASURED: `qh4/hairline_qh5_float32.json` holds QH5's 36 places as a float32 file would hold them: 29 keep QH4's place bit
for bit; the 7 are shortened from the float32 values; greatest move 1.419 mm, mean 0.622 mm. Counted again on it, every
number of the table above stands (job 1172). The scratch writer WITHOUT --out says: rows 36, bytes that would differ 298,
the accessor's min and max stay; no file written. The job for steps 1 and 2 of QH5 is written and NOT RUN; it stops
without the lead's word. (The counts of 6:13 and 6:21 PM stood on moves within 0.0000075 mm of these: NOT_MET.md, 6:23 PM.)

## Added 7:31 PM MT, Dec 10: rule QH6 WORDED beside QH5 (its forecast by counts meets all five bars). No build before a ruling

A LIMIT said first: QH5's 7 points were a list "by point" of a reader that gives a px to the moved point NEAREST IT IN
THE PICTURE, not to the corner whose move changes the px. A new reader
(`hairline_px_from_his_by_the_corner_that_carries_them.py`, job 1176) gives each changed px to the corner of its front
triangle that changes its depth most. By it, two of QH5's 7 points (2578, 3905) carry 0 px, and four places QH5 did
not shorten (2509, 3909, 4134, 4247) take more px from his than toward in all four seat reads.

Rule QH6 (one pass; the list not counted again): QH4, then the moves of the 8 places that by the carrying corner take
more px from his than toward in all four seat reads of QH4 (job 1177: 2509, 2550, 3909, 4124, 4134, 4179, 4222, 4247)
times 0.5. Its record: `qh4/hairline_qh6_float32.json` (sha256 e1abe646…; byte for byte
`qh4/hairline_qh4_the_8_carrying_places_times_0p5_float32.json`): 36 points, 28 keep QH4's float32 place bit for bit;
greatest move 1.419 mm, mean 0.604 mm. The writer without --out: 36 rows, 297 bytes would differ, the accessor's min
and max stay; no file written.

MEASURED as counts in memory (job 1178; not a file), QH5 in brackets; seat reads 26.3; 13.3; 26.3 mirrored; 13.3
mirrored:
- Bar 1: over 3 mm 0 (0); over 2 mm 737 (714); greatest 2.81 mm (2.81). Bars 2 and 3: all 0; greatest move 1.419 mm.
- Bar 4: 538; 1,097; 2,147; 3,200 (538; 1,092; 2,149; 3,179) against 554; 1,187; 2,209; 3,366.
- Bar 5: 482; 1,210; 1,903; 3,337 (482; 1,197; 1,905; 3,287) against 482; 1,281; 1,921; 3,488.
- In the box over 0.25 mm, toward / from his (two parts summed by me): 1,593 / 1,050; 3,115 / 2,589; 1,488 / 1,070;
  2,821 / 2,625 (1,625 / 1,167; 3,217 / 3,030; 1,527 / 1,194; 2,925 / 3,039).
- Above the brows over 0.25 mm: 1,230 / 1,067; 1,469 / 2,295; 1,151 / 1,022; 1,435 / 2,326 (1,258 / 1,144;
  1,564 / 2,569; 1,186 / 1,135; 1,545 / 2,700).
- Places with more px from his than toward in all four reads, by the carrying corner: 4 (2509, 2550, 4179, 4222); QH5: 8.

Counted beside it (jobs 1179, 1180; none red on a bar): the 8 times 0.75 (over 2 mm 712; 2.81 mm; cells 531; 1,094;
2,141; 3,192; mirrored 481; 1,213; 1,895; 3,345; in the box from his at 13.3 3,215 and 3,227) and times 0.25 (779;
2.99 mm against 3.00; 544; 1,099; 2,164; 3,195; mirrored 482; 1,208; 1,911; 3,321; from his 1,612 and 1,709). As the
factor falls the px from his fall, the px toward his move little (at 13.3: 3,074; 3,115; 3,021), and bar 1 and the
cells of ours nearer lose room.

What QH6 risks: the mirrored 26.3 cell stands AT its bar (482, room 0), as in QH5; his nearer cells stand higher than
QH5's (under their bars); his points over 2 mm 737 against 714; above the brows at 13.3 the px from his still outnumber
those toward (2,295 against 1,469); float32 and the page's fit can differ from a count by a px; what a reader sees at
1x is UNKNOWN. QH5 and QH6 are both worded; which, if either, is built is the lead's. The steps' job for QH6 is written
and NOT RUN (`job_hairline_qh6_steps_1_and_2_the_write_and_the_five_bars_NOT_RUN_WITHOUT_THE_LEADS_WORD.sh`; without
its argument it stops with exit 2 and writes nothing: tried). Nothing built; the ONE build unspent; no bar moved.

## 4:29 AM MT, Dec 11: the cost the brows showed, asked of the hairline's rules: WORDS AND A FORECAST BEFORE THE COUNT (job 1234)
Of my own list (B6151 (4), B6162). On the rough brows the lead had me word a line for a cost the bars at 3 mm do not count:
seat px over 1 mm from his file either way (8dc3a612c), and no share of the brows' rule met it (013f298c9). The hairline's five
bars read the seat's cells at 3 mm alone too (bars 4 and 5). So the same is asked of QH4, QH5 and QH6 before the lead chooses:
does the sum over 1 mm either way in the hairline box rise against the standing rough.

What is counted (in memory, on each rule's own float32 record; no file written; nothing built; no bar moved, none worded):
by `hairline_a_records_places_seat_px_over_1_mm_either_way_beside_the_five_bars.py`, a copy of the five bars tool that prints
the over 1 mm cells too; the bars are read as before. A check on itself: its five bars must read as each record's own.

The standing rough reads, by the file reader of job 1158 (qh4/hairline_bars_on_the_standing_rough.json; sums are mine):
| seat read | his nearer over 1 mm | ours nearer over 1 mm | either way (my sum) |
|---|---|---|---|
| 26.3 | 8,811 | 2,106 | 10,917 |
| 13.3 | 19,805 | 6,500 | 26,305 |
| 26.3 mirrored | 8,248 | 1,949 | 10,197 |
| 13.3 mirrored | 19,445 | 5,857 | 25,302 |

FORECAST (STATED, before the count): for QH4, QH5 and QH6 each of the four sums reads not more than standing. Why I say so:
each rule's 3 mm cells read at or under standing, and his seen points over 1 mm fall (15,223 to 14,978 with QH6). The brows'
rule missed this very forecast in kind, so it may be missed here; if it is, it is written as missed.
This is a count, not a bar: I word no line for the hairline; whether one is to stand is the lead's.

## 4:39 AM MT, Dec 11: the count over 1 mm either way is read: MY FORECAST IS MISSED (job 1234, 542 s, disk low 2,716 MB free)
MEASURED as counts in memory (reports qh4/hairline_qh4_, qh5_ and qh6_seat_px_over_1_mm_either_way.times_1p0.json; tool and job
committed at 3fb1b9b9d before the run). The check on itself held: each record's five bars read as its own (no bar red by the
counts for QH4, QH5 and QH6; the 3 mm cells the same numbers as written above). Seat px in the hairline box over 1 mm from his
file EITHER WAY (ours nearer over 1 mm plus his nearer over 1 mm); in brackets ours nearer, his nearer:

| seat read | standing | QH4 | QH5 | QH6 |
|---|---|---|---|---|
| 26.3 | 10,917 (2,106; 8,811) | 10,932 (2,096; 8,836) OVER | 10,776 (2,071; 8,705) | 10,756 (2,065; 8,691) |
| 13.3 | 26,305 (6,500; 19,805) | 27,125 (6,802; 20,323) OVER | 26,491 (6,667; 19,824) OVER | 26,414 (6,629; 19,785) OVER |
| 26.3 mirrored | 10,197 (1,949; 8,248) | 10,320 (1,956; 8,364) OVER | 10,184 (1,933; 8,251) | 10,164 (1,923; 8,241) |
| 13.3 mirrored | 25,302 (5,857; 19,445) | 26,333 (6,122; 20,211) OVER | 25,784 (5,998; 19,786) OVER | 25,695 (5,958; 19,737) OVER |

My forecast was: each sum not more than standing for all three rules. It is MISSED: QH4 reads over standing in 4 of 4 sums;
QH5 in 2 of 4 (both at 13.3: by 186 and 482, my subtraction); QH6 in 2 of 4 (both at 13.3: by 109 and 393, my subtraction).
At 26.3, seat and mirrored, QH5 and QH6 read under standing (QH5 by 141 and 13; QH6 by 161 and 33, my subtraction).
His seen points over 1 mm from our triangles: standing 15,223; QH4 15,275; QH5 14,997; QH6 14,978.

What this says and does not: the hairline has NO line over 1 mm; none is worded by me and none is moved. If a line like the
one worded for the brows (not more than standing, each read alone) stood for the hairline, QH4, QH5 and QH6 would each read
NOT MET on it at 13.3, seat and mirrored, by these counts. The five bars as written still read met by count for all three.
Whether such a line is to stand, and whether either rule is built, is the lead's. Nothing is built; the ONE build is unspent.

## 5:17 AM MT, Dec 11: the same count on the 8 places times 0.75 and times 0.25: WORDS AND A FORECAST BEFORE THE COUNT (job 1241)
Of my own list. QH4 is the 8 carrying places times 1; QH6 is times 0.5. Their records at 0.75 and 0.25 stand since jobs 1179
and 1180 (sha256 begin 721c3ee3 and bab237ba; none red on a bar by those counts; at 0.25 bar 1's greatest 2.99 mm against
3.00). The count over 1 mm either way was not read for them. It is read now by the same tool as job 1234, unchanged.
A count in memory on the standing rough; no file written; nothing built; no bar moved; no line worded; no rule worded.

FORECAST (STATED, before the count; by a straight line through QH4's and QH6's sums at 13.3, my arithmetic):
- times 0.75: over standing at 13.3, seat and mirrored (near 26,770 and 26,014 against 26,305 and 25,302).
- times 0.25: at 13.3 from the seat NOT over standing (near 26,059 against 26,305); at 13.3 mirrored over standing by less
  than QH6's 393 (near 25,376 against 25,302).
- both: at 26.3, seat and mirrored, not over standing; the five bars read as each record's own, none red.
If any of these is missed it is written as missed.

## 5:23 AM MT, Dec 11: the count is read for the 8 places times 0.75 and 0.25: ONE FORECAST MISSED (job 1241, 327 s, disk low 2,713 MB free)
MEASURED as counts in memory from commit efc140cda with 0 files differing (reports
qh4/hairline_qh4_the_8_carrying_places_times_0p75_ and _0p25_seat_px_over_1_mm_either_way.times_1p0.json). The tool's check on
itself held: no bar red by the counts for either record. Seat px in the hairline box over 1 mm from his file EITHER WAY; in
brackets ours nearer, his nearer. The columns times 1 (QH4) and times 0.5 (QH6) are copied from job 1234's table above.

| seat read | standing | times 1 (QH4) | times 0.75 | times 0.5 (QH6) | times 0.25 |
|---|---|---|---|---|---|
| 26.3 | 10,917 | 10,932 OVER | 10,858 (2,092; 8,766) | 10,756 | 10,692 (2,061; 8,631) |
| 13.3 | 26,305 | 27,125 OVER | 26,770 (6,716; 20,054) OVER | 26,414 OVER | 26,126 (6,575; 19,551) |
| 26.3 mirrored | 10,197 | 10,320 OVER | 10,233 (1,935; 8,298) OVER | 10,164 | 10,075 (1,913; 8,162) |
| 13.3 mirrored | 25,302 | 26,333 OVER | 25,982 (6,027; 19,955) OVER | 25,695 OVER | 25,384 (5,901; 19,483) OVER |

His seen points over 1 mm from our triangles: standing 15,223; times 0.75 15,151; times 0.25 14,788 (QH6 14,978).

My forecast, line by line:
- times 0.75 over standing at 13.3, seat and mirrored (near 26,770 and 26,014): HELD (26,770 and 25,982).
- times 0.25 at 13.3 from the seat not over standing (near 26,059): HELD (26,126, under by 179, my subtraction); at 13.3
  mirrored over by less than 393 (near 25,376): HELD (25,384, over by 82, my subtraction).
- both at 26.3, seat and mirrored, not over standing: MISSED for times 0.75 at 26.3 mirrored (10,233, over by 36, my
  subtraction); held for the other three.
- the five bars as each record's own, none red: HELD.

What this says and does not: of the four factors counted, none reads at or under standing in all four sums; times 0.25
reads over in one (13.3 mirrored, by 82). The record at 0.25 is NOT a worded rule; jobs 1179 and 1180 read it with bar 1's
greatest at 2.99 mm against 3.00 (QH6: 2.81 mm). A count is not a file. This count came back after B6176 (5) named QH6 the
one candidate from the page as it then stood; it is said to the lead at once. Nothing built; the ONE build unspent.

## 5:27 AM MT, Dec 11: B6176 (5): THE LINE over 1 mm worded, and THE FORECAST of every bar and of the rows, BEFORE the ONE build by QH6
B6176 (5): QH5 is dropped; QH6 is the one candidate; this is pushed first; then the ONE scratch build by QH6, named, offered
and placed to no one. No bar is moved by this section; the five bars are those of 4:12 AM, Dec 10, as they stand.

THE LINE (worded by me, before the file is written; whether it is a bar of the unit is the lead's):
on the written file, by the file reader of the five bars, the seat px in the hairline box that stand over 1 mm from Brandon's
file EITHER WAY (ours nearer over 1 mm plus his nearer over 1 mm; the sum is mine) read, in each of the four seat reads alone,
NOT MORE than the standing rough reads: 26.3: 10,917; 13.3: 26,305; 26.3 mirrored: 10,197; 13.3 mirrored: 25,302.
WHAT COUNT OVER STANDING IS A MISS: any. One px over standing in any one of the four reads is a miss.
WHY any, and no allowance:
1. Bars 4 and 5 ask this of the cells over 3 mm: not more than standing. The line asks the same one step finer, of the px
   the bars at 3 mm do not count. The brows' line was worded so (8dc3a612c).
2. STATED: the reader holds no chance; one file reads one count. The counts on float64 and on float32 places read the same
   (MEASURED for the five bars, jobs 1153, 1157, 1172). So no allowance for a reader's scatter is measured.
3. UNKNOWN: how many px over standing a reader sees at 1x. B3311 holds no number. I hold no count that could stand as one.
4. An allowance worded now, after 109 and 393 are known, would be fitted to the candidate: a bar moved before it is written.
Said beside the line each time, no part of it: the two parts (ours nearer; his nearer over 1 mm) and his seen points over 1 mm.

FORECAST for the written file, by the counts in memory on QH6's own float32 record (jobs 1178 and 1234). STATED: a count is
not a file; each line below is what I expect the FILE reader to read.
| bar | the bar | forecast for the file | reads |
|---|---|---|---|
| 1 his seen points over 3 mm; over 2 mm; the greatest | 0; not more than 1,231; not over 3.00 mm | 0; 737; 2.81 mm | met |
| 2 turned over; newly against normals; of area 0; places split | 0; 0; 0; 0 | 0; 0; 0; 0 | met |
| 3 points moved outside the box; the greatest move | 0; not over 1.50 mm | 0 of 36; 1.419 mm | met |
| 4 seat 26.3, then 13.3: ours nearer; his nearer over 3 mm | 554; 1,187; then 2,209; 3,366 | 538; 1,097; then 2,147; 3,200 | met |
| 5 mirrored 26.3, then 13.3: ours nearer; his nearer over 3 mm | 482; 1,281; then 1,921; 3,488 | 482; 1,210; then 1,903; 3,337 | met; the first AT its bar, room 0 |
| THE LINE, 26.3; 13.3; 26.3 mirrored; 13.3 mirrored | 10,917; 26,305; 10,197; 25,302 | 10,756; 26,414; 10,164; 25,695 | MISSED at 13.3 by 109 and mirrored by 393 (my subtraction); met at 26.3 both |
So BY MY OWN LINE the file is foretold to MISS the line at 13.3, seat and mirrored, before it is written. The lead named QH6
with these two numbers before him and gave the word for the build; I build as ruled and read the line on the file.

The write: 36 rows and 297 bytes of the head draw's POSITION differ; the accessor's least and greatest stay; the file's length
stays; every other byte the same (the writer run without --out, 7:31 PM, Dec 10).
The file's own bars: 11,891 triangles, 6,677 points, 4 draws (the rule adds and takes away none): met.
The parts other than the hairline, by part: UNKNOWN which parts' boxes hold a moved point; said after the read, not before.
Px over 8 in a drawing, both drawers: UNKNOWN; not forecast.
THE ROWS I EXPECT TO TURN: NONE, either way. No row of my unit file names the hairline (searched now). The 8 rows at the
hair's front edge read the sideburn's foot; 0 moved places lie in their boxes (5:25 PM, Dec 10): forecast as the standing
rough's by value on both drawers (red on the standing rough, red on the file, by like values). The page's rows on both
drawers: forecast as the standing rough's by value. A row red on the file and not on the standing rough stops the trial
(B4920). The neck step: if a read runs with it left out, its first line says so (B6077 (5)).

HOW IT CLOSES, written before the file:
- a bar of the five red on the file: NOT MET; stop; keep the branch; say where count and file part (B6022 (6)).
- the five bars met and the line missed as foretold: the trial stays on scratch; NOT MET on the line as I word it; what
  the line is to the unit is the lead's. Nothing is named, offered or placed either way; the hairline stays NOT MET by name.
Disk: root reads 2,713 MB free; the write and the bars are in /dev/shm; forecast low of root for steps 1 and 2: 2,700 MB
(STATED). No browser run under 2,000 MB. Steps 1 and 2 first (job 1242); the fit, the by-part read, the gates after.

## 5:30 AM MT, Dec 11: THE ONE BUILD IS SPENT: QH6 written on scratch; five bars MET on the file; the line MISSED at 13.3 as foretold (job 1242, 155 s, disk low 2,713 MB free)
MEASURED from commit 2e3f31b59 with 0 files differing (qh4/hairline_bars_on_the_written_file_qh6_cc88b043.json,
qh4/qh6.rough.written_cc88b043.json and the log beside them). The file: /dev/shm/t/qh6.rough.glb, sha256 cc88b043f799e2866e5e65f2bb4441a9a347d58dac143872a4f44d5b17008467,
3,550,244 B as the standing rough. It is in no commit, laid nowhere, named to no one but the lead.
- The write: 36 rows, 297 bytes differ; every byte outside the head draw's POSITION rows the same; the JSON part the same;
  the accessor's least and greatest stay. Indices, normals, shapes and every other draw's places the same in both files.
- Bar 1: his seen points over 3 mm 0; over 2 mm 737; the greatest 2.81 mm (standing 29; 1,231; 3.44 mm). MET.
- Bars 2 and 3: 36 points at 33 places moved; outside the box 0; greatest move 1.419 mm; 13 states read: places split 0,
  turned over 0, newly against their points' normals 0, of area 0: 0. MET.
- Bar 4: 26.3: 538; 1,097 (bar 554; 1,187). 13.3: 2,147; 3,200 (bar 2,209; 3,366). MET.
- Bar 5: mirrored 26.3: 482; 1,210 (bar 482; 1,281): the first AT its bar. Mirrored 13.3: 1,903; 3,337 (bar 1,921; 3,488). MET.
- THE LINE, over 1 mm either way (ours nearer; his nearer; the sums are mine): 26.3: 10,756 (2,065; 8,691) against 10,917;
  13.3: 26,414 (6,629; 19,785) against 26,305: OVER by 109; 26.3 mirrored: 10,164 (1,923; 8,241) against 10,197;
  13.3 mirrored: 25,695 (5,958; 19,737) against 25,302: OVER by 393. MISSED at 13.3, seat and mirrored.
- His seen points over 1 mm: 14,978 (standing 15,223).
Every number reads as the count foretold: count and file do not part on any bar or on the line.

BY WHAT WAS WRITTEN BEFORE THE FILE: the five bars are met; the line as I word it is missed at 13.3; the trial stays on
scratch; the hairline stays NOT MET by name; nothing is named, offered or placed. What the line is to the unit is the lead's.
NOT yet read on the file: the file's own bars by the reader, the other parts by part, the fit, px over 8, the unit rows and
the page's rows on both drawers. They are read next, one job at a time; nothing is placed by any of them.

## 5:32 AM MT, Dec 11: step 4 on the scratch file: the file's own bars and the parts by part (job 1243 worded; forecast BEFORE the read)
A read of two files that stand (the standing rough and the scratch rough cc88b043) by readers as they stand, and one new tool
that lists the values that differ between the two heads of a by-part report (it reads reports alone). Nothing is written but
reports; nothing named, offered or placed.
Forecast: the file's own counts 11,891 triangles, 6,677 points, 4 draws, 3,550,244 B, as standing: met. By part: STATED on
7:31 PM's page, 36 points move, 8 at the temples and 28 above the brows; which parts' boxes hold them I have NOT counted, so
I forecast no part by name; I forecast that values of more than one part differ and that the mouth's, the eyes' and the
nose's do not. If a value of those three differs the forecast is missed and is said so.

## 5:41 AM MT, Dec 11: step 4 is read: TWO LINES OF MY FORECAST MISSED (job 1243, 121 s, disk low 2,713 MB free); then B6186
MISSES FIRST.
1. The counts I wrote as "the file's own" (11,891 triangles, 6,677 points) are the HEAD DRAW's alone. The file's, MEASURED by
   the tool: 13,951 triangles, 7,765 points, 4 draws, 3,550,244 B (head 11,891 and 6,677; mouth 1,628 and 868; each eyeball
   216 and 110), the same on the standing rough and on the scratch file; over a bar: none (bars 14,000; 8,000; 4). The bars
   read met as foretold; the numbers were mine and wrong, here and where this page says "the counts stay 11,891 triangles,
   6,677 points, 4 draws" (two places above). Not reworded there; corrected here.
2. "The eyes' values do not differ": MISSED. In his points to ours (brandons_file_against_a_head_by_part.py) 7 values of the
   part lids differ (nearest on eyeball_L 1,301 -> 1,299; on eyeball_R 1,245 -> 1,246; on head 9,553 -> 9,554; over 3 mm
   17 -> 16; median 0.27 -> 0.28 mm; over 1 mm on eyeball_L 149 -> 148, on eyeball_R 15 -> 16), and 8 of the ears' three
   boxes (ears over 1 mm 21,064 -> 21,057, over 3 mm 6,138 -> 6,142). The rule moves rows inside the hairline box alone
   (y >= 70 mm); the lids' box ends at y 12 and the ears' at y 25. WHY values of those two parts differ is UNKNOWN. My guess,
   STATED and not counted: the reader takes the triangles touching the 6 nearest ROWS, rows that stand twice at one place tie,
   and which of them the tree answers can change when any row of the file moves. A tool that counts it is written and NOT
   run (it would be a second job on the closed file); it is in no commit.
What held: values of more than one part differ; the nose's and the lips' differ in none (nor the brows', nor the chin's).
MEASURED, the part hairline: his points to ours over 1 mm 15,807 -> 15,629, over 3 mm 317 -> 298, p95 1.51 -> 1.48 mm; our
points to his: 168 -> 169 points, median 0.41 -> 0.44 mm, p95 1.23 -> 1.19 mm, over 1 mm 18 -> 17. Our points seen from the
front 3,179 -> 3,180. Records: qh4/qh6_files_counts_against_the_files_bars.json, qh4/qh6_head_against_brandons_file_by_part.json,
qh4/qh6_brandons_file_against_a_head_by_part.json, qh4/qh6_values_that_differ_by_part.json; the job's log beside its file.

B6186 (5:37 AM MT, read after job 1243 had ended at 5:34:57 AM): the line stands as worded; by it THE QH6 TRIAL IS CLOSED
NOT MET; the file stays on scratch, in no commit, laid nowhere; the hairline stays NOT MET by name; times 0.25 is not built.
"On the QH6 file one more job at most: the parts by part": job 1243 was that job. It reads POINTS by part, not seat px; by the
line's own wording all of the 109 and the 393 px lie in the hairline box. Which of the 8 places carries them it does not
say. No further job reads the QH6 file: not the fit, not the rows.

## 5:41 AM MT, Dec 11: B6186 (5): rules on the 8 places, a factor for each place: WORDS AND A FORECAST BEFORE THE COUNT (job 1244)
In memory and on paper alone; no file, no build. The 8 places (the standing rough's head draw; x to his left, mm): his right
of the middle line (x < 0): 2509 (-6.9, 80.2), 3909 (-81.2, 73.0), 4124 (-23.7, 79.6), 4134 (-19.5, 105.8), 4179 (-17.6,
88.2), 4222 (-7.0, 99.7); his left (x > 0): 2550 (9.5, 85.8), 4247 (2.8, 91.7). Seven stand above the brows within 24 mm of
the middle line; one (3909) at his right temple. A rule here: QH4's float32 record with each named place's move times its
own factor, held as float32, counted by a COPY of the tool of jobs 1234 and 1241 with two changes (a factor for each place;
one report). 14 rules in one job: all at 0.5 (the check on itself: it must read QH6's counts); all at 0; each ONE place at 0
with the rest at 0.5 (8 rules; QH6's count less such a rule's is what that place carries of the 109 and the 393, by
subtraction); by side: right 0.25 left 0.5; right 0.5 left 0.25; right 0 left 0.5; right 0.5 left 0.
Forecast:
- all at 0.5: 10,756; 26,414; 10,164; 25,695; no bar red; bar 1: 0; 737; 2.81 mm. If not, the tool is wrong and nothing
  of the job is used.
- all at 0: the line met on all four (by a straight line through the four counted factors, mine: near 10,620; 25,830;
  9,990; 25,080); bar 1 RED (the greatest read 2.99 mm at 0.25, against 3.00).
- no ONE place at 0 meets the line on all four reads.
- of the 14 rules none meets the line on all four reads with no bar red.
A second job may follow with factors chosen from this one's counts, its words first.

## 5:54 AM MT, Dec 11: B6186 (5), the first count is read: ONE RED I DID NOT FORECAST (job 1244, 626 s, disk low 2,712 MB free)
MEASURED as counts in memory from commit 33b8c346c with 0 files differing (report
qh4/hairline_the_8_places_a_factor_each_against_the_line_and_the_five_bars.job_1244.json; the log beside the job file).
MISS FIRST: all 8 at 0 reads red on bar 5 as well as on bar 1 (the mirrored 26.3 cell of ours nearer over 3 mm, 485 against
482); I foretold bar 1 alone. The check on itself held: all at 0.5 reads QH6's counts. Standing line: 10,917; 26,305;
10,197; 25,302. THE LINE at 26.3; 13.3; 26.3 mirrored; 13.3 mirrored; then the reads over standing; the bars red by count;
bar 1's greatest:

| rule | the line | over standing at | bars red | bar 1 greatest |
|---|---|---|---|---|
| all at 0.5 (QH6) | 10,756; 26,414; 10,164; 25,695 | 13.3; 13.3 mirrored | none | 2.81 mm |
| all at 0 | 10,635; 25,868; 10,018; 25,183 | none | 1, 5 | 3.24 mm (4 over 3 mm) |
| 2509 at 0, the rest 0.5 | 10,748; 26,360; 10,145; 25,617 | 13.3; 13.3 mirrored | none | 2.81 mm |
| 2550 at 0 | 10,735; 26,295; 10,153; 25,642 | 13.3 mirrored | 1 | 3.10 mm (2 over) |
| 3909 at 0 | 10,754; 26,401; 10,154; 25,655 | 13.3; 13.3 mirrored | none | 2.81 mm |
| 4124 at 0 | 10,747; 26,374; 10,146; 25,634 | 13.3; 13.3 mirrored | none | 2.81 mm |
| 4134 at 0 | 10,755; 26,393; 10,160; 25,655 | 13.3; 13.3 mirrored | none | 2.81 mm |
| 4179 at 0 | 10,715; 26,278; 10,108; 25,518 | 13.3 mirrored | 1, 5 | 3.20 mm (1 over) |
| 4222 at 0 | 10,718; 26,282; 10,127; 25,597 | 13.3 mirrored | 5 | 2.81 mm |
| 4247 at 0 | 10,760; 26,411; 10,170; 25,729 | 13.3; 13.3 mirrored | none | 2.81 mm |
| right 0.25, left 0.5 | 10,704; 26,187; 10,079; 25,424 | 13.3 mirrored | none | 2.99 mm |
| right 0.5, left 0.25 | 10,749; 26,363; 10,162; 25,666 | 13.3; 13.3 mirrored | none | 2.82 mm |
| right 0, left 0.5 | 10,651; 25,996; 10,020; 25,192 | none | 1, 5 | 3.24 mm (2 over) |
| right 0.5, left 0 | 10,739; 26,292; 10,159; 25,676 | 13.3 mirrored | 1 | 3.10 mm (2 over) |

My forecast, line by line: all at 0.5 as QH6: HELD. All at 0: the line met on all four: HELD (10,635; 25,868; 10,018;
25,183 against my near 10,620; 25,830; 9,990; 25,080); bar 1 red: HELD; bar 5 red: NOT FORETOLD. No ONE place at 0 meets
the line on all four: HELD. None of the 14 meets the line on all four with no bar red: HELD (the two that meet the line,
all at 0 and right 0 left 0.5, are red on bars 1 and 5).
WHICH PLACE CARRIES THE 109 AND THE 393 (QH6's count less the count with that place at 0; my subtraction; at 13.3, then at
13.3 mirrored): 2509: 54, 78. 2550: 119, 53. 3909: 13, 40. 4124: 40, 61. 4134: 21, 40. 4179: 136, 177. 4222: 132, 98.
4247: 3, and at 13.3 mirrored the count RISES by 34 with it at 0. Summed by me: 518 and 513; all 8 at 0 takes off 546
and 512. So the over px are carried by all of the places but 4247, most by 4179, 4222 and 2550, and those three are the
places whose taking out turns bar 1 or bar 5 red.

## 5:54 AM MT, Dec 11: B6186 (5), the second job: ten rules chosen from those counts: WORDS AND A FORECAST BEFORE THE COUNT (job 1245)
In memory and on paper alone. "The four": 2509, 3909, 4124, 4134 (each at 0 alone turns no bar red). "The three": 4179,
4222, 2550. The rules: x7: the four at 0, the rest at 0.5. x1: the four at 0, the three at 0.25, 4247 at 0.5. x2: as x1,
4247 at 1. x3: as x1, 4247 at 0.75. x4: as x1, 4222 at 0.125. x5: as x2, 4179 at 0.3. x6: the four at 0, 4179 at 0.375,
4222 and 2550 at 0.125, 4247 at 1. x8: the four at 0, the three at 0.375, 4247 at 1. x9: all at 0.5 but 4247 at 1.
x10: as x1, 4222 at 0.
Forecast (by my sums of the table above; the places are not far apart, so a sum can part from a count):
- x7: no bar red; the line over at 13.3 mirrored (near 25,476) and met at 13.3 (near 26,286).
- x1: 13.3 met; 13.3 mirrored within 40 px of standing 25,302, which side I cannot say; bar 1's greatest 2.99 mm or over.
- x9: 13.3 mirrored under QH6's 25,695.
- x10: red on bar 5.
- of the ten, at least one meets the line on all four reads with no bar red. If none does, I say so in one line.

## 6:03 AM MT, Dec 11: B6186 (5), the second count is read: BY COUNT FIVE RULES MEET THE LINE AND THE FIVE BARS (job 1245, 477 s, disk low 2,712 MB free)
MEASURED as counts in memory from commit 42e81d4de with 0 files differing (report
qh4/hairline_the_8_places_a_factor_each_against_the_line_and_the_five_bars.job_1245.json; the log beside the job file). The
record whole (QH4) read no bar red, as its own.
REDS I DID NOT FORETELL, FIRST: x4 reads red on bars 1 and 5 (1 of his points over 3 mm, 3.00 mm; the mirrored 26.3 cell 483
against 482); I made no forecast for x4. x10 reads red on bar 1 as well as on bar 5 (3.01 mm; 483); I foretold bar 5 alone.
Standing line: 10,917; 26,305; 10,197; 25,302.

| rule | the line | over standing at | bars red | bar 1: over 3 mm; over 2 mm; greatest |
|---|---|---|---|---|
| x7 | 10,736; 26,286; 10,113; 25,476 | 13.3 mirrored | none | 0; 751; 2.81 mm |
| x1 | 10,679; 26,044; 10,056; 25,277 | none | none | 0; 765; 2.99 mm |
| x2 | 10,678; 26,032; 10,053; 25,249 | none | none | 0; 742; 2.99 mm |
| x3 | 10,681; 26,046; 10,057; 25,261 | none | none | 0; 754; 2.99 mm |
| x4 | 10,665; 25,996; 10,043; 25,243 | none | 1, 5 | 1; 768; 3.00 mm |
| x5 | 10,686; 26,056; 10,055; 25,260 | none | none | 0; 742; 2.95 mm |
| x6 | 10,673; 26,013; 10,054; 25,263 | none | none | 0; 747; 2.99 mm |
| x8 | 10,710; 26,145; 10,075; 25,327 | 13.3 mirrored | none | 0; 737; 2.87 mm |
| x9 | 10,755; 26,402; 10,161; 25,667 | 13.3; 13.3 mirrored | none | 0; 714; 2.81 mm |
| x10 | 10,645; 25,948; 10,030; 25,206 | none | 1, 5 | 1; 769; 3.01 mm |

My forecast, line by line: x7 no bar red, over at 13.3 mirrored near 25,476, met at 13.3 near 26,286: HELD (25,476 and
26,286). x1: 13.3 met; 13.3 mirrored within 40 px of standing; bar 1's greatest 2.99 mm or over: HELD (25,277, under by
25, my subtraction; 2.99 mm). x9 under QH6 at 13.3 mirrored: HELD (25,667). x10 red on bar 5: HELD, and red on bar 1 too,
NOT foretold. At least one of the ten meets the line on all four with no bar red: HELD: x1, x2, x3, x5, x6.

THE ANSWER TO B6186 (5): by count, YES. Not by side: the places part by which bar their taking out turns red, not by the
side of the middle line they stand on. The rule with the most room on bar 1, WORDED (x5): QH4; then of its 8 carrying
places, 2509, 3909, 4124 and 4134 keep the standing place (times 0); 4179 times 0.3; 4222 and 2550 times 0.25; 4247 keeps
QH4's move (times 1). MEASURED as a count in memory, held as float32: 32 points moved at 29 places; greatest move 1.419 mm,
none over 1.5 mm, none outside the box; 142 triangles with a moved corner, 13 states read: turned over 0, newly against
their points' normals 0, of area 0: 0, places split 0.
- THE LINE: 10,686; 26,056; 10,055; 25,260 against 10,917; 26,305; 10,197; 25,302: under by 231; 249; 142; 42 (my
  subtraction).
- Bar 1: over 3 mm 0; over 2 mm 742 (standing 1,231); greatest 2.95 mm against 3.00.
- Bar 4: 545; 1,089; 2,162; 3,166 against 554; 1,187; 2,209; 3,366. Bar 5: 482; 1,195; 1,909; 3,283 against 482; 1,281;
  1,921; 3,488: the mirrored 26.3 cell of ours nearer stands AT its bar (room 0), as in QH6.
WHAT IT RISKS, said plainly: the factors were CHOSEN FROM COUNTS ON THE SAME FOUR READS the line is read on, so the rule is
fitted to its own line; its room is small (42 px of 25,302 at 13.3 mirrored; 0.05 mm on bar 1; 0 px on one cell of bar 5);
the neighbours x4 and x10, one factor apart, read red on bars 1 and 5. For QH6 the count and the written file did not
part; whether they part here is UNKNOWN. What a reader sees at 1x is UNKNOWN. It is a count, not a file. The ONE build is
spent; NO build comes of this without the lead's word. Nothing is named, offered or placed.

## 6:17 AM MT, Dec 11: x5 on two reads it was not chosen on: WORDS AND A FORECAST BEFORE THE COUNT (job 1247; on paper alone)
The risk I named for x5: its factors were chosen from counts on the line's own four reads. A check on paper: the same count
(seat px over 1 mm either way in the hairline box, beside standing) for x5, x2 and QH6 on two reads none of them was
chosen on: the seat's record o2S.film.open with its camera's fovDeg alone set to 18.6 and to 37.2 (copies made by the job on
/dev/shm; no still was drawn at them), and each mirrored. THESE READS ARE NOT THE LINE'S AND ARE IN NO BAR; the tool will
print "bars red" by them for cells over 3 mm: those are not the hairline's bars and are not read as such. No file, no build.
Forecast: x5 reads not over standing on each of the four (18.6; 37.2; each mirrored). x2 the same. QH6: no forecast.
If x5 reads over standing on one, I say it first: the rule then meets the line on its own four reads alone.

## 6:22 AM MT, Dec 11: job 1247 read (245 s; disk 2,711 MB before and after): the forecast held, and the check tells little
SAID FIRST: QH6 (all at 0.5), which MISSED the line at 13.3, also reads NOT over standing on these two reads. So these two
reads do not tell QH6 from x5; holding on them is weak witness for x5. The two records are copies with fovDeg alone changed;
no still was drawn at them. They are not the line's and are in no bar.
MEASURED (qh4/hairline_x5_on_two_reads_it_was_not_chosen_on.job_1247.json), seat px over 1 mm either way in the hairline box,
reads 18.6; 37.2; 18.6 mirrored; 37.2 mirrored:
- standing: 22,217; 5,271; 20,684; 4,905
- x5: 21,736; 5,151; 20,431; 4,829 (under by 481; 120; 253; 76, my subtraction)
- x2: 21,726; 5,148; 20,426; 4,827 (under by 491; 123; 258; 78, my subtraction)
- QH6: 21,917; 5,206; 20,624; 4,879 (under by 300; 65; 60; 26, my subtraction)
Bar 1 by count as in job 1245: x5 0 over 3 mm, 742 over 2 mm, 2.95 mm.
STATED, not counted: the line's miss by QH6 lies at 13.3 alone of the six fovs read (26.3 and these two do not show it); 13.3
is the one read where part of the box is out of the picture (26,305 px at 13.3 is less than the square of the fovs asks beside
10,917 at 26.3). No other seat stands in a record on this machine (o1S and o2S hold the same place and aim).
x5 stays a count; no build without the lead's word (B6186 (5)).

## 7:08 AM MT, Dec 11: B6233 (1): THE ONE BUILD JOB BY x5: WORDS, BARS AND FORECAST BEFORE THE FILE (job 1255; on scratch; named to no one)
B6233 (1), the lead, 6:54 AM MT: "yes, one build job of the rough hairline by x5, on scratch in shared memory, words, bars and
forecast pushed first. The file is named to no one and offered to no one; after it, your list's rows on it one at a time,
reds by name." This section is pushed before the job. No bar is moved; the five bars are those of 4:12 AM, Dec 10; the line
is the line of 5:27 AM as worded (B6186: it stands as worded): one px over standing in any of the four reads is a miss.

THE RULE x5, WORDED (as at 6:03 AM): QH4; of its 8 carrying places 2509, 3909, 4124 and 4134 keep the standing place (times
0); 4179 times 0.3; 4222 and 2550 times 0.25; 4247 keeps QH4's move (times 1); every other point keeps QH4's place.
THE WRITE (job 1255): the record of x5's places is made by the record maker as it stands, in three steps from QH4's float32
record (none of the 8 points shares its place with another row: read now on the standing rough); the writer as it stands
puts them into a scratch copy of the standing rough, /dev/shm/t/x5.rough.glb; then the file reader of the five bars reads it.

FORECAST for the written file, by the count in memory of job 1245. STATED: a count is not a file.
| bar | the bar | forecast for the file | reads |
|---|---|---|---|
| 1 his seen points over 3 mm; over 2 mm; the greatest | 0; not more than 1,231; not over 3.00 mm | 0; 742; 2.95 mm | met |
| 2 turned over; newly against normals; of area 0; places split | 0; 0; 0; 0 | 0; 0; 0; 0 | met |
| 3 points moved outside the box; the greatest move | 0; not over 1.50 mm | 0 of 32 at 29 places; 1.419 mm | met |
| 4 seat 26.3, then 13.3: ours nearer; his nearer over 3 mm | 554; 1,187; then 2,209; 3,366 | 545; 1,089; then 2,162; 3,166 | met |
| 5 mirrored 26.3, then 13.3: ours nearer; his nearer over 3 mm | 482; 1,281; then 1,921; 3,488 | 482; 1,195; then 1,909; 3,283 | met; the first AT its bar, room 0 |
| THE LINE, 26.3; 13.3; 26.3 mirrored; 13.3 mirrored | 10,917; 26,305; 10,197; 25,302 | 10,686; 26,056; 10,055; 25,260 | met; least room 42 px |
The write: 36 rows named in the record, 32 rows whose bytes differ (four keep the standing place); bytes that differ: not
more than 384 (my product 32 x 12), no closer forecast; the accessor's least and greatest stay; 3,550,244 B as standing;
every byte outside the head draw's POSITION rows the same. Triangles with a moved corner 142. His seen points over 1 mm:
under standing's 15,223; I hold no count of it for x5 and forecast no number.
WHERE COUNT AND FILE COULD PART, said before: the count of job 1245 made its float32 places in mm by its own lines; the
record maker makes them in metres from the float32 values. A place could differ by one step of float32 (under 0.00001 mm).
I forecast that every number above reads the same on the file. One cell stands AT its bar with room 0: one px more there
(483) is bar 5 red. A number that parts from the table is said first, as a miss.

HOW IT CLOSES, written before the file:
- a bar of the five red on the file, or the line over standing in one read: NOT MET; stop; the file stays on scratch; say
  where count and file part (B6022 (6)); no second write.
- the five bars met and the line met: the file stays on scratch, named and offered to no one; then my list's rows on it one
  at a time, reds by name: (a) the file's own bars and the parts by part; (b) the fit; (c) px over 8 on both drawers;
  (d) the unit rows; (e) the page's rows on both drawers. Nothing is placed by any of them. A read on a scratch file calls
  nothing MET for the unit and places nothing.
Forecast for (a), from what QH6 showed (job 1243): 13,951 triangles, 7,765 points, 4 draws, 3,550,244 B; values of the
hairline differ; the nose's, lips', brows' and chin's differ in none; the lids' and the ears' MAY differ by the reader's
ties though no row moves there (the weakness of B6221 (1)): no number forecast for them.
WHAT IT RISKS, as said at 6:03 and 6:22 AM: the factors were chosen from counts on the line's own four reads; the check on
two further reads tells little. What a reader sees at 1x: UNKNOWN. Cost: about 155 s (job 1242's), about 4 MB on /dev/shm,
0 MB on /.

## 7:14 AM MT, Dec 11: THE BUILD JOB BY x5 IS READ: five bars MET and the line MET on the scratch file, as the count foretold (job 1255, 156 s, disk 2,710 MB before and after)
MEASURED from commit f986d2748 with 0 files differing (qh4/hairline_bars_on_the_written_file_x5_a8b7eb27.json,
qh4/x5.rough.written_a8b7eb27.json, qh4/hairline_x5_float32.json and the job's log). The file: /dev/shm/t/x5.rough.glb, sha256
a8b7eb27b0ff42ffec49d5959cb988d9a19e97e626cf486dd21918ca9e32884a, 3,550,244 B as the standing rough. It is in no commit, laid
nowhere, named to no one but the lead, offered to no one.
MISSES AND REDS FIRST: none on the five bars or the line. One thing I say beside the line, no part of it: at 13.3 the px
where OURS stands nearer by over 1 mm read 6,525 against standing 6,500 (25 more, my subtraction); the sum is under.
- The write: 36 rows named, 32 rows and 265 bytes differ (forecast: 32; not more than 384); every byte outside the head
  draw's POSITION rows the same; the JSON part the same; the accessor's least and greatest stay. Indices, normals, shapes and
  every other draw's places the same in both files.
- Bar 1: his seen points over 3 mm 0; over 2 mm 742; the greatest 2.95 mm (standing 29; 1,231; 3.44 mm). MET.
- Bars 2 and 3: 32 points at 29 places moved; outside the box 0; greatest move 1.419 mm (unrounded 1.419107 mm; bar 1.50);
  142 triangles with a moved corner; 13 states read: places split 0, turned over 0, newly against their points' normals 0,
  of area 0: 0. MET.
- Bar 4: 26.3: 545; 1,089 (bar 554; 1,187). 13.3: 2,162; 3,166 (bar 2,209; 3,366). MET.
- Bar 5: mirrored 26.3: 482; 1,195 (bar 482; 1,281): the first AT its bar, room 0. Mirrored 13.3: 1,909; 3,283 (bar
  1,921; 3,488). MET.
- THE LINE, over 1 mm either way (ours nearer; his nearer; the sums are mine): 26.3: 10,686 (2,055; 8,631) against 10,917;
  13.3: 26,056 (6,525; 19,531) against 26,305; 26.3 mirrored: 10,055 (1,901; 8,154) against 10,197; 13.3 mirrored: 25,260
  (5,836; 19,424) against 25,302. Under by 231; 249; 142; 42 (my subtraction). MET in each of the four reads.
- His seen points over 1 mm: 14,663 (standing 15,223).
Every number reads as the count of job 1245 foretold: count and file do not part on any bar or on the line.
BY WHAT WAS WRITTEN BEFORE THE FILE: the five bars and the line are met ON THE SCRATCH FILE. That calls nothing MET for the
unit and places nothing (B6096 (3)); the hairline stays NOT MET by name. The risks stand as written: the rule is fitted to
the line's own four reads; room 0 on one cell of bar 5; 42 px on the line; what a reader sees at 1x UNKNOWN.
NOT yet read on the file, next, one job at a time, reds by name: (a) the file's own bars and the parts by part (job 1257,
the job file of 1243 with the names changed; forecast above); (b) the fit; (c) px over 8 on both drawers; (d) the unit rows;
(e) the page's rows on both drawers.

## 7:20 AM MT, Dec 11: row (a) on the x5 scratch file is read (job 1257, 123 s, disk 2,709 MB before and after); then WORDS AND A FORECAST for the fit and the gate (jobs 1258, 1259)
MEASURED from commit 788815c74 with 0 files differing (qh4/x5_files_counts_against_the_files_bars.json,
qh4/x5_head_against_brandons_file_by_part.json, qh4/x5_brandons_file_against_a_head_by_part.json,
qh4/x5_values_that_differ_by_part.json; the job's log). A read on a scratch file: it calls nothing MET and places nothing.
MISSES AND REDS FIRST: none against the forecast written before the file.
- The file's own bars: 13,951 triangles, 7,765 points, 4 draws, 3,550,244 B, as the standing rough; over a bar: none
  (bars 14,000; 8,000; 4).
- Our points to his nearest point: 5 values differ, 4 of the hairline (points 168 -> 169; over 1 mm 18 -> 16; p95 1.23 ->
  1.19 mm) and our points seen from the front 3,179 -> 3,180. No other part's value differs.
- His points to our triangles (the sent reader, sixRows): 20 values differ: hairline 5 (over 1 mm 15,807 -> 15,313; over
  3 mm 317 -> 305; p95 1.51 -> 1.46 mm), lids 7, the ears' three boxes 8. The nose's, lips', brows' and chin's: none.
- THE LIDS' AND THE EARS' VALUES that differ are the SAME values that differed on QH6 (lids over 3 mm 17 -> 16; ears over
  1 mm 21,064 -> 21,057, over 3 mm 6,138 -> 6,142; earHisRight 10,525 -> 10,517 and 3,358 -> 3,362), though x5 moves other
  rows than QH6 and none in those boxes. Foretold as "may differ by the reader's ties". Job 1254 MEASURED that this reader
  reads other numbers for one head when its rows stand in another order (18 values, in lids, ears and hairline). Whether
  THESE 15 values come of the ties is still STATED, not counted: the count is the second reader on the two files (by its
  stable rule the lids' and the ears' values should not differ at all); about 663 s a file; not run yet.

NEXT, each a job of its own, pushed before it runs:
JOB 1258, row (b), THE FIT: the join's fit (0743e0b4, /tmp/w/j3) on the x5 scratch rough, as job 1200 fitted the standing
pair; the fit report's lines beside the standing rough's; the fitted files' own counts; the bytes that differ between the
two fitted files. No browser. FORECAST: the fit runs; of the report's lines none differs but those named apart (in,
inSha256, after.bytes if the bytes differ); the fitted x5 rough is 3,489,212 B as the standing fitted rough (6d6ee6fb);
its counts are the standing fitted rough's and over no bar; 265 bytes differ between the two fitted files (the fit moves
no row of the hairline). Cost: about 60 s; under 8 MB on /dev/shm; 0 MB on /.
JOB 1259, THE GATE on 0743e0b4 in /tmp/w/j3 with the fitted x5 rough beside the standing film fitted: tsc and the join's
seven test files, unchanged, no test skipped or given more time; its rows beside the rows of the same gate on the standing
pair fitted the same way (g6s, job 1202, 9:36 PM, Dec 10). FORECAST: tsc exit 0; 0 rows whose word differs; the rows red
on the standing pair (3 of pipeline.mouth.bytes, 1 of scene.men.holds) red here too with the same message, or, if a message
holds a number of the rough file, I say which. A row red here and not on the standing pair stops the trial (B4920).
Cost: about 444 s (job 1201's); disk: no fall forecast (jobs 1201, 1202 read 2,742 -> 2,741 MB).
AFTER THEM, not yet worded: (c) eight stills from the seat at rest, gl and ss, 26.3 and 13.3, the standing rough and x5,
and the px over 8 between them (about 720 s by job 1230's 90 s a still); (d), (e) the folder's rows by value in a private
copy, chain by chain (hours; the rough chains 2, 3, 5 took 230, 179 and 465 s; chain 8 took 1,186 s).

## 7:32 AM MT, Dec 11: the fit (job 1258, 7 s) and the gate (job 1259, 437 s) are READ. MY FORECAST IS MISSED on four lines
MEASURED from commit 99b4a9953 with 0 files differing; disk 2,709 MB before and after each (2,700 MB seen once during the
gate). Records: qh4/x5_fit_lines_that_differ_rough.json, qh4/x5_fitted_files_counts_against_the_files_bars.json,
qh4/gate_rows_x5_scratch_rough_beside_standing_on_0743e0b4.json, qh4/gates_on_trial_x5t_in_j3.log.txt, the two jobs' logs.
A read on a scratch file: it calls nothing MET and places nothing.
MISSES AND REDS FIRST (both mailed at once, 7:21 and 7:28 AM):
1. THE FIT, "over no bar": MISSED. The fitted rough draws 5 against a bar of 4: on the fitted x5 (1a3f4fea) AND on the
   standing fitted rough (6d6ee6fb), the same value. It is the red of 6:10 AM Dec 10 (NOT_MET.md: the head's group on the
   joined line draws 5 against a share of 4, the teeth's draw). I did not read my own page before I wrote the forecast.
2. THE GATE, "0 rows whose word differs": MISSED. 2 rows passed on the standing pair and failed here, and 1 row red on both
   reads another message. EACH IS RED BY RECORD (B4920's word): the tree at 0743e0b4 holds records of the standing fitted
   rough's sha256 6d6ee6fb, and any other rough byte reddens them. BY VALUE two are UNKNOWN; one has no value:
   a. tests/pipeline.mouth.bytes.test.ts, "donnie rough: built again from the head pair of 9deed3b5, the sha256 is the
      record's and the landed file's": "donnie's landed rough file is what his fit builds: expected 6d6ee6fb to be
      1a3f4fea". It reads which file is landed; a sha256 has no value beside it. Red for every trial rough until landed.
   b. pipeline/heads/donnie/tripo/rough_mouth_on_the_join.test.mjs, the dark line above the tooth tops: "no reading of
      this line's rough head file (sha256 1a3f4fea) in line_above_the_tooth_tops_on_the_join.json". The row stopped before
      its count: whether the fitted x5 holds not more than 73 columns is UNKNOWN. (The tree's record of 6d6ee6fb: gl 72 of
      167 columns, 178 px; ss 73 of 167, 179 px; drawn in page tree b08c7556.)
   c. tests/scene.men.holds.test.ts, "Donnie: lips.measured.json is what is read from his head and body files now": red on
      the standing pair at "Donnie film" (the laid film 2da45963 is not the tree's db9ba1f1), here at "Donnie rough" (the
      loop reads rough first). The record's key "head" is the head file's sha256; whether another key reads another
      value is UNKNOWN from the message ("expected { ...(6) } to deeply equal { ...(6) }").
   I should have foretold all three from the rows' own words. No earlier gate of mine was on a trial ROUGH against this tip.
HELD: the fit's 324 lines: 0 differ (in and inSha256 named apart; after.bytes 3,486,932 on both); fitted 3,489,212 B on
both; 265 bytes differ between the two fitted files; 7,313 points and 12,732 triangles on both. The gate: tsc exit 0; of
49 rows 46 read as on the standing pair (my subtraction: 49 less 2 less 1); the three other rows of pipeline.mouth.bytes
red on both with the same message; j3 left with 0 files differing.
WHAT I WROTE BEFORE THE GATE: "A row red here and not on the standing pair stops the trial (B4920)." Two such rows are red
BY RECORD. The trial stands still on them until b. and c. are read BY VALUE; a. cannot be read by value.

## 7:32 AM MT, Dec 11: WORDS AND A FORECAST for the two rows by value (job 1260), before it runs
A read on the scratch file fitted: nothing is laid in the join's tree, no record of the tree is written, nothing is mended.
(1) THE DARK LINE: four stills in my page tree /tmp/w/j2 by the stills tool (seat; 26.3; 1600 by 900; rough; the laugh's
    peak laughPeakA62f; gl and ss): the standing fitted rough 6d6ee6fb and the fitted x5 1a3f4fea. The folder's reader
    line_above_the_tooth_tops.py, not changed, box 700,515,885,615, on each. The row's floor is 73 columns on each drawer.
    The standing is drawn again because the tree's record was drawn in another page tree (b08c7556): the two heads are
    read side by side in one tree, and my tree's reading of the standing is laid beside the record's 72 and 73.
(2) THE LIPS' MEASURES: the tree's own measureLips by its own --dir, on a folder outside the tree holding the tree's men's
    files with the fitted x5 rough and the fitted standing film (as the gate laid them); each leaf of the record
    (src/scenes/men/lips.measured.json, Donnie, 38 leaves a set) against what is read now. New tool, read-only:
    lips_measured_by_key_of_the_tree_as_it_lies.mts.
FORECAST: (1) the fitted x5 reads the reader's four numbers AS the standing fitted rough drawn in the same tree, on gl and
on ss (the 32 moved points lie at the hairline; the box is at the mouth); the box that holds the px that differ between
the two stills does not meet the row's box. What my tree reads for the standing against the record's 72 and 73: UNKNOWN;
over 73 there would be a red of my tree's drawing beside the record, said at once, and the read of x5 would then be
"as standing in my tree", not "within the row's floor". (2) rough: 1 leaf differs, "head"; other than head 0. Film: 1
leaf, "head" (2da45963 for db9ba1f1); other than head 0. On the tree as it lies: 0 and 0.
Cost: about 380 s (four stills at about 90 s; the lips' read 3 s a run); 0 MB on /; under 12 MB on /dev/shm.

## 7:34 AM MT, Dec 11: the two rows BY VALUE are read (job 1260, 81 s; disk 2,706 MB before and after)
MEASURED from commit 3d39c3c02 with 0 files differing; records qh4/x5_by_value.*.json and the job's log. A read on the
scratch file fitted: it calls nothing MET and places nothing; nothing was laid in the join's tree (j3: 0 files differing).
MISSES FIRST: the cost. I wrote about 380 s; it took 81 s (a rough still drew in 12 to 24 s, not 90). No other line missed.
- THE DARK LINE above the tooth tops, the laugh's peak, 26.3, box 700,515,885,615, the row's floor 73 columns:
  | head, fitted | gl: columns with a line of 167, dark px | ss: columns with a line of 167, dark px |
  |---|---|---|
  | the tree's record of 6d6ee6fb (page tree b08c7556) | 72, 178 | 73, 179 |
  | standing 6d6ee6fb drawn in my tree /tmp/w/j2 | 72, 178 | 73, 179 |
  | x5 scratch 1a3f4fea drawn in my tree | 72, 178 | 73, 179 |
  The columns' x are the same list for both heads on each drawer; columns whose first tooth-like px is not the top 96 (gl)
  and 95 (ss) for both. BY VALUE the fitted x5 reads as the standing fitted rough, at the row's floor on ss (73 of 73).
  The row itself stays red by record for any rough but 6d6ee6fb until its record is written for a landed file.
- THE PX THAT DIFFER between the two fitted files' stills at the laugh's peak (26.3): gl 6,144 px, 917 by over 8 of 255,
  greatest 251; ss 5,939 px, 930 by over 8, greatest 252; ONE box holds them: 266 by 164 px from 688,150 (gl), 267 by 165
  (ss): rows 150 to 314, above the row's box (rows 515 to 615), which they do not meet. This is the hairline in a drawing
  for the first time: SOME HUNDREDS OF PX DIFFER BY OVER 8 and the greatest difference is near the whole range. Whether a
  reader sees it at 1x is UNKNOWN; no px-over-8 bar is worded for the rough hairline; by B3311 a difference no reader sees
  is not a step, and one a reader does see is not thereby toward Brandon's file. The count's line says toward (px over
  1 mm either way under standing by 231; 249; 142; 42); the drawing says only that the px differ.
- THE LIPS' MEASURES (the tree's measureLips by its --dir; 38 leaves a set): fitted x5 rough: 1 leaf differs from the
  record, "head" (6d6ee6fb -> 1a3f4fea); other than head 0. Fitted standing film: 1 leaf, "head" (db9ba1f1 -> 2da45963);
  other than head 0. The tree as it lies: 0 and 0. BY VALUE the lips' measures read as the record's.
SO: of the gate's three rows red by record, b. and c. read BY VALUE as the standing fitted rough; a. reads which file is
landed and has no value. The trial is not stopped by them. It places nothing and is offered to no one.

## 7:34 AM MT, Dec 11: WORDS AND A FORECAST for row (c), before it runs
(c) EIGHT STILLS AT REST AND TWO DRAWN AGAIN (job 1261): the seat's camera, 1600 by 900, tier rough, my page tree /tmp/w/j2;
the standing rough 0ede6f9a and the x5 scratch rough a8b7eb27, UNFITTED, each on gl and on ss at 26.3 and at 13.3; and the
standing rough drawn a second time at 13.3 on each drawer. THIS READ RUNS WITH THE NECK STEP AND THE JOIN'S FIT LEFT OUT
(B6077 (5)): it is not laid beside a read that ran with them (job 1260's stills are of the fitted files). Then the px that
differ between the two stills of one drawer and angle (two_stills_cropped_alike_at_1x.py, not changed): how many, how many
by over 8 of 255, the box that holds them. NO px-over-8 bar is worded for the rough hairline: the numbers stand against no
bar and call nothing MET. The stills go to no one. Job 1230's old stills are cleared first (B4934; their px records are in
rhf6/stills2/).
FORECAST: the standing drawn twice: 0 px differ on gl and on ss (if not 0, that count is the drawer's own noise and is said
beside every number of that drawer). x5 against standing: more than 0 px differ on each of the four pairs; ONE box holds
them, at the hairline, above the brows (the top of the box above px row 330 at 26.3 and above row 210 at 13.3, b4's brow
boxes' tops; none at the lids, the ears or the mouth); more px at 13.3 than at 26.3. HOW MANY: job 1260 read the two FITTED files at the laugh's peak at 26.3: 6,144 px differ on gl and 5,939 on ss, 917 and 930
by over 8, in a box of 266 by 164 px from 688,150. From that one read, for the unfitted files at rest: at 26.3 between
4,000 and 8,000 px differ and between 600 and 1,300 by over 8, on each drawer; at 13.3 between 16,000 and 32,000 and
between 2,400 and 5,200 (four times the px a place covers). Outside these: a miss, said first.
Cost: between 150 and 900 s (ten stills; job 1260 drew a rough still in 12 to 24 s, job 1230 a film still in about 90 s); 0 MB on /; about 20 MB on /dev/shm, 20 MB freed first.

## 7:39 AM MT, Dec 11: row (c) is READ (job 1261, 164 s; disk 2,706 MB before and after): the hairline in a drawing at rest
THIS READ RAN WITH THE NECK STEP AND THE JOIN'S FIT LEFT OUT (the unfitted files); it is not laid beside a read that ran
with them. MEASURED from commit 9da8cdcce with 0 files differing; records qh4/x5_stills_px_that_differ_*.json,
qh4/x5_rest_gl_26.3_px_with_their_places.json, the job's log. Against no bar; it calls nothing MET and places nothing.
MISSES FIRST: at 13.3 I wrote between 16,000 and 32,000 px and between 2,400 and 5,200 by over 8. MEASURED 11,885 (gl)
and 11,643 (ss); 2,023 and 2,016: under my range on both. The box at 13.3 begins at row 0: the picture's top edge cuts
the hairline at 13.3, so the px there are not four times those at 26.3. I did not look where the hairline lies at 13.3.
| pair, at rest, from the seat | px that differ | by over 8 of 255 | greatest | the box that holds them (x, y, wide, high) |
|---|---|---|---|---|
| standing drawn twice, 13.3, gl | 0 | 0 | 0 | none |
| standing drawn twice, 13.3, ss | 0 | 0 | 0 | none |
| x5 against standing, 26.3, gl | 6,072 | 895 | 252 | 688, 150, 266, 163 |
| x5 against standing, 26.3, ss | 5,841 | 912 | 252 | 688, 150, 266, 163 |
| x5 against standing, 13.3, gl | 11,885 | 2,023 | 252 | 576, 0, 534, 176 |
| x5 against standing, 13.3, ss | 11,643 | 2,016 | 252 | 576, 0, 534, 176 |
At 26.3 on gl: 513 px differ by over 16 and 229 by over 32 (qh4/x5_rest_gl_26.3_px_with_their_places.json).
HELD: the drawer draws one file twice px for px (0 on both drawers); at 26.3 the px are inside my range; ONE box, above
row 330 at 26.3 and above row 210 at 13.3; none at the lids, the ears or the mouth.
WHAT THIS IS, in words: 32 points moved by at most 1.419 mm change some thousands of px, some hundreds by over 8 and over
two hundred by over 32, with a greatest difference near the whole range. That is far more than the film ear's read
(135 px, 21 by over 8, job 1230). A px that differs by 252 is one near black in one still and near the lightest in the
other. NEXT, a light read by a new tool (stills_px_near_black_and_darker_or_lighter_in_a_box.py, in this commit, not yet
run): inside the box, the px that are near black in each still, in one alone, and of the px differing by over 32 how many
are darker and how many lighter in x5. FORECAST for it, from a hand count I made on the stills before the tool was
committed (not a tool's number; the tool's print replaces it): near-black px 26.3 gl standing 4,469, x5 4,507; in x5
alone 125, in standing alone 87; of the 229 over 32, darker in x5 144, lighter 85. If the tool prints other numbers, I
say so first.
The count's bars cannot read this: they read where our front surface lies against his, not what colour a px takes at the
fringe. Whether a reader sees it at 1x is UNKNOWN; a sheet is the lead's word (B6176 (7)).

## 7:39 AM MT, Dec 11: the near-black px inside the box are read (the tool at 7c6f3d32a, 0 files differing; a light read)
MEASURED (qh4/x5_rest_near_black_and_darker_or_lighter.json); the tool prints the numbers of my hand count; no miss.
A is the standing rough, B the x5 scratch rough; at rest, unfitted (the neck step and the fit left out).
| pair | near black in A, in B | in B alone, in A alone | px over 32: all, darker in B, lighter in B |
|---|---|---|---|
| 26.3, gl | 4,469; 4,507 | 125; 87 | 229; 144; 85 |
| 26.3, ss | 4,531; 4,571 | 129; 89 | 227; 143; 84 |
| 13.3, gl | 9,917; 10,004 | 209; 122 | 763; 405; 358 |
| 13.3, ss | 9,984; 10,069 | 216; 131 | 763; 402; 361 |
The px of greatest difference (252): at 933,277 (26.3) the standing is 255,201,174 and x5 is 3,0,1; at 1067,105 (13.3)
the standing is 255,211,187 and x5 is 3,0,1: px near the lightest on the standing, near black on x5.
IN WORDS: both heads hold some thousands of near-black px inside the box (the standing too: they are not made by x5). On
x5 they lie elsewhere by about a hundred px each way at 26.3 and there are MORE of them: by 38 and 40 px at 26.3, by 87
and 85 at 13.3 (my subtractions). Of the px that differ by over 32, more are darker on x5 than lighter. WHAT the
near-black px are (a part of the head with no light on it, or a surface seen from behind) is UNKNOWN: I have not read it.
A RISK NAMED, not a verdict: x5 meets its five bars and the line by count and by value on the file, and yet adds
near-black px at the fringe in a drawing. Row (c) had no bar; it is read, not met. The rough hairline stays NOT MET by
name. x5 stays on scratch, unplaced, offered to no one. Rows (d) and (e) (the folder's rows by value in a private copy,
hours) are NOT begun: I do not spend them on x5 before the lead has this read.

## 8:17 AM MT, Dec 11: WHAT x5's near-black px are, as far as the files say it: WORDS AND FORECAST before job 1267
THIS READ RUNS WITH ITS NECK STEP AND THE JOIN'S FIT LEFT OUT (job 1261's stills are of the unfitted roughs).
Row (c) left this UNKNOWN: "WHAT the near-black px are ... I have not read it". A new read-only tool,
near_black_px_of_a_still_by_the_heads_triangles.py: through the middle of each px of the box a line from the still's camera
(from the still's own record) to the nearest triangle of the head file that the page draws; then for the near-black px:
is there a triangle of the head file at all; which draw; the PAINT at the place met (the base-colour picture's texel);
the normal against the camera and each light's place; whether the head stands between the place and the lamp. And, for the
pair, of the px that differ how many meet a triangle with a moved corner. It does not draw; it knows no cone, strength,
shadow map or tone curve; the eyes' shapes of the page are left out. It judges nothing. A read on a scratch file.
SEEN BEFORE THIS FORECAST, said plainly: I tried the tool on a window of 16 by 12 px (925,270 to 941,282; 26.3, gl):
every near-black px there met the head draw at paint of mean Lum 40 (none near black itself); every px that differed met
a moved triangle (163 of 163); 32 rows' places differ between the two files. The forecast is made knowing that.
FORECAST, each of the four reads (26.3 gl, 26.3 ss, 13.3 gl, 13.3 ss):
a. Of the near-black px of each still at least 90% meet the head draw; of those at least 95% meet paint of Lum under 64;
   0 meet paint that is near black itself. With no triangle of the head file on the line: under 10% of them.
b. The px that are not near black and meet the head: paint of mean Lum over 100.
c. Of the px that differ between the two stills at least 95% meet, in one file or the other, a triangle with a moved corner.
d. Of the px near black on x5 alone (125; 129; 209; 216) at least 80% meet, on x5, paint of Lum under 64; the same px on
   the standing rough meet paint of a greater mean Lum.
e. Rows whose place differs between the files: 32.
f. Cost under 300 s; 0 MB on /; under 1 MB on /dev/shm.
WHAT IT WOULD MEAN, said before the read: if a. to d. hold, the near-black px are the hair's dark paint drawn dark, and
the px that x5 adds are where its moved rows carry that paint over lighter paint. That is a line of the files; whether a
reader sees it at 1x stays UNKNOWN. The rough hairline stays NOT MET by name; x5 stays on scratch, offered to no one.

## 8:34 AM MT, Dec 11: job 1267 READ: what the near-black px are, as far as the files say it (910 s; disk 2,704 MB before and after)
THIS READ RAN WITH ITS NECK STEP AND THE JOIN'S FIT LEFT OUT. MEASURED from commit 07eff382c with 0 files differing
(qh4/x5_rest_near_black_by_the_heads_triangles.{gl,ss}.{26.3,13.3}.json; the job's log holds the tool's whole print). A read on
a scratch file: it calls nothing MET and places nothing. It does not draw; it reads no cone, strength, shadow map or tone curve.
MISSES FIRST:
- f. COST: 910 s; I wrote under 300 s (145 s a read at 26.3, about 310 s a read at 13.3).
- b. "The px that are not near black and meet the head: paint of mean Lum over 100": MISSED at 26.3 (82.2 and 82.1 on gl,
  82.2 and 82.2 on ss); held at 13.3 (111.5; 111.4; 111.5; 111.5). At 26.3 gl the paint of Lum under 64 lies at 25,821 px
  of the standing still that are NOT near black, beside the 4,466 that are. SO MY "WHAT IT WOULD MEAN" DOES NOT HOLD AS
  WRITTEN: dark paint alone does not make a px near black; the light on the place does, and this tool cannot read the light.
HELD:
- a. Every near-black px meets the head draw (no line without a triangle: 0 of them); paint of Lum under 64 at 4,466 of
  4,469 (standing) and 4,504 of 4,507 (x5) at 26.3 gl; 4,529 of 4,531 and 4,569 of 4,571 on ss; 9,892 of 9,917 and 9,979
  of 10,004 at 13.3 gl; 9,960 of 9,984 and 10,045 of 10,069 on ss. Paint near black itself: 0 in every read. Mean Lum of
  the paint there 44.4 (26.3) and 43.7 (13.3) on both heads.
- c. Of the px that differ, those that meet a triangle with a moved corner in one file or the other: 5,963 of 6,072;
  5,732 of 5,841; 11,745 of 11,885; 11,506 of 11,643 (over 98% each, my divisions). NOT explained by this read: 109; 109;
  140; 137 px that differ and meet no moved triangle (of them over 8: 18; 20; 43; 48).
- d. The px near black on x5 alone: 125; 129; 209; 216, each at paint of Lum under 64 on x5 (all of them). The same px on
  the standing rough: Lum under 64 at 112; 115; 129; 134, mean Lum 55.9; 55.8; 83.3; 82.9 against 44.4; 44.3; 43.0; 43.2.
  So at 13; 14; 80; 82 of them (my subtractions) x5 carries dark paint where the standing rough shows lighter paint; at
  the others both files meet dark paint and the px is near black on x5 alone.
- e. Rows whose place differs between the two files: 32.
BESIDE, counted and not forecast: the head stands between the place met and the lamp (the one shadow-casting light of the
record) at 1,806 of 4,469 near-black px and at 6,585 of 37,487 other px of the head (26.3 gl, standing): 40% and 18% by
my divisions. A line of the file's shape, not of the px's colour.
WHAT IS KNOWN NOW AND WHAT IS NOT: the near-black px are on the head draw, at the hair's dark paint (not at black paint,
not the room behind, not the mouth's or the eyes' draws). Why those px of the dark paint are near black and the other
25,821 are not: the light's; UNKNOWN to this tool. x5's 38 more near-black px at 26.3 gl (my subtraction) lie where its
32 moved rows are met. Whether a reader sees it at 1x stays UNKNOWN. The rough hairline stays NOT MET by name.

## 8:40 AM MT, Dec 11: B6272 (1): THE LONG ROWS on the x5 scratch rough: WORDS AND A FORECAST BEFORE THE FIRST RUN (jobs 1268 and after)
EVERY COUNT OF THESE JOBS IS READ WITH THE NECK STEP LEFT OUT (B6077 (5)); none is laid beside a read that ran with it.
B6272 (1), the lead, 8:24 AM MT: "The scratch rough at f99e8c833 goes on, as scratch alone, to your long rows: one process
at a time, forecast written before the first run, row by row with its count and its cost; stop and mail at once on a red
you did not forecast." (3): "Nothing placed, named, offered or laid; no bar moved or reworded; no row skipped or pinned; no
sheet to the clerk before my word; your disk floor as ruled." This section is pushed before the first job is queued.

WHAT RUNS (row (d) of this page: the folder's rows BY VALUE). The routine of the scratch film's read (jobs 1209 to 1229):
a private copy of the folder, /dev/shm/x/fold.x5, holding the x5 scratch rough a8b7eb27 beside the standing film ecafd11e;
ONE chain of the folder's own readers a queue file, by job 1268's file (job 1218's file with the pair, the copy's name
and the fitted files changed, and the words NECK STEP LEFT OUT put before its line of counts; nothing else changed). The
fitted files are the join's fits (0743e0b4): the x5 rough's of job 1258 (1a3f4fea) and the standing film's (2da45963).
After each chain suite_rows.py reads all 362 rows of shapes.test.mjs in the copy beside the standing folder's rows
(rhf6/unit_by_value/standing_folder.rows.json: 190 passed, 169 red by value, 3 unread) and one line says the count; the
chain's cost stands beside it; the record is committed between jobs, never while one runs.
THE ORDER, the rough's chains first, since the rough is the file that differs: 1 (the files alone; makes the copy); 2
rough; 3 page,comp rough; 8 points,stills,read; 4 rough; 9; 5 rough; 6; 7 lids rough. Then the chains the standing film
wants in a copy (2, 3, 4, 5, 6, 7 far eye and lids for film), as far as the tool unread_rows_by_the_chain_that_reads_them
names rows still unread. No row is skipped: a row no chain has yet read stands as UNREAD in each count, not red, not green.
Row (e) (the page's rows on both drawers) is the part of these chains that draws on gl and on ss; it has no job of its own.

FORECAST, from the scratch film's read (which ended 170 passed, 188 red by value, 4 unread) and from u1's and h2's reads:
- F1, the end state: rows 362; passed 170; red by value 188; unread 4.
- F2, the unread 4: the three unread on the standing folder (the rough's point 1457; the hair's fold's texels, two rows)
  and "Donnie's rough head made from Brandon's file ... is the file its json names" (a scratch rough is in no json).
- F3, red by value in the copy and not on the standing folder: the rows of chain 8's read with the neck step left out,
  19 by whole names, 18 by the tool's line, the SAME names as on the scratch film's copy. They are red in every copy of
  mine that ran chain 8 so (the standing rough's included); the lead withdrew that read in B6077 (1). They stand as a read
  withdrawn, not as reds of x5 and not as greens.
- F4: NO OTHER row red by value now and not there. Why I forecast it: the 32 rows that moved lie at the hairline (29
  places, the greatest move 1.419 mm, none outside the box); the rows read the mouth, the lips, the eyes, the lids, the
  nose, the chin, the corners. The rows I name as nearest to the moved places, each forecast to read as on the standing
  folder: "points that share a place at rest stay on one place" (713 sets; passes: bar 2 read 0 places split); "the
  rough head carries the hair's bind T15s8 and the lower lids' rim" (two rows; pass); "the pale rim at the hair's front
  edge, bar by bar" (three), "the pale rim ... before the ear, by the light alone" (one), "the skin beside the hair's
  front edge before the ear: the wedge and the dash" (three): red by value on the standing folder, forecast red here too;
  whether their VALUES differ: UNKNOWN, no number forecast.
- F5: rows red by value there and not now: 0. One would be said as a miss of this forecast and is called nothing else.
- F6, after chain 1 alone (the first run): passed between 95 and 115, unread between 115 and 135 (the scratch film's copy
  read 105 passed, 131 red by value and 126 unread after chains 1, 2 and 3a; I hold no count after chain 1 alone, so the
  range is wide); red by value now and not there: 0.
A RED I DID NOT FORECAST, at which I stop and mail at once: any row red by value in the copy that is neither red by value
on the standing folder nor one of chain 8's 19 names; a chain that exits other than 0; a count line that cannot be read.
COST, by the scratch film's chains: chain 1 about 35 s; 2 rough 223 s; 3 page,comp rough 173 s; 8 1,180 s; 4 about 665 s;
9 49 s; 5 rough 459 s; 6 about 40 s; 7 lids about 1,030 s a draw on ss, six draws, about 6,000 s. The film's chains: 2
about 1,180 s; 3 about 810 s and 1,217 s; 4 665 s; 5 2,120 s; 6 38 s; 7 far eye 730 s; the film's lids 5,977 s.
My sums: the rough's chains without its lids about 2,800 s; with its lids about 8,800 s; the film's without its lids
about 6,800 s more; all of it about 21,600 s (6 hours). Chain 4 on the rough: I hold no cost (the film's is written).
Disk: 0 MB on /; about 490 MB on /dev/shm (the scratch film's set); printed before each browser run; one browser at a
time; no run under 2,000 MB free on /.
A read on a scratch file: it calls nothing MET and places nothing. x5 is named to no one and offered to no one.

## 8:48 AM MT, Dec 11: the long rows, chain 1 READ (job 1268, 45 s; chain 37 s; disk 2,703 MB before and after): F6 MISSED on both ranges
NECK STEP LEFT OUT in every count below (B6077 (5)); laid beside no read that ran with it. MEASURED from commit 132eb96aa
with 0 files differing before and after; records x5/unit_by_value/ (chains.log, x5.rows.after1.vs_folder.json,
fold.x5.made.txt). A read on a scratch file: it calls nothing MET and places nothing.
MISSES FIRST: F6. I wrote passed 95 to 115 and unread 115 to 135 after chain 1. Read: passed 128, unread 151. Both ranges
missed. Where forecast and read part: I took my range from the scratch FILM's copy; there the film was the file with no
reading. Here the film is the standing film and its readings stand in the copy; the rough is the file with none.
- The count after chain 1 (the files alone): rows 362; passed 128 (standing folder 190); red by value 83 (169); unread
  for no reading of this file 151 (3); red now and not there 60; red there and not now 0; red BY VALUE now and not by
  value there 0 (F6's last line held); by value there and not by value now 70 (they are among the unread).
- The 151 unread by their names (my count by the words in each name): 143 hold "rough" and not "film"; 8 hold both; 0
  hold "film" alone. SO the film's chains are not wanted for the count as far as this says it: the cost forecast for them
  (about 6,800 s and the film's lids 5,977 s) falls away unless a later count names a film row unread.
- Cost: 45 s for the job (forecast about 35 s for the chain: 37 s). /dev/shm: the copy.
NEXT, one a queue file: chain 2 rough (job 1269), then 3 page,comp rough, 8, 4 rough, 9, 5 rough, 6, 7 lids rough.

## 8:53 AM MT, Dec 11: the long rows CHAIN BY CHAIN (a line is added after each chain; misses and reds are said in the line)
NECK STEP LEFT OUT in every count of this table (B6077 (5)); laid beside no read that ran with it. Each line MEASURED by
the job's own print (x5/unit_by_value/chains.log; the rows in x5.rows.afterTAG.vs_folder.json). The standing folder reads
190 passed, 169 red by value, 3 unread. "new by value" = red by value now and not by value on the standing folder.
A read on a scratch file: it calls nothing MET and places nothing.
| job, chain | cost of the chain (forecast) | passed | red by value | unread | new by value | said |
|---|---|---|---|---|---|---|
| 1268, 1 the files alone | 37 s (35 s) | 128 | 83 | 151 | 0 | F6's two ranges MISSED (section above) |
| 1269, 2 rough (the mouth's stills) | 227 s (223 s) | 128 | 83 | 151 | 0 | the count stands as after chain 1: this chain draws, chain 3 reads; no miss |
| 1270, 3 page,comp rough | 146 s (173 s) | 129 | 84 | 149 | 0 | MY SET-UP MISSED: the steps "page compose" and "composites" each said exit 1 (the chain said 0): they want the FILM's stills of chain 2 in this copy's scratch (/tmp/rr/s/film.rest.png.record.json, film.laugh.png.record.json: not there). I took the scratch film's words for the rough (page,comp) and its order; there the film's chains had run first. What I wrote at chain 1 (the film's chains are not wanted) is WRONG for these two steps. One row more reads as passed, one more as red by value and on the standing folder too. MENDED BY ORDER ALONE, no tool changed: 3 pf,rows,eyes,chinband,px rough (job 1277); 2 film (1279); 3 page,comp film (1280); 3 box rough (1278); then 8, 4, 9, 5, 6, the lids |
| 1277, 3 pf,rows,eyes,chinband,px rough | 128 s (no forecast; the film's took 810 s with page and comp) | 134 | 97 | 131 | 0 | every step said exit 0; no miss |
| 1279, 2 film (the standing film's mouth stills, for the compose steps) | 1,180 s (about 1,180 s) | 134 | 97 | 131 | 0 | the count stands: this chain draws; 26 stills in the copy's scratch now; no miss |

## 9:19 AM MT, Dec 11: B6299 (4): the standing folder's reds beside the copy's, BY WHOLE NAMES and by kind, after chain 2 film
NECK STEP LEFT OUT in the copy's counts (B6077 (5)). MEASURED by the new reader
rows_of_a_copy_beside_the_standing_folders_by_whole_names_and_by_kind.py, committed (02efece04) before it ran, 0 files
differing; record x5/unit_by_value/x5_after2f_beside_the_standing_folder_by_whole_names_and_by_kind.json.
A WEAKNESS OF MY JOB FILE'S LINE, found now and said first: the line that job 1268's file prints (as job 1218's did) cuts
each name at 200 characters before it compares; the standing folder's 169 names red by value fall to 151 names so. Its
"by value there, not by value now 57" is a count of cut names; by whole names it is 72. Its "by value now, not by value
there 0" reads 0 by whole names too (checked for each chain so far by this reader's print). The job file is not changed
(a tool behind sent numbers); from now on the reader by whole names is run after each chain and its count is the one said.
After chains 1, 2 rough, 3 rough (the compose steps not yet) and 2 film, of 362 rows by whole names:
| on the standing folder | red by value now | unread now | passed now |
|---|---|---|---|
| red by value, 169 | 97 (film 66, rough 31) | 72 (rough 67, both tiers in the name 5) | 0 |
| passed, 190 | 0 | 56 (rough 53, both 3) | 134 (film 101, rough 25, both 6, neither 2) |
| unread, 3 | 0 | 3 (rough) | 0 |
- RED ON THE STANDING FOLDER AND NOT RED NOW: 72, EVERY ONE OF THEM UNREAD (a rough reading no chain has yet made in the
  copy); passed now: 0. So far the scratch has turned no red row green and no green row red.
- The 72 by kind (29 kinds): the chin on the page 14; the lids at the laugh's peak 8; the chin at a spoken frame 6; the
  lids from the seat upright 3; the pale rim at the hair's front edge, bar by bar 3; the skin beside the hair's front edge
  before the ear (wedge and dash) 3; twelve kinds with 2 each; eleven kinds with 1 each (the record names each).
- The 97 red on both (35 kinds): the film's 66 read the standing film's own records in the copy; the rough's 31 are read
  on x5. Whether a VALUE of those 31 differs from the standing rough's: not yet laid side by side; UNKNOWN till then.
| 1280, 3 page,comp film | 481 s (about 480 s by the film's page step; no forecast written) | 145 | 109 | 108 | 0 | page compose and composites each said exit 0 now (both tiers' stills stand in the copy's scratch); no miss |

## 9:29 AM MT, Dec 11: by whole names after chain 3 page,comp film (B6313 (2): the kinds each chain reads)
NECK STEP LEFT OUT in the copy's counts. MEASURED by the reader by whole names at b6091cbe0, 0 files differing; record
x5/unit_by_value/x5_after3f_beside_the_standing_folder_by_whole_names_and_by_kind.json.
A WORD OF MINE TO MEND FIRST: in the section before this I wrote that the job's 0 "reads 0 by whole names too (checked for
each chain so far by this reader's print)". The reader by whole names had read the reports after chain 3's rough steps
(before it was committed) and after chain 2 film; not those after chains 1, 2 rough and 3 page,comp rough.
- Of 169 red by value on the standing folder: 109 red by value now (film 66, rough 43); 60 unread now (rough 55, both
  5); passed now 0. Of 190 passed there: 145 passed now; 45 unread now; red by value now 0. Unread there and now: 3.
- READ BY THIS CHAIN (the compose steps), 12 of the 72, EACH RED BY VALUE NOW AS THERE: the lower lip is redder than the
  skin under it 2; the lower lip's top rim 1; the mustache's colour 2; the mustache's ends and thickness 1; the skin shaded
  by the moved surface's normal 2; the upper lip lit at the mouth's middle 2 and beside it 2. And 11 rows passed there
  that were unread now pass (my subtraction: 56 less 45).
- STATED, a limit of "red by value" as suite_rows.py sorts it: four rough rows (the chin at the laugh's peak by reader
  ty8's rules) are red there by their bars (0.613 against 0.552; 0.235 against 0.52) and red in the copy at an earlier
  line of the row, "expected 27 to be +0": the reading made inside the copy's view says 27 files differ from the commit.
  That is red by the record's own words, not by a value of the head. The values of every record of the copy are laid
  beside the folder's leaf by leaf (records_of_a_copy_beside_the_folders.py) when the chains are whole.
| 1278, 3 box rough (9:29 to 9:36 AM; after the table above, a later line of it) | 407 s (forecast about 1,217 s by the film's 3b) | 149 | 114 | 99 | 0 by cut names | NECK STEP LEFT OUT; the six box steps and box rows exit 0 |

## Chain 3 box rough (job 1278) by whole names and by kind (9:37 AM MT, Dec 11); NECK STEP LEFT OUT

A read on a scratch file: nothing MET, nothing placed. Records: x5/unit_by_value/x5_after3x_beside_the_standing_folder_by_whole_names_and_by_kind.json
and x5/unit_by_value/x5_kinds_read_by_chain_3_box_rough.json (the new reader kinds_a_chain_read_between_two_reads_by_kind.py, committed at
a9462bf3b before it ran).
- MISS of my forecast of the cost: 407 s against about 1,217 s by the film's 3b (the rough's six box draws are shorter).
- By whole names, of the 169 red by value on the standing folder: 114 red by value now (film 66, rough 48), 55 unread now (rough 50,
  both 5), 0 passed now. Of the 190 passed there: 149 passed now, 41 unread now. Red by value now and not there: 0.
- THE 9 ROWS THIS CHAIN READ, each as on the standing folder: mouth corners on the page, no row of the head file drawn over its own
  skin beside the opening (B2488 (3)): 2 red by value; open mouth on the page, no black piece beside the opening and no skin-coloured
  row from deep under: 3 passed, 1 red by value; open mouth on the page, no skin drawn inside the opening (B2686 (3)): 1 passed, 2 red.
- The step `neck` of chain 8 is the step left out; what it is and what it leaves open: B6313_ASKS_ANSWERED_ON_PAPER_BY_FILE.md.
| 1271, 8 points,stills,read (9:37 to 9:57 AM; a later line of the table CHAIN BY CHAIN) | 1,186 s (forecast about 1,180 s) | 139 | 137 | 86 | 18 by cut names (F3 forecast 18) | NECK STEP LEFT OUT; every step exit 0 |

## Chain 8 points,stills,read (job 1271) by whole names and by kind (9:58 AM MT, Dec 11); NECK STEP LEFT OUT

A read on a scratch file: nothing MET, nothing placed. Records: x5/unit_by_value/x5_after8_beside_the_standing_folder_by_whole_names_and_by_kind.json
and x5/unit_by_value/x5_kinds_read_by_chain_8.json. Cost 1,186 s (forecast about 1,180 s); every step exit 0.
- MISSES: none of the forecast's lines. F3 HELD: red by value now and not on the standing folder: 19 by whole names (18 by names cut
  at 200), and they are the SAME 19 names as on the scratch film's copy at its end (rhf6.rows.after6nj; laid side by side by name: 19
  forecast, 19 now, 0 now and not forecast, 0 forecast and not now). F4 HELD so far: no other. F5 HELD so far: red there and passed now 0.
- THE 19, by kind (each passed on the standing folder, which ran with the neck step; they stand as a read with its neck step left out,
  not as reds of x5 and not laid beside the folder's): the laugh's hold opens under the upper teeth (B4288 (4)) 6; the upper lip's edge
  at sound F1.32 frame 23 (B4220 (2), (4)) 4; the upper lip's foot by the head's own points (B4151 (2)) 4; mouth corners at the laugh's
  hold, no dark px of the mouth's piece (B4220 (5)) 2; the upper lip's edge under the corners' line at the hold (B4096 (1)) 2; mouth
  corners at the page's closed smile (B4383 (1)) 1.
- By whole names, of the 169 red by value on the standing folder: 118 red by value now (film 66, rough 52), 51 unread now (rough 46,
  both 5), 0 passed now. Of the 190 passed there: 139 passed now, 19 red by value now (the 19 above), 32 unread now.
- THE 4 ROWS, RED THERE, THAT THIS CHAIN READ, each red by value as there: the lips' skin beside the mouth corners at the hold stands
  open by no more than 0.6 mm (B4327 (4)) 2; mouth corners at the laugh's hold, no dark px of the mouth's piece (B4220 (5)) 2.
| 1272, 4 rough, the chin (9:58 to 10:00 AM; a later line of the table CHAIN BY CHAIN) | 103 s (the film's took 665 s) | 149 | 159 | 54 | 18 by cut names (chain 8's) | NECK STEP LEFT OUT |

## Chain 4 rough, the chin (job 1272) by whole names and by kind (10:00 AM MT, Dec 11); NECK STEP LEFT OUT

A read on a scratch file: nothing MET, nothing placed. Records: x5/unit_by_value/x5_after4r_beside_the_standing_folder_by_whole_names_and_by_kind.json
and x5/unit_by_value/x5_kinds_read_by_chain_4_rough.json. Cost 103 s (I named the film's 665 s beside it; the rough's own is shorter).
- MISSES: none of the forecast's lines. New by value: the 19 of chain 8, no other (0 now and not forecast). Red there and passed now: 0.
- By whole names, of the 169 red by value on the standing folder: 140 red by value now, 29 unread now, 0 passed now. Of the 190 passed
  there: 149 passed now, 19 red by value now (chain 8's), 22 unread now.
- THE 32 ROWS THIS CHAIN READ, each as on the standing folder: the chin on the page (the body before no px of the chin's skin): 14
  red by value, 2 passed; the chin at a spoken frame (line A6.79's frame 171): 6 red by value, 2 passed; the chin at the spoken frame
  with the jaw open widest (frame 119): 2 red by value, 6 passed.
| 1273, 9 corner,paleline (10:00 to 10:01 AM; a later line of the table CHAIN BY CHAIN) | 55 s (forecast about 49 s) | 150 | 161 | 51 | 18 by cut names (chain 8's) | NECK STEP LEFT OUT |

## Chain 9 corner,paleline (job 1273) by whole names and by kind (10:02 AM MT, Dec 11); NECK STEP LEFT OUT

A read on a scratch file: nothing MET, nothing placed. Records: x5/unit_by_value/x5_after9_beside_the_standing_folder_by_whole_names_and_by_kind.json
and x5/unit_by_value/x5_kinds_read_by_chain_9.json. Cost 55 s (forecast about 49 s); every step exit 0.
- MISSES: none of the forecast's lines. New by value: the 19 of chain 8, no other. Red there and passed now: 0.
- By whole names, of the 169 red by value on the standing folder: 142 red by value now, 27 unread now, 0 passed now. Of the 190 passed
  there: 150 passed now, 19 red by value now (chain 8's), 21 unread now.
- THE 3 ROWS THIS CHAIN READ, each as on the standing folder: the left mouth corner at the widest speech shape, 26.3 from the seat
  (B1838 (5)): 1 red by value, 1 passed; the picture-right corner at the carried hold, no thin pale line (B4516 (3), B4546): 1 red.
| 1274, 5 rough, the eyes' stills (10:02 to 10:10 AM; a later line of the table CHAIN BY CHAIN) | 462 s (forecast about 459 s) | 150 | 161 | 51 | 18 by cut names (chain 8's) | NECK STEP LEFT OUT; stills alone, 20 in e; the count does not move, chain 6 reads them |
| 1275, 6 page,page2,aim,shade rough (10:10 to 10:11 AM; a later line of the table CHAIN BY CHAIN) | 46 s (the scratch film's 6 took 38 s) | 161 | 178 | 23 | 18 by cut names (chain 8's) | NECK STEP LEFT OUT; every step exit 0; the step nose not run yet |

## Chains 5 rough and 6 rough (jobs 1274, 1275) by whole names and by kind (10:13 AM MT, Dec 11); NECK STEP LEFT OUT

A read on a scratch file: nothing MET, nothing placed. Records: x5/unit_by_value/x5_after6r_beside_the_standing_folder_by_whole_names_and_by_kind.json
and x5/unit_by_value/x5_kinds_read_by_chains_5_and_6_rough.json. Cost 462 s and 46 s; every step exit 0; the step nose not run yet.

MISS OF MY FORECAST, FOUND NOW BY THE UNREAD ROWS' OWN WORDS (x5.rows.after6r.vs_folder.json, failedWithNoReadingOfThisFile, 23 rows):
F1 and F2 said the end state holds 4 unread rows. They were taken from the scratch FILM's copy, where the rough was the standing rough
and its records were read from the copy as they lay. With a rough that DIFFERS, 11 more rows want a record that NO chain of my
routine writes:
- 7 rows, red by value on the standing folder, of the skin at the hair's front edge before the ear, AT THE VERY PLACE x5 MOVES: the
  pale rim bar by bar (B2660 (1)) 3, pale_rim_line_by_line_26_3.json; the pale rim by the light alone (B2571 (6)) 1,
  pale_rim_at_the_hairs_foot_26_3.json; the wedge and the dash (B2711 (2)) 3, wedge_and_dash_px_rough.json. F4 named these seven as
  the rows nearest the moved places and forecast them red as there; I did not check that a chain reads them. None does.
- 2 rows, passed there: the rough through the join's mouth fit, 0 px of the body inside the opening on the join's two neck rows
  (neck_px_in_the_mouth_on_the_join.json): the neck step, left out (its tree 01cede1ac is gone from this machine).
- 2 rows, passed there: the rough on the join at the laugh's peak, no px of the dark line above the tooth tops on the head's skin
  (line_px_on_the_join_by_part.json, by line_px_by_part_row.py --tree JOIN_TREE): it wants a tree of the join too.
WHAT I DO: a new chain for the seven rows of the rim, the wedge and the dash (their three tools stand in the folder), its words and
forecast written and committed before it runs. The four rows of the join's tree stay UNREAD BY NAME; I read them on another tree of
the join than the folder's record names only with the lead's word.
- The other 12 unread: the 4 forecast (point 1457; the fold's texels, two; the rough is the file its json names); the nose corner
  (B2150 (4)) 2, by the step nose after chain 5 on the film; the lids 6 (26.3 upright 2; counted px off the edge 3; lower lids at the
  look at his cards 1), by chain 7's lids on the rough. My sum: 7 + 2 + 2 + 4 + 2 + 6 = 23.

HELD: new by value: the 19 of chain 8, no other (0 now and not forecast). Red there and passed now: 0.
- By whole names, of the 169 red by value on the standing folder: 159 red by value now, 10 unread now, 0 passed now. Of the 190 passed
  there: 161 passed now, 19 red by value now (chain 8's), 10 unread now.
- THE 28 ROWS THESE CHAINS READ, each as on the standing folder: lids at the laugh's peak from the seat (B2892 (2), B2902 (1)) 8 red
  by value; lids from the seat at 26.3 upright (B1824) 3 red, 3 passed; the eyes' dark part one whole piece at rest (B2902 (1)) 1
  red, 4 passed; the eyes' forwards on the file and at the held look (B1919 (2) (a)) 2 red; each eyeball's forward within 1 degree
  (B1945, B2174 (2)) 1 red; the round black middle on the page (B1787 (3) (a)) 1 red, 1 passed; the shade under the temple end of the
  picture-right lower lid's roll (B2957 (3)) 1 red; the iris ring by the light's reader (B1721) 1 passed; the iris ring parted
  (B1844 (3)) 1 passed; the lids' edge across the ball at the held look (B1787 (3) (b)) 1 passed. My sums: 17 red, 11 passed.
| 1281, 5 film, the eyes' stills (10:13 to 10:49 AM; a later line of the table CHAIN BY CHAIN) | 2,160 s (forecast about 2,120 s) | 161 | 178 | 23 | 18 by cut names (chain 8's) | NECK STEP LEFT OUT; stills alone, 40 in e; 48 step lines exit 0, none other; the count does not move |
| 1282, 6 nose film rough (10:49 AM; a later line of the table CHAIN BY CHAIN) | 9 s with the rows' read (the step 3 s) | 163 | 178 | 21 | 18 by cut names (chain 8's) | NECK STEP LEFT OUT; the step exit 0 |

## Chains 5 film and 6 nose (jobs 1281, 1282) by whole names and by kind (10:50 AM MT, Dec 11); NECK STEP LEFT OUT

MEASURED (rows_of_a_copy_beside_the_standing_folders_by_whole_names_and_by_kind.py and kinds_a_chain_read_between_two_reads_by_
kind.py; records x5/unit_by_value/x5_after6n_beside_the_standing_folder_by_whole_names_and_by_kind.json and
x5_kinds_read_by_chains_5_film_and_6_nose.json). A read on a scratch file: nothing MET, nothing placed.
- Job 1281, chain 5 film: 2,160 s (forecast about 2,120 s), exit 0, 48 step lines exit 0 and none other, 40 stills; no count moves.
- Job 1282, the step nose: 3 s, exit 0. Passed 163, red by value 178, unread 21 of 362.
- THE 2 ROWS IT READ, each as on the standing folder: the eyes, each painted disc on his painted disc and no near-black px at the
  nose corner with the look held on the player (B2150 (4)): 2 passed.
- By whole names: passed there and passed now 163; passed there and red by value now 19 (chain 8's 19; 0 now and not forecast, 0
  forecast and not now); passed there and unread now 8; red by value there and red by value now 159; red by value there and unread
  now 10; unread there and unread now 3. Red there and passed now: 0.

A SECOND WRONG WORD OF MINE in the section "Chains 5 rough and 6 rough" above, found by file at 10:47 AM: it calls the two rows of
the dark line on the join "passed there". They are RED BY VALUE on the standing folder: "6 px of the line lie on the head's skin:
expected 6 to be +0", on both drawers (rhf6/unit_by_value/standing_folder.rows.json; the folder's record
line_px_on_the_join_by_part.json: gl 178 px in 72 of 167 columns, ss 179 px in 73 of 167, 6 px on the head's skin on each). The
two neck rows are passed there, as said. The whole-names counts above were right all along (red there and unread now 10: the seven
of the rim, the wedge and the dash; these two; one of the four forecast).

## CORRECTION of the section above, and chain 10's words and forecast (10:50 AM MT, Dec 11); NECK STEP LEFT OUT

A MISS of mine, a wrong word (mailed to the lead at 10:16 AM MT): the section above says the seven rows of the pale rim, the
wedge and the dash lie "AT THE VERY PLACE x5 MOVES", and my 10:13 mail said they read "the place x5 moves". They do not. The words
above stand as written; this section corrects them. My own section "Added 5:25 PM MT, Dec 10: CORRECTION" on this page said the
same of QH4: the hair-edge rows read the sideburn's foot at skin point 1457, not the temples.

MEASURED by arithmetic on files (hairline_how_far_a_records_points_lie_from_point_1457.py as committed, run from the clean tip
dcb7fd45e on the standing rough 0ede6f9a, x5's record of places qh4/hairline_x5_float32.json sha256 00a036bd, the x3 still's
record ce62a67b, the row's record pale_rim_line_by_line_26_3.json; no draw, no head file; the tool's print, written to scratch):
- moved points on point 1457's side 17; on the other side or the middle 19;
- the lowest moved point on that side lies 104.1 mm above point 1457 (the least distance 122.4 mm);
- the rows' box 1190,730 to 1280,790 reaches 22.3 mm above the foot's line (y 774 on both drawers);
- moved points within that reach 0; within that reach and 5 mm more 0.
The tool's own words hold here too: it is arithmetic along the head file's up, as if the head stood upright in the still; it is
no reading of a picture.
SO: the seven are unread on x5 because their three records name the standing rough's sha256 and no chain of mine draws for
them, not because x5 moves the px they read. F4's words "the rows I name as nearest to the moved places" were loose for these
seven; its forecast for them (each as on the standing folder) stands and is not read yet.

CHAIN 10 (trial_chain_10_the_pale_rim_the_wedge_and_the_dash.sh, a new file; steps draws,read), written before it runs:
- WHAT IT DOES: inside the private view it draws the rough that lies in the copy (x5, a8b7eb27, THE RAW ROUGH, the join's fit
  left out, as the folder's three records were drawn: they read no mouth) at rest, 26.3, cam x3, 1920x1080, beside Brandon's
  file in the head's frame (/tmp/tripo/his.inframe.glb, sha256 0e612e02, never in git), on the page's tree /tmp/w/j2 at
  3ee7ed375 (the commit the folder's three records name; 0 files differing there), by pale_rim_draws.sh's own command line:
  lit and grey on swiftshader, lit and grey on gl, one browser at a time, the disk printed before each, none under 2,000 MB.
  Then the folder's own three readers as they stand write the three records into the COPY.
- ROWS IT READS: 7 (the pale rim bar by bar, B2660 (1), 3; the pale rim by the light alone, B2571 (6), 1; the wedge and the dash,
  B2711 (2), 3). The eighth hair-edge row (point 1457, the texels' reader) is one of the 4 forecast unread and is not read by it.
- FORECAST R1: all seven red, as on the standing folder. In the copy each of these rows first asks that the record's
  filesThatDifferFromTheCommit is 0; inside the view the folder's files differ from the commit, so each row's first failing
  line will be that word of the record and not a bar. The rows' reader will count them "by value". I therefore read the
  values themselves leaf by leaf beside the folder's (records_of_a_copy_beside_the_folders.py) and say them.
- FORECAST R2: under "drawers", every leaf of the three records reads as the folder's (236, 882 and 148 leaves), save the
  leaves that name the head file's sha256 and the sha256 of the head's own stills (the picture holds more of the head than
  the box, the temple's hairline too: UNKNOWN whether moved px lie in it). The stills of his file are forecast the same px:
  their sha256 as the folder's (ss lit 755e885c); if they are not, a draw does not repeat px for px and I say so. On the folder: the rim less the skin, mean, the head 7.06 ss / 7.49 gl against his
  24.68 / 24.22; the wedge's lum, the head over his, 0.7634 ss / 0.7637 gl (bar 0.90 to 1.10); the dash's dark px, the head
  less his, 35 on both; the bright bar's px, the head less his, -5 on both. Why: 0 moved points within the rows' box (above).
  What would break R2 without x5 moving a px there: the tilt the arithmetic leaves out; a draw that is not the same px for
  px from run to run on one drawer (UNKNOWN for these four draws; not read).
- FORECAST R3, the count after it: passed 163, red by value 185, unread 14 (my sums, after the step nose: 178 + 7; 21 - 7). New by value, by whole
  names: the 19 of chain 8 and no other. Red there and passed now: 0.
- COST: forecast about 240 s; held loosely: the folder's four draws took 61 s, 38 s and 32 s for the last three by their
  log of Dec 8; the first one's time is not in that log.
- A RED NOT FORECAST (stop and mail at once): a step that exits other than 0; a row of the seven that passes; a leaf under
  "drawers" that differs from the folder's other than a head file's sha256 or a still's sha256; a row red by value now, by whole names, that is
  neither red by value on the standing folder nor one of chain 8's 19.
- It calls nothing MET and places nothing: a read on a scratch file.

## Chain 10 read (10:56 AM MT, Dec 11): job 1283, exit 0, 197 s (forecast about 240 s). NECK STEP LEFT OUT.

- MISS, forecast R1 and R3: SIX of the seven rows were read, not seven. The seventh, the third row of the wedge and the dash
  ("the texels: 0 skin texels 2.4 mm or more out from the hair stand over 8 degrees from the normal his file draws at the same
  place"), reads texels_to_his_at_their_place_rough.json, a record chain 10 does not write; it stays unread. My words above
  ("the wedge and the dash, B2711 (2), 3" read by this chain) were wrong: I had not read which record each row opens.
- THE COUNT (the rows' reader's print): passed 163, red by value 184, unread 15 of 362. Forecast R3: 163, 185, 14.
- R1 as far as it went: the six rows red, counted "by value".
- R2, leaf by leaf (records_of_a_copy_beside_the_folders.py, report x5_chain10_three_records_leaf_by_leaf_beside_the_folders.json):
  the three records hold 283, 1,144 and 242 leaves in both; values that are numbers and differ: 0, 0, 0; values that are words
  and differ: 0, 0, 4 (the first named: /drawers/ss/head/headSha256); leaves differing under the keys counted apart (sha256,
  checkout, tool and such): 10, 8, 2. My forecast counted 236, 882 and 148 leaves under "drawers"; the reader counts the whole
  record. No number of the three records differs from the folder's.
- No step exit other than 0; disk 2,696 MB before each of the four draws.

## Chain 10b, the texels row that chain 10 left unread: words and forecast, written before it runs (10:58 AM MT, Dec 11)

NECK STEP LEFT OUT. CHAIN 10b (trial_chain_10b_the_texels_to_his_at_their_place.sh, a new file; step texels): the folder's reader
texels_to_his_at_their_place.py as it stands, on the copy's rough (x5, a8b7eb27) against his file in the head's frame
(/tmp/tripo/his.inframe.glb, 0e612e02), the box 95,112,-40,0,-100,-60 mm, 2.4 mm, 8 degrees, 1.0 mm. Arithmetic; no browser.
- ROWS IT READS: 1 (the third row of the wedge and the dash, B2711 (2)).
- FORECAST T1: RED BY VALUE as on the standing folder: 142 of 2,924 texels over 8 degrees (3,076 read; bar 0). Every leaf of the
  record as the folder's save the head file's sha256. Stands on: the three pictures in x5 are the standing rough's byte for byte
  (MEASURED now by sha256 of each picture's bytes in the two files: colour 383c5e5e, normal 67791270 of 899,599 B, roughness
  2f8a0e1f); the box's top lies 31 mm above point 1457 and x5's lowest moved point on that side lies 104.1 mm above it.
- FORECAST T2, the count after it: passed 163, red by value 185, unread 14. New by value: chain 8's 19 and no other.
- COST: UNKNOWN (no time of this reader is written down); I forecast under 120 s and hold it loosely.
- A RED NOT FORECAST: a step exit other than 0; the row passing; a leaf other than the head's sha256 differing from the folder's.
- It calls nothing MET and places nothing: a read on a scratch file.

## Chain 11, the four rows of the join's tree: words and forecast, written before it runs (10:58 AM MT, Dec 11)

B6330 (2), the lead, 10:34 AM: "Granted: a read-only chain for the four of the join's tree (2 on the neck step, 2 on the dark line
at the join). Forecast first, pushed before the run; no src line."
THIS READ RUNS WITH ITS NECK STEP. It is not laid beside the counts above, which ran with the neck step left out, as one table;
its count is said on its own line and named so.

CHAIN 11 (trial_chain_11_the_four_rows_of_the_joins_tree.sh, a new file; steps neck,stills,traces,line):
- THE TREE OF THE JOIN: /tmp/w/j3 at 0743e0b4, 0 tracked files differing. The folder's two records name the tree 01402be4, which is
  gone from this machine; these readings name 0743e0b4 in their own records and I say so each time. No src line is changed in any
  tree. The neck step, as the folder's tool is written, lays the fitted rough in the tree as public/assets/men/donnie-head.rough.glb
  for the run of the tree's own test and puts the tree's file back; the chain says how many files differ there after (forecast 0).
- neck: neck_rows_on_the_join.py --tree /tmp/w/j3 on the copy's raw rough (x5, a8b7eb27).
- stills, traces, line: two stills of the fitted x5 rough (/dev/shm/f/x5.j3.n.rough.glb, 1a3f4fea) at the laugh's peak from the
  seat, 26.3, 1600x900, gl and ss, on the page's tree /tmp/w/j2 (3ee7ed375), one browser at a time, the disk printed before each;
  trace_box.py on the box 700,515,885,615; line_px_by_part_row.py --tree /tmp/w/j3. (The folder's record was drawn in the page tree
  b08c7556; job 1260 drew the standing fitted rough in /tmp/w/j2 and its stills carry the folder's record's sha256, gl 3f468b65 and
  ss 8c242040: the two page trees gave the same px there.)
- ROWS IT READS: 4.

FORECAST, each line by what it stands on:
- J1, the two neck rows (B3357): PASSED, 0 px of his body inside the opening on both (his head as the frame stands it; 30 degrees
  down), as on the standing folder. Stands on: job 1259's gate on 0743e0b4 read tests/scene.donnie.mouth-neck.test.ts with the
  fitted x5 laid: 6 passed, as with the standing rough; x5 moves 29 places at the hairline and none outside that box.
- J2, the neck step's own fitted file: sha256 1a3f4fea, the file the stills are drawn of. If it is another, the dark line's two rows
  are read on a file the neck step did not make and I say so and call them unread.
- J3, the two rows of the dark line (B3406 (2)): RED BY VALUE, as on the standing folder: 6 px of the line on the head's skin on
  each drawer (bar 0). Forecast px by kind as the folder's: gl 178 px in 72 of 167 columns (the mouth's piece 5: 61; piece 4: 108;
  the head's skin: 6; piece 3: 3); ss 179 px in 73 of 167 (61; 109; 6; 3). Stands on: job 1260 read line_above_the_tooth_tops.py on
  the fitted x5 and the fitted standing rough side by side: 72 columns and 178 px on gl, 73 and 179 on ss, on both files.
- J4, the stills' sha256: gl bc820980, ss 5dbf3051 (job 1260's stills of this file on this page tree). If they differ, a draw does
  not repeat px for px and I say so.
- J5, the count after it, WITH THE NECK STEP: passed 165, red by value 187, unread 10 of 362 (my sums on chain 10b's forecast 163,
  185, 14: 2 more passed, 2 more red by value, 4 fewer unread). New by value, by whole names: chain 8's 19 and no other. Red there
  and passed now: 0.
- COST: UNKNOWN for the neck step (I hold no time of that test alone); two stills, about 40 s and 90 s by the stills before; the
  traces of 18,500 px each: UNKNOWN. I forecast under 600 s for the whole and hold it loosely.
- A RED NOT FORECAST (stop and mail at once): a step that exits other than 0; a neck row that is not passed; a tracked file of the
  join's tree that differs after the neck step; px on the head's skin other than 6 on a drawer; a row red by value now, by whole
  names, that is neither red by value on the standing folder nor one of chain 8's 19.
- It calls nothing MET and places nothing: a read on a scratch file.
- THE JOB: job_1285_x5_scratch_rough_the_chain_that_runs_the_neck_step.sh, job 1268's file with the words before its line of
  counts changed to WITH THE NECK STEP (chain 11); nothing else of it changed.

## Chains 10b and 11 read (11:06 AM MT, Dec 11)

- CHAIN 10b (job 1284, exit 0, 11 s; the step 4 s; NECK STEP LEFT OUT): T1 held: the row red by value, 142 of 2,924 texels over 8
  degrees (3,076 read); the record holds 56 leaves and one differs from the folder's, /head/sha256 (my reading of the two files,
  not a committed reader's). T2 held: passed 163, red by value 185, unread 14. New by value: chain 8's 19, none other.
- CHAIN 11 (job 1285, exit 0, 161 s; forecast under 600 s; THIS READ RAN THE NECK STEP, on the join's tree 0743e0b4):
  - J1 held: the two neck rows passed: 0 mouths, 0 px, his head as the frame stands it and 30 degrees down.
  - J2 held: the neck step's own fitted file 1a3f4fea. The join's tree: 0 tracked files differing after.
  - J3 held: the two dark-line rows RED BY VALUE as on the standing folder: 6 px of the line on the head's skin on each drawer;
    gl 178 px in 72 of 167 columns (piece 5: 61; piece 4: 108; the head's skin: 6; piece 3: 3); ss 179 px in 73 of 167 (61; 109;
    6; 3).
  - J4 held: the stills' sha256 gl bc820980, ss 5dbf3051. Disk 2,695 MB before each.
  - J5 held, WITH THE NECK STEP: passed 165, red by value 187, unread 10 of 362. By whole names beside the standing folder:
    passed there and passed now 165; passed there and red by value now 19 (chain 8's 19, none other); passed there and unread
    now 6; red by value there and red by value now 168; red by value there and unread now 1; unread there and unread now 3. Red
    there and passed now: 0.
- The copies of the copy's three records lie in x5/unit_by_value (x5_chain10b_*, x5_chain11_*): readings of a scratch file,
  landed by no one. No red not forecast in either chain.

## A FOURTH WRONG WORD OF MINE, found by file before a run (11:06 AM MT): which chain reads the six lids rows

Above I wrote "the lids 6 (26.3 upright 2; counted px off the edge 3; lower lids at the look at his cards 1), by chain 7's lids on
the rough". By the files (the record each row opens in shapes.test.mjs, and what each chain writes):
- the 2 rows of the lids at 26.3 upright open lid_edge_on_the_page_26_3_gl.json: chain 7b's steps 1 and 2 (the machine's GL);
- 1 of the 3 rows of the counted px off the edge opens lid_counted_px_off_the_edge_on_the_page_gl.json: chain 7b's steps 3, 4;
- the other 2 open lid_counted_px_off_the_edge_on_the_page.json: the step lids of chain 7 (SwiftShader, six draws);
- the row of the lower lids at the look at his cards opens lid_specks_on_the_page.json, which NO chain of mine writes: the page's
  builder's probe draws the page tree's own rough and takes no head file. It stays UNREAD, by name, with the four forecast.
So chain 7's lids alone would have read 2 rows, not 6. The unread at the end are 5, not 4.

## Chains 7c and 7d, the rough lids: words and forecast, written before either runs (11:06 AM MT, Dec 11)

Both run after chain 11, so every count from here is WITH THE NECK STEP (job 1285's file says so before its line of counts).
Two new files, each an older chain with the disk said before each browser (B5893 (4)), the clock in Mountain Time and its own log:
- CHAIN 7c (trial_chain_7c_..., chain 7b's commands): on the machine's GL, the look at his cards and the shut eye from the seat at
  26.3 (two browsers), then three draws at 13.3, frame cards. ROWS IT READS: 3.
- CHAIN 7d (trial_chain_7d_..., chain 7's step lids for the rough): on SwiftShader, 13.3, seed 2, frames first and cards, three
  draws each, one at a time. ROWS IT READS: 2.
FORECAST:
- L1, chain 7c: its 3 rows PASSED as on the standing folder: 0 px of a ball seen away from the opening; eyeBlink 1, 0 px of the
  ball; 0 counted px off the opening's edge in two draws of three at the look at his cards. Stands on: x5 moves 36 points at the
  hairline and none at an eye; chain 6 read the SwiftShader rows of the same lids on x5 as the folder's. UNKNOWN: whether the GL
  draws repeat px for px from run to run.
- L2, chain 7d: its 2 rows PASSED as on the standing folder (0 counted px off the opening's edge in two draws of three, on the
  page's nearest frame to rest and at the frame the drawing reads 7 px). The same ground and the same UNKNOWN.
- L3, the counts, WITH THE NECK STEP: after 7c passed 168, red by value 187, unread 7; after 7d passed 170, red by value 187,
  unread 5 (my sums). New by value: chain 8's 19 and no other. Red there and passed now: 0.
- THE 5 UNREAD AT THE END, by name: the rough is the file its json names; point 1457 (rows C and SP); the fold's texels step nc1,
  two rows; the lower lids' probe's count at the look at his cards. No end MET; none taken off a list (B6313 (2)).
- COST: chain 7c UNKNOWN (no log of chain 7b lies in my folder); I forecast under 600 s and hold it loosely. Chain 7d about
  6,200 s: six draws at about 1,030 s a draw (MEASURED on the film at its landing; the rough's own time is UNKNOWN).
- A RED NOT FORECAST (stop and mail at once): a step exit other than 0; one of the five rows not passed; a row red by value now,
  by whole names, that is neither red by value on the standing folder nor one of chain 8's 19.
- They call nothing MET and place nothing: reads on a scratch file.

## Chain 7c read (11:09 AM MT, Dec 11): job 1286, exit 0, 125 s (forecast under 600 s). WITH THE NECK STEP.

- L1 held: its 3 rows passed (the lids at 26.3 upright 2; the counted px off the edge at the look at his cards on the machine's
  GL 1). The two records hold 168 and 35 leaves and no number in them differs from the folder's (my reading of the two files, not
  a committed reader's).
- THE COUNT (the rows' reader's print): passed 168, red by value 187, unread 7 of 362, as forecast. New by value: chain 8's 19,
  none other. Red there and passed now: 0. Disk 2,694 MB before each browser step.
- NEXT: chain 7d (job 1287), about 6,200 s.

## Chain 7d read (11:17 AM MT, Dec 11): job 1287, exit 0, 390 s. WITH THE NECK STEP. TWO MISSES OF MY FORECAST.

- MISS 1, L2 and L3 (a fifth wrong word of mine): ONE of its two rows is not passed. "rough, the look at his cards, on the software
  drawer (red by name on software drawing: it reads 7 px there): 0 counted px off the opening's edge in two draws of three" reads
  7 px: RED BY VALUE. It is red by value on the standing folder too, by its own name, with the same 7 px (588,456; 604,487;
  737,479; 827,439; 828,445; 828,446; 829,451; 7 in each of the three draws on both files). I called both rows "passed as on the
  standing folder" without reading the standing folder's rows. By the words of my own forecast ("one of the five rows not passed")
  it is a red I did not forecast; by whole names it is no new red: red by value there and red by value now.
  The same wrong word stood above: "red by value there and unread now ... one of the four forecast" was this row; of the four
  forecast unread three are unread on the standing folder and one passed there (the rough is the file its json names).
- MISS 2, the cost: 390 s against my about 6,200 s. The rough's draw on SwiftShader took 61 to 67 s; the 1,030 s a draw was the
  film's and I laid it on the rough.
- The other row (the page's nearest frame to rest) passed: 0 px in each draw, as the folder's.
- THE COUNT (the rows' reader's print): passed 169, red by value 188, unread 5 of 362. Forecast L3: 170, 187, 5.
- By whole names beside the standing folder: passed there and passed now 169; passed there and red by value now 19 (chain 8's 19,
  none other); passed there and unread now 2; red by value there and red by value now 169; unread there and unread now 3. Red
  there and passed now: 0. EVERY ROW RED BY VALUE ON THE STANDING FOLDER (169) IS NOW READ ON x5 AND RED BY VALUE.
- THE 5 UNREAD, by name: the rough is the file its json names (passed there); the lower lids' probe's count (passed there); point
  1457, rows C and SP; the fold's texels step nc1, two rows (these three unread there). No end MET; none taken off a list.
- Disk 2,694 MB before each of the six draws. The chains are whole as far as my chains read.

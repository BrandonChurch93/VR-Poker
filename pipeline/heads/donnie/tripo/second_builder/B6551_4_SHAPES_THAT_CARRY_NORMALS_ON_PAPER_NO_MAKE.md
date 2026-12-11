# B6551 (4): what it would take for shapes to carry normals (paper, no make)

Dec 11, begun 3:29 PM MT. The second builder of Donnie's head. On
paper only: no head file is made, no trial, no draw, no row run.
"The normals road stays closed" (B4600, B4605, B5546) stands;
this paper opens nothing. Labels: MEASURED, STATED, UNKNOWN.

## Sought in the records first: the first builder did this

STATED from his records (files first committed before 2c1ff4ebe;
not run again by me):

- A tool exists: normals_into_shapes.py. It gives a shape of the
  draw head a sparse NORMAL beside its POSITION; a row is kept
  for a skin point whose surface the shape turns by over 5
  degrees; at rest no normal changes (its header, B1442).
- A count before any trial: shape_normal_rows_count.json (B2571
  (3)), near the lips alone (whole within 6 mm of the lips'
  touching line, none beyond 12 mm), on OLDER files (rough
  205d9630, 3,542,804 B; film e5d84f06, 9,884,164 B, spare
  115,836 B under the bar of 10,000,000):

| set | shapes given rows, rough / film | rows, rough / film | bytes added, rough / film | film's spare after |
|---|---|---|---|---|
| jawOpen and viseme_aa | 2 / 2 | 756 / 826 | 12,040 / 13,216 | 102,620 |
| those, mouthSmile, mouthLowerDown, mouthUpperUp | 8 / 8 | 1,952 / 2,046 | 30,316 / 31,828 | 84,008 |
| shapes that part the lips' line 10 mm or more | 17 / 18 | 5,229 / 6,177 | 78,496 / 92,216 | 23,620 |
| 5 mm or more | 25 / 31 | 7,479 / 10,337 | 112,048 / 153,784 | -37,948 |
| 1 mm or more | 38 / 44 | 9,601 / 12,995 | 145,088 / 194,324 | -78,488 |

- A trial of ALL shapes on the rough, not landed (normals_in_
  shapes_trial_rough_sha256_9bc81f9f_not_landed.json): 57 shapes,
  27,881 rows, 3,530,536 to 3,936,184 B. Its own words: "Under
  one shape (the blink) the shaded normals come onto the moved
  surface; under the laugh's twelve shapes laid together they do
  not (the page adds each shape's numbers)." And "filmCannotHold
  It": over all 67 shapes 84,212 rows at over 5 degrees, 14 B a
  row; by a tool's product 1,178,968 B against that spare.
- A trial of eight shapes near the lips on the rough, not landed
  (normal_trial_eight_shapes_rough_not_landed_px_outside_the_
  opening.json, B2571 (3)): stills beside the files, rest 0 px
  differ, the laugh's peak 7,132 px differ.
- The page DID take them then: both trials were drawn on the page
  and the stills differ (blink 3,580 px, the laugh 38,069 px on
  the trial of all shapes; the faces' tip 75eaf0d8). That is the
  page of that day, not today's.

MEASURED now (stat, a tool's subtraction): this folder's film
ecafd11e is 9,909,776 B, so its spare under 10,000,000 is 90,224
B (it was 115,836 on e5d84f06). The rough 0ede6f9a is 3,550,244
B; the rough has no byte bar among the bars I hold.

## FORECAST, written before my reader runs (3:29 PM MT)

Reader: shapes_by_group_that_move_skin_by_the_mouth_and_the_eyes_
on_a_fitted_file.py, committed with this paper, not yet run. On
2da45963 (the join's fit of film ecafd11e) and on a copy of the
join's rough 6d6ee6fb (the fit of rough 0ede6f9a); skin = mark 0.
Groups: laugh = F1.33's 14 at its peak; smile = mouthSmile and
cheekSquint pairs; blink = the eyeBlink pair; speech = the names
in "curves" of Donnie's line files under public/faces.
- Y1: laugh: 9 of 14 move skin by the mouth by over 1 mm; 7 of
  14 by the eyes; on both tiers.
- Y2: smile: 4 of 4 by the mouth; 2 of 4 by the eyes.
- Y3: blink: 0 of 2 by the mouth; 2 of 2 by the eyes.
- Y4: speech: 20 to 30 names; every one of them that is a viseme
  moves skin by the mouth.
- Y5: for the four groups together, rows by move (skin points
  moved over 0.1 mm, summed over the shapes) times 14 B is over
  the film's spare of 90,224 B.
- Y6 (by file, the join's tree at 0743e0b4e): the page loads the
  heads with three's GLTFLoader and the skin's material is a
  three material whose shader holds three's own morph chunks; no
  line of the page strips a shape's normal. So a NORMAL in a
  shape would be taken as it stands.

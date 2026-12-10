# B5878: rows through the light's close place, the turn, the collar

Written 7:40 AM MT, Dec 10. No build. No head file changed.
Trees: tip = bfa3d3fa (scratch /tmp/w/j3, its own pair rough 6d6ee6fb,
film db9ba1f1); own = 3ee7ed375 (2e3f4fe7 with the pair of a6d55268,
standing pair rough 0ede6f9a, film ecafd11e by --head).

## (a) rows that read through the place 0,1.32,0.85

Found by search of the tip's tests for the place (STATED by the files):

| test file | aim | fov | px | Donnie rows that draw | boxes |
|---|---|---|---|---|---|
| tests/world.donnie.sockets.test.ts | 0.999,1.255,-0.205 | 14 | 640x640 | 2 (rough, film) | 4, laid from the two eyeballs' projected middles |
| tests/world.eye.knee.test.ts | 0.86,1.24,0.0 | 26.3 | 640x640 | 2 (rough Donnie, film Donnie) | 2 fixed: boxL 215,225-285,285; boxR 315,225-385,285 |

Other files that hold the place read Sal or Vince, or draw nothing.
Donnie's other rows (mouthbox, eyewhite, laugh-lip-r255) read from the
seat 0,1.25,0.898.

### sockets, 14 degrees (ARITHMETIC on records, a forecast, no test run)

b5878_eye_centres_two_test_frames.json, reader
eye_centres_px_in_two_test_frames.py (0272ce1f6).

- tip: eyeballs' middles (306.6,263.66) and (503.67,260.56);
  own tree (277.21,261.69) and (465.96,259.62).
- boxes not whole inside the 640x640 frame: 0 of 4 on the tip, 0 own.
- The boxes follow the eyes there, so an eye cannot leave its box.

### eye.knee, 26.3 degrees (MEASURED, job 1089, drawer gl, bit planes)

b5878_knee.NAME.{whole,boxL,boxR}.json; px of each eyeball's own draw.
In the picture boxL holds eyeball_R and boxR holds eyeball_L.

| still | head | eyeball_R px, whole / in boxL | eyeball_L px, whole / in boxR | eyeball_L px out of boxR (by my subtraction) |
|---|---|---|---|---|
| tip.rough | 6d6ee6fb | 404 / 404 | 417 / 360 | 57 |
| tip.film | db9ba1f1 | 405 / 405 | 415 / 360 | 55 |
| own.rough | 0ede6f9a | 373 / 373 | 447 / 447 | 0 |
| own.film | ecafd11e | 391 / 391 | 465 / 465 | 0 |

- tip: eyeball_L px reach x 391; the row counts boxR as x 315 to 384.
  own tree: eyeball_L's px reach x 369.
- Rows that read a box with an eye's px out of it: 2 of 4 on the tip
  (rough Donnie and film Donnie of world.eye.knee); 0 of 4 own tree.
- By the eyeballs' middles alone (arithmetic): 0 of 4 out on both.
- What the row does with px out of the boxes (STATED by the file,
  lines 170-183 and 228-234): it counts px outside both boxes whose
  lum differs by more than 20 between the knee now and knee 0.85,
  and asks 0. The 57 and 55 px are in that count's field on the tip.
- Whether the two rows read green or red on the tip: UNKNOWN. The
  test was not run.

### corrections to my mail of 7:03 AM

- The close still (6 degrees) is the still tool's own frame, not a
  test's. By arithmetic the far eye's middle stood at x 662 of 640 in
  my own tree already (out by 22 px), and at x 750 on the tip. So
  "no longer frames both eyes" holds for the middle on both trees;
  what changed on the tip is how far out it stands.
- The reader's field named for a 12 mm ball is a wrong round number
  of mine (the rough eyeball's half extents are 23.37, 23.5, 24.16 mm).
  That field is not to be read.

## (b) the commit that turns the head more

MEASURED from job 1089's records (the mount's facing in the room,
look on the close place): the head's turn from the seat's rest
toward the place is 29.42 degrees of 44.73 in my own tree (0.66 by
my division) and 43.0 of 44.59 on the tip (0.96 by my division);
13.58 more by my subtraction.

git log 2e3f4fe7..bfa3d3fa -- src/faces/live.ts (TZ America/Boise):

| commit | clock | what it sets | came by |
|---|---|---|---|
| c1c16b694340 | Dec 7, 10:58 PM | Donnie alone: headShare 0.80, eye comfort yaw 10 (config holds 0.60 and 22) | origin/agent/faces-without-cap; join 88d423a20, Dec 7 11:54 PM |
| 2bad8517b44d | Dec 8, 12:02 AM | YOU_LOOK_HEAD_SHARE 0.96 and YOU_LOOK_EYE_COMFORT_YAW_DEG 2, blended in by nearness of the look to the player | origin/agent/faces-without-cap; join f46038e35, Dec 8 12:06 AM |
| c7770f86d | Dec 8, 5:33 AM | eases that share to 0.5 during sips | not read further; no sip in this state |

Author of all three: Brandon Church. The branch is the faces' owner's
(STATED by the joins' messages: "Join: the faces' ...").

- By the rule's own arithmetic at the close place (table 1.2 m, eye
  height 1.2 m: the place is 0.13 m from the player's point, so the
  blend is 1): the share on the tip is 0.96, comfort 2 degrees. That
  number is 2bad8517b's. c1c16b694's 0.80 is what it blends from.
- How many of the 13.58 degrees each commit gives: UNKNOWN. No switch
  was run (src/faces is not mine).
- config headShare 0.60, comfort yaw 22: the same bytes in both trees.

## (c) the dark px at the collar (MEASURED, job 1087, B5863 file)

Box 860,575-1005,700 of the 1600x900 seat still, 26.3 degrees, dark =
mean of r,g,b under 40.

- rough: 6,569 of 6,919 dark px are drawn by mesh donnie_body
  (material donnie_painted, 5,187 points) of
  public/assets/men/donnie-body.rough.glb (sha256 7244158f, 1,644,264 B).
- film: 2,841 of 3,995 by mesh donnie_jacket_rib (material
  donnie_cloth_rib_black, 3,238 points) and 769 by donnie_jacket_body
  (donnie_cloth_satin_black, 4,972 points) of
  public/assets/men/donnie-body.film.glb (5a7e3054, 2,760,148 B).
- Both files last changed by b777b5ccd (Dec 7); same bytes in both trees.
- One low mail to /root/men_builder with these counts; no mend asked.

## Added 7:48 AM MT: the two test files run on the tip (MEASURED, job 1090)

Scratch tree /tmp/w/j3 at bfa3d3fa, the tip's own pair (rough 6d6ee6fb,
film db9ba1f1), nothing laid, 0 files differing before and after, the
browser project, one file at a time. b5878_t1090.log and the two JSONs.

- tests/world.eye.knee.test.ts: exit 0, 230 s, 6 rows, 6 passed, 0
  failed, 0 skipped. Rough Donnie and film Donnie among the passed.
- tests/world.donnie.sockets.test.ts: exit 0, 76 s, 3 rows, 3 passed,
  0 failed, 0 skipped.

So the 57 and 55 px of eyeball_L outside boxR on the tip do not turn
the outside-eyes count of those two rows from 0. This replaces the
UNKNOWN written above.

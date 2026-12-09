# NOTES b5181 (Sal's scene, second): what sets Sal's head's pitch at rest; the two slopes at four pitches; NOT MET lines

Scratch only; no line of src, tests, public or tools is changed and nothing is built. Every number is MEASURED on my
machine by the command named unless marked STATED or UNKNOWN. Tree of the draws: cf9ae73a (agent/sal2-cap-36-trial).
Times are Mountain Time, Dec 9, 2026. Line numbers are as on cf9ae73a. No copy of an approved picture is in this commit.

## NOT MET, Sal's head from the seat (B5181 (2); the print of B5164 (2), commit 013a4ad4)
Pairs are rough / film; the take is line G5.04, night.later, seed 1987, the page's still "eyes".
- The cigar's 2D slope: 18.79 / 18.56 at tick 0, 14.09 / 13.88 at tick 22, 11.57 / 11.36 at tick 40, against V1's 8.17.
- The eye line's 2D slope: -0.46 / -0.37, -0.01 / 0.17, 0.72 / 0.86, against V1's -2.74.
- STATED by the lead (B5181 (1)): 22 is a tick. The picture with V1's box in it stays local: not pushed, not mailed.

## THE PRINT (B5181 (3))
`bash b5181.one42.sh <name> <tier>` (seat42.mjs = seat41.mjs plus: in the browser alone, the text of src/faces/body.ts
`applyBody` is given a line that writes down how the action left the bones before the look's turn is laid on, and that
adds env-asked degrees to the pitch of that turn; and the text of src/scenes/sal/built/man.ts hands out the `seat` it
gives to the look. The files on disk are not changed.) `python3 b5181.restpose.py <body glb> <animation>` reads the
body's file alone.

### What sets 11.60
11.60 = 10.00 + 1.60, and it is the pitch of a take's first ticks, not of his settled rest.
1. 10.00 down: the body's seated pose. `HOME_PERFORMANCE = "sal.action.idle-at-the-table.1"` (src/scenes/sal/built/
   played.ts line 87), an animation of public/assets/men/sal-body.rough.glb and sal-body.film.glb; its step 0 is the
   home pose. In it (each bone's turn against the skin's bind, laid on the file's front): hips 0.00, spine_1 0.00,
   spine_2 3.30, chest 10.00, neck 10.00, head 10.00. The chest leans 10.00; the neck and the head carry no turn of
   their own on it. The file's own rest stand with no action is 0.00 on all six. The same in both files, and the same
   read in the page before the look's turn (the mount's forward 10.00 down; the seat handed to the look: forward
   10.00 below level).
2. 1.60 more down: the look's turn of the head, laid on the pose by `applyBody` (src/faces/body.ts line 104; the
   neck takes 0.4 of it). At tick 0 the puppet's `init` (src/scenes/sal/puppet/system.ts lines 568 to 573) sets the
   look at "You", `lookPoint` [0, 1.2, 0.9] (the player's eye), begun at tick 0 from `lookFromPoint` [0, 1.1366, 0]
   (`aheadOf`: a point over the table's middle). At tick 0 the head stands at the turn to the FROM point
   (src/faces/live.ts lines 670 to 673: `lerp(h0, h1, kh)` with kh 0). My sum, not a reading: from the seat's eyes
   (-0.0012, 1.2689, -0.5884) that point lies 12.67 below level, 2.67 below the head's facing; times
   `faces.live.headShare` 0.6 (config/showcase.json line 875) gives 1.60.
3. What it aims at once the look has run: the player's eye. No line said (LINE empty), rough: the head's pitch is
   11.60 at ticks 0 to 4, 11.42 at tick 8, 10.27 at 12, 9.01 at 16, 7.57 at 22, 6.55 at 30, and 6.33 from tick 40
   to tick 120 (the look's turn -3.67). My sum: the eye lies 2.65 below level from the seat, 7.35 above the head's
   facing; times `UPWARD_HEAD_SHARE` 0.5 (src/faces/live.ts line 355) gives -3.67. So the head settles 3.68 degrees
   below the line to the eye it looks at, and the eyes take the rest.
4. In line G5.04 the look goes to Donnie at tick 4 (`lookPoint` [0.8555, 1.2965, -0.0018]); the head's pitch is 6.42
   from tick 40 (the look's turn -3.58, yaw 20.49; with the shoulders the head's yaw reaches 29.75 by tick 90).

### The slopes while he looks at You, settled (no line, rough, ticks 40 to 120; drawn at 320 x 240)
Head pitch 6.33, yaw 0.07: the cigar's 2D slope 14.56 to 14.66; the eye line -0.47.

### The two slopes at rest with the head's whole pitch set (tick 0, line G5.04, 1280 x 960, the seat's eye)
The pitch is set by adding to the look's turn in `applyBody`, on the scratch copy in the browser; the body's pose and
the eyes' aim are as they stood. Asked and read back to 0.01.

| head pitch down | added | cigar 2D rough / film | cigar in the room rough / film | eye line 2D rough / film |
|---|---|---|---|---|
| 11.60 (as it stands) | 0 | 18.79 / 18.56 | 13.99 / 13.78 | -0.46 / -0.37 |
| 8 | -3.60 | 16.10 / 15.87 | 11.85 / 11.64 | -0.47 / -0.37 |
| 6 | -5.60 | 14.55 / 14.31 | 10.65 / 10.44 | -0.47 / -0.38 |
| 4 | -7.60 | 12.95 / 12.71 | 9.44 / 9.23 | -0.47 / -0.38 |
| 2 | -9.60 | 11.32 / 11.07 | 8.22 / 8.01 | -0.48 / -0.38 |

V1: cigar 8.17, eye line -2.74 (the print of B5164 (2)).
- The cigar's 2D slope falls 0.75 to 0.80 per degree of pitch. At pitch 2 it is still 3.15 / 2.90 over V1. By the
  same fall it would come within 2 degrees of V1 at about 0.6 / 0.9 degrees of pitch: a sum, not drawn.
- The eye line does not move with the pitch (0.02 over the whole run). It stays 2.26 to 2.37 off V1: no pitch
  changes it; only a lean of the head to the side would.
- With his head turned toward Donnie (yaw 20.6 to 29.8, pitch 6.42) the cigar's 2D slope is 11.14 to 11.57; with the
  same pitch and no yaw it is 14.55. The yaw takes about 3 degrees off the 2D slope.

Limits: the draws' slopes are the parts' own places put on the picture, V1's are read from px. The eyes were not aimed
again after the pitch was set. The picture: `scratch/b5181.seat.pitches.png` (ten head cuts, not scaled, the two
lines drawn). The lines of the draws: `scratch/b5181.r4.txt` (rough), `f4` (film), `r5` (the seat), `r6` (G5.04 by
tick), `r7` (no line by tick).

## THE NEXT CAP TRIAL (B5181 (4)): the bars first, then the depths; CLOSED UNMADE
The bars (STATED by the lead): the cap seen at tick 124 at most 8 px on both tiers; at rest no more than 8 px; the
facing's kept end not above 68 px at rest and 265 px at tick 124; the head's dark part not above 163 px; the same 10
red rows and no other. If no depth meets them: closed unmade.

### The bars' commit, before any build
TEST 9e8c0cb42f87c4ec149b0859b7619a8bb9261d1f on agent/sal2-cap-close-bars (over cf9ae73a):
tests/scene.sal.cap-close.browser.test.ts (new; listed in BROWSER_TESTS of vite.config.ts). No src line. On it
(`bash b5181.cap.run.sh t1`, 10:39:56 to 10:42:10 AM, 133.19 s; tsc exit 0 at 10:39:48 AM): 1 failed, 6 passed of 7.
- rough at rest: the cap 8 px, the facing's kept end 68 px.
- rough at tick 124: the cap 69 px (RED: expected 69 to be less than or equal to 8), the kept end 265 px, the head's
  dark part 163 px (other pieces of the head 2 px).
- film at rest and at tick 124: 0 px, 0 px.
The file counts in the page as the print of B5114 (4) counted and gives that print's five numbers to the px.
My defaults in it: on film, which has no made cap, "the cap" is the px whose first surface is a level face of the
shirt's top by cap.ts's rule for film; the kept end and the dark part have bars on rough alone. Printed with no bar:
level faces of the shirt's top on rough 22 px at rest, 88 px at tick 124; film's head has a piece of 359 px under the
collar at tick 124 (x 450 to 464, y 481 to 521).
What flatters a bar: the dark part is the head's largest piece of px apart from the face's piece, and the facing's bar
is what parts it from the face; if the bar moves the piece joins the face and counts 0. By paint (the head's px of the
window with no-light red under 140, the print's data): 229 px at 36 mm, 221 px at 34 mm, 0 at rest; no row reads that.

### The depths (no build; `bash b5181.cap.sweep.sh all 0,1,...,100`, 10:45:51 to 10:46:57 AM, on 9e8c0cb4)
The file's page, eye, window and rules; before each read the cap's 182 points are put at the depth in the loaded
geometry, as scripts/lower-sal-shirt-cap.mts puts them in the file (those points' height alone). No file is written.
At 34 mm and 36 mm the copy gives the built files' own numbers (80 / 153 and 69 / 163; 8, 68, 265).

| depth mm | rest: cap | tick 124: cap | tick 124: the head's dark part | other head pieces |
|---|---|---|---|---|
| 0 | 0 | 198 | 142 | 2 |
| 10 | 5 | 189 | 91 | 34 |
| 20 | 13 | 140 | 86 | 46 |
| 30 | 12 | 97 | 137 | 12 |
| 34 | 8 | 80 | 153 | 4 |
| 36 (as it stands) | 8 | 69 | 163 | 2 |
| 38 | 6 | 56 | 172 | 2 |
| 40 | 5 | 46 | 180 | 2 |
| 44 | 3 | 29 | 194 | 4 |
| 48 | 1 | 16 | 204 | 7 |
| 50 | 0 | 10 | 215 | 2 |
| 51 | 0 | 8 | 217 | 2 |
| 52 | 0 | 7 | 218 | 2 |
| 54 | 0 | 4 | 221 | 2 |
| 56 to 100 | 0 | 0 | 225 | 2 |

- The facing's kept end is 68 px at rest and 265 px at tick 124 at every depth from 0 to 100 mm.
- The cap at tick 124 is at most 8 px from 51 mm down, and at no depth above it. (At 4 mm the count is 0 because the
  cap cannot be told there: its level holds the shirt's 29 other cream points, the level cap.ts calls taken; 4 mm is
  no depth, and the file's own row "the cap is told" would be red on it.)
- The head's dark part is at most 163 px from 0 to 36 mm, and at no depth below 36 mm.
- NO DEPTH FROM 0 TO 100 MM MEETS THE FIVE BARS. By the lead's rule the trial is CLOSED UNMADE: no body is built, no
  MEND is made, rough.cap.json stays at 36 mm.
- Why, by the numbers: what the cap gives up the head's dark part takes. Cap and dark part together at tick 124:
  232 px at 36 mm, 225 px at 51 mm, 225 px from 56 mm. The opening between the collar's wing and the coat shows the
  cap or the head behind it; the depth alone does not close it.
- Not read at any depth over 40 mm: the points through the jacket (tests/scene.sal.rough-cull.test.ts), the rays of
  the cap's own row, the other sal files: UNKNOWN, and not needed for the closing.

## NOT MET (the cap, by name, as of 10:47 AM)
- The cap seen from the close eye: 69 px at tick 124, 8 px at rest (36 mm). The row that reads it is red on
  9e8c0cb4, a branch of mine, named to no one.
- The facing's kept end: 68 px at rest, 265 px at tick 124, at every depth.
- The head's dark part: 163 px at tick 124 at 36 mm (229 px by paint).
- The lines of NOTES.b5114.md (the sheet's limits; the before run on eight files only).
- Film (B5216 (2), a find by its numbers; what it is: UNKNOWN): at tick 124 from the close eye film's head has a
  piece of 359 px under the collar, x 450 to 464, y 481 to 521 of the 768 still, parted from the face's piece
  (4,726 px); 0 px at rest. One print by parts after the cap trial, no build.

## B5216 (1): the head's dark paint, printed and barred; the depths again with it (10:50 to 10:54 AM)
STATED by the lead (B5216): the three defaults stand; the paint count gets a bar of 229 at tick 124 and 0 at rest on
rough; film's 359 px piece goes on the NOT MET list.
TEST c9dc57f9ce28893071c6d417298557fd85852a2f on agent/sal2-cap-close-bars (over 9e8c0cb4): the test file alone.
On it (`bash b5181.cap.run.sh t2`, 10:50:39 to 10:52:55 AM, 135.29 s; tsc exit 0 at 10:50:39 AM): 1 failed, 8 passed
of 9: as on 9e8c0cb4, and rough's dark paint 0 px at rest, 229 px at tick 124 (x 446 to 459, y 457 to 508). Printed
with no bar: film's dark paint 0 px at rest, 359 px at tick 124: every px of film's piece under the collar has paint
red under 140.

The depths with the paint count (`bash b5181.cap.sweep.sh all2 0,1,...,100`, 10:53:25 to 10:54:52 AM, on c9dc57f9;
lines in `scratch/b5181.cap.sweep.all2.txt`); rest: the dark paint is 0 px at every depth:

| depth mm | tick 124: cap | dark part | dark paint | cap + dark paint |
|---|---|---|---|---|
| 0 | 198 | 142 | 208 | 406 |
| 20 | 140 | 86 | 197 | 337 |
| 34 | 80 | 153 | 221 | 301 |
| 36 (as it stands) | 69 | 163 | 229 | 298 |
| 38 | 56 | 172 | 238 | 294 |
| 40 | 46 | 180 | 246 | 292 |
| 48 | 16 | 204 | 275 | 291 |
| 51 | 8 | 217 | 283 | 291 |
| 56 to 100 | 0 | 225 | 291 | 291 |

- The dark paint is at most 229 px from 0 to 36 mm and at no depth below; the cap is at most 8 px from 51 mm down
  and at no depth above. NO DEPTH FROM 0 TO 100 MM MEETS THE SEVEN BARS (4 mm is no depth: the cap cannot be told
  there). CLOSED UNMADE stands.
- From 40 mm down the opening holds 291 to 292 px that are the cap or the head's dark paint; lowering the cap turns
  cap px into dark-paint px one for one.

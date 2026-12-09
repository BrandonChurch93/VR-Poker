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

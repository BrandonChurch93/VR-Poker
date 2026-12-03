# The grey block in the eye of the stills: what draws it (MEASURED on this machine, 2 December, 6:34 to 6:40 PM MT)

Head: T1 with m3 (film 489d6fe3...), the rest face, `pose_stills.py --views=player,front --height=0.40 --size=860`
(0.465 file mm a pixel at the face). The still tool was NOT changed: the variants ran in a scratch copy of it
(`out/work/h11/eye_lamp.py`, not in the repo). The scratch copy with no flag gives the tool's own still again: 0 of 739,600 pixels differ.
"Block" = the pixels of the iris and the pupil (a disc 18.6 mm across) that are over 20 grey levels paler than in the same
still with the key lamp taken out of every mirror. His right eye / his left eye.

## What draws it

The one lamp of the still, the area lamp "key": 1.6 m square, 50 W, at (-0.9, -1.7, 0.8) m, about 2.1 m from the eyes.
The eyeball's three materials (white, iris, pupil) have roughness 0.03, so the ball mirrors the lamp as a four-sided picture.
The world (grey 0.82 times 0.3) is mirrored too, but evenly: it draws no shape.

| the still's lamp | view | the block on the iris and pupil | its place from the pupil's middle | grey level, mean / most | pixels at 250 or over |
|---|---|---|---|---|---|
| as it is (1.6 m square) | front | 116 / 103 px; 17 x 7 px = 7.9 x 3.3 mm | 3.8 / 4.8 mm to the picture's left, level with it | 134 / 162 | 0 |
| as it is | player's eye | 88 / 66 px; 17 x 7 and 16 x 5 px = 7.9 x 3.3 and 7.4 x 2.3 mm | 4.0 / 4.6 mm to the picture's left, 1.9 / 1.7 mm above | 129 / 160 | 0 |
| moved to x +0.9 m (the other side) | front | 95 / 146 px; 7.4 x 3.3 and 9.3 x 5.6 mm | 5.2 / 5.2 mm to the picture's RIGHT | 135 / 163 (215 in his left eye) | 0 |
| moved to x +0.9 m | player's eye | 66 / 91 px | 4.9 / 4.3 mm to the picture's right, 1.7 / 1.8 mm above | 130 / 157 | 0 |
| out of every mirror (glossy rays off) | both | none (this is the still the others are held against) | - | - | - |
| made 0.2 m square, same watts | front | no block; 12 / 13 px at the iris's rim and at the lid's edge | 8.9 mm to the left; 7.8 mm above | - | 3 / 0 |
| made 0.05 m square | front | no block; 13 / 19 px at the same two places | the same | - | 3 / 0 |
| the eyes' roughness 0.03 made 0.1, lamp as it is | front | 118 / 105 px; 7.9 x 3.7 and 7.9 x 3.3 mm | 3.7 / 4.7 mm to the left | 132 / 161 | 0 |

So: the block follows the lamp (it changes side when the lamp does), it goes when the lamp is out of the mirror, and it is the
lamp's own size: 7.9 mm wide on a ball of 22.0 mm radius is the picture of a lamp 1.6 m wide at 2.1 m (a sum: 8.0 mm).
Its top is cut by the upper lid: the whole picture would be about 8 mm high, 3.3 mm of it shows (a sum from the lid's edge at
+3.6 mm over the ball's middle; the hidden part was not seen). With the lamp made small its picture is a point that falls UNDER
the upper lid (no pale pixel on the iris or the pupil apart from the rim), and the lid's shadow on the ball turns hard.
A rougher eye (0.1) keeps the block.

## What a still's eye would have to carry to show what the game's frame shows

STATED by `origin/agent/world` (read, not run by me): the game's eye carries one small point of light from the bulb
(`config/look.json` `lightGroups.lamp.wide.eyesPoint`, `eyesFromBulb` true), about 3 x 3 px, 5 px at 255 in each eye's box of
5,220 px, about 0.57 file mm above the ball's middle. UNKNOWN: whether those numbers still hold on that branch today.

A trial of that in the scratch copy (the eyeballs alone, by Blender's light linking: the key lamp lights them but is out of
their mirror; one small lamp of 20 W, 0.075 m radius at 1.2 m, stands 3 degrees above the camera and is in their mirror only):

| view | the point on the iris and pupil | its place from the pupil's middle | pixels at 250 or over | pixels OUTSIDE the eyes' two boxes (90 x 60 px) that differ from the tool's still |
|---|---|---|---|---|
| player's eye | 17 / 18 px; 5 x 5 and 4 x 6 px = 2.3 x 2.3 and 1.9 x 2.8 mm | 0.8 mm right / 0.4 mm left, 1.6 mm above | 8 / 10 | 4,774 of 728,800, by at most 2 levels |
| front | 10 / 7 px; 4 x 3 and 3 x 3 px | 1.0 mm right / 0.2 mm left, 1.4 / 1.8 mm BELOW (the front camera stands lower than the eyes) | 3 / 1 | 3,775 of 728,800, by at most 2 levels |

So a still's eye would have to carry: (1) the big key lamp out of the eyeballs' mirror, and (2) a small lamp in the eyeballs'
mirror only, standing where its point falls inside the opening: near the camera's line, about 3 degrees above it for a point
1.6 mm above the pupil's middle from the player's eye. Where it must stand for the game's 0.57 mm was not tried (UNKNOWN).
THE STILL TOOL IS NOT CHANGED: with that trial 4,774 and 3,775 pixels outside the eyes' boxes move (at most 2 grey levels: the
render's noise falls otherwise once the lamps change). The rule was "every pixel outside the eyes' boxes stays as it was".
Numbers only. A way that would keep every such pixel: render the still twice and take the eyes' boxes alone from the second.
Not built; it is the lead's to rule.

## The flag `--lamp-in-eyes=0` of `pose_stills.py` (the lead's ruling of 6:51 PM MT, Dec 2, 2026)

All MEASURED on Dec 2, 2026 on T1 with m3 (film sha256 489d6fe3...), row R of `trials/mixes.sh` (the rest face
with the clench), `--views=player,front --height=0.40 --size=860`, 68 s for the two commands side by side.
The eyes' boxes are 90 x 60 px round each pupil; 728,800 pixels lie outside them.

| what | front | player's eye |
|---|---|---|
| no flag, against the still made before the flag was written: pixels that differ | 0 | 0 |
| flag against no flag, OUTSIDE the eyes' boxes: pixels that differ | 1,639 of 728,800 | 1,683 of 728,800 |
| the same: by how many grey levels at the most | 1 | 1 |
| flag against no flag, inside the boxes: pixels that differ, his right eye / his left eye | 1,874 / 1,442 of 5,400 | 1,667 / 1,530 of 5,400 |
| the same: grey levels at the most | 111 / 114 | 111 / 110 |
| the block (pixels of the iris and pupil over 20 levels paler than with the flag), no flag, right / left | 116 / 101 | 88 / 66 |
| the block, with the flag, right / left | 0 / 0 | 0 / 0 |

With the flag the eyes carry no point of light: nothing is put in the lamp's place. The game draws its own
point; no still of this tool shows it. The line a sheet made with the flag carries: "the eyes carry no point of
light in these stills; the grey block of the older stills was the still's own lamp (1.6 m square) mirrored in
the eyeball; the game draws its own point". A pair on one sheet is drawn with the same setting on both sides.

# B6294: result (9:11 AM Mountain Time, Dec 11). Misses first.

Prints beside this file: chain_tip, chain_a, chain_b, chain_preset, chain_back (.out); reads r2 to r9; the paper's
reads p1 to p7. Stills: stills/mouth1 at 6d248210. Two draws and one page read, one process at a time. Nothing
placed, named, carried, offered, laid or mended; no bar, pin or limit moved; no line of src changed.

## Misses and slips, by name

1. Forecast missed, (a): 1,117 green px; I wrote 300 to 900.
2. Forecast missed, (b): 17,578 green px in the whole still; I wrote 1,500 to 4,000. 59 of them in the mouth's box;
   I wrote 50 to 100 in 100.
3. Why 1 and 2, STATED from px and the print's box, not read from the scene: I reckoned px as if the head stood at
   its file's size. The lower row is 64.0 mm wide in the head's own frame (print r8) and spans 281 px in (b), where
   one mm of the room is 2.85 px (eye to row 1.621 m). So the head stands about 1.54 times its file's size in the
   room. With that the reader's 69.3 mm2 at level comes to about 1,140 px in (a), against 1,117 counted (I first
   wrote 1,130 here: a slip of the sum, mended in this line).
4. My tool's fault: in drawb6294.mjs two print lines meant for the control stand in the preset case's block. So
   (a)'s log has no line "the control:" (its json holds it, print r8), and the page read of (4) ended with exit 1
   AFTER the read was made and written whole (preset_read.json). I made no second run. I had not run the tool
   before its use.
5. My crop box for (a) (y 480 to 600) cuts the upper row off. A second crop (y 420 to 540) is the one on the stills
   branch; the count was on the whole still and is not touched by it.
6. git blame at the tip is not made: the scratch clone lacks the blobs and the two calls I made to the site's blame
   were refused (403, "graphql_denied_field"). I made no third. What stands in its place is said under (5).
7. git log -S over src for the joined line's 3,665 commits beyond the root clone's main is not made whole, for the
   same lack of blobs. What is and is not covered is said under (5).
8. Root went from 775 to 771 MB by the stills commit's objects.
9. In (a) one px that differs stands 42 px from any green px. Cause UNKNOWN.
10. My draws' instant is tick 60 of the laugh; the record's pose is "take F1.03 frame 124". I have not shown the two
    to be one instant. So "the page's pose" below is the page's at tick 60.

## (3)(a) The paint's control: MEASURED (9:03:44 to 9:04:12 AM, 28 s; root 775 MB before and after)

- Preset hand.before-draw before and after; seed 1987; the make by route, asked once; 0 console notes.
- Held: the one mesh with shapes under Sal's mount ("head", 70 shapes; it lacks none of the pose's 23). The weights
  read after both stills are the reader's 23 by name and value (sal_laughLowerRow 1, jawOpen 0.3). (R1) MET.
- The eye: aim (0.0031, 1.1661, -0.7209), eye (0.0339, 1.2275, 1.0355), 1.7577 m, 13.313 degrees; the head's
  forward in the room (0.0175, 0.0349, 0.9992).
- Green px: 1,117, all in the box, all on lit px of the plain still (luminance 79 to 193, median 175); x 461 to
  636, y 498 to 512; 176 columns; tallest 10 px, median 6. (R2) MET: the paint draws.
- Px that differ and are not green: 97; 96 of them within 1 px of a green px (the band's edge).
- SEEN: a green band of lower teeth along the bottom of the opening; the upper row lit above; the cigar across the
  right end of the mouth.

## (3)(b) The page's laugh at the seat, the paint's depth test off: MEASURED (9:04:36 to 9:05:00 AM, 24 s; root 775)

- (R3) MET. (R4) MET: the plain still is sha256 ddee4741, 0 px from the stills of 8:28 and 8:43 AM. (R5) MET: 25
  weights as at 8:43 AM, sal_laughLowerRow 0, sal_laughUpperLip 1, the same at both stills.
- Green px: 17,578 in the whole still; 59 in the mouth's box (x 330 to 700, y 510 to 630); 17,519 outside it.
- The green: x 406 to 686, y 627 to 699; 281 columns; median column 64 px, tallest 73.
- Against the plain still's dark opening (17,529 px, x 344 to 699, y 523 to 620): green px on it 0; on lit px
  17,578 (luminance 90 to 177, median 105). In all 281 columns the green's top is under the opening's lowest dark
  px: least 9, median 14, greatest 54 px. By the scale of slip 3 that is about 2.0, 3.2 and 12 mm of the file.
- SEEN: one green block wholly under the opening, over the lower lip and the chin; the opening dark; the upper
  row lit.
- So, MEASURED: at the page's pose at tick 60 the lower row lies wholly under the mouth's opening as the seat's
  eye sees it, behind the lower lip and chin. That is why 0 px of it showed at 8:43 AM.
- Px that differ and are not green: 369, every one within 1.4 px of a green px.

## (6) The 4 px of 8:43 AM: one line

MEASURED (print r9): the 4 px stand at the top edge of the green of (b), in columns where that green begins at
y 630 or 631, and their colours at 8:43 AM lie between the lip's and the paint's. STATED, not proven: they are px
where the paint, drawn 1 step nearer by its depth offset, came before the lip's skin in part of a px; so the
row's tips stand within that offset of the lower lip's outer skin at two places. Found, not mended. The smile's
teeth band on the make stays UNKNOWN.

## (4) The page opened with preset=night.open: MEASURED (9:05:50 AM, one process, no still, no head handed)

- Address ?mode=capture&tier=rough&w=1080&h=1080&preset=night.open&seed=1987.
- info().preset: night.later. The world's preset: night.later. Tick 0, game startTick 0.
- The console: "warning: VR Poker: preset=night.open is not usable; using night.later." (1 line on the preset of 39;
  the other 38 are "Failed to load resource ... 404", not read further).
- The page knows 144 presets: 107 begin "gag.", 21 "shop.", 3 "night.". Forecast held.
- So the 16 rows asked with "night.open" ran on night.later: MEASURED for the tip's page as built from the scratch
  clone; for the tree those rows were drawn on (/tmp/wt231) it is STATED, that tree not being opened.

## (5) The paper, by file and git log, no build

Whether the page ever played sal_laughLowerRow:
- The root clone, all 235 local refs, 10,644 commits, git log -S"sal_laughLowerRow" over src: 0 commits (print p1).
  Under tests, tools and pipeline the name enters with d35907d47 (Dec 8, 9:34 PM MT, "B4038's trial shape") and
  4a051640f (9:56 PM, "TRIAL sal_laughLowerRow ... a stiff turn of the lower row of 9 degrees").
- The tip 0743e0b4: 0 files under src hold it (Report 373).
- The joined line between the root clone's main (209e4958) and the tip is 3,665 commits; 63 touch face.ts or
  live.ts (53 not merges). Of the versions of those two files made after the trial shape's first commit, 10 blobs
  by name: 4 are held in the scratch clone and hold the name 0 times; 6 are not held and not read (print p3).
  So: never, in all I could read; UNKNOWN for those 6 versions and for other files of src in that range. The one
  read that would settle it: git log -S over src on a clone that holds the joined line's blobs.
- How it was played in the trial: pipeline/mouth/trials/b4038/b4038_driver.patch, a patch of src/faces/head.ts
  (applyFace), headed "TRIAL DRIVER (B4038, scratch tree only, not in git): sal_laughLowerRow takes the weight of
  sal_laughUpperLip". It was never a commit under src. The row's own file says the same (tests/head.sal-b4038-
  laugh-lower-row.test.ts line 19: "at the weight sal_laughUpperLip has at the peak").
Whose line face.ts 145 is:
- By git log -S"sal_laughUpperLip" over src in the root clone: one commit, 438d59f57, Dec 7, 7:01 PM MT, "B3059
  (1) & (2c): carry sal_laughUpperLip (3db1d2c1) with upper-teeth row and reword Donnie mark"; it adds the line
  to face.ts and the two lines (0.65, 0.35) to live.ts. git blame on a ref that holds it (agent/mouth-inside-fit-
  b3852, where the line is 88) names 438d59f57. Every commit is authored "Brandon Church" by the house rule, so
  git does not say which builder; the message names B3059. The files are the faces'. Blame at the tip itself: not
  made (slip 6).
What Sal's laugh would need, and the weight:
- One line beside face.ts 145 that sets sal_laughLowerRow to the same kJaw, and its like beside live.ts 952 and
  964 (0.65, 0.35); or, as my trial did, applyFace in head.ts giving the lower row the upper lip's weight. The
  weight at the laugh's peak: 1.0, which is what sal_laughUpperLip reads in the page at tick 60 and what the
  reader's pose holds. The page's head already holds the shape (the hold in (a) found it; it lacks none).
Which rows I forecast it to move:
- The two rough rows of tests/head.sal-b4038-laugh-lower-row.test.ts: NOT moved. That file reads the record
  pipeline/mouth/built/sal.laughstrip.json, made from the pair at the recorded pose with no draw; the pose there
  holds the shape at 1.0 already. They stay 0.207 and 0.226 against 0.25 to 0.40 whatever the page plays.
- Rows that draw Sal's laugh in the page would move. By name only, not opened: tests/faces.laugh-shapes,
  tests/faces.sal-laugh-cigar-lip-gap.browser, tests/faces.sal-laugh-upper-lip-drawn.browser,
  tests/scene.sal.mouth-drawn, tests/scene.sal.laugh-flap.browser. Which of them and which way: UNKNOWN.
- Whether the lower row would then be seen from the seat: UNKNOWN. In (b) its top stands 2.0 to 12 mm (median
  3.2) under the opening, and the page's other weights are not the reader's (jawOpen 0.22 against 0.30,
  mouthUpperUp 0.5 against 0.12, mouthLowerDown 0.22 and 0.25 against 0.08). What would settle it, not run: one
  draw with the page's own weights and only sal_laughLowerRow held at 1.
What I would ask of the files' owner, one line, not sent:
- "On the lead's word only: would Sal's laugh carry sal_laughLowerRow at the weight it gives sal_laughUpperLip
  (beside face.ts 145 and live.ts 952 and 964), with a red row first that counts the lower row's px in the
  opening from the seat?"

## Held

The two rough rows stay NOT MET at 0.207 and 0.226 against 0.25 to 0.40. The make 11352250 stays scratch. The clone
is back at d3a519d4, status and both heads as before.

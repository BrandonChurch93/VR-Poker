# B7479: the paper. The plate's place against my frame; the row at tick 92; what end (i) asks

Written at 11:13 PM MT. Root's free 1938 MB. Zero starts; no page; no copy; no line changed under src; no head's
file opened; no still opened. Pushed before this paper: words dc3619319; the search script and the reader
fa8af6a47 (sha 84ff421c53c86c12, 4c7b000eaff4aab0); find_1; lines_1, lines_2 and count_1 edc5070aa.

## 1. What fell and my faults, first

- No forecast fell. (Q1) held: YES, C6.21. (Q2) held: YES, with the limits of section 2. (Q3) held: 268 lines
  read on the pair by the reader (forecast 150, low 50, high 320). (Q4) held: the search ran once, exit 0,
  0.39 s.
- Faults of form: count_1 (a count of eight words in my two kept prints) was made by a command not pushed
  before it ran; two line counts of those prints (wc) and one search for three words in one print were made by
  hand to find where to read; the reckoning of section 2 was done by a sum at the prompt, shown here in full.
- GUARD: no hash, count or name in B7479 differs from my paper.

## 2. 4 (a): YES by file, the plate's WANTED place lies inside my frame. The place taken, in numbers: NOT READ

The view the plate is placed for, at my stills:
- My drawers set a free camera: eye (0, 1.20, 0.90), aim (-0.7625, 1.225, 0.072), 70 degrees (line 99 of
  each; the prints). The canvas is 1,080 by 1,080, so the shape is 1.
- src/capture/api.ts 358: a free camera is a "named" view. 363 to 364: then the captions are placed again for
  cameraSeatView of the drawn camera. 39 to 50: that view is the camera's own place and turn, its upright
  angle (70) and its width from the shape: 2 * atan(tan(35 degrees) * 1) = 70 degrees. So the frame is 35
  degrees each way from the aim.
- src/ui/system.ts 1708 to 1745: each caption the world holds is placed by placeCaption for that view, with
  the speaker's own face box as "speaker" (1726). If the world holds none, nothing is placed (1714).

The rule of the place, src/ui/placer.ts:
- 654 to 659: the first choice is just under the speaker's face; from there the nearest free place, lower
  before higher; a caption is always given a place, with as much of the card inside the view as can be.
- 708 to 716: the wanted place is held inside the view less captions.heldDegrees (6, config/showcase.json
  688) on every side: 70 - 12 = 58 degrees, so 29 degrees each way from the aim.
- 721 to 723: where the speaker is in view, the plate's middle is wanted at the middle of his face across,
  and under his face by a drop and half the plate's height, but not lower than the held edge.

The reckoning:
- The speaker is Vince (section 3) and my aim is a point of his own head (my drawer's line 90), 1.126 m from
  the eye: sqrt(0.7625^2 + 0.025^2 + 0.828^2). So he is in view, at the frame's middle, and 721 to 723 hold.
- One degree at the frame's middle is 13.5 px: 540 / tan(35 degrees) = 771.2 px for a tangent of 1.
- Across: the wanted middle is his face's middle, near column 540. Up and down: under his face, and no lower
  than 29 degrees under the aim less half the plate: row 540 + 771.2 * tan(29 degrees) = row 967 at the lowest
  for the plate's middle. The frame ends at row 1,080 (35 degrees).
- So the wanted place lies between the under side of his face and row 967: INSIDE the frame.
- Beside this: the 34 px lie at rows 548 to 553, columns 544 to 549, that is 0.6 to 1.0 degree under the aim
  and 0.3 to 0.7 across: on his face (b7398's print reads them on the head's triangles), where the rule does
  not want the plate.

NOT READ, by name: the drop's number (ui.caption.dropDegrees) and the face box's size, so how far under the aim
the plate begins; the plate's own size; the search for a free place after the first choice (placer.ts 731 to
1295 not opened), so the place TAKEN in numbers; whether a "forced" place left part of the plate outside. And
all of it holds only if the world holds a caption at tick 92 (section 3).

## 3. 4 (b): YES, a row is being spoken at tick 92: C6.21, Vince's. MEASURED by the page's own state in my kept prints

- Every still of both draws was taken at frame 46, tick 92: 4 stills in b7419 and 4 in b7430 (each print: 4
  cells with a still's sha256). There is no other still's tick.
- The page's state was printed 6 times in each draw (out/count_1.txt): each time worldTick 92, action laugh
  (since tick 4, until 104), and speaking: lineId C6.21, speaker Vince, startTick 0, endTick 235. Tick 92 lies
  inside 0 to 235. At 60 ticks a second (config/showcase.json 640) that is 1.53 s into a row of 3.92 s.
- The row as a file: script/lines.json 6259 to 6266: id C6.21, speaker Vince, kind "line", text "Heh.".
- Whether a caption stands for it at tick 92, by file: src/ui/system.ts 1063 to 1086 makes one for each row
  being spoken where (a) its "what" is "line" and it is not cut, (b) the row has caption parts, (c) one part
  spans the tick. My prints do not carry "what", the parts, or the world's captions: (a), (b), (c) NOT READ. So
  "a row is spoken" is MEASURED; "a caption is up" is likely by file and NOT READ.

## 4. 4 (c): what end (i) asks that counts cannot give (three lines)

1. End (i) asks whether a rule of record may move: B588 (1), look.json 61, "rough stays unshadowed at +0
   draws". Counts on this box say what moving it costs here in draws and triangles; they cannot say whether it
   may move, nor what it costs on a headset.
2. What would give it is the lead's ruling on that rule, and it rests on two things that are not mine: the
   room in rough's frame on a headset (a number of the builder who keeps rough's budget; I found none of record
   for the whole frame), and whether the dark is wanted there on rough at all (fresh eyes on a rough picture,
   the lead's to send; I offer no still and name no reader).
3. Beside end (i) and needing no rule moved: the multiply by 0.11 is ON by file for both heads, yet the 34 px
   read Lum 49.2 on rough with the shadow off. Whether that multiply is at work at those px on rough is NOT
   READ; it is the one number of my own that would say whether a shadow is the only road. I name no cause.

## 5. Standing

4 (b) of B7445 on paper, not granted, not started. Half A CLOSED as a reading; half B a road held; neither
offered. No commit under src. No head's file opened or changed. Limit of 32 not changed. No word from me to
another builder or reader. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. Found, not mended: the
list of PAPER_b7445.md; /tmp/b7419's 18 links. /tmp/b7419 and the stills stay as kept. Nothing called MET on
scratch. Nothing named, placed, offered or laid.

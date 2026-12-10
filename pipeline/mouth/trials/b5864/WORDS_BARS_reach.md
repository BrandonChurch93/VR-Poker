# WORDS_BARS_reach.md: words and bars before the tool's own check of B5864 (2). Written before any tool, Dec 10; no bar is moved or worded again after the read.

## What is checked
Report 347 read 0 px with the band's 37 triangles left out of the film lights' shadow pictures; that the switch reached the draw was STATED by its count and
by files, shown by no picture. This check asks one thing: does a switch laid the same way change a lit still at all.

## The second switch, named before the run
The thing left out: THE WHOLE HEAD SKIN SHAPE, the shape named `head` of VT102f, all its 43,171 triangles 0..43170 (skin, teeth, tongue, gums, lining, hair,
brow; the eyeballs and the toothpick are other shapes and stay). STATED as known to cast in that frame: by files the film head casts (Report 346; the first
run's print reads `casts: true` and 16 shadow draws of it), and it stands under the lamp over the man's own neck, collar and shoulders, which are in the frame.
Laid THE SAME WAY, in the same place, by the same lines as the first switch: with noshadow=1 in the address, a second index in which each triangle of the
range is flattened to one point; `onBeforeShadow` lays it, `onAfterShadow` lays the whole index back. ONE thing differs from the first switch: the range is
0..43170 in place of 43120..43156. The eye's pass draws the whole head as it stands. src/capture/api.ts is not changed; the shadow maps stay on.

## The run
The same frame as Report 347 (scratch clone at b581e6db, VT102f, film, hand.before-draw, the laugh's peak of C6.21, 1280 x 720, 70 degrees), ONE eye: the
code's seat eye C (0, 1.20, 0.90). Two draws, one at a time: as it stands, then with the switch on. All writes in shared memory (/dev/shm/mi/b5864). A failed
draw stops the chain, no second try. The switch is taken back at the end whatever happens (the first is taken back already: Report 347 (S4)).

## Checks of the tool
- (H0) the new still as it stands and Report 347's C_std (sha256 ff7226ed5ebb9871) differ in 0 px.
- (H1) the switch's count: off `bandOut: null`; on 43,171 triangles, an index of 129,513, shadowCalls 1 or more, afterCalls equal to shadowCalls.
- (H4) taken back: the clone at d3a519d4, status names proofb29.mjs alone (untracked), proofb29.mjs the same as its copy, `bandOut` 0 times in both files.

## The bar
- (H2) with the whole head left out of the lights' shadow pictures the still differs from the still as it stands in OVER 0 px. MET: a switch laid this way
  is shown by a picture to reach the draw; Report 347's 0 px for the band then stands as MEASURED of the still, the reach shown for this way of laying a
  switch (the band's own range still shown by its count alone: 74 index places changed). NOT MET (0 px): the switch is not shown to reach the draw, and
  Report 347's reading goes back to UNKNOWN by name.
Read with it, no bar: the count, the greatest step of 255, the box, lighter or darker.

## After the read
The four stills of Report 347 and the two of this run are removed from shared memory and the MB named; their sha256 lines stay in the prints.

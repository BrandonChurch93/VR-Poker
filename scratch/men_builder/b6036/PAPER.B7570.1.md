# PAPER.B7570.1 — three questions by file, zero starts

Written 1:33 AM MT, Sunday December 13, by men_builder. Checkout scratch/men_builder-b7162-top at de06a74e, tree clean.
Every claim is labelled MEASURED (I ran it and saw it), STATED (a document or someone says so) or UNKNOWN / NOT READ.
Headset: UNKNOWN by name; the emulator is not a headset.

## Misses first

- M1 (mine, said before anything else). Beside the reads by file I ran four small python reads with no forecast. No repo process was started by them (no node, no dev server, no test, no browser; pgrep 0 before and after). Three opened only my own stills in /dev/shm. ONE opened a repo file read-only: public/models/table/table.rough.glb, to take the felt's picture out of it in memory. If a script that opens a repo file counts as a read by script with no forecast (B6933), it is a miss of mine and is kept as a reading. It wrote three small files, all in /dev/shm/men_builder-b6106/b7556/ and none pushed: felt.albedo.copy.png (0.7 MB), marks.vince.jpg (0.13 MB), marks.donnie.jpg (0.15 MB).
- M2. The table's model file is a file of the table's. It was read and not touched.
- Guard: no hash, count or name in B7570 differs from my paper.
- No start, no forecast owed, no bound. Root 1,718 MB free and memory 6,886 MB available at 1:30:02 AM MT; lowest root read tonight on this order 1,718 MB.

## (i) Whose the paler hand is, and what makes the two hands differ

- Whose: Donnie's own LEFT hand. By sum from my runner's camera (place (0.17, 0.93, 0.12), aim (0.357, 0.762, 0.035)): the frame's right is room +z with a little +x. Donnie faces [-1, 0] (src/scenes/table/layout.ts l.74), so his left is +z. MEASURED by eye: in the B7551 seat still of the same tick 38,936 his left hand is at that side. Its place in numbers at that tick: NOT READ (no print of his left hand was made).
- MEASURED on my stills (pixel means, red, green, blue): right hand's back (146, 78, 51), right finger (154, 89, 61), the hand at the top right (216, 119, 87). The same split shows from the other two eyes at 38,936: seat still right fingers (157, 94, 67), left hand (228, 126, 96). Vince's two hands at 68,404 match: (213, 145, 117) and (221, 145, 120). So it is not a thing of the camera and it is Donnie's alone.
- What makes them differ, READ by file: a split by ROOM z in Donnie's own body-skin grade, src/world/lights.ts.
- l.1641 to 1644: for Donnie `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt`; for the other men `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` (by the skin's facing, not by place). `bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)` (l.1683).
- l.1650 to 1652 (`donnieHandLift`): `bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask`, and both the direct and the indirect light on the skin are multiplied by `mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL)`.
- l.1645 (`bounceSide`): for Donnie the shadow bounce is multiplied by `(1.0 - bsUp)`.
- l.1648 (`capSnippet`), with Donnie's capStart 0.04 and capKnee 0.068 (l.220 to 221): where `bsUp > 0.001` the skin's light over 0.04 is pressed down under a soft knee.
- Read together: Donnie's skin near the felt at room z of 0.24 or more is lifted by (2.08, 1.26, 1.58), keeps its bounce and is not capped; his skin near the felt at room z of 0.04 or less gets no lift, no bounce and the cap. His left hand rests on the +z side. His right hand at the pile is at z -0.039 (wrist) to 0.040 (pads' middle) by my print, y 0.749 to 0.829, so it is on the dark side of the split. At his rest the right hand is not there. Vince's split is by facing, the same for both hands, and his hands match.
- Limits. The split is READ, not proved by a run: no still with the grade off was made (not granted) and no word of the address that turns this grade off was found by one grep (NOT READ further). The numbers do not reconcile by sum: the stills' linear ratio left over right is about (2.4, 2.5, 3.2) against the lift's (2.08, 1.26, 1.58); the cap and the tone curve lie between and were not summed (NOT READ). Whether his left hand is under y 1.02 at that tick: NOT READ; if it is higher, the lift is 0 there and the cap on the right hand alone makes the split. Which of the three material names his hands wear on rough (l.231 to 233, all three are Donnie's): NOT READ. Which ruling asked for the split by z: NOT READ.
- Ruled out by sum (carried from my working): the bottle's shadow (falls outward), whisky between the eye and the hand (none). The three top up stacks in the air over his wrist: only the hand's back edge lies under the first by sum from a bulb at (0, 1.70, 0); not read through, so a part of the dark on the hand's back may be theirs (NOT READ).
- The men's hand light of l.867 to 880 and l.1731 to 1765 (word `menhands=0`, l.867) is one scale for a man's material, the same for both hands; it does not split them.
- Not judged, not mended. It is a line under src/world: paper, and it comes to you.

## (ii) What casts the two dark patches in Vince's still

- Nothing casts them. They are painted in the felt's own picture: the image `table.felt.mat_albedo` (1024 by 1024, jpeg, 145,720 bytes) inside public/models/table/table.rough.glb, material `table.felt.mat`, node `table.felt`. MEASURED by eye on a copy: seven dark ragged star-like marks and five faint rings. STATED kit/04-LOOK.md l.31: "Wear. ... burns and rings in the felt".
- MEASURED by sum. The felt's mesh in that file (641 points, x and z from -0.52 to 0.52, y 0.7388 to 0.7400) maps u = 0.9524 x + 0.5 and v = 0.9524 z + 0.5 with residue 0.0000. The seven marks at picture points (404, 301), (176, 466), (430, 565), (262, 643), (340, 806), (820, 661), (700, 760) therefore lie on the felt at (-0.111, -0.216), (-0.345, -0.047), (-0.084, 0.054), (-0.256, 0.134), (-0.176, 0.301), (0.316, 0.153), (0.193, 0.254).
- Thrown through my runner's camera for Vince (place (-0.19, 0.93, -0.12), aim (-0.376, 0.765, 0.020), 40 degrees, 2720 by 1530): two of the seven fall in the frame. (-0.345, -0.047) lands at (1656, 1262), mean there (22, 16, 8), darkest 13 px box 32 px off. (-0.256, 0.134) lands at (125, 1037), mean there (14, 10, 5), darkest box 65 px off. The felt between reads (86, 113, 68). MEASURED by eye on a marked copy: both circles sit on the two patches you name, the first under and right of the hanging fingers' ends, the second at the frame's left edge, left of the piles.
- The same thrown through Donnie's camera puts one mark, (0.316, 0.153), at (2252, 1473): the frame's bottom edge right of the words panel, where a dark fleck shows by my eye.
- The faint curved lines on the felt in both stills are the picture's rings by my eye (not summed).
- The fingers' own shadow is a separate, softer dark shape on the felt directly under the fingers; it is not one of the two.
- Limits: that the table's model is laid with no turn was not read by file; the two landings within 32 and 65 px say so for this pair. The film tier's file (table.film.glb) NOT READ. Who painted the marks and where (a tool, a ruling): NOT READ.

## (iii) Is there a switch today that leaves the words panel out of a still

- YES, READ by file: the address word `captions=0`.
- config/showcase.json l.683 to 691: the `captions` block, `"on": true` (l.684), `"captureSwitch": "captions=0"` (l.691).
- src/core/address.ts l.170: `captions: yesNo("captions", d.captions)`.
- src/main.ts l.79 (the default is `config.captions.on`) and l.148 (passes `address.captions`).
- src/capture/api.ts l.740 to 745: `setCaptions(on)` sets `night.engine.world.ui.captionsOn`; its own words: "The switch of capture (captions.captureSwitch) and of the review menu".
- src/ui/words3d.ts l.432: `if (frame.captions && u.captionsOn)` draws them. src/ui/system.ts l.1063 and l.1482 lay captions only when on.
- Why the panel was in my frames: my runner's address carried no `captions` word, so the default (on) stood; src/capture/api.ts l.358 a free camera makes `named` non-null, and l.360 to 365 then place the captions against the drawn camera (B2099 (2) by the file's own comment).
- NOT READ: whether a night with the words off is the same night to the tick (`captionsOn` lives in world.ui); whether `setCaptions(false)` called at the still's tick, after the walk, would leave the walk untouched. No still without the panel was made: not granted.

## NOT DONE by name

Any start on B7570; a still without the words panel; a second start; any of M1, M2, T1, T2, T3 typed; any fetch; any line under src; the line at onmove.ts 161, 162; a file of the table's written; a test of record; a build; film; the stills pushed; a word to another builder, a reader or the clerk; any start on c1b279ea, 9bb19190 or c3d3f898 and the weak place of PAPER.B7519.1 (6)(b); the clock's two numbers behind waitTicks; whose line sets the push's first tick; how many rolls a man has at a tick; the pads' own side seen; Vince's thumb and the piles under the panel; Donnie's left hand's place in numbers; seeds 2 and 3; a headset; A4 to A8; any forecast for the 855; the held payments' rows.

## Standing

- Nothing named, offered, laid or joined. Nothing called MET; a read on scratch calls nothing MET.
- de06a74e is closed and scratch, with 186b70d5 and every other scratch hash. c1b279ea, 9bb19190 and c3d3f898 are the first table's scratch and are called nothing by me. 47016648 stays the named hash.
- Vince's two rows of tests/men.pacestep.test.ts stay red by name until a lay. No title re-worded, no count pinned again. T5, T7 and the rail on the held payments stay NOT MET by name. The words of tests/men.test.ts 418 stay.
- No bar, pin, limit, tick, seed or test of record changed. No clip, body file, line under src or file of the table's changed by me. No rebase, no fetch. Nothing sent to another builder, the joiner, a reader or the clerk.
- FOUND, NOT MENDED: (a) as B7551 (5) words it; (b); (c) with nine cells; and the finding of B7537 (4) as B7547 (4) words it, with its limits and B7556 (2). None of M1, M2, T1, T2, T3 is chosen or typed. The one line at onmove.ts 161, 162 is NOT TYPED.
- An eye that leans and film stay NOT READ. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name.
- The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
- No correction line in this paper. C52 is in RUN.B7556.2; the next is C53.
- I start nothing more without your word.

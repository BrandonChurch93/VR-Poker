# RESULT_D_b6803: the page run of B6803 (2), as read

The clock read 11:02 PM MT before this paper was written. Words, drawer, chain and result tool were pushed before the run (f2e351d59, amended
8cde2bf8f on B6813; the remote read 8cde2bf8f before the start). ONE run, one start. Every string in the blocks below is the pushed result
tool's print as it came (`out/d/stage_d_result.out`); `chain_b6803d.sh paper` says whether this paper holds each of them.
Labels: MEASURED (read from a print), STATED (said, not read), UNKNOWN. No cause is named. Nothing is called good, fixed, clean or verified.

## Misses, first

- B6819 (10:59 PM) widened the bound to 360 s while the run was under way with the 330 s bound of B6813 pushed in the chain. The run stayed as
  started; it ended by itself at 315 s, under both bounds.
- When I ran the result stage I put a display filter after it in the same call. The kept print (`stage_d_result.out`) is whole, 106 strings;
  the filter hid none that I needed, but it was a second thing in the call.
- The frame-20 read was laid into the run before B6819 asked for it (it was in my layout as (1)'s lacking number). STATED, so it is seen.

## The run (MEASURED)

```
run.1 | 10:56:21 PM before the ONE page run of B6803 (2), the control at frame 46, the reads at the head's draw and frame 20: root 1982 MB, /dev/shm 2093 MB, load 0.06, memory 4915 MB; the browser /home/user/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell (Google Chrome for Testing 159.0.8154.6 ); the drawer sha256 fbadfca5725c1853
run.2 | the run: exit 0 (124: ended from outside at the bound of 330 s; 7: the drawer's own stop or a failure, see the log), 315 s
run.3 | files: 30, png 27, 40 MB
run.4 | 11:01:36 PM after the run: root 1982 MB, /dev/shm 2054 MB, memory 4882 MB; processes of the shell left: 0
r.print | the drawer's print: 314 s; cells 4 of 4; reads at the head's draw 2 of 2; frame 20 read: yes; the error it holds: none
r.left | left out by the drawer's own stops (310 s a cell, 324 s a read, 320 s frame 20): none
r.checks | the drawer's own checks: {"headAsks": 1, "headSha256": "cf2fda54cd2315dc", "notesThatAreErrors": 0, "paintLeftTheWeights": true, "paintsHeldTheHeadsOwnWeightsArrayInEveryCell": true, "soundAsks": 38, "soundWithTheTipsBytes": 38, "weightsTheSameInEveryCellOfAFrame": true}
r.first | frame 0 timed first: {"limit": 310, "seconds": 12.7}
r.scan | the scan: 53 frames; the same frame, action and jawOpen as read K's at 53 of 53; the instant by b6374's rule: frame 46, jawOpen 0.35537; the frames stilled: [46]
r.f46 | frame 46 as the page gave it: action laugh, tick 92, line C6.21, jawOpen in the scan 0.35537
```

- Forecast 318 s (band 305 to 335 s): the run took 315 s by the chain, 314 s by the drawer. In band.
- Forecast 40 MB (band 30 to 55 MB), 27 stills: 40 MB, 27 png. In band. Root 1,982 MB before and after.
- Nothing was left out by the drawer's own stops. The scratch clone was put on the tip before and back after (prints kept).

## The control: frame 46 by this drawer beside b6374's own (MEASURED)

```
k.c1 | frame 46, c1: px of parts 1 to 5 apart from the opening 0 by this drawer; b6374's own drawer 0: the same; the opening 941 px, box x 497 to 580, y 529 to 554; by part {}; px a part: upper teeth 490 (differ 496); lower teeth 0 (differ 1); tongue 19 (differ 25); gums 308 (differ 381); lining 155 (differ 180)
k.c2 | frame 46, c2: px of parts 1 to 5 apart from the opening 9 by this drawer; b6374's own drawer 9: the same; the opening 908 px, box x 498 to 582, y 529 to 549; by part {'tongue': 8, 'lining': 1}; px a part: upper teeth 455 (differ 458); lower teeth 0 (differ 0); tongue 8 (differ 14); gums 321 (differ 381); lining 153 (differ 179)
k.c3 | frame 46, c3: px of parts 1 to 5 apart from the opening 12 by this drawer; b6374's own drawer 12: the same; the opening 880 px, box x 499 to 576, y 529 to 553; by part {'lower teeth': 1, 'tongue': 9, 'lining': 2}; px a part: upper teeth 500 (differ 509); lower teeth 1 (differ 2); tongue 9 (differ 12); gums 254 (differ 310); lining 159 (differ 189)
k.c4 | frame 46, c4: px of parts 1 to 5 apart from the opening 3 by this drawer; b6374's own drawer 3: the same; the opening 851 px, box x 497 to 580, y 529 to 556; by part {'lower teeth': 1, 'gums': 2}; px a part: upper teeth 468 (differ 489); lower teeth 1 (differ 3); tongue 31 (differ 41); gums 248 (differ 309); lining 136 (differ 167)
k.counts | frame 46: this drawer's count is b6374's own drawer's at 4 of 4 cells read (4 asked): this drawer [0, 9, 12, 3], b6374's [0, 9, 12, 3]
k.bytes | frame 46: this drawer's stills are byte for byte b6374's own (sha256): plain 4 of 4, painted 20 of 20; not the same: none
k.paints | after the cell each paint holds the head's own weights array: 4 of 4; the paint left the weights as they were: 4 of 4
```

- STATED from these: with the one clause lifted (countdraw_b6777.mjs line 90; ctrldraw_b6803.mjs line 108) this drawer draws frame 46 as
  b6374's own drawer drew it: 0, 9, 12, 3, and all 24 stills byte for byte. So its counts stand beside b6374's.
- This drawer's line of stills is item 2's (change 6 and all). Item 2's counts at frames 15, 9 and 20 are therefore of a drawer that gives
  b6374's own numbers at frame 46. (2)'s run also read frame 20's c1 still as byte for byte item 2's (below).

## The reads at the head's draw, frame 46 (MEASURED)

```
h.c2 | frame 46, c2: draws of the head in the still 1 (the first is read); the hook put back: True; error: none; the read still's bytes are the control's plain's: True (f9b7afe88e933da6 beside f9b7afe88e933da6); the geometry drawn is the head's own: True; index count 37938 (12646 triangles; the file 12646); shapes in the geometry 68; shapes are added to the place (relative): True; viewport [0, 0, 1080, 1080]; drawing buffer [1080, 1080]
h.c3 | frame 46, c3: draws of the head in the still 1 (the first is read); the hook put back: True; error: none; the read still's bytes are the control's plain's: True (f36f01080fceefe5 beside f36f01080fceefe5); the geometry drawn is the head's own: True; index count 37938 (12646 triangles; the file 12646); shapes in the geometry 68; shapes are added to the place (relative): True; viewport [0, 0, 1080, 1080]; drawing buffer [1080, 1080]
m.c2 | frame 46, c2: the head's matrixWorld at its draw beside b6537's probe's: greatest difference of 16 numbers 9.62e-10; the bound program's modelViewMatrix beside the mesh's: 2.49e-08; the bound program's projectionMatrix beside the camera's: 3.89e-08; the camera's projectionMatrix beside the lay's MADE one: 0.000668
m.c3 | frame 46, c3: the head's matrixWorld at its draw beside b6537's probe's: greatest difference of 16 numbers 9.62e-10; the bound program's modelViewMatrix beside the mesh's: 2.51e-08; the bound program's projectionMatrix beside the camera's: 3.89e-08; the camera's projectionMatrix beside the lay's MADE one: 0.000668; the camera's matrixWorld beside the lay's MADE one (c3's eye): 4.94e-10
```

## The 68 weights by name, number for number (MEASURED)

```
w.count | read at frame 46, c2: weights in the head's own array 68; names in its dictionary 68; the file's 68 names stand at the same number in the page's dictionary at 68 of 68
w.eyeBlinkLeft | eyeBlinkLeft: the head's own array 0.13743215653881433 | the bound program 0.13743215799331665 | b6537's probe 0.137432157 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookDownLeft | eyeLookDownLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookInLeft | eyeLookInLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookOutLeft | eyeLookOutLeft: the head's own array 0.703125 | the bound program 0.703125 | b6537's probe 0.703125 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookUpLeft | eyeLookUpLeft: the head's own array 0.15586586029193783 | the bound program 0.1558658629655838 | b6537's probe 0.15586586 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeSquintLeft | eyeSquintLeft: the head's own array 0.5674285714285714 | the bound program 0.5674285888671875 | b6537's probe 0.567428571 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeWideLeft | eyeWideLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeBlinkRight | eyeBlinkRight: the head's own array 0.13743215653881433 | the bound program 0.13743215799331665 | b6537's probe 0.137432157 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookDownRight | eyeLookDownRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookInRight | eyeLookInRight: the head's own array 0.6300000000000001 | the bound program 0.6299999952316284 | b6537's probe 0.63 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookOutRight | eyeLookOutRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeLookUpRight | eyeLookUpRight: the head's own array 0.15586586029193783 | the bound program 0.1558658629655838 | b6537's probe 0.15586586 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeSquintRight | eyeSquintRight: the head's own array 0.5674285714285714 | the bound program 0.5674285888671875 | b6537's probe 0.567428571 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.eyeWideRight | eyeWideRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.jawForward | jawForward: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.jawLeft | jawLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.jawRight | jawRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.jawOpen | jawOpen: the head's own array 0.35537142857142856 | the bound program 0.3553714156150818 | b6537's probe 0.355371429 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthClose | mouthClose: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthFunnel | mouthFunnel: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthPucker | mouthPucker: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthLeft | mouthLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthRight | mouthRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthSmileLeft | mouthSmileLeft: the head's own array 1 | the bound program 1 | b6537's probe 1 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthSmileRight | mouthSmileRight: the head's own array 1 | the bound program 1 | b6537's probe 1 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthFrownLeft | mouthFrownLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthFrownRight | mouthFrownRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthDimpleLeft | mouthDimpleLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthDimpleRight | mouthDimpleRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthStretchLeft | mouthStretchLeft: the head's own array 0.45 | the bound program 0.44999998807907104 | b6537's probe 0.45 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthStretchRight | mouthStretchRight: the head's own array 0.45 | the bound program 0.44999998807907104 | b6537's probe 0.45 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthRollLower | mouthRollLower: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthRollUpper | mouthRollUpper: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthShrugLower | mouthShrugLower: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthShrugUpper | mouthShrugUpper: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthPressLeft | mouthPressLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthPressRight | mouthPressRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthLowerDownLeft | mouthLowerDownLeft: the head's own array 0.19742857142857145 | the bound program 0.19742856919765472 | b6537's probe 0.197428571 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthLowerDownRight | mouthLowerDownRight: the head's own array 0.19742857142857145 | the bound program 0.19742856919765472 | b6537's probe 0.197428571 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthUpperUpLeft | mouthUpperUpLeft: the head's own array 0.13820000000000002 | the bound program 0.13819999992847443 | b6537's probe 0.1382 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.mouthUpperUpRight | mouthUpperUpRight: the head's own array 0.13820000000000002 | the bound program 0.13819999992847443 | b6537's probe 0.1382 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.browDownLeft | browDownLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.browDownRight | browDownRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.browInnerUp | browInnerUp: the head's own array 0.9 | the bound program 0.8999999761581421 | b6537's probe 0.9 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.browOuterUpLeft | browOuterUpLeft: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.browOuterUpRight | browOuterUpRight: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.cheekPuff | cheekPuff: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.cheekSquintLeft | cheekSquintLeft: the head's own array 0.4976857142857143 | the bound program 0.4976857006549835 | b6537's probe 0.497685714 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.cheekSquintRight | cheekSquintRight: the head's own array 0.4976857142857143 | the bound program 0.4976857006549835 | b6537's probe 0.497685714 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.noseSneerLeft | noseSneerLeft: the head's own array 0.11 | the bound program 0.10999999940395355 | b6537's probe 0.11 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.noseSneerRight | noseSneerRight: the head's own array 0.11 | the bound program 0.10999999940395355 | b6537's probe 0.11 | to nine figures the probe's: True | as a 32-bit float the program's: True
w.tongueOut | tongueOut: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_sil | viseme_sil: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_PP | viseme_PP: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_FF | viseme_FF: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_TH | viseme_TH: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_DD | viseme_DD: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_kk | viseme_kk: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_CH | viseme_CH: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_SS | viseme_SS: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_nn | viseme_nn: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_RR | viseme_RR: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_aa | viseme_aa: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_E | viseme_E: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_I | viseme_I: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_O | viseme_O: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.viseme_U | viseme_U: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.vince_toothpickBite | vince_toothpickBite: the head's own array 0 | the bound program 0 | b6537's probe 0 (not printed there) | to nine figures the probe's: True | as a 32-bit float the program's: True
w.sum | the 68 weights at the head's draw, frame 46: not 0 in the head's own array 22, in b6537's probe 22; to nine figures the probe's at 68 of 68; as a 32-bit float the bound program's at 68 of 68; the greatest difference from the probe 4.61e-10 (eyeBlinkLeft); c3's read holds the same numbers as c2's at 68 of 68; morphTargetBaseInfluence: the program 1, by the mesh 1
```

## The four triangles' corners as the page held them at the draw (MEASURED)

```
t.9462 | triangle 9462 at c2, frame 46: its rows by the page's own index [2697, 2774, 2676], by the file [2697, 2774, 2676]: the same; the rows' places at rest beside the file's: greatest difference 0 m; shapes that move each corner [7, 8, 8]; corners as the page held them at the draw (its own index, position, shapes, weights, matrices) (505.698, 551.138), (503.732, 537.788), (504.769, 545.201) px at depth 1.166957, 1.173076, 1.164605 m; by the lay (505.698, 551.138), (503.732, 537.788), (504.769, 545.201) px at depth 1.166957, 1.173076, 1.164605 m; the page's from the lay's: at most 0.0006 px and 0.0005 mm of depth; by the file's rows and shapes with the bound program's own weights and matrices (505.698, 551.138), (503.732, 537.788), (504.769, 545.201) px at depth 1.166957, 1.173076, 1.164605 m; from the lay's: at most 0.0006 px and 0.0004 mm; from the page's own: at most 0.0000 px and 0.0000 mm
t.8765 | triangle 8765 at c3, frame 46: its rows by the page's own index [2634, 2765, 2766], by the file [2634, 2765, 2766]: the same; the rows' places at rest beside the file's: greatest difference 0 m; shapes that move each corner [8, 9, 8]; corners as the page held them at the draw (its own index, position, shapes, weights, matrices) (497.942, 526.918), (496.821, 531.839), (499.212, 522.892) px at depth 1.138374, 1.155698, 1.140358 m; by the lay (497.942, 526.918), (496.821, 531.839), (499.212, 522.892) px at depth 1.138374, 1.155698, 1.140358 m; the page's from the lay's: at most 0.0006 px and 0.0003 mm of depth; by the file's rows and shapes with the bound program's own weights and matrices (497.942, 526.918), (496.821, 531.839), (499.212, 522.892) px at depth 1.138374, 1.155698, 1.140358 m; from the lay's: at most 0.0006 px and 0.0003 mm; from the page's own: at most 0.0000 px and 0.0000 mm
t.8772 | triangle 8772 at c3, frame 46: its rows by the page's own index [2783, 2784, 2706], by the file [2783, 2784, 2706]: the same; the rows' places at rest beside the file's: greatest difference 0 m; shapes that move each corner [8, 12, 8]; corners as the page held them at the draw (its own index, position, shapes, weights, matrices) (502.300, 562.343), (512.958, 568.947), (501.060, 561.416) px at depth 1.168004, 1.179937, 1.181334 m; by the lay (502.300, 562.343), (512.958, 568.947), (501.060, 561.416) px at depth 1.168004, 1.179937, 1.181334 m; the page's from the lay's: at most 0.0004 px and 0.0005 mm of depth; by the file's rows and shapes with the bound program's own weights and matrices (502.300, 562.343), (512.958, 568.947), (501.060, 561.416) px at depth 1.168003, 1.179937, 1.181334 m; from the lay's: at most 0.0004 px and 0.0005 mm; from the page's own: at most 0.0000 px and 0.0000 mm
t.11358 | triangle 11358 at c3, frame 46: its rows by the page's own index [5476, 5477, 5482], by the file [5476, 5477, 5482]: the same; the rows' places at rest beside the file's: greatest difference 0 m; shapes that move each corner [1, 1, 2]; corners as the page held them at the draw (its own index, position, shapes, weights, matrices) (529.091, 557.000), (527.659, 552.851), (533.456, 571.748) px at depth 1.126638, 1.116902, 1.133347 m; by the lay (529.091, 557.000), (527.659, 552.851), (533.456, 571.748) px at depth 1.126638, 1.116902, 1.133347 m; the page's from the lay's: at most 0.0006 px and 0.0003 mm of depth; by the file's rows and shapes with the bound program's own weights and matrices (529.091, 557.000), (527.659, 552.851), (533.456, 571.748) px at depth 1.126638, 1.116902, 1.133347 m; from the lay's: at most 0.0006 px and 0.0002 mm; from the page's own: at most 0.0000 px and 0.0000 mm
t.sum | corners within 0.05 px and 0.05 mm of depth of the lay's: by the page's own numbers 12 of 12 read (12 asked); by the bound program's own weights and matrices 12 of 12 made
```

- STATED from these: at the head's draw the page held the four triangles where the lay holds them: 12 of 12 corners within 0.0006 px and
  0.0005 mm of depth, the same three rows by the page's index as by the file, the rows' places at rest the file's own, and the bound
  program's own weights and matrices give the same corners. L1 (the page holds the corners elsewhere than the lay) is NOT met by these numbers.
- What stays open: L2 (row 10). These numbers say nothing of it. Each of the four px is still counted; the four px stay.
- R-c is DONE by this run (the 68 weights by name and the corners as the page holds them).

## Frame 20 (MEASURED)

```
n.20 | frame 20 asked after the reads: action laugh, tick 40, jawOpen in the scan 0.198; at c1: draws of the head 1; the hook put back: True; error: none; the still's bytes are item 2's own plain of that frame and cell (b6777): True (956c76b810ee62ef beside 956c76b810ee62ef); weights not 0: 22 of 68, jawOpen 0.198
n.20m | the head's matrixWorld at its draw, frame 20 beside frame 46 (this run's own reads): greatest difference of 16 numbers 0.0473752; its place [-0.807976, 1.33384, 0.08764] beside [-0.7606, 1.332108, 0.071701], 50.015 mm apart; its forward axis turned 1.4759 degrees; beside b6537's probe's (frame 46): 0.0473752
n.20f | frame 20's matrixWorld and 68 weights as read are written to /dev/shm/mi/b6803/draw2/frame20_head.json (shared memory; nothing in the tree)
```

- STATED from these: at frame 20 the head stands 50.015 mm from its frame-46 place and its forward axis is turned 1.4759 degrees. The aim of
  every cell was made once, at frame 46. This is what the first by-sum read of (1) lacked; the second (px20b_b6803.py) uses it.

## The forecasts of WORDS_D_b6803.md (written before the run)

```
g1 | (G1) the scan as K's at 53 of 53 and the instant frame 46: HELD
g2 | (G2) frame 46's four counts by this drawer are 0, 9, 12, 3: HELD ((4, 4))
g3 | (G3) its 24 stills are byte for byte b6374's own: HELD ((4, 4, 20, 20))
g4 | (G4) both reads: the head drawn, the hook back, no error, the read still's bytes the control's plain's: HELD (2 of 2)
g5 | (G5) the 68 weights are the probe's to nine figures at 68 of 68: HELD (68); the bound program's as 32-bit floats at 68 of 68: HELD (68)
g6 | (G6) the page's corners are within 0.05 px and 0.05 mm of the lay's at 12 of 12: HELD ((12, 12, 12, 12))
g7 | (G7) the head's matrixWorld at frame 20 differs from frame 46's by more than 0.001 in one or more of its 16 numbers: HELD (0.047375161289744394)
```

Seven of seven HELD.

## Not done, by name

- The verdict on the px (472, 535) at frame 20: NOT READ until px20b_b6803.py is run (pushed with this paper, before it runs).
- No still of this run is pushed or sent; the 27 stills, the sheet and the print's stills stay under /dev/shm/mi/b6803/draw2.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET by name. R-b stays as ruled. Row 10 (L2) stays open.
- No src line changed, no head file changed, nothing placed, offered, laid or deleted. No second run.

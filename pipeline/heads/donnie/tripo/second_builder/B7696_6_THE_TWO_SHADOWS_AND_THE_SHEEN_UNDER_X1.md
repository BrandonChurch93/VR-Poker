# B7696 6: the two shadows and the lights' sheen under X1, measured

ONE start, three launches, no retry. Film, night.later, seed 3, tick
190, the seat. Measuring texts on the served copy alone: no file
changed under src, config, tests or the heads of record; nothing
landed or placed; the copy NOT opened. Nothing chosen. No bar MET.

## MISSES FIRST

1. My paper f58da9fc7 names line 908 for the lamp's castShadow. Line
   1052 sets it on every frame and would have undone a change at 908.
   S2 changed line 1052 instead, to hold the ruling's words ("the
   lamp's castShadow false"). Said in the env (55388f551) and in
   STATE (e247ec6b5) BEFORE the start; it is a line the ruling did
   not read. If that was wider than granted, the miss is mine.
2. F4 FELL: I forecast 0 px outside his head's box changed in S1.
   31,357 changed: the top's shadow lies on his body and the felt as
   well, and the text turned it off at every seat.
3. F1 STOOD only at its low edge: point 0.3196, measured 0.3030.
4. S3 turns off the LIGHTS' sheen on his face material only. The
   surround's sheen (indirect) is NOT touched and NOT READ.
5. The measure's and the sheet's json still say "B7678" in their
   "what" lines, and the sheet's json calls the whole sheet "holds px
   of P3: false": WRONG; the right word is beside it.
6. S1's text is castShadow false, not the shadow's strength at 0: I
   take the two as alike below; that is NOT measured.

## The start

Patterns printed against the tree first (b7696_patterns.print.json):
S1, S2, S3 each found ONCE in the file and ONCE in the served text.
Before each launch: pgrep 0; memory 5,029, 5,015, 5,022 MB; root
2,080 MB. Launches 105.3 s, 106.6 s, 110.9 s by the tool; 324 s for
the three, bound 370.26 s. Least memory by launch 2,390, 2,333, 2,197
MB, floor 1,600. Each ended at 0 and drew its still (12f51f65,
f5315ea0, 705eb1bc); the head served each time was db9ba1f1.

## The cells (levels before tone; tool b7678.measure.py)

    still                    PATCH   of P3's  CHEEK   of P3's  P/C
    A   as the page stands   0.1353  0.38     0.5597  1.41     0.242
    X1  reach 5.0, R1 grade  0.2817  0.796    0.3982  1.005    0.707
    S1  X1, top shadow off   0.3030  0.856    0.3993  1.007    0.759
    S2  X1, lamp shadow off  0.2817  0.796    0.3982  1.005    0.707
    S3  X1, lights' sheen 0  0.2812  0.794    0.3889  0.981    0.723
    P3  the copy, as kept    0.3539  1        0.3963  1        0.893

Clipped px in PATCH and CHEEK: A 466 (cheek); the others 0. Skin
clipped elsewhere on his head: S1 33, the others 0. Px changed
against A outside his head's box: X1 0, S1 31,357, S2 37,865, S3 0.

## The F lines

- F1 S1 PATCH in 0.30..0.36: 0.3030. STOOD (see miss 3).
- F2 S1 CHEEK in 0.398..0.43: 0.3993. STOOD.
- F3 S2 PATCH in 0.28..0.30: 0.2817; CHEEK in 0.398..0.42: 0.3982.
  STOOD.
- F4 S1 0 px outside the box: 31,357. FELL. S2: 37,865, counted.
- F5 S3 PATCH in 0.259..0.2817: 0.2812; CHEEK in 0.366..0.3982:
  0.3889; P/C in 0.68..0.73: 0.723. STOOD.

## What lies on the patch

- THE TOP'S SHADOW: RECKONED, it lies on the patch, in part. Ground:
  S1 against X1, one text apart. With it off the patch rises 0.0213
  (0.076 of its level) and the cheek 0.0011. P/C 0.707 to 0.759.
- THE LAMP'S SHADOW: RECKONED, it does NOT lie on the patch or the
  cheek. Ground: S2's two sets equal X1's to four places, and the
  same count of px moved inside his head's box (20,172), while 37,865
  px moved outside it: the shadow did go off, in the room.
- THE LIGHTS' SHEEN: RECKONED. Patch 0.0005 (0.002 of its level),
  cheek 0.0093 (0.023). Without it P/C is 0.723. The sheen is not
  what parts them. The surround's sheen: UNKNOWN.

So the shadow holds the patch down, but it is the small part: 0.0213
of the 0.0727 the patch needs for 0.89 under X1 (0.293 of it, hand
sum). With the top's shadow off the patch is still 0.0524 short. What
is left is angle: the sky lights weigh by the normal's y (paper
f58da9fc7) and the side plane faces away from his top.

## The one setting that would lift it: a FORECAST, no change

The top's shadow strength: config/look.json, men, top, shadow,
"intensity" 0.55, laid on the light at lights.ts 940. At 0, under
X1: PATCH 0.3030, CHEEK 0.3993, P/C 0.759 (S1's own numbers, taken as
its bound; miss 6). Between 0.55 and 0: taken as a straight line, NOT
measured. Its cost: it is the room's setting, not the face's: 31,357
px outside his head's box move (his body, the felt) and every seat's
top shadow goes with it. A form for his face alone (his face not
taking shadows) is NOT READ: where it would be set I have not found.

## The road I would then take

Road 1, X1's reach, as the base: P/C 0.707, cheek at P3's level, 0 px
clipped, 0 px outside his head moved. I would NOT take the shadow
setting on top of it: 0.052 of P/C for a change to the whole room.
If 0.707 is not enough by Brandon's eye on the sheet, what reaches
0.89 is road 2 alone: a light or a term in his face's shader from his
left, low and behind (patch 0.572, cheek 0 by angle: add 0.0727 under
X1; not measured). Road 4 stays as it was. The choice is the lead's.

## The sheet, for Brandon

Six cells, named in the picture: A as the page stands, X1, S1, S2,
S3, then the copy's cell as kept (cut from my kept sheet of B7669; a
jpeg of a jpeg; the copy not opened). 3698 x 941.
- WHOLE, git-ignored, rides the mail:
  /home/user/workspace/VR-Poker/deliver/b7696/
  b7696_sheet.A_X1_S1_S2_S3_P3.jpg, 476,811 bytes, sha256
  f7d2a7a2664b8a5a6733c2bf63e77fcf76a419e118f7f6e257da6be9b12d8639
- PUSHED, with NO px of P3: b7696_sheet.A_X1_S1_S2_S3.jpg, 431,628
  bytes, sha256
  28bf5bde9943d07fe9f911150e21be3903397c641b25ee39474d2ca50a02df99
I looked at the whole sheet once after it was drawn: six cells, each
named, nothing cut off or laid over another.

# B7709 5: the boxes at the laugh; F lines; X1's two lines

Pushed BEFORE the ONE start of B7709 6. Kept stills alone; no file
changed; the copy NOT opened. Nothing chosen. No bar MET.

## MISSES FIRST

1. The box rides his SKULL, not his skin. Where the laugh lifts the
   cheek's skin, the box holds its place on the skull. A rule that
   rides the skin needs the page to print his mesh's points; that
   is not written and not asked here.
2. At the laugh the marks that move as one are few: 50 of 76 on
   film, 20 of 54 on rough, their median miss 1.27 and 0.87 px. A
   read with that much play, not a fit of his head.
3. I did not LOOK at where the boxes fall at the laugh: no picture
   of them is drawn yet. The sheet of 7 will draw them.
4. ROUGH'S BOUND IS NOT THE RULING'S. Kept 21.5 s and a tenth is
   23.7 s; the tool does not load a page with under 30 s left of its
   wall (its line 168). I set its wall at 35 s, the timeout at 40 s.
5. The tool draws no still unless ONE served text is replaced (its
   line 195). Each launch is given the reach's own number back,
   0.05 written 0.050: the bytes differ by one digit, the NUMBER
   does not. No other served text is changed.

## (i) The rule (tool b7709.boxes.py, pushed dbb50afd7 before run)

- MARKS: SIFT points (cv2) of the drawn picture on and around his
  head at rest: the fit's skin px grown 25 px (hair's edge, ear,
  eye, brow, nose, moustache). No launch prints anything.
- READ: matched to the next still (ratio 0.75); ONE similarity
  (turn, scale, shift) kept by RANSAC at 2 px: the greatest set of
  marks that move as one. PRINTED: marks, matched, moving as one,
  their median miss, turn, scale, shift, into the json.
- PATCH and CHEEK (the rest's sets, 2,011 and 1,527 px) ride that
  similarity, nearest px. Rough rides film's rest to rough's rest
  first, then rough's rest to rough's laugh.
- AT REST the rule must give the rest's boxes back WITHIN 60 PX of
  each set. On four kept pairs it gives them back to 0 px: X1 to W,
  X1 to A, A to X1 (film), X1 film to XR rough (39 marks, shift
  0.3, 0.1 px: the rough head lies where film's does, so miss 3 of
  my last paper is less than I said).

Read from the kept stills of (ii) and (iii) ALONE, X1 at the laugh:

    still             marks  turn    shift px     PATCH   CHEEK   P/C
    film laugh (XL)   50     5.34    21.9, -4.1   0.3107  0.3205  0.969
    rough laugh (XRL) 20     4.84    22.5, -3.1   0.3084  0.3168  0.973
    rough, one hop    10     5.25    22.3, -4.0   0.3111  0.3150  0.988

Clipped in the sets: 0. So with the boxes riding his head, P/C at
the laugh under X1 reads 0.97, not 1.00: the px did slip, and the
reading barely moves. At the laugh the cheek box reads 0.32 where
at rest it reads 0.40: the box, on the skull, now holds other skin
(miss 1). A READING; whether it is his cheek is for the eye.

## (ii) F lines for the launches of 6 (the page AS IT STANDS)

By the boxes of (i). As it stands on film at rest: 0.1353, 0.5597,
0.242, 466 cheek px clipped.
- F10 (i) rough, rest: P/C in 0.20..0.32 (point 0.25); clipped in
  the sets 300..800; the rest's boxes given back within 60 px.
- F11 (ii) film, laugh: P/C in 0.22..0.50 (point 0.33: A's patch
  times 1.10, A's cheek times 0.80, X1's own steps from rest to
  laugh); clipped 0..500; 30 marks or more move as one.
- F12 (iii) rough, laugh: P/C in 0.22..0.55 (point 0.35); clipped
  0..600; 12 marks or more move as one.
- F13: the similarity of the page as it stands and X1's, same tier
  and tick, put the boxes on the same px but for 600 px or fewer of
  each set (the head moves the same; the marks differ).
- F14: each launch names tick, line and action as B7704's; least
  memory not under 2,000 MB; seconds 23, 111, 23 within 4 s.
- Under 12 marks at a laugh: P/C there NOT MEASURED, and said.

## (iii) X1 as its two lines (NOT typed; for the lead to carry)

    src/world/lights.ts 158  grade: [1.92, 2.48, 2.28],
                         to  grade: [1.728, 2.678, 2.462],
    src/world/lights.ts 890  donnie_clay_face: 0.05,
                         to  donnie_clay_face: 5.0,

## The start, as it will be run

RUNS="SR SL SRL" BOUND=215 timeout 215 bash b7709_start.sh "B7709".
Order (i), (ii), (iii). Timeouts 40, 127, 40 s: 207 s, under 330.
Gates before each launch: pgrep 0; memory 4,900 MB or more; root
1,640 MB or more; the tool stops under 1,600 MB. The pattern is
found ONCE in the file (line 890) and ONCE in the kept served text
(b7709_patterns.print.json). No retry.

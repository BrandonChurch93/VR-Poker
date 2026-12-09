#!/bin/bash
# SECOND TRACE for the lead's B5377 (2), the finds' boxes shifted by x less 30, y more 5 (the readers' px by my sum stand so: their lip edge and corners against my stills). No draw: the six stills stand. Two finds of blind readers on the second mouth's sheet s96, the fit's cell (film 1b847a62): a lump on the
# upper lip's rim at the right (rows 1 and 3: the laugh's peak, the carried hold), saw-toothed lip edges at the corners (row 4: line
# A6.79 frame 171). Whether each is the head's or the fit's, from stills of mine: the fitted standing film over fs1 (c2ba657f; its
# head draw is point for point 1b847a62's, STATED by the second mouth) against the RAW standing film ecafd11e with no mouth, both on
# the page tree /tmp/w/fs, gl, 26.3, the seat. Draws three raw stills, traces the finds' boxes on six stills, reads. It builds
# nothing, changes no tree and no head file, and judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/ws; G=/dev/shm/g/finds2; mkdir -p $G; L=$G/log.txt; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
RAW=/dev/shm/t/w7.film.glb; FIT=/dev/shm/f/w7.fs1.n.film.glb
[ "$(sha256sum $RAW | cut -c1-8)" = ecafd11e ] && [ "$(sha256sum $FIT | cut -c1-8)" = c2ba657f ] || { say "not ecafd11e, c2ba657f"; exit 1; }
FL='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
FH='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
FS='{"eyeWideLeft":0.251,"eyeWideRight":0.251,"mouthFrownLeft":0.302,"mouthFrownRight":0.302,"browInnerUp":0.8353,"browOuterUpLeft":0.2588,"browOuterUpRight":0.2588,"viseme_aa":1}'
cd $D || exit 1
# name | the traced box | the finds' own boxes, each as tag=x0,y0,x1,y1 (the readers' cell px plus 642, 443)
while IFS='|' read n tb finds; do
  for k in S R; do [ $k = S ] && h=$FIT || h=$RAW; [ -f $W/w7$k.film.$n.png ] || { say "no w7$k.film.$n"; continue 2; }
    python3 -B trace_box.py --still $W/w7$k.film.$n.png --glb $h --box $tb --out $G/tr.$k.$n.${tb//,/_}.json > $G/tr.$k.$n.log 2>&1 < /dev/null; say "trace $k $n $tb exit $?"; done
  for f in $finds; do
    python3 -B second_builder/two_traces_of_a_box_px_by_the_draw.py --a fittedOverFs1=$G/tr.S.$n.${tb//,/_}.json --b rawNoMouth=$G/tr.R.$n.${tb//,/_}.json --box ${f#*=} \
      --says "B5377 (2), the find '${f%%=*}' at $n: the fitted standing film over fs1 (c2ba657f) against the raw standing film (ecafd11e, no mouth), page tree c72fe573a, gl, 26.3" \
      --out $G/find_${f%%=*}_$n.json >> $G/print.txt 2>&1 < /dev/null; say "read ${f%%=*} $n exit $?"; done
done <<'ROWS'
laugh|836,515,900,556|row1_lump_shifted=852,528,883,541 row1_dark_bit_shifted=862,536,872,544 row1_whole=836,515,900,556
hold|836,520,900,560|row3_lump_shifted=848,536,875,545 row3_whole=836,520,900,560
a679f171|735,565,772,596|row4_left_corner_shifted=747,575,756,587 row4_left_whole=735,565,772,596
a679f171|845,565,882,596|row4_right_corner_shifted=857,575,863,586 row4_right_whole=845,565,882,596
ROWS
rm -rf __pycache__ second_builder/__pycache__; say "done"

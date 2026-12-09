#!/bin/bash
# The lead's B5377 (2): two finds of blind readers on the second mouth's sheet s96, the fit's cell (film 1b847a62): a lump on the
# upper lip's rim at the right (rows 1 and 3: the laugh's peak, the carried hold), saw-toothed lip edges at the corners (row 4: line
# A6.79 frame 171). Whether each is the head's or the fit's, from stills of mine: the fitted standing film over fs1 (c2ba657f; its
# head draw is point for point 1b847a62's, STATED by the second mouth) against the RAW standing film ecafd11e with no mouth, both on
# the page tree /tmp/w/fs, gl, 26.3, the seat. Draws three raw stills, traces the finds' boxes on six stills, reads. It builds
# nothing, changes no tree and no head file, and judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/ws; G=/dev/shm/g/finds; mkdir -p $G; L=$G/log.txt; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
RAW=/dev/shm/t/w7.film.glb; FIT=/dev/shm/f/w7.fs1.n.film.glb
[ "$(sha256sum $RAW | cut -c1-8)" = ecafd11e ] && [ "$(sha256sum $FIT | cut -c1-8)" = c2ba657f ] || { say "not ecafd11e, c2ba657f"; exit 1; }
FL='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
FH='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
FS='{"eyeWideLeft":0.251,"eyeWideRight":0.251,"mouthFrownLeft":0.302,"mouthFrownRight":0.302,"browInnerUp":0.8353,"browOuterUpLeft":0.2588,"browOuterUpRight":0.2588,"viseme_aa":1}'
{ echo "w7R.film.laugh|film|$RAW|gl|26.3|laughPeakA62f|$FL"; echo "w7R.film.hold|film|$RAW|gl|26.3|laughHold_k60|$FH"; echo "w7R.film.a679f171|film|$RAW|gl|26.3|line A6.79 frame 171|$FS"; } > $G/jobs.txt
say "fs tree $(git -C /tmp/w/fs rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/fs status --short | wc -l); free $(df -m / | awk 'NR==2{print $4}') MB"
rm -f $W/done.txt; ROOT=/tmp/w/fs TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $G/jobs.txt $W 4643; cat $W/done.txt >> $L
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
laugh|866,515,920,545|row1_lump=882,523,913,536 row1_dark_bit=892,531,902,539
hold|866,522,914,548|row3_lump=878,531,905,540
a679f171|770,562,794,588|row4_left_corner=777,570,786,582
a679f171|878,562,902,588|row4_right_corner=887,570,893,581
ROWS
rm -rf __pycache__ second_builder/__pycache__; say "done"

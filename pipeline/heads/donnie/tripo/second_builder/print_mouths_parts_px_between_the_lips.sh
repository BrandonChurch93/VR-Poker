#!/bin/bash
# print_mouths_parts_px_between_the_lips.sh PROOFDIR (the list's line "the shut line's flecks", a print of its cause before any bar):
# on the standing fitted pair's stills (gl, the seat, setCamera 26.3) at the page's closed smile and at rest: the px between the
# lips that a part of the mouth draws. The closed smile's traces are those of 483fc3d02's print (/tmp/rr/lipb, box 710,490 to
# 894,549 by their px); the rest's are made here over 710,495 to 894,560. No kind is built; no head file is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/mp; G=$1; mkdir -p $O $G; L=$G/log.txt; cd $D || exit 1
for t in film rough; do
  python3 -B trace_box.py --still $W/w7F.$t.rest.png --glb $F/w7.n.$t.glb --box 710,495,894,560 --out $O/w7.tr.$t.rest.mouth.json > $O/w7.tr.$t.rest.mouth.log 2>&1; echo "trace rest $t exit $?" >> $L
  python3 -B second_builder/mouths_parts_px_between_the_lips.py --still $W/w7F.$t.smile.png --trace /tmp/rr/lipb/smile.tr.$t.mouth.json \
    --says "the standing fitted $t at the page's closed smile (mouthSmile 0.74, cheekSquint 0.48), gl, the seat, 26.3: the px between the lips that a part of the mouth draws" --out $G/mouths_parts_px_between_the_lips_closed_smile_$t.json >> $G/print.txt 2>&1; echo "read smile $t exit $?" >> $L
  python3 -B second_builder/mouths_parts_px_between_the_lips.py --still $W/w7F.$t.rest.png --trace $O/w7.tr.$t.rest.mouth.json \
    --says "the standing fitted $t at rest, gl, the seat, 26.3: the px between the lips that a part of the mouth draws" --out $G/mouths_parts_px_between_the_lips_rest_$t.json >> $G/print.txt 2>&1; echo "read rest $t exit $?" >> $L
done
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L

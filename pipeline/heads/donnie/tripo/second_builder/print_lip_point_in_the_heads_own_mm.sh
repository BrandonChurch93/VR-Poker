#!/bin/bash
# print_lip_point_in_the_heads_own_mm.sh (B4871: the list's line "the lip's point", a print before any bar): on the standing pair's
# stills of the laugh (gl, the seat, 26.3): one trace each over the upper lip and the opening's ends, then where the lip's point
# and the opening's ends stand in the head's own mm. No kind is built; no head file is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/lp; G=/dev/shm/g/p6; mkdir -p $O $G; L=$G/log.txt; : > $L; cd $D || exit 1
for t in film rough; do n=standing$( [ $t = film ] && echo Film || echo Rough )Laugh
  python3 -B trace_box.py --still $W/w7F.$t.laugh.png --glb $F/w7.n.$t.glb --box 715,490,892,560 --out $O/w7.tr.$t.laugh.lip.json > $O/w7.tr.$t.laugh.lip.log 2>&1; echo "trace $t exit $?" >> $L
  python3 -B second_builder/lip_point_and_openings_ends_in_the_heads_own_mm.py --read $S/lip_point_off_middle_standing_pair_at_the_laugh_gl.json --name $n --trace $O/w7.tr.$t.laugh.lip.json --says "the standing $t at the laugh, gl, the seat, setCamera 26.3: the lip's point and the opening's ends in the head's own mm" --out $G/lip_point_in_the_heads_own_mm_$t.json >> $G/print.txt 2>&1; echo "read $t exit $?" >> $L
done
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L

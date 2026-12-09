#!/bin/bash
# print_line_above_the_tooth_tops_f1p_and_standing.sh PROOFDIR (B4904, the gate on f1p): the join's row "the dark line above the
# tooth tops (B3311 (1))" reads red with f1p's fitted rough laid, for there is no reading of that file (9e450e77). This draws the
# laugh's peak from the seat (26.3, 1600x900) with the fitted f1p rough on gl and on ss, and with the standing fitted rough on ss
# (its gl still stands in /dev/shm/rr3/w), and runs the reader line_above_the_tooth_tops.py (box 700,515,885,615) on the four.
# The join's row's bar: no more than 73 columns on either drawer. No head file is changed; nothing is landed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; F=/dev/shm/f; G=$1; mkdir -p $G; L=$G/log.txt; cd $D || exit 1
SH='{"jawOpen":0.6,"mouthSmileLeft":1.0,"mouthSmileRight":1.0,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1.0,"mouthLowerDownRight":1.0,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
{ echo "f1pF.rough.laugh|rough|$F/f1p.n.rough.glb|gl|26.3|laughPeakA62f|$SH"; echo "f1pF.rough.laugh.ss|rough|$F/f1p.n.rough.glb|ss|26.3|laughPeakA62f|$SH"; echo "w7F.rough.laugh.ss|rough|$F/w7.n.rough.glb|ss|26.3|laughPeakA62f|$SH"; } > $G/jobs.txt
bash second_builder/stills_by_jobs.sh $G/jobs.txt $W 4643; echo "stills exit $?" > $L
for s in f1pF.rough.laugh f1pF.rough.laugh.ss w7F.rough.laugh w7F.rough.laugh.ss; do
  python3 -B line_above_the_tooth_tops.py --still $W/$s.png --box 700,515,885,615 --out $G/line_above_the_tooth_tops_$(echo $s | tr . _).json > $G/$s.txt 2>&1; echo "read $s exit $?" >> $L
done
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L

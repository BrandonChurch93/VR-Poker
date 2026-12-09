#!/bin/bash
# print_b4840_4.sh (B4840 (4)): the standing rough (fitted 6d6ee6fb) at the carried hold from the seat at setCamera 70, gl: one trace
# of the picture-right corner's box and bar 3's reader on it (no bar at 70). The standing film's same print was made by
# print_b4840_3_b.sh. No kind is built; no head file is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/f1; G=/dev/shm/g/p4; mkdir -p $O $G; L=$G/log.txt; : > $L; cd $D || exit 1
python3 -B trace_box.py --still $W/w7F.rough.hold.70.png --glb $F/w7.n.rough.glb --box 813,469,837,493 --out $O/w7.tr.rough.hold.70.json > $O/w7.tr.rough.hold.70.log 2>&1; echo "trace rough 70 exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/w7F.rough.hold.70.png --trace $O/w7.tr.rough.hold.70.json --box 818,474,832,488 --says "B4840 (4): the standing rough (fitted 6d6ee6fb), the carried hold, gl, setCamera 70 from the seat, the picture-right corner's box of bar 4; bar 3's reader, no bar at 70" --out $G/row_hold_70_rough_standing.json > $G/row_hold_70_rough_standing.txt 2>&1; echo "row rough 70 exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L

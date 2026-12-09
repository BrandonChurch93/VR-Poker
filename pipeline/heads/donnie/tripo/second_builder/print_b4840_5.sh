#!/bin/bash
# print_b4840_5.sh (B4840 (5)): the readers' ragged right mouth corner of sheet m383's rough close rows, laid beside this builder's
# print of the corner. On the two stills of print_b4840_5_stills.sh (the standing rough, drawn in the way of m383's rows R05 and R06,
# NOT his stills): one trace of the corner each, then reader y2's rule by part, with the points under the rough px laid beside the
# points under the pale line's px of the standing rough at the carried hold and at the closed smile.
# THE BOXES are laid by the opening's right end and top (the joined tooth-or-dark region): his cell R05 L: right end x 229, top y 156;
# these stills: right end x 226, top y 173 (both read by me before this commit). So his x - 3, his y + 17:
#   y2's box x 220-241, y 156-181 -> 217,173,239,199 ; x1's steps x 220-230, y 161-167 -> 217,178,228,185 ;
#   x1's pale patch x 227-236, y 167-171 -> 224,184,234,189. The head's pose in his still is not this one's; the boxes are near, not exact.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/m383; G=/dev/shm/g/p5; mkdir -p $O $G; L=$G/log.txt; : > $L; cd $D || exit 1
X="--line paleLineAtTheHoldStandingRough=$S/right_corners_thin_pale_line_px_by_part_at_the_carried_hold_rough_gl.json,/tmp/rr/k60/k60.tr.rough.right.json --line paleLineAtTheClosedSmileStandingRough=$S/right_corners_thin_pale_line_px_by_part_at_the_closed_smile_rough_gl.json,/tmp/rr/f1/w7.tr.rough.smile.json --points rowsMovedByE1d=2860,2861,2862,6341,6348 --points underTheRestBlotOnF1o=436,378,512,6485,413,475,553"
for f in f57 f117; do
  python3 -B trace_box.py --still $W/m383way.rough.$f.close.png --glb $F/w7.n.rough.glb --box 214,168,242,200 --out $O/m383way.tr.rough.$f.json > $O/m383way.tr.rough.$f.log 2>&1; echo "trace $f exit $?" >> $L
  for b in y2sBox=217,173,239,199 x1sSteps=217,178,228,185 x1sPalePatch=224,184,234,189; do n=${b%%=*}; bx=${b#*=}
    python3 -B second_builder/rough_px_in_a_box_by_part_and_points.py --still $W/m383way.rough.$f.close.png --trace $O/m383way.tr.rough.$f.json --box $bx $X --says "B4840 (5): the standing rough (fitted 6d6ee6fb) drawn in the way of sheet m383's rough close row at $f (ss, 360x270; not the faces' owner's still: this tool's state and light, 0.59 m), the box $n laid by the opening's right end and top" --out $G/rough_px_${f}_$n.json >> $G/print.txt 2>&1; echo "read $f $n exit $?" >> $L
  done
done
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L

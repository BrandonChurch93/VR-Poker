#!/bin/bash
# run103.sh (b5758/BARS_r6.md, pushed before; b5718/run102.sh with the names, the base and the bars' letters changed): VT103r's chain, one thing at a time,
# everything into /dev/shm: (U8) before; the ONE build (move103.py by this folder's recipe; (U2)); (U1) by the lay; (U6) bar4s.py at the widest speech and
# the laugh; on the base tree b581e6db in /dev/shm/c79: (U7) the four files and the 47 rows with VT102f and VT103r against base103.sh's control, heads put
# back; then the four rough draws, one at a time, each only if every bar before it held, each read at once: the widest speech close ((U3), (U4), (U5)'s black
# px); the laugh's peak close ((U3), black px); the widest speech from the seat ((U3), black px); the laugh's peak from the seat ((U3), (P3s), black px).
# The clone back at d3a519d4; (U8) after. A failed step or a bar NOT MET stops the chain; no second try.
ME=run103; . /home/user/workspace/VR-Poker/pipeline/mouth/trials/b5758/lib103.sh
shas before
[ -e /dev/shm/mi/lit/v103B_r13 ] || [ -e /dev/shm/mi/lit/v103B_r70 ] && { echo "a draw's folder is there already"; fin drawthere 6; }
[ -s $O/rows.ctl.json ] && [ -s $O/own.ctl.json ] && [ -f /dev/shm/mi/lit/k5_c13/vince_rough_cam_laugh.png ] && [ -f /dev/shm/mi/lit/k5_c70/vince_rough_cam_laugh.png ] || { echo "the control's rows or the base's two laugh stills are not there"; fin nobase 6; }
chk "the build"; python3 $D/move103.py $D/vince.VT103r.json || { echo "STOPPED: the build or (U2)"; fin build 8; }
cd /dev/shm/mi; chk "(U1)"; rd lay
cd /dev/shm/mi/bar4; chk "(U6)"
python3 bar4s.py "THE WIDEST SPEECH; rough, VT103r" $NEW /dev/shm/mi/vh2/page_weights.rest.rough.placed.json /dev/shm/mi/lit/shares_cull/wide.rough.fitted.npz > $O/bar4.out 2>&1
python3 bar4s.py "THE LAUGH'S PEAK; rough, VT103r" $NEW /dev/shm/mi/vh2/page_weights.laugh.rough.placed.json /dev/shm/mi/lit/shares_cull/laugh.rough.fitted.npz asthestill >> $O/bar4.out 2>&1
cd /dev/shm/mi; rd bar4 $O/bar4.out
tree; rows tr $NEW
python3 $D/rows103.py || { echo "STOPPED: (U7) NOT MET"; fin notmet-u7 8; }
draw v103B_r13 $NEW wide 13.3; rd u3 wide 13.3; rd r1; rd black wide 13.3
draw v103B_r13 $NEW laugh 13.3; rd u3 laugh 13.3; rd black laugh 13.3
draw v103B_r70 $NEW wide 70; rd u3 wide 70; rd black wide 70
draw v103B_r70 $NEW laugh 70; rd u3 laugh 70; rd p3s; rd black laugh 70
fin done 0

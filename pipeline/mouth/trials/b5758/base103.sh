#!/bin/bash
# base103.sh (b5758/BARS_r6.md, pushed before; b5700/draws3.sh's and b5718/run102.sh's way): BEFORE the build, on the base tree b581e6db in /dev/shm/c79, one
# thing at a time: (U7)'s CONTROL (the mouth's own four files and the 47 rows with the carried film VT102f and the carried rough ad91a0d7 in the heads'
# places; heads put back); then the base's two stills at the laugh's peak, close (13.3 degrees, k5_c13) and from the seat (70 degrees, k5_c70). The clone goes
# back to d3a519d4. A failed step stops the chain; no second try.
ME=base103; . /home/user/workspace/VR-Poker/pipeline/mouth/trials/b5758/lib103.sh
shas before; tree
rows ctl $CR; python3 $D/rows103.py control || { echo "STOPPED: the control's rows do not report"; fin ctlrows 8; }
draw k5_c13 $CR laugh 13.3
draw k5_c70 $CR laugh 70
fin done 0

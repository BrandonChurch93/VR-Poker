#!/bin/bash
# job 1195 (second builder; B6022 (4)): the four stills of job 1194 cut alike, px for px (no scaling, no filter, nothing drawn on them): at 26.3
# the box 925,345,200,200; at 13.3 the box 1100,260,320,340 (each holds his left ear and every px that differs between the two stills of its angle).
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; W=/dev/shm/rr3/ws6; C=$W/cut; mkdir -p $C; L=$G/cuts.log; : > $L; cd $S
python3 -B two_stills_cropped_alike_at_1x.py --a $W/ear.standing.26.3.png --b $W/ear.rhf6.26.3.png --box 925,345,200,200 --out-a $C/ear.standing.26.3.cut.png --out-b $C/ear.rhf6.26.3.cut.png --says "B6022 (4): the standing film ecafd11e (a) and the built film of the sixth rule a4ed93f6 (b) from the seat at 26.3, gl, cut alike px for px" --record $C/ear.26.3.cut.record.json >> $L 2>&1
python3 -B two_stills_cropped_alike_at_1x.py --a $W/ear.standing.13.3.png --b $W/ear.rhf6.13.3.png --box 1100,260,320,340 --out-a $C/ear.standing.13.3.cut.png --out-b $C/ear.rhf6.13.3.cut.png --says "B6022 (4): the standing film ecafd11e (a) and the built film of the sixth rule a4ed93f6 (b) from the seat at 13.3, gl, cut alike px for px" --record $C/ear.13.3.cut.record.json >> $L 2>&1
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; rm -rf __pycache__

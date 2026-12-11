#!/bin/bash
# job 1175 (second builder; my own list, the rough hairline): A READ at standing, point by point: what his seen points pull at each of the 7
# points whose px went from his in QH4 (the 4 that still do in QH5 first: 2550, 2578, 3894, 4222; then 3905, 4124, 4179), and how QH5's
# record moves each, along the seat's line and along the point's normal. Words pushed before this job.
# On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; P=qh4/hairline_qh5_float32.json; n=hairline_qh5_what_pulls_the_7_points
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log
python3 -B hairline_what_pulls_a_named_point_at_standing_and_how_it_moves.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --points 2550,2578,3894,4222,3905,4124,4179 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --says "the rough hairline: what his seen points pull at each of the 7 points at standing and how QH5 moves each; a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__

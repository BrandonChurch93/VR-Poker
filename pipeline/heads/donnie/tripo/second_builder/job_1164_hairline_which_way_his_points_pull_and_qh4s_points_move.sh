#!/bin/bash
# job 1164 (second builder; my own list, the rough hairline): A READ toward the cause of job 1163's find: at standing, which way Brandon's
# file's far seen points pull our surface (out toward the seat or back), and which way QH4's 36 points move. Words pushed before this job.
# A count in memory on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_which_way.log
python3 -B hairline_which_way_his_points_pull_and_the_points_move.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --temples 2125,3905,3909,3894,4568,6391,2195,4548 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: which way his far seen points pull our surface at standing and which way QH4's points move, along the seat's line; a count in memory, no head file written" --out $G/hairline_which_way.json >> $G/hairline_which_way.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_which_way.log
rm -rf __pycache__

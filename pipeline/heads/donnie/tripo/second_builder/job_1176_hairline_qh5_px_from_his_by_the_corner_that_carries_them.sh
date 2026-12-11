#!/bin/bash
# job 1176 (second builder; my own list, the rough hairline): A COUNT IN MEMORY: of the px QH5's places would change from the seat (over
# 0.25 mm, where his file has a place), which way they go against his place, BY THE CORNER THAT CARRIES THEM (not by the moved point nearest
# in the picture, as jobs 1163 and 1173 gave them). Words pushed before this job.
# On the standing rough 0ede6f9a with QH5's float32 record; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; P=qh4/hairline_qh5_float32.json; n=hairline_qh5_px_by_the_carrying_corner
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log
python3 -B hairline_px_from_his_by_the_corner_that_carries_them.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH5's px from the seat by the corner that carries them, toward his or from it; a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__

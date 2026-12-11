#!/bin/bash
# job 1177 (second builder; my own list, the rough hairline): A COUNT IN MEMORY: the reader of job 1176 (px by the corner that carries them)
# on QH4's float32 record: which places take more px from his than toward in all four seat reads, by the carrying corner.
# Words pushed before this job. On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; P=qh4/hairline_qh4_float32.json; n=hairline_qh4_px_by_the_carrying_corner
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log
python3 -B hairline_px_from_his_by_the_corner_that_carries_them.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH4's px from the seat by the corner that carries them, toward his or from it; a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__

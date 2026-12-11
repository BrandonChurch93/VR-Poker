#!/bin/bash
# job 1161 (second builder; my own list, the rough hairline): A READ: of the px QH4's places would change from the seat, how many come nearer to
# Brandon's file's place in that px and how many go from it. Words pushed before this job. A count in memory on the standing rough 0ede6f9a; no
# head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh4_px_toward_his.log
python3 -B hairline_px_that_change_from_the_seat_toward_his_or_from_it.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: of the px QH4's places would change from the seat, those toward Brandon's file's place and those from it; a count in memory, no head file written" --out $G/hairline_qh4_px_toward_his.json >> $G/hairline_qh4_px_toward_his.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh4_px_toward_his.log
rm -rf __pycache__

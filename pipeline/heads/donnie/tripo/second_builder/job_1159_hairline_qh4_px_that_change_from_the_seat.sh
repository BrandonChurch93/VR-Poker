#!/bin/bash
# job 1159 (second builder; my own list, the rough hairline): A READ: the px of the seat's picture that QH4's places would change (depth alone),
# from the record of job 1157. Words pushed before this job. A count in memory on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh4_px_from_the_seat.log
python3 -B hairline_px_that_change_from_the_seat_by_a_records_places.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: the px of the seat's picture that QH4's places would change, depth alone; a count in memory, no head file written" --out $G/hairline_qh4_px_from_the_seat.json >> $G/hairline_qh4_px_from_the_seat.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh4_px_from_the_seat.log
rm -rf __pycache__

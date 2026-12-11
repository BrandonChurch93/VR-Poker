#!/bin/bash
# job 1160 (second builder; my own list, the rough hairline): A READ: of the px that QH4's places would change from the seat, those that change
# by more than a point moves (over 2, 5, 10, 20 mm), where they lie, and how far the reader itself is to be trusted (lone px at standing).
# Words pushed before this job. A count in memory on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh4_px_layer_from_the_seat.log
python3 -B hairline_px_that_change_layer_from_the_seat_by_a_records_places.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --temples 2125,3905,3909,3894,4568,6391,2195,4548 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: of the px QH4's places would change from the seat, those that change layer; a count in memory, no head file written" --out $G/hairline_qh4_px_layer_from_the_seat.json >> $G/hairline_qh4_px_layer_from_the_seat.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh4_px_layer_from_the_seat.log
rm -rf __pycache__

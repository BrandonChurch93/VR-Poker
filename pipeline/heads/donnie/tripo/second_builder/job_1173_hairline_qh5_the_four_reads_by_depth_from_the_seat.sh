#!/bin/bash
# job 1173 (second builder; my own list, the rough hairline): COUNTS IN MEMORY: the four reads by depth from the seat that were made of QH4
# (jobs 1159, 1160, 1161, 1163), made of rule QH5 on its own float32 record (qh4/hairline_qh5_float32.json), each tool unchanged:
# px that change (and the outline's px that come or go), px that change layer, px toward his or from it, px from his by way and by point.
# Words pushed before this job. On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; P=qh4/hairline_qh5_float32.json; A="--his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"; TE="--temples 2125,3905,3909,3894,4568,6391,2195,4548"
run() { n=$1; shift; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log; python3 -B "$@" --says "rule QH5 on its own float32 record, as the like read of QH4; a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1; echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log; }
run hairline_qh5_px_from_the_seat hairline_px_that_change_from_the_seat_by_a_records_places.py $A
run hairline_qh5_px_layer_from_the_seat hairline_px_that_change_layer_from_the_seat_by_a_records_places.py $A $TE
run hairline_qh5_px_toward_his hairline_px_that_change_from_the_seat_toward_his_or_from_it.py $A
run hairline_qh5_px_by_way_and_point hairline_px_from_his_by_way_and_by_point.py $A $TE
rm -rf __pycache__

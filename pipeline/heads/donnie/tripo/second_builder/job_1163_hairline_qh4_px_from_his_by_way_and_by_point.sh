#!/bin/bash
# job 1163 (second builder; my own list, the rough hairline): A READ: QH4's changed px from the seat, which way they go against Brandon's file's
# place (out past his; in under his; toward his) and by which moved point. Words pushed before this job. A count in memory on the standing rough
# 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh4_px_by_way_and_point.log
python3 -B hairline_px_from_his_by_way_and_by_point.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --temples 2125,3905,3909,3894,4568,6391,2195,4548 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH4's changed px from the seat, which way they go against Brandon's file's place and by which moved point; a count in memory, no head file written" --out $G/hairline_qh4_px_by_way_and_point.json >> $G/hairline_qh4_px_by_way_and_point.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh4_px_by_way_and_point.log
rm -rf __pycache__

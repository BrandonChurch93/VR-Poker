#!/bin/bash
# job 1162 (second builder; my own list, the rough hairline): A READ: QH4's changed px from the seat, toward Brandon's file or from it, apart by
# the part of the rule (the temples' 8 points; the other 28). Words pushed before this job. A count in memory on the standing rough 0ede6f9a; no
# head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh4_px_toward_his_by_part.log
python3 -B hairline_px_toward_his_or_from_it_by_the_part_of_the_rule.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --temples 2125,3905,3909,3894,4568,6391,2195,4548 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH4's changed px from the seat toward Brandon's file or from it, apart by the temples' points and the others; a count in memory, no head file written" --out $G/hairline_qh4_px_toward_his_by_part.json >> $G/hairline_qh4_px_toward_his_by_part.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh4_px_toward_his_by_part.log
rm -rf __pycache__

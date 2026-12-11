#!/bin/bash
# job 1172 (second builder; my own list, the rough hairline): A COUNT IN MEMORY, AGAIN: rule QH5 on its own float32 record
# (qh4/hairline_qh5_float32.json: QH4's places bit for bit but the 7 points, whose moves are times 0.5 from the float32 values): the five
# bars by job 1170's tool unchanged (--times 1: the record WHOLE in float64 and the same places rounded to float32 again must agree), then
# the px toward his and from his by part by job 1162's tool unchanged. Words pushed before this job (NOT_MET.md, the found thing).
# On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; P=qh4/hairline_qh5_float32.json
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/hairline_qh5_five_bars.log
python3 -B hairline_a_records_places_with_some_points_moves_shortened_against_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --points 2550,2578,3894,3905,4124,4179,4222 --times 1 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "rule QH5 on its own float32 record: the five bars; a count in memory, no head file written" --out $G/hairline_qh5_five_bars >> $G/hairline_qh5_five_bars.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh5_five_bars.log
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p')" > $G/hairline_qh5_px_by_part.log
python3 -B hairline_px_toward_his_or_from_it_by_the_part_of_the_rule.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --temples 2125,3905,3909,3894,4568,6391,2195,4548 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "rule QH5 on its own float32 record: changed px from the seat toward Brandon's file or from it, by part; a count in memory, no head file written" --out $G/hairline_qh5_px_by_part.json >> $G/hairline_qh5_px_by_part.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh5_px_by_part.log
rm -rf __pycache__

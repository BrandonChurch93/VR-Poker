#!/bin/bash
# job 1174 (second builder; my own list, the rough hairline): COUNTS IN MEMORY: QH5 with the 4 points 2550, 2578, 3894, 4222 shortened by
# 0.75, 0.5, 0.25, each on its own float32 record (made from QH5's float32 record, pushed before this job): the five bars (as written 4:12 AM,
# none moved) and the px toward his or from it by part, each tool unchanged. Words pushed before this job.
# On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; R="--record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"
for t in 0p75 0p5 0p25; do
  P=qh4/hairline_qh5_the_4_points_times_${t}_float32.json; n=hairline_qh5_the_4_points_times_${t}
  echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/${n}_five_bars.log
  python3 -B hairline_a_records_places_with_some_points_moves_shortened_against_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --points 2550,2578,3894,4222 --times 1 $R --says "QH5 with the 4 points shortened by ${t}, on its own float32 record, times 1 here; a count in memory, no head file written" --out $G/${n}_five_bars >> $G/${n}_five_bars.log 2>&1
  echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/${n}_five_bars.log
  echo "start $(TZ=America/Boise date '+%-I:%M:%S %p')" > $G/${n}_px_by_part.log
  python3 -B hairline_px_toward_his_or_from_it_by_the_part_of_the_rule.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --temples 2125,3905,3909,3894,4568,6391,2195,4548 $R --says "QH5 with the 4 points shortened by ${t}, on its own float32 record; a count in memory, no head file written" --out $G/${n}_px_by_part.json >> $G/${n}_px_by_part.log 2>&1
  echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/${n}_px_by_part.log
done
rm -rf __pycache__

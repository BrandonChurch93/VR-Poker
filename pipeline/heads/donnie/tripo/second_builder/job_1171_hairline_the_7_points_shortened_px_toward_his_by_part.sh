#!/bin/bash
# job 1171 (second builder; my own list, the rough hairline): A COUNT IN MEMORY: for QH4 with the 7 points' moves times 0.75, 0.5 and 0.25
# (job 1170's three records, as committed in qh4/), the changed px from the seat toward Brandon's file or from it, by part, by job 1162's
# tool unchanged. Words pushed before job 1170. On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
for f in 0p75 0p5 0p25; do
  echo "start $f $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) record $(sha256sum qh4/hairline_qh4_the_7_points_times_$f.json | cut -c1-8)" > $G/hairline_7_times_${f}_px_by_part.log
  python3 -B hairline_px_toward_his_or_from_it_by_the_part_of_the_rule.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_the_7_points_times_$f.json --temples 2125,3905,3909,3894,4568,6391,2195,4548 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH4 with the 7 points' moves times $f: changed px from the seat toward Brandon's file or from it, by part; a count in memory, no head file written" --out $G/hairline_7_times_${f}_px_by_part.json >> $G/hairline_7_times_${f}_px_by_part.log 2>&1
  echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_7_times_${f}_px_by_part.log
done
rm -rf __pycache__

#!/bin/bash
# job 1241 (second builder; my own list, the rough hairline; as job 1234 on two more records: QH4 with its 8 carrying places times 0.75 and times 0.25): COUNTS IN MEMORY: the seat px over 1 mm from his file either way in the hairline
# box (26.3, 13.3, and each mirrored), beside the standing rough's, for rules QH4, QH5 and QH6, each on its own float32 record, by
# hairline_a_records_places_seat_px_over_1_mm_either_way_beside_the_five_bars.py (the five bars tool with the over 1 mm cells printed too).
# Words and a forecast pushed before this job (4:29 AM and this one, Dec 11). On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b42; mkdir -p $G
cd $S; echo "free $(df -m / | tail -1 | awk '{print $4}') MB"
for r in qh4_the_8_carrying_places_times_0p75 qh4_the_8_carrying_places_times_0p25; do
  P=qh4/hairline_${r}_float32.json; n=hairline_${r}_seat_px_over_1_mm_either_way
  echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log
  python3 -B hairline_a_records_places_seat_px_over_1_mm_either_way_beside_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --points 2550 --times 1 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "rule ${r} on its own float32 record: seat px over 1 mm from his either way beside the five bars; a count in memory, no head file written" --out $G/$n >> $G/$n.log 2>&1
  echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log; tail -1 $G/$n.log
done
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null; echo "free $(df -m / | tail -1 | awk '{print $4}') MB"

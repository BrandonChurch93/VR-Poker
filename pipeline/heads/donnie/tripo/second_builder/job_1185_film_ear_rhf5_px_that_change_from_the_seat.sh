#!/bin/bash
# job 1185 (second builder; my own list, the film ears): COUNTS IN MEMORY: two of the hairline's seat readers, each unchanged, on the film
# ecafd11e and rule RHF5's float32 record: px whose depth changes and the outline's px that come or go; px toward his or from it.
# Words pushed before this job. The film is read, not written; no head file written; no film byte changes; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/ear_rhf5_px_from_the_seat.log; exit 3; }
cd $S; P=rhf5/ear_rhf5_float32.json; A="--his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places $P --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"
run() { n=$1; shift; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log; python3 -B "$@" --says "the film ears, rule RHF5 on its float32 record; a count in memory, no head file written, no film byte changes" --out $G/$n.json >> $G/$n.log 2>&1; echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log; }
run ear_rhf5_px_from_the_seat hairline_px_that_change_from_the_seat_by_a_records_places.py $A
run ear_rhf5_px_toward_his hairline_px_that_change_from_the_seat_toward_his_or_from_it.py $A
rm -rf __pycache__

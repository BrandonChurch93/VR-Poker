#!/bin/bash
# job 1191 (second builder; B6022 (3)): BAR 6 READ ON THE COUNT: the new reader of bar 6 on RHF6's float32 record (a count in memory), before any
# file is written: the middle distance (6a, as job 1189 gave it) and the px over 2 mm from his (6b, not counted before). No head file written.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; mkdir -p $G; n=ear_rhf6_bar6_by_count
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/$n.log; exit 3; }
cd $S; RR="--record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum rhf6/ear_rhf6_float32.json | cut -c1-8)" > $G/$n.log
python3 -B px_from_the_seat_toward_his_or_from_it_and_px_over_2_mm_from_his.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places rhf6/ear_rhf6_float32.json $RR --says "the film ears, bar 6 on RHF6's float32 record: a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__

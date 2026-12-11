#!/bin/bash
# job 1184 (second builder; my own list, the film ears): COUNTS IN MEMORY: rule RHF5 as job 1183 counted it, then each moved row's place rounded
# to float32 as the file holds it (a move over 0.9999 mm held to 0.9999 mm first) and all five bars read again from those places.
# Words pushed before this job. The film ecafd11e is read, not written; no head file written; no film byte changes; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/ear_rhf5_float32.log; exit 3; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/ear_rhf5_float32.log
python3 -B ear_forecast_rhf5_with_places_as_a_float32_file_holds_them.py --cap 1.00 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the film ears: rule RHF5 counted again from float32 places; a count in memory, no head file written, no film byte changes" --out $G/ear_rhf5_float32.json >> $G/ear_rhf5_float32.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/ear_rhf5_float32.log
rm -rf __pycache__

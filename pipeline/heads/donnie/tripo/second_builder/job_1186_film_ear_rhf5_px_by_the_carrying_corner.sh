#!/bin/bash
# job 1186 (second builder; my own list, the film ears): COUNTS IN MEMORY: the hairline's reader by the carrying corner, unchanged, on the film
# ecafd11e and rule RHF5's float32 record: for each moved place, in each seat read, the px its move carries toward his and from it.
# Words pushed before this job. The film is read, not written; no head file written; no film byte changes; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G; n=ear_rhf5_px_by_the_carrying_corner
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/$n.log; exit 3; }
cd $S; P=rhf5/ear_rhf5_float32.json
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log
python3 -B hairline_px_from_his_by_the_corner_that_carries_them.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places $P --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the film ears: rule RHF5's px from the seat by the corner that carries them, toward his or from it; a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__

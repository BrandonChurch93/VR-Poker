#!/bin/bash
# job 1190 (second builder; my own list, the rough ears): COUNTS IN MEMORY: rule RH (cap 1.50 mm), then the passes of the film's RHF5 (a px that
# came given also to the moved corners of the triangle in front at standing; a place shortened under a tenth left out), at most 12 passes; the
# five bars of 4:26 AM read. Words pushed before this job. The rough 0ede6f9a is read, not written; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G; n=ear_rough_rh5
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/$n.log; exit 3; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/$n.log
python3 -B ear_held_move_held_from_the_seats_a_place_shortened_under_a_tenth_left_out.py --cap 1.50 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 12 --says "the rough ears: ONE count more, rule RH then the passes of the film's RHF5; a count in memory, no head file written" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__

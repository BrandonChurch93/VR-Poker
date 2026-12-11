#!/bin/bash
# job 1183 (second builder; my own list, the film ears): COUNTS IN MEMORY: the read of the px that hold RHF3 red (which triangle stood in front
# at standing, which stands now, their corners' moves) and ONE forecast, rule RHF5 (RHF4 with a place shortened under a tenth of its move left out; RHF4: a px that came given also to the moved corners of
# the triangle in front at standing), at most 16 passes. Words pushed before this job. The film ecafd11e is read, not written; no head file
# written; no film byte changes; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/ear_rhf5.log; exit 3; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/ear_rhf5.log
python3 -B ear_held_move_held_from_the_seats_a_place_shortened_under_a_tenth_left_out.py --cap 1.00 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the film ears: a read and ONE forecast by counts, rule RHF4; a count in memory, no head file written, no film byte changes" --out $G/ear_rhf5.json >> $G/ear_rhf5.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/ear_rhf5.log
rm -rf __pycache__
